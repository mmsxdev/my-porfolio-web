import {useEffect,useRef,useState} from 'react';
import {Send,ShieldCheck,CheckCircle2,AlertCircle} from 'lucide-react';
export type BriefPayload={name:string;contact:string;interest:string;challenge:string;deadline:string};
type Turnstile={render:(el:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
const env=(import.meta as ImportMeta&{env:Record<string,string|undefined>}).env;
// Formspree form IDs and Turnstile site keys are public; never include a secret key.
const official=typeof window!=='undefined'&&['miguelmelotech.vercel.app','msxdev.vercel.app'].includes(window.location.hostname);
const formId=env.VITE_FORMSPREE_ID||(official?'xwlbzdor':'');
const siteKey=env.VITE_TURNSTILE_SITE_KEY||'';
const endpoint=/^[a-zA-Z0-9]{6,32}$/.test(formId)?'https://formspree.io/f/'+formId:'';
const hosted=env.VITE_FORMSPREE_HOSTED_CAPTCHA==='true'||official;
export const directBriefEnabled=!!endpoint&&(!!siteKey||hosted);
let loader:Promise<Turnstile>|null=null;
function getTurnstile(){
 const w=window as Window&{turnstile?:Turnstile};
 if(w.turnstile)return Promise.resolve(w.turnstile);
 if(!loader)loader=new Promise<Turnstile>((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
  const timer=window.setTimeout(()=>{script.remove();loader=null;reject(new Error('timeout'))},10000);
  script.onload=()=>{clearTimeout(timer);if(w.turnstile)resolve(w.turnstile);else{loader=null;reject(new Error('missing sdk'))}};
  script.onerror=()=>{clearTimeout(timer);script.remove();loader=null;reject(new Error('load'))};document.head.append(script);
 });
 return loader;
}
type Status='idle'|'verify'|'sending'|'received'|'error'|'hosted';
export default function ProtectedBriefSend({payload}:{payload:BriefPayload}){
 const [status,setStatus]=useState<Status>('idle'),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 const holder=useRef<HTMLDivElement>(null),lock=useRef(false),honeypot=useRef<HTMLInputElement>(null);
 const valid=!!payload.name.trim()&&!!payload.contact.trim()&&!!payload.interest.trim()&&!!payload.challenge.trim()&&payload.name.length<=100&&payload.contact.length<=120&&payload.interest.length<=100&&payload.challenge.length<=1600&&payload.deadline.length<=100;
 const replyEmail=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(payload.contact)?payload.contact:null;
 const fields=()=>({...payload,...(replyEmail?{email:replyEmail}:{}),_gotcha:honeypot.current?.value||''});
 function begin(){
  if(!directBriefEnabled||!valid||lock.current||status==='received')return;
  if(!siteKey&&hosted){
   const form=document.createElement('form');form.action=endpoint;form.method='POST';form.target='_blank';form.rel='noopener';form.style.display='none';
   for(const [k,v] of Object.entries(fields())){const input=document.createElement('input');input.type='hidden';input.name=k;input.value=v;form.append(input)}
   document.body.append(form);form.submit();form.remove();setStatus('hosted');return;
  }
  setError('');setStatus('verify');setAttempt(n=>n+1);
 }
 useEffect(()=>{
  if(!attempt||!holder.current||!siteKey)return;
  let alive=true,widget:string|undefined,api:Turnstile|undefined;
  const controller=new AbortController();lock.current=false;
  const fail=(msg:string)=>{if(!alive)return;setError(msg);setStatus('error')};
  const submit=async(token:string)=>{
   if(!alive||lock.current||!token||!valid)return;lock.current=true;setStatus('sending');
   const data=new FormData();for(const [key,value] of Object.entries(fields()))data.set(key,value);data.set('cf-turnstile-response',token);
   let timeout=window.setTimeout(()=>controller.abort(),18000);
   try{
    const r=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'},referrerPolicy:'strict-origin-when-cross-origin',signal:controller.signal});
    if(!alive)return;
    if(r.status===429){fail('O limite temporário foi atingido. Tente mais tarde ou continue pelo WhatsApp.');return}
    let json:unknown;try{json=await r.json()}catch{json=null}
    if(r.ok&&json&&typeof json==='object'&&'ok' in json&&json.ok===true){setStatus('received');return}
    fail('Não foi possível confirmar a entrega. Confira o texto ou escolha outro canal.');
   }catch{fail('Não foi possível confirmar o recebimento. Evite enviar novamente se a mensagem já tiver sido recebida; você pode usar outro canal.')}
   finally{clearTimeout(timeout);lock.current=false}
  };
  getTurnstile().then(t=>{if(!alive||!holder.current)return;api=t;widget=t.render(holder.current,{sitekey:siteKey,theme:'auto',size:'flexible',appearance:'interaction-only',callback:submit,'error-callback':()=>fail('A verificação de segurança não foi concluída. Tente novamente ou use outro canal.'),'expired-callback':()=>fail('A verificação expirou. Tente novamente.')})}).catch(()=>fail('A verificação não está disponível agora. Utilize outro canal ou tente novamente.'));
  return()=>{alive=false;controller.abort();if(widget!==undefined)api?.remove(widget);lock.current=false};
 },[attempt]);
 if(!directBriefEnabled)return null;
 const busy=status==='verify'||status==='sending';
 return <div className="brief-direct-send">
  <input className="brief-honeypot" ref={honeypot} name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
  {status==='received'?<div className="brief-send-confirmed" role="status"><CheckCircle2 size={22}/><div><strong>Briefing recebido!</strong><small>Seu pedido foi registrado. Miguel responderá pelo contato informado.</small></div></div>:<>
   <button type="button" className="btn primary brief-send-button" disabled={busy||!valid||status==='hosted'} aria-busy={busy} onClick={begin}><Send size={19}/><span>{status==='sending'?'Enviando briefing…':status==='verify'?'Verificando segurança…':status==='hosted'?'Confirme na página de envio':status==='error'?'Tentar novamente':'Enviar briefing pelo site'}<small>{busy?'Aguarde, por favor.':siteKey?'Recebimento direto, sem abrir e-mail ou WhatsApp.':'Envio direto com verificação antispam segura.'}</small></span><ShieldCheck size={19}/></button>
   <div ref={holder} className="brief-captcha-slot" role="group" aria-label="Verificação de segurança" hidden={status!=='verify'}/>
   {status==='error'&&<p role="alert" className="brief-send-error"><AlertCircle size={16}/>{error}</p>}
   {status==='hosted'&&<div className="brief-hosted-note" role="status"><p className="brief-privacy">Finalize a verificação do Formspree na nova aba. A confirmação de recebimento será exibida lá.</p><button type="button" className="btn secondary" onClick={()=>setStatus("idle")}>Não concluiu? Reabrir envio</button></div>}
   <p className="brief-direct-privacy">Ao enviar, os dados serão encaminhados ao e-mail comercial de Miguel pelo Formspree, exclusivamente para responder ao seu pedido.</p>
  </>}
 </div>
}
