import {useEffect,useRef} from 'react';
import guara from './intro-guara-v06.json';
const ease=(v:number)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x)};
// Opaque bounds of the actual 706px first-frame poster; align the silhouette, not its transparent padding.
const BOUNDS={x:102/706,y:53/706,w:503/706,h:599/706};
type Box={x:number;y:number;size:number};
const contain=(r:DOMRect):Box=>{const size=Math.min(r.width,r.height);return{x:r.left+(r.width-size)/2,y:r.top+(r.height-size)/2,size}};
export default function LogoIntro({theme,onEnd}:{theme:'light'|'dark';onEnd:()=>void}){
 const root=useRef<HTMLDivElement>(null),mark=useRef<SVGSVGElement>(null),backdrop=useRef<HTMLDivElement>(null),name=useRef<HTMLDivElement>(null),tip=useRef<HTMLDivElement>(null),poster=useRef<HTMLImageElement>(null);
 useEffect(()=>{
  delete document.documentElement.dataset.introLanded;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){onEnd();return}
  const el=root.current!,svg=mark.current!,bg=backdrop.current!,word=name.current!,pic=poster.current!,path=svg.querySelector<SVGPathElement>('.intro-guara-trace')!,fill=svg.querySelector<SVGPathElement>('.intro-guara-fill')!;
  const length=path.getTotalLength();path.style.strokeDasharray=String(length);path.style.strokeDashoffset=String(length);
  const silhouette=fill.getBoundingClientRect(),size=silhouette.height/BOUNDS.h;
  const start:Box={size,x:silhouette.left+silhouette.width/2-size*(BOUNDS.x+BOUNDS.w/2),y:silhouette.top+silhouette.height/2-size*(BOUNDS.y+BOUNDS.h/2)};
  pic.style.width=size+'px';pic.style.height=size+'px';
  let frame=0,elapsed=0,finished=false,destination:HTMLElement|null=null,mode:'hero'|'header'='hero',held=0,prev=0,landFrames=0;
  const done=()=>{if(finished)return;finished=true;cancelAnimationFrame(frame);document.documentElement.dataset.introLanded="true";frame=requestAnimationFrame(onEnd)};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')done()};
  const choose=()=>{
   const hero=document.querySelector<HTMLElement>('.guara-poster'),r=hero?.getBoundingClientRect();
   if(hero&&r&&r.height>0&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>Math.min(r.height,r.width)*.63){destination=hero;mode='hero'}
   else{destination=document.querySelector<HTMLElement>('.site-header .brand img');mode='header'}
  };
  const place=(b:Box)=>{pic.style.transform='translate3d('+b.x+'px,'+b.y+'px,0) scale('+(b.size/start.size)+')'};
  place(start);
  const rate=matchMedia('(pointer: coarse)').matches?1.25:1.10; const tick=(now:number)=>{
   const dt=prev?Math.min(250,now-prev)*rate:16;prev=now;elapsed+=dt;let t=elapsed/1000;
   const loaded=pic.complete&&pic.naturalWidth>0;
   // Keep the drawn mark visible if the poster takes slightly longer to decode.
   if(t>.93&&!loaded&&!pic.complete&&held<850){elapsed-=dt;held+=dt;t=.93}
   if(t>=2.20){t=2.20;landFrames++;if(landFrames>=4){done();return}document.documentElement.dataset.introLanded='true'}
   const trace=ease((t-.06)/.67);
   path.style.strokeDashoffset=String(length*(1-trace));path.style.opacity=String(trace>0?1-ease((t-.75)/.20):0);
   fill.style.opacity=String(ease((t-.25)/.53));
   word.style.opacity=String(ease((t-.35)/.37)*(1-ease((t-1.02)/.38)));
   if(tip.current){if(t>.06&&t<.73){const q=path.getPointAtLength(length*trace),matrix=path.getScreenCTM();if(matrix){const p=new DOMPoint(q.x,q.y).matrixTransform(matrix);tip.current.style.left=p.x+'px';tip.current.style.top=p.y+'px';tip.current.style.opacity='1'}}else tip.current.style.opacity='0'}
   if(!destination&&t>=1.10)choose();
   const travel=ease((t-1.16)/1.04);
   bg.style.opacity=String(1-ease((t-1.12)/.76));
   if(loaded){
    // Cross-dissolve into the SAME 3D render while it is still centered; never fade to nothing.
    const morph=ease((t-.78)/.35);pic.style.opacity=String(morph);svg.style.opacity=String(1-ease((t-.98)/.18));
    if(destination){
      const target=contain(destination.getBoundingClientRect());
      if(mode==='header'){const r=destination.getBoundingClientRect(),s=Math.min(r.width/BOUNDS.w,r.height/BOUNDS.h);target.size=s;target.x=r.left+r.width/2-s*(BOUNDS.x+BOUNDS.w/2);target.y=r.top+r.height/2-s*(BOUNDS.y+BOUNDS.h/2)}
      const x=start.x+(target.x-start.x)*travel,y=start.y+(target.y-start.y)*travel;
      place({x,y,size:start.size+(target.size-start.size)*travel});
    }
   }else if(destination){
    // Safe fallback: the vector travels without disappearing even if the image didn't load.
    const r=destination.getBoundingClientRect(),base=svg.getBoundingClientRect();
    const scale=Math.min(r.width,r.height)/Math.max(1,silhouette.height),tx=r.left+r.width/2-(silhouette.left+silhouette.width/2),ty=r.top+r.height/2-(silhouette.top+silhouette.height/2);
    svg.style.transform='translate3d('+tx*travel+'px,'+ty*travel+'px,0) scale('+(1+(scale-1)*travel)+')';
   }
   el.dataset.destination=destination?mode:'pending';el.dataset.phase=t<.78?'trace':t<1.16?'morph':t<2.2?'travel':'land';el.dataset.poster=loaded?'ready':'pending';
   frame=requestAnimationFrame(tick)
  };
  frame=requestAnimationFrame(tick);const timeout=setTimeout(done,12000);document.addEventListener('keydown',key);return()=>{cancelAnimationFrame(frame);clearTimeout(timeout);document.removeEventListener('keydown',key);setTimeout(()=>{if(!document.querySelector('.intro-v11'))delete document.documentElement.dataset.introLanded},250)}
 },[onEnd]);
 return <div ref={root} className="intro intro-v06 intro-v11" data-intro-theme={theme} aria-hidden="true"><div className="intro-backdrop" ref={backdrop}/><div className="intro-lockup"><svg ref={mark} viewBox="0 0 320 360" className="intro-guara"><g transform={guara.transform} fillRule="evenodd"><path className="intro-guara-fill" fill="#E67346" d={guara.d}/><path className="intro-guara-trace" d={guara.d}/></g></svg><div className="intro-wordmark" ref={name}><strong>Miguel Melo</strong><span>TECNOLOGIA · CRIAÇÃO</span></div></div><img ref={poster} className="intro-morph-poster" src={'/brand/v05/guara-poster-'+theme+'-v11.webp'} fetchPriority="high" alt="" draggable={false}/><div ref={tip} className="intro-tip"/></div>
}
