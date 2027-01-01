import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {Box,RotateCw} from 'lucide-react';
const Scene=lazy(()=>import('./GuaraScene'));
export default function GuaraHero({theme,motion,introActive}:{theme:'dark'|'light';motion:boolean;introActive:boolean}){
 const host=useRef<HTMLDivElement>(null);
 const [allow,setAllow]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[spin,setSpin]=useState(0),[showLive,setShowLive]=useState(false),[playing,setPlaying]=useState(false);
 const onReady=useCallback(()=>setReady(true),[]),onFallback=useCallback(()=>{setReady(false);setFailed(true);setShowLive(false)},[]);
 useEffect(()=>{
  const media=matchMedia('(min-width: 900px) and (pointer: fine)');
  let timer:number|undefined;let observer:IntersectionObserver|undefined;
  const stop=()=>{if(timer!==undefined)clearTimeout(timer);observer?.disconnect()};
  const update=()=>{stop();if(introActive||!motion||!media.matches||failed){setAllow(false);setReady(false);return}
    observer=new IntersectionObserver(([en])=>{if(en.isIntersecting){timer=window.setTimeout(()=>setAllow(true),120);observer?.disconnect()}},{rootMargin:'80px'});
    if(host.current)observer.observe(host.current)
  };update();media.addEventListener('change',update);return()=>{stop();media.removeEventListener('change',update)}
 },[motion,failed,introActive]);
 // The hero poster is revealed instantly beneath an identical moving overlay at landing.
 // Only then exchange it for the already-rendered, stationary WebGL model, and start rotation.
 useEffect(()=>{
  if(introActive||!ready||failed||!motion){setShowLive(false);setPlaying(false);return}
  const a=window.setTimeout(()=>setShowLive(true),170),b=window.setTimeout(()=>setPlaying(true),740);
  return()=>{clearTimeout(a);clearTimeout(b)}
 },[introActive,ready,failed,motion]);
 const visible=showLive&&ready&&!failed&&!introActive;
 return <div ref={host} className="hero-art guara-hero-v05" data-render={visible?'webgl':'poster'} data-ready={ready?'true':'false'} data-playing={playing&&!introActive?'true':'false'}>
  <div className="guara-studio-grid" aria-hidden="true"/><div className="guara-aura" aria-hidden="true"/>
  <div className="guara-headline"><span>FIGURA 01</span><span>ORIGEM EM MOVIMENTO</span></div>
  <div className="orbit o1"/><div className="orbit o2"/><div className="orbit o3"/>
  <span className="axis axis-h"/><span className="axis axis-v"/>
  <div className="guara-display">
   <img className={visible?'guara-poster is-hidden':'guara-poster'} style={!introActive&&!visible?{opacity:1,transition:'none',animation:'none'}:undefined} src={'/brand/v05/guara-poster-'+theme+'-v11.webp'} alt="Símbolo lobo-guará Miguel Melo, modelado em 3D com acabamento terracota" width={706} height={706} fetchPriority="high" draggable={false}/>
   {allow&&!failed&&<div className={visible?'guara-live is-ready':'guara-live'}><Suspense fallback={null}><Scene theme={theme} onReady={onReady} onFallback={onFallback} spin={spin} animate={playing&&visible}/></Suspense></div>}
  </div>
  <div className="guara-floor" aria-hidden="true"/>
  <div className="guara-footnote"><span><Box size={13}/> MODELO AUTORAL 3D</span><span>{visible?<><button className="guara-spin" type="button" onClick={()=>setSpin(n=>n+1)} aria-label="Girar modelo 3D"><RotateCw size={13}/> GIRAR 3D</button></>:<>CERRADO / BRASIL</>}</span></div>
 </div>
}

