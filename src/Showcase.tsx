import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight, Smartphone, RotateCcw, Pause, Play} from 'lucide-react';
import OrbitImages from './components/reactbits/OrbitImages';
import ScrollExpand from './components/reactbits/ScrollExpand';
import ClickSpark from './components/reactbits/ClickSpark';
import './Showcase.css';

const exhibits=[
 {id:'central',src:'/cases/orbit-v13/central.webp',alt:'Central de Vida — arquitetura 3D'},
 {id:'luma',src:'/cases/orbit-v13/luma.webp',alt:'Luma Finance — produto digital'},
 {id:'kicarnes',src:'/cases/orbit-v13/kicarnes.webp',alt:'Ki Carnes — gestão de entregas'},
 {id:'ewaste',src:'/cases/orbit-v13/ewaste.webp',alt:'E-Waste — sustentabilidade e tecnologia'},
 {id:'mapscout',src:'/cases/orbit-v13/mapscout.webp',alt:'MapScout — pesquisa e prospecção'},
 {id:'guara',src:'/cases/orbit-v13/guara.webp',alt:'Identidade Guará — design e marca'}
];
const officeFrames=Array.from({length:61},(_,i)=>'/cases/office-tour-v12/frame-'+String(i).padStart(3,'0')+'.webp');
const images=exhibits.map(({src,alt})=>({src,alt}));
export default function Showcase({reduced,open}:{reduced:boolean;open:(id:string)=>void}){
 const [wide,setWide]=useState(()=>matchMedia('(min-width: 850px) and (pointer: fine)').matches);
 const [flipped,flip]=useState(false),[paused,pause]=useState(false);
 useEffect(()=>{const q=matchMedia('(min-width: 850px) and (pointer: fine)');const change=()=>setWide(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[]);
 const touchMotion=wide&&!reduced;
 const [tourReady,setTourReady]=useState(false);const [tourFailed,setTourFailed]=useState(false);const tour=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=tour.current;if(!el||!touchMotion)return;const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){setTourReady(true);observer.disconnect()}},{rootMargin:'950px'});observer.observe(el);return()=>observer.disconnect()},[touchMotion]);

 return <section id="showcase" className="showcase" aria-labelledby="showcase-title">
  <div className="showcase-chapter snap-panel"><div className="showcase-heading section-shell"><div><span className="eyebrow">02.1 / EM MOVIMENTO</span><h2 id="showcase-title">Observe de <span className="accent">perto.</span></h2></div><p>Interfaces, identidade e movimento. Da primeira ideia à experiência que ganha forma na tela.</p></div>
  <div className="section-shell showroom-grid"><div className="showroom device-showcase"><div className="showroom-label"><span>01 / PRODUTO DIGITAL</span><span>ESTUDO DE INTERFACE</span></div><div className="mockup-scene duo-v06"><img className={flipped?"duo-shot duo-hidden":"duo-shot"} src="/cases/luma-duo-v11.webp" loading="lazy" alt="Notebook e smartphone laranja modelados em 3D com capturas de validação fictícias do Luma Finance"/><img className={flipped?"duo-shot":"duo-shot duo-hidden"} src="/cases/luma-duo-back-v06.webp" loading="lazy" alt="Verso do smartphone laranja, estudo autoral de mockup"/></div><div className="showroom-footer"><div><h3>Luma Finance</h3><small>Capturas de demonstração · dados fictícios</small></div><div className="showroom-actions"><ClickSpark sparkColor={['#e67346','#d4b99b']} sparkRadius={22} sparkCount={7} duration={420} disabled={reduced}><button type="button" className="mini-action" onClick={()=>flip(f=>!f)} aria-pressed={flipped} aria-label="Girar celular"><RotateCcw size={16}/><span>Girar</span><Smartphone size={14}/></button></ClickSpark><button type="button" className="mini-action" onClick={()=>open('luma')}>Ver caso <ArrowUpRight size={16}/></button></div></div></div>
  <div className="showroom orbit-showcase"><div className="showroom-label"><span>02 / GALERIA DE PROJETOS</span><button className="orbit-pause" type="button" aria-label={paused?'Retomar galeria':'Pausar galeria'} onClick={()=>pause(p=>!p)} disabled={!touchMotion}>{paused?<Play size={15}/>:<Pause size={15}/>}</button></div>{touchMotion?<OrbitImages images={images} className="case-orbit" radiusX={449} radiusY={168} baseWidth={1200} itemSize={219} height={325} depth={.30} rotation={-8} duration={45} showPath pathColor="rgba(230,115,70,.42)" pathDash={4} paused={paused} intro={false} clickToFront={false} shadow={.36} onItemClick={i=>open(exhibits[i].id)} centerContent={<div className="orbit-title"><span>ARQUIVO VIVO</span><b>Em órbita.</b><small>Arraste para explorar</small></div>}/>:<div className="orbit-static">{exhibits.map((e,i)=><button key={i} onClick={()=>open(e.id)}><img src={e.src} alt={e.alt} loading="lazy"/></button>)}</div>}<div className="showroom-footer"><div><h3>Projetos e criação</h3><small>Selecione uma imagem para conhecer o caso.</small></div></div></div></div>
  </div><div ref={tour} className="expand-band"><div className="section-shell expand-caption"><span className="eyebrow">03 / PROJETO EM DESTAQUE</span><span>Central de Vida · visita à arquitetura 3D</span></div>{touchMotion?<ScrollExpand src="/cases/office-tour-v12.webp" mediaType="image" frameSequence={tourReady&&!tourFailed?officeFrames:undefined} poster="/cases/office-tour-v12.webp" alt="Percurso visual pelo escritório Central de Vida em dois andares, captura de ambiente demonstrativo" title="Uma vida em movimento." scrollHint="ROLE PARA EXPLORAR" startWidth={86} startHeight={84} startRadius={28} endRadius={10} mediaZoom={1} scrollDistance={1.15} holdDistance={.10} smoothing={.23} overlayScrim={.27} useWindowScroll className="project-expand" onErrorCapture={()=>setTourFailed(true)}/>:<div className="expand-static"><img src="/cases/office-tour-v12.webp" alt="Escritório 3D Central de Vida em dois andares, captura demonstrativa" loading="lazy"/></div>}<div className="section-shell expand-footer"><p>{touchMotion?'A rolagem conduz a câmera pela sede. ':'Vista renderizada da sede. '}Passeio renderizado no Blender, sem agenda, tarefas ou dados pessoais.</p><button className="btn secondary" onClick={()=>open('central')}>Explorar Central de Vida <ArrowUpRight size={18}/></button></div></div>
 </section>
}

