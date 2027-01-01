import {forwardRef,useEffect,useImperativeHandle,useRef} from 'react';
export type FrameSequenceHandle={seek:(p:number)=>void};
type Props={sources:readonly string[];active:boolean};
export default forwardRef<FrameSequenceHandle,Props>(function OfficeFrameSequence({sources,active},ref){
 const canvas=useRef<HTMLCanvasElement>(null);
 const seekRef=useRef<(p:number)=>void>(()=>{});
 const progress=useRef(0);
 useImperativeHandle(ref,()=>({seek:(p)=>{progress.current=p;seekRef.current(p)}}),[]);
 useEffect(()=>{
  const el=canvas.current;if(!el||!active||!sources.length)return;
  const ctx=el.getContext('2d',{alpha:false});if(!ctx)return;
  let dead=false,current=0,desired=progress.current*(sources.length-1),lastDraw=-1,frame=0;
  let queue:number[]=[];const pending=new Map<number,AbortController>(),cache=new Map<number,ImageBitmap>(),failed=new Set<number>();
  let direction=1;
  const trim=()=>{const ordered=[...cache.keys()].sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired));for(const i of ordered.slice(8)){cache.get(i)?.close();cache.delete(i)}el.dataset.cacheSize=String(cache.size)};
  const draw=()=>{
    frame=0;if(dead)return;
    const lo=Math.floor(desired),hi=Math.min(sources.length-1,lo+1),alpha=desired-lo,one=cache.get(lo),two=cache.get(hi);
    if(!one&&!two)return;
    // Keep the last image visible until an adjacent frame is decoded; don't seek a compressed video.
    const base=one||two!;const actual=one?lo:hi;
    if(el.width!==base.width||el.height!==base.height){el.width=base.width;el.height=base.height}
    ctx.globalAlpha=1;ctx.drawImage(base,0,0);
    if(one&&two&&lo!==hi&&alpha>.001){ctx.globalAlpha=alpha;ctx.drawImage(two,0,0);ctx.globalAlpha=1}
    current=one&&two?desired:actual;lastDraw=actual;el.dataset.status='ready';el.dataset.frame=current.toFixed(3);el.dataset.blend=one&&two?alpha.toFixed(3):'0';el.dataset.cacheSize=String(cache.size);
  };
  const paint=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const pump=()=>{if(dead)return;
    while(pending.size<4&&queue.length){const i=queue.shift()!;if(cache.has(i)||pending.has(i)||failed.has(i)||i<0||i>=sources.length)continue;
     const c=new AbortController();pending.set(i,c);
     fetch(sources[i],{signal:c.signal,cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Frame unavailable');return r.blob()}).then(blob=>createImageBitmap(blob)).then(bitmap=>{if(dead){bitmap.close();return}cache.set(i,bitmap);trim();paint()}).catch(e=>{if(!dead&&e?.name!=='AbortError')failed.add(i)}).finally(()=>{pending.delete(i);if(dead)return;pump()})
    }
  };
  const seek=(p:number)=>{
    const next=Math.max(0,Math.min(1,p))*(sources.length-1);direction=next>=desired?1:-1;desired=next;el.dataset.wanted=desired.toFixed(3);
    const i=Math.floor(desired),j=Math.min(sources.length-1,i+1);const unique=new Set<number>([i,j]);
    for(let step=1;step<=4;step++){unique.add(i+direction*step);unique.add(j-direction*step)}
    queue=[...unique].filter(k=>k>=0&&k<sources.length&&!cache.has(k)&&!pending.has(k)&&!failed.has(k));
    // Only abort genuinely distant decode work when the user jumps; never cancel nearby frames.
    for(const [k,c] of pending)if(Math.abs(k-desired)>10)c.abort();
    pump();paint();
  };
  seekRef.current=seek;seek(progress.current);
  return()=>{dead=true;seekRef.current=()=>{};for(const c of pending.values())c.abort();cancelAnimationFrame(frame);for(const bitmap of cache.values())bitmap.close();cache.clear();el.dataset.status='poster'};
 },[sources,active]);
 return <canvas ref={canvas} className="scroll-expand__sequence" aria-hidden="true" data-status="poster" data-frame="0" data-wanted="0"/>;
});

