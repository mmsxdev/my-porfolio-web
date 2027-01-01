
import {useEffect,useRef} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {timeline} from './content';
export default function Journey({reduced}:{reduced:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el||reduced)return;let frame=0;const update=()=>{frame=0;const r=el.getBoundingClientRect(),start=innerHeight*.83,end=innerHeight*.33;const p=Math.max(0,Math.min(1,(start-r.top)/(r.height+start-end)));el.style.setProperty('--journey-progress',String(p));const current=Math.min(3,Math.floor(p*4));el.dataset.stage=String(current)};const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();return()=>{removeEventListener('scroll',schedule);removeEventListener('resize',schedule);cancelAnimationFrame(frame)}},[reduced]);
 return <div className="journey-v05" ref={ref} data-stage="0">
   <div className="journey-track" aria-hidden="true"><div className="journey-energy"/><i className="journey-tip"/></div>
   {timeline.map((item,index)=><article key={item.year} className="journey-card" data-index={index}><div className="journey-node" aria-hidden="true"><span>{item.number}</span></div><div className="journey-top"><span>{item.year}</span><span>0{index+1} / 04</span></div><h3>{item.title}</h3><p>{item.body}</p>{item.year==='2023'&&<div className="journey-proof"><span className="fact-badge">TÍTULO NACIONAL EM EQUIPE · FINAL MUNDIAL</span><a href="https://fieg.com.br/repositoriosites/repositorio/portalfieg/download/Publicacoes/Goias_Industrial/2023/Goias_Industrial_Pauta_Extra_1591.pdf#page=5" target="_blank" rel="noreferrer">Registro institucional FIEG <ArrowUpRight size={13}/></a></div>}{item.year==='2027'&&<a className="journey-link" href="#contato">Vamos construir o próximo capítulo <ArrowUpRight size={15}/></a>}</article>)}
 </div>
}

