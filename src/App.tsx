import {ArrowUpRight, Github, Linkedin, Sun, Moon, ArrowDown, Menu, X, Code2, BookOpen, FlaskConical, Layers3, Monitor, Sparkles, CircleDot, ChevronRight, MapPin, GraduationCap, Recycle, ChartNoAxesCombined, CalendarDays, CheckCircle2, Palette, Film, Wrench, HeartPulse} from 'lucide-react';
import {useEffect,useState,useCallback,useRef,lazy,Suspense} from 'react';
import Magnet from './components/reactbits/Magnet';
import ClickSpark from './components/reactbits/ClickSpark';
import LogoLoop from './components/reactbits/LogoLoop';
import LogoIntro from './LogoIntro';
import GuaraHero from './GuaraHero';
const CursorAtmosphere=lazy(()=>import('./CursorAtmosphere'));
import CtaContent from './CtaContent';
import {IconStyleContext,VisualIcon,type IconStyle} from './VolumeIcon';
const PortfolioBody=lazy(()=>import('./PortfolioBody'));
const Footer=lazy(()=>import('./PortfolioSectionsV06').then(m=>({default:m.Footer})));
const LightRays=lazy(()=>import('./components/reactbits/LightRays'));
type Theme='dark'|'light';
const sections=[['inicio','Início'],['servicos','Serviços'],['projetos','Projetos'],['trajetoria','Trajetória'],['pesquisa','Pesquisa'],['contato','Contato']];
function Mark({theme,className=''}:{theme:Theme,className?:string}){return <img className={className} src={'/brand/guara-'+theme+'.svg'} alt="Símbolo lobo-guará de Miguel Melo" draggable={false}/>}
function App(){
 const [theme,setTheme]=useState<Theme>(()=>document.documentElement.dataset.theme==='light'?'light':'dark');
 const [iconStyle,setIconStyle]=useState<IconStyle>(()=>{try{return localStorage.getItem('miguel-portfolio-icons')==='line'?'line':'volume'}catch{return 'volume'}});
 const changeIcons=()=>setIconStyle(v=>{const next=v==='volume'?'line':'volume';try{localStorage.setItem('miguel-portfolio-icons',next)}catch{}return next});
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [intro,setIntro]=useState(!matchMedia('(prefers-reduced-motion: reduce)').matches),[menu,setMenu]=useState(false),[active,setActive]=useState('inicio'),[shader,setShader]=useState(false);
 const [bodyReady,setBodyReady]=useState(false);const bodyReadyCallback=useCallback(()=>setBodyReady(true),[]);
 useEffect(()=>{if(!bodyReady)return;const hash=location.hash.slice(1);if(!hash||hash==='inicio')return;const align=()=>{const target=document.getElementById(hash);if(!target)return;const top=target.getBoundingClientRect().top+scrollY-(document.querySelector('.site-header')?.getBoundingClientRect().height||0);window.scrollTo({top:Math.max(0,top),behavior:'instant'})};let next=0;const first=requestAnimationFrame(()=>{align();next=requestAnimationFrame(align)});return()=>{cancelAnimationFrame(first);cancelAnimationFrame(next)}},[bodyReady]);
 const [compactNav,setCompactNav]=useState(()=>matchMedia('(max-width: 1023px)').matches);
 const headerRef=useRef<HTMLElement>(null),menuButtonRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const q=matchMedia('(max-width: 1023px)');const update=()=>{setCompactNav(q.matches);setMenu(false)};q.addEventListener('change',update);return()=>q.removeEventListener('change',update)},[]);
 useEffect(()=>{if(!menu)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);menuButtonRef.current?.focus()}};const outside=(e:PointerEvent)=>{if(!headerRef.current?.contains(e.target as Node))setMenu(false)};document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)}},[menu]);
 const done=useCallback(()=>setIntro(false),[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('miguel-portfolio-theme',theme)}catch{}},[theme]);
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>{setReduced(q.matches);if(q.matches)setIntro(false)};q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[]);
 useEffect(()=>{if(reduced)return;const q=matchMedia('(min-width: 850px) and (pointer: fine)');const update=()=>setShader(q.matches);update();q.addEventListener('change',update);return()=>q.removeEventListener('change',update)},[reduced]);
 useEffect(()=>{const obs=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)setActive(e.target.id==='showcase'?'projetos':e.target.id)},{rootMargin:'-30% 0px -55% 0px'});sections.forEach(([id])=>{const el=document.getElementById(id);if(el)obs.observe(el)});const showcase=document.getElementById('showcase');if(showcase)obs.observe(showcase);return()=>obs.disconnect()},[bodyReady]);
 useEffect(()=>{
  let raf=0,timer:number|undefined,lastSnap=0,previousY=scrollY;const root=document.documentElement;
  const fine=matchMedia('(min-width:850px) and (pointer:fine)');
  const refresh=()=>{if(fine.matches&&!reduced)root.dataset.softChapters='true';else delete root.dataset.softChapters};
  refresh();fine.addEventListener('change',refresh);
  const stop=()=>{cancelAnimationFrame(raf);raf=0;if(timer!==undefined)clearTimeout(timer);timer=undefined;delete root.dataset.navigating};
  const move=(target:()=>number,duration:number,done?:()=>void)=>{
   stop();root.dataset.navigating='true';const start=scrollY;let begin:number|null=null;
   const finish=()=>{window.scrollTo({top:target(),behavior:'instant'});lastSnap=Math.round(target());raf=requestAnimationFrame(()=>{window.scrollTo({top:target(),behavior:'instant'});stop();done?.()})};
   if(reduced){finish();return}
   const step=(now:number)=>{begin??=now;const t=Math.min(1,(now-begin)/duration),ease=(1-Math.cos(Math.PI*t))/2;window.scrollTo({top:start+(target()-start)*ease,behavior:'instant'});if(t<1)raf=requestAnimationFrame(step);else finish()};
   raf=requestAnimationFrame(step);
  };
  const headerHeight=()=>document.querySelector('.site-header')?.getBoundingClientRect().height||83;
  const settle=()=>{
    timer=undefined;if(!fine.matches||reduced||root.dataset.navigating||document.querySelector('.case-modal[open]'))return;
    const y=scrollY,offset=headerHeight(),tour=document.querySelector('.expand-band')?.getBoundingClientRect();
    if(tour&&tour.top<offset+25&&tour.bottom>innerHeight*.45)return; // the camera scrub remains entirely free
    let nearest=Infinity,end=0;
    for(const el of document.querySelectorAll('.snap-panel')){const dest=Math.max(0,Math.min(root.scrollHeight-innerHeight,y+el.getBoundingClientRect().top-offset)),d=Math.abs(dest-y);if(d<nearest){nearest=d;end=dest}}
    if(nearest<2){lastSnap=Math.round(end);return}
    // Don't pull back to the chapter just left; only settle near a new boundary.
    if(Math.abs(end-lastSnap)<3&&nearest>15)return;
    if(nearest<=Math.min(160,innerHeight*.2))move(()=>end,clampDuration(nearest));
  };
  const clampDuration=(d:number)=>Math.min(560,Math.max(380,320+d*1.35));
  const onScroll=()=>{const y=scrollY;if(root.dataset.navigating){previousY=y;return}if(Math.abs(y-previousY)<.2)return;previousY=y;if(timer!==undefined)clearTimeout(timer);timer=window.setTimeout(settle,155)};
  const go=(event:globalThis.MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   const anchor=(event.target as Element|null)?.closest<HTMLAnchorElement>('a[href^="#"]');
   const id=anchor?.getAttribute('href')?.slice(1);if(!anchor||!id||!sections.some(s=>s[0]===id))return;
   const section=document.getElementById(id);if(!section)return;
   event.preventDefault();stop();if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
   const target=()=>{
    const offset=headerHeight();let dest=section.getBoundingClientRect().top+scrollY-offset;
    if(id==='contato'&&!anchor.closest('.nav')){const form=document.getElementById('briefing');if(form){const s=section.getBoundingClientRect(),f=form.getBoundingClientRect();if(f.bottom-s.top>innerHeight-offset-8)dest=f.top+scrollY-offset-9}}
    return Math.max(0,Math.min(root.scrollHeight-innerHeight,dest));
   };
   raf=requestAnimationFrame(()=>{const distance=Math.abs(target()-scrollY);move(target,Math.min(1220,Math.max(860,800+Math.sqrt(distance)*4.2)))});
  };
  const key=(e:KeyboardEvent)=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))stop()};
  document.addEventListener('click',go);addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',stop,{passive:true});addEventListener('keydown',key);addEventListener('scroll',onScroll,{passive:true});
  return()=>{stop();delete root.dataset.softChapters;fine.removeEventListener('change',refresh);document.removeEventListener('click',go);removeEventListener('wheel',stop);removeEventListener('touchstart',stop);removeEventListener('keydown',key);removeEventListener('scroll',onScroll)}
 },[reduced]);
 const progressRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{let frame=0;const update=()=>{frame=0;const total=document.documentElement.scrollHeight-innerHeight;progressRef.current?.style.setProperty('--reading-progress',String(total>0?Math.min(1,Math.max(0,scrollY/total)):0))};const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};const observer=new ResizeObserver(schedule);observer.observe(document.body);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();return()=>{observer.disconnect();removeEventListener('scroll',schedule);removeEventListener('resize',schedule);cancelAnimationFrame(frame)}},[]);
 const text=(str:string,cls:string)=><span className={cls}>{str}</span>;

 return <IconStyleContext.Provider value={iconStyle}>{!reduced&&!intro&&<Suspense fallback={null}><CursorAtmosphere enabled theme={theme}/></Suspense>}<div className="reading-rail" aria-hidden="true" ref={progressRef}><i/></div><a className="skip" href="#projetos">Ir para projetos</a><header className="site-header" ref={headerRef}><a href="#inicio" className="brand" aria-label="Miguel Melo — início"><Mark theme={theme}/><span>Miguel Melo<small>TECNOLOGIA · CRIAÇÃO</small></span></a><nav id="primary-navigation" aria-label="Navegação principal" inert={compactNav&&!menu} className={menu?'nav opened':'nav'}>{sections.map(([id,label])=><a key={id} onClick={()=>setMenu(false)} href={'#'+id} aria-current={active===id?'location':undefined} className={active===id?'current':''}><span>{label}</span><ChevronRight className='mobile-nav-chevron' size={17} aria-hidden='true'/></a>)}<a href='/artigos/' onClick={()=>setMenu(false)}><span>Artigos</span><ChevronRight className='mobile-nav-chevron' size={17} aria-hidden='true'/></a><a className='mobile-nav-cta' href='#contato' onClick={()=>setMenu(false)}><CtaContent label='Iniciar projeto' compact/></a></nav><div className="header-actions"><button type="button" className="icon-btn icon-style-button" aria-pressed={iconStyle==="volume"} aria-label={iconStyle==="volume"?"Usar ícones lineares":"Usar ícones volumétricos"} title={iconStyle==="volume"?"Ícones volumétricos — clique para alternar":"Ícones lineares — clique para alternar"} onClick={changeIcons}><VisualIcon name="layers" size={21}/></button><button className="icon-btn theme-button" aria-label={theme==='dark'?'Ativar tema claro':'Ativar tema escuro'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button><a className="header-cta cta-action cta-compact cta-ring" href="#contato"><CtaContent label="Iniciar projeto" compact/></a><button ref={menuButtonRef} type="button" className="icon-btn menu-btn" aria-controls="primary-navigation" aria-label={menu?'Fechar menu':'Abrir menu'} aria-expanded={menu} onClick={()=>setMenu(v=>!v)}><span className='menu-glyph' aria-hidden='true'><i/><i/></span></button></div></header>
 <main className={intro?'intro-in-progress':'intro-ready'}>
 <section id="inicio" className="chapter-home snap-panel"><div className="hero-bg" aria-hidden="true">{shader&&!reduced&&!intro&&<Suspense fallback={null}><LightRays raysOrigin="top-right" raysColor={theme==='dark'?'#e67346':'#b65d36'} raysSpeed={.22} intensity={.67} lightSpread={1.55} rayLength={1.24} rayDensity={.95} raySharpness={.25} glow={.45} haze={.32} noiseAmount={.035} followMouse={true} mouseInfluence={.15} lightMode={theme==='light'} maxDevicePixelRatio={1.25} opacity={.65}/></Suspense>}</div><div className="hero section-shell hero-v05"><div className="hero-copy">
 <div className="hero-meta"><span className="live-dot"/><span>PORTFÓLIO / 2027</span><span className="divider"/><VisualIcon name="pin" size={14}/> GOIÂNIA, GO</div><p className="hero-kicker">Olá, eu sou Miguel Melo.</p>
 <h1 aria-label="Desafios reais. Soluções com propósito.">{text('Desafios reais.','hero-line')}{text('Soluções com','hero-line')}{text('propósito.','hero-line accent')}</h1>
 <p className="hero-description">Sites, sistemas, automações, identidades e experiências digitais. Construo com você, da primeira ideia à solução que faz sentido.</p>
 <ClickSpark sparkColor={['#e67346','#d4b99b']} sparkCount={9} sparkRadius={27} sparkSize={11} shape="streak" ring glow={.55} duration={450} disabled={reduced}><div className="hero-actions"><Magnet padding={34} maxOffset={7} magnetStrength={4} disabled={reduced}><a href="#contato" className="btn primary hero-cta cta-ring"><span><small>VAMOS CONSTRUIR JUNTOS</small><b>Conte-me seu problema</b></span><span className="cta-arrow"><ArrowUpRight size={22}/></span></a></Magnet><a href="#projetos" className="btn secondary">Ver meu trabalho <ArrowDown size={17}/></a></div></ClickSpark>
 </div><GuaraHero theme={theme} motion={!reduced} introActive={intro}/></div>
 <div className="ribbon" role="group" aria-label="Áreas de atuação"><span className="ribbon-label">EM MOVIMENTO</span><LogoLoop logos={[{node:<span><VisualIcon name="code" size={24} variant="ribbon"/> ENGENHARIA DE SOFTWARE</span>},{node:<span><VisualIcon name="graduation" size={24} variant="ribbon"/> EDUCAÇÃO</span>},{node:<span><VisualIcon name="flask" size={24} variant="ribbon"/> PESQUISA</span>},{node:<span><VisualIcon name="layers" size={24} variant="ribbon"/> DESIGN</span>},{node:<span><VisualIcon name="spark" size={24} variant="ribbon"/> INTELIGÊNCIA ARTIFICIAL</span>}]} speed={reduced?0:32} gap={48} logoHeight={27} pauseOnHover hoverSpeed={6} fadeOut fadeOutColor={theme==='dark'?'#1b1c19':'#edf0e5'} ariaLabel="Áreas de atuação e interesse"/></div></section>
 <Suspense fallback={<section aria-busy="true" aria-label="Carregando conteúdo do portfólio"/>}><PortfolioBody theme={theme} reduced={reduced} onReady={bodyReadyCallback}/></Suspense>
 </main><Suspense fallback={null}><Footer theme={theme} reduced={reduced} replay={()=>{if(reduced)return;window.scrollTo({top:0,behavior:'instant'});setIntro(true)}}/></Suspense>
 {intro&&<LogoIntro theme={theme} onEnd={done}/>}
 </IconStyleContext.Provider>;
}
export default App;

