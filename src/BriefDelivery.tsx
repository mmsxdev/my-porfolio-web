import {useState,useRef,useEffect} from 'react';
import {MessageCircle,Mail,Copy,CheckCircle2,ChevronDown,ArrowUpRight,Share2} from 'lucide-react';
import ProtectedBriefSend,{directBriefEnabled,type BriefPayload} from './ProtectedBriefSend';
type Props={summary:string;email:string;whatsapp:string;payload:BriefPayload};
export default function BriefDelivery({summary,email,whatsapp,payload}:Props){
 const [emailExpanded,setEmailExpanded]=useState(false),[copyState,setCopyState]=useState<'idle'|'copied'|'manual'>('idle'),[shareNote,setShareNote]=useState('');
 const result=useRef<HTMLDivElement>(null),text=useRef<HTMLTextAreaElement>(null);
 const isDesktop=matchMedia('(pointer:fine) and (min-width:850px)').matches;
 const message=encodeURIComponent(summary),subject=encodeURIComponent('Novo briefing - Miguel Melo'),to=encodeURIComponent(email),phone=whatsapp.replace(/\D/g,'');
 const whatsappUrl=isDesktop?'https://web.whatsapp.com/send?phone='+phone+'&text='+message:'https://wa.me/'+phone+'?text='+message;
 const mailto='mailto:'+email+'?subject='+subject+'&body='+message;
 const gmail='https://mail.google.com/mail/?view=cm&fs=1&to='+to+'&su='+subject+'&body='+message;
 const outlook='https://outlook.live.com/mail/0/deeplink/compose?to='+to+'&subject='+subject+'&body='+message;
 useEffect(()=>{const el=result.current;if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})},[]);
 const copy=async()=>{try{await navigator.clipboard.writeText(summary);setCopyState('copied')}catch{if(text.current){text.current.focus();text.current.select();setCopyState('manual')}}};
 const share=async()=>{try{await navigator.share({title:'Briefing para Miguel Melo',text:summary});setShareNote('Compartilhamento aberto. Confirme o envio no aplicativo escolhido.')}catch(e){if((e as Error).name!=='AbortError')setShareNote('Não foi possível compartilhar. Você pode copiar o briefing.')}};
 const canShare=typeof navigator.share==='function';
 return <div ref={result} tabIndex={-1} className="brief-result brief-delivery" role="group" aria-label="Briefing pronto para revisar">
  <div className="brief-delivery-heading"><span className="delivery-check"><CheckCircle2 size={17}/></span><div><b>Seu briefing está pronto.</b><p>Revise a mensagem e escolha como deseja conversar.</p></div></div>
  <label>Prévia da mensagem<textarea ref={text} id="brief-result" readOnly value={summary} rows={4}/></label>
  {directBriefEnabled&&<ProtectedBriefSend payload={payload}/>}<div className="brief-options" role="group" aria-label="Escolher canal">
   {phone&&<a className={directBriefEnabled?"btn secondary brief-whatsapp":"btn primary brief-whatsapp"} aria-label="Abrir WhatsApp" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span>Continuar no WhatsApp<small>{isDesktop?'Conversa direta no WhatsApp Web':'Abra a conversa no aplicativo'}</small></span><ArrowUpRight size={17}/></a>}
   <button type="button" className="btn secondary brief-email-button" aria-expanded={emailExpanded} aria-controls="brief-email-choices" onClick={()=>setEmailExpanded(v=>!v)}><Mail size={18}/><span>Continuar por e-mail<small>Escolha seu serviço</small></span><ChevronDown size={17} className={emailExpanded?'expanded':''}/></button>
  </div>
  {emailExpanded&&<div id="brief-email-choices" className="brief-email-choices">
   <a className="btn secondary" href={gmail} target="_blank" rel="noreferrer">Gmail <ArrowUpRight size={15}/></a>
   <a className="btn secondary" href={outlook} target="_blank" rel="noreferrer">Outlook Web <ArrowUpRight size={15}/></a>
   <a className="btn secondary" aria-label="Abrir e-mail" href={mailto}>App de e-mail <ArrowUpRight size={15}/></a>
  </div>}
  <div className="brief-utility"><button type="button" className="btn secondary" onClick={copy}>{copyState==='copied'?<CheckCircle2 size={16}/>:<Copy size={16}/>} {copyState==='copied'?'Briefing copiado':'Copiar briefing'}</button>{canShare&&<button type="button" className="btn secondary" onClick={share}><Share2 size={16}/> Compartilhar</button>}</div>
  {copyState==='manual'&&<small role="status">Texto selecionado. Use a opção de copiar do seu dispositivo.</small>}{copyState==='copied'&&<small role="status">Pronto para colar no canal que preferir.</small>}{shareNote&&<small role="status">{shareNote}</small>}
  <p className="brief-privacy">{directBriefEnabled?"Você também pode escolher WhatsApp ou e-mail. Nesses canais, confirme o envio no aplicativo escolhido.":"O texto fica aqui até você decidir abrir seu aplicativo. O envio ainda precisa ser confirmado por você."}</p>
 </div>;
}
