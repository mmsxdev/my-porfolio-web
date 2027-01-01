import {useEffect,useRef} from 'react';

type Point={x:number;y:number};
type Arc={points:Point[];lengths:number[];total:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const fract=(v:number)=>v-Math.floor(v);
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const CARD='.project-card,.service-card,.research-card-v06,.showroom,.guara-hero-v05,.story-quote,.journey-v05,.contact-panel,.brief-form,.footer-action';
function arcFrom(points:Point[]):Arc{
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]));return{points,lengths,total:lengths.at(-1)||1};
}
function sample(a:Arc,d:number,wrap=false):Point{
 if(wrap)d=((d%a.total)+a.total)%a.total;else d=clamp(d,0,a.total);
 let lo=0,hi=a.lengths.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(a.lengths[mid]<=d)lo=mid;else hi=mid}
 const p=a.points[lo],q=a.points[hi]||p,t=(d-a.lengths[lo])/Math.max(.001,(a.lengths[hi]??d)-a.lengths[lo]);return{x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t)};
}
// Resample by arc length and smooth the inflection points with repeated corner cutting.
 // The endpoint stays attached to the moving head; the rest is a continuous rounded spline.
function curvedArc(points:Point[],spacing:number):Arc{
 const raw=arcFrom(points);
 if(points.length<3||raw.total<28)return raw;
 const steps=clamp(Math.ceil(raw.total/spacing),2,65);
 let curve=Array.from({length:steps+1},(_,i)=>sample(raw,raw.total*i/steps));
 for(let pass=0;pass<3;pass++){
  const next:Point[]=[curve[0]];
  for(let i=0;i<curve.length-1;i++){const a=curve[i],b=curve[i+1];next.push({x:lerp(a.x,b.x,.25),y:lerp(a.y,b.y,.25)},{x:lerp(a.x,b.x,.75),y:lerp(a.y,b.y,.75)})}
  next.push(curve.at(-1)!);curve=next;
 }
 return arcFrom(curve);
}
function around(rect:DOMRect):Arc{
 const gap=9,r=clamp(Math.min(rect.width,rect.height)*.067,14,29),l=rect.left-gap,t=rect.top-gap,b=rect.bottom+gap,rr=rect.right+gap;
 const corners=[[rr-r,t+r,-Math.PI/2],[rr-r,b-r,0],[l+r,b-r,Math.PI/2],[l+r,t+r,Math.PI]];
 const pp:Point[]=[];for(const [x,y,a] of corners)for(let i=0;i<=10;i++){const ang=a+i*Math.PI/20;pp.push({x:x+Math.cos(ang)*r,y:y+Math.sin(ang)*r})}pp.push(pp[0]);return arcFrom(pp)
}
function phaseNear(a:Arc,p:Point){
 let best=0,bestD=Infinity;for(let i=0;i<100;i++){const d=a.total*i/100;const v=dist(sample(a,d,true),p);if(v<bestD){bestD=v;best=d/a.total}}return best
}
export default function CursorAtmosphere({enabled,theme}:{enabled:boolean;theme:'dark'|'light'}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas||!enabled||!matchMedia('(pointer:fine) and (min-width:850px)').matches)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const dark=theme==='dark',rgb=dark?'245,160,105':'177,83,44';
  let w=0,h=0,frame=0,last=0,fade=0,entered=false,dirty=true,card:Element|null=null,shape:Arc|null=null,phase=0,desiredPhase=0,orbitSpeed=0,orbiting=false,trailLimit=760,lastScroll=scrollY,lastMovement=0;
  let mouse={x:0,y:0},head={x:0,y:0},headVelocity={x:0,y:0},trail:Point[]=[];
  let release:{from:Point;tangent:Point;at:number;hold:number}|null=null,mix=0;
  const grains=Array.from({length:900},(_,i)=>({t:(i+.5)/530,y:0,x:0,seed:fract(Math.sin(i*38.17+5)*14615.963),r:.42+fract(Math.sin(i*33.1)*16423.13)*.69}));
  const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const resize=()=>{w=innerWidth;h=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;if(entered)queue()};
  const pick=()=>{
   if(!entered||document.querySelector('.case-modal[open]')){card=null;shape=null;return}
   const hit=document.elementFromPoint(mouse.x,mouse.y);let target=hit?.closest(CARD)||null;
   if(!target){const section=hit?.closest('section,.showcase,.footer-v06');let nearest=112;for(const el of section?.querySelectorAll(CARD)||[]){const r=el.getBoundingClientRect();if(r.bottom<85||r.top>h||r.width<100)continue;const d=Math.hypot(Math.max(r.left-mouse.x,0,mouse.x-r.right),Math.max(r.top-mouse.y,0,mouse.y-r.bottom));if(d<nearest){nearest=d;target=el}}}
   if(target){const r=target.getBoundingClientRect();if(r.width<110||r.height<65||r.bottom<65||r.top>h)target=null}
   // Leave an existing orbit along its tangent, instead of snapping the head to the mouse.
   if(card&&shape&&target!==card&&!release){
    const a=sample(shape,phase*shape.total,true),b=sample(shape,phase*shape.total+25,true);
    const d=Math.hypot(b.x-a.x,b.y-a.y)||1;
    release={from:{...head},tangent:{x:(b.x-a.x)/d,y:(b.y-a.y)/d},at:performance.now(),hold:trailLimit};
   }
   if(target){const next=around(target.getBoundingClientRect());desiredPhase=phaseNear(next,mouse);if(target!==card||!shape){phase=phaseNear(next,head);orbiting=false;orbitSpeed=0}shape=next}else{shape=null;orbiting=false;orbitSpeed=0}
   card=target;canvas.dataset.mode=target?'contour':'trail';canvas.dataset.target=target?Array.from(target.classList).find(c=>CARD.split(',').includes('.'+c))||'component':'none';
  };
  const draw=(now:number)=>{
   frame=0;if(!w||!h)return;
   const dt=Math.min(65,last?now-last:32);last=now;
   if(dirty){pick();dirty=false}
   const awake=entered&&(!!shape||now-lastMovement<1750);
   fade=lerp(fade,awake?1:0,1-Math.exp(-dt/(awake?180:560)));
   ctx.clearRect(0,0,w,h);
   if(!awake&&fade<.007){fade=0;last=0;canvas.dataset.active='false';canvas.dataset.mode='idle';return}
   canvas.dataset.active='true';
   // The head follows one continuous trajectory. A new contour cannot teleport the tail.
   let aim=mouse;
   if(shape){
    if(!orbiting){
      aim=sample(shape,phase*shape.total,true);
      if(dist(head,aim)<13&&!release)orbiting=true;
    }
    if(orbiting){
      orbitSpeed=lerp(orbitSpeed,Math.min(780,Math.max(350,shape.total/2.8)),1-Math.exp(-dt/360));
      phase=fract(phase+1+orbitSpeed*dt/(1000*shape.total));
      aim=sample(shape,phase*shape.total,true);
    }
   }
   // Departure is a moving cubic, using the old contour tangent as its first control.
   // The target can continue moving without replacing the historical tail.
   const departing=release;
   if(departing){
    const t=clamp((now-departing.at)/900,0,1),k=t*t*(3-2*t),u=1-k;
    const d=dist(departing.from,aim),reach=clamp(d*.40,45,155);
    const p1={x:departing.from.x+departing.tangent.x*reach,y:departing.from.y+departing.tangent.y*reach};
    const p2={x:lerp(departing.from.x,aim.x,.76),y:lerp(departing.from.y,aim.y,.76)};
    aim={x:u*u*u*departing.from.x+3*u*u*k*p1.x+3*u*k*k*p2.x+k*k*k*aim.x,y:u*u*u*departing.from.y+3*u*u*k*p1.y+3*u*k*k*p2.y+k*k*k*aim.y};
    if(t>=1)release=null;
   }
   // Critically damped solution: continuous velocity and no overshoot when the pointer turns.
   const seconds=dt/1000,omega=departing?17:shape?(orbiting?25:10):8.6;
   const decay=Math.exp(-omega*seconds);
   for(const axis of ['x','y'] as const){
    const displacement=head[axis]-aim[axis],v=headVelocity[axis],tangent=v+omega*displacement;
    head[axis]=aim[axis]+(displacement+tangent*seconds)*decay;
    headVelocity[axis]=(v-omega*tangent*seconds)*decay;
   }
   mix=lerp(mix,shape?1:0,1-Math.exp(-dt/520));
   const aimLimit=shape?clamp(shape.total*1.01,760,2200):900;
   const holdLimit=departing?Math.max(aimLimit,departing.hold):aimLimit;
   trailLimit=lerp(trailLimit,holdLimit,1-Math.exp(-dt/(shape?640:1200)));
   canvas.dataset.departing=departing?'true':'false';
   if(!trail.length)trail.push({...head});
   if(dist(trail[0],head)>2.2){
     const previous=trail[0],d=dist(head,previous),steps=Math.min(18,Math.max(1,Math.ceil(d/7)));
     for(let i=1;i<=steps;i++)trail.unshift({x:lerp(previous.x,head.x,i/steps),y:lerp(previous.y,head.y,i/steps)});
   }
   if(trail.length>320)trail.length=320;
   let sum=0;for(let i=1;i<trail.length;i++){sum+=dist(trail[i-1],trail[i]);if(sum>trailLimit){trail.length=i+1;break}}
   const pts=[{...head},...trail];if(pts.length<2||sum<5)pts.push({x:head.x-9,y:head.y+5});
   const arc=curvedArc(pts,lerp(79,25,mix)),length=Math.min(arc.total,trailLimit),origin=head;
   canvas.dataset.trailLength=length.toFixed(0);canvas.dataset.headX=head.x.toFixed(1);canvas.dataset.headY=head.y.toFixed(1);
   canvas.dataset.phase=departing?'departing':shape?(orbiting?'orbit':'approach'):'free';
   // One restrained glow under a dense, filament-like stream.
   const glow=ctx.createRadialGradient(origin.x,origin.y,0,origin.x,origin.y,125);glow.addColorStop(0,'rgba('+rgb+','+(fade*(dark?.075:.045))+')');glow.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=glow;ctx.fillRect(origin.x-125,origin.y-125,250,250);
   const batches=Array.from({length:8},()=>[] as {x:number;y:number;r:number}[]);
   const count=Math.min(grains.length,Math.max(18,Math.ceil(length*.71)));
   for(let i=0;i<count;i++){const p=grains[i],t=(i+.5)/count;const along=Math.pow(t,1.27),pos=along*length;
    const pt=sample(arc,pos),next=sample(arc,pos+3);const dx=next.x-pt.x,dy=next.y-pt.y,n=Math.hypot(dx,dy)||1;
    const spread=(p.seed-.5)*lerp(13,9,mix)+Math.sin(now*.0015+p.seed*21+t*14)*2.2;
    const x=pt.x-dy/n*spread,y=pt.y+dx/n*spread;
    const alpha=lerp(.04,.11,mix)+Math.pow(1-t,1.42)*.83;const band=clamp(Math.floor(alpha*(.45+.55*p.seed)*8),0,7);
    batches[band].push({x,y,r:p.r});
   }
   for(let i=0;i<batches.length;i++){ctx.beginPath();for(const p of batches[i]){if(p.y<65||p.y>h+8||p.x<-8||p.x>w+8)continue;ctx.moveTo(p.x+p.r,p.y);ctx.arc(p.x,p.y,p.r,0,Math.PI*2)}ctx.fillStyle='rgba('+rgb+','+(fade*(i+1)/8*(dark?.8:.72))+')';ctx.fill()}
   ctx.beginPath();ctx.arc(origin.x,origin.y,2,0,Math.PI*2);ctx.fillStyle='rgba('+rgb+','+(fade*.92)+')';if(origin.y>=70)ctx.fill();
   queue();
  };
  const move=(e:PointerEvent)=>{if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;if(!entered&&fade===0){head={x:e.clientX,y:e.clientY};headVelocity={x:0,y:0};trail=[];for(const p of grains){p.x=head.x;p.y=head.y}}mouse={x:e.clientX,y:e.clientY};lastMovement=performance.now();entered=true;dirty=true;queue()};
  const scroll=()=>{const dy=scrollY-lastScroll;lastScroll=scrollY;if(!entered)return;for(const p of trail)p.y-=dy;head.y-=dy;if(release)release.from.y-=dy;dirty=true;lastMovement=performance.now();queue()};
  const leave=()=>{entered=false;shape=null;card=null;release=null;dirty=true;queue()};
  const visibility=()=>{if(document.hidden){entered=false;shape=null;card=null;release=null;fade=0;cancelAnimationFrame(frame);frame=0;last=0;ctx.clearRect(0,0,w,h);canvas.dataset.active='false'}};
  resize();addEventListener('resize',resize,{passive:true});addEventListener('pointermove',move,{passive:true});addEventListener('scroll',scroll,{passive:true});document.documentElement.addEventListener('pointerleave',leave);addEventListener('blur',leave);document.addEventListener('visibilitychange',visibility);
  return()=>{cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h);canvas.dataset.active='false';removeEventListener('resize',resize);removeEventListener('pointermove',move);removeEventListener('scroll',scroll);document.documentElement.removeEventListener('pointerleave',leave);removeEventListener('blur',leave);document.removeEventListener('visibilitychange',visibility)};
 },[enabled,theme]);
 return <canvas ref={ref} className="cursor-atmosphere" aria-hidden="true" data-active="false" data-mode="idle"/>;
}



