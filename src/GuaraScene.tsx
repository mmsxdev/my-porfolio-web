
import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export default function GuaraScene({theme,onReady,onFallback,spin,animate}:{theme:'light'|'dark';onReady:()=>void;onFallback:()=>void;spin:number;animate:boolean}){
 const host=useRef<HTMLDivElement>(null),palette=useRef(theme),spinRef=useRef(spin),animateRef=useRef(animate),wake=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>{spinRef.current=spin},[spin]);
 useEffect(()=>{animateRef.current=animate;wake.current?.()},[animate]);
 useEffect(()=>{palette.current=theme},[theme]);
 useEffect(()=>{
   const el=host.current;if(!el)return;
   let renderer:THREE.WebGLRenderer|undefined,env:THREE.WebGLRenderTarget|undefined,pmrem:THREE.PMREMGenerator|undefined;
   let model:THREE.Object3D|undefined,disposed=false,active=true,frame=0,prepared=false;
   const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2.2,2.2,2.2,-2.2,.1,40);
   camera.position.set(.55,.18,8);camera.lookAt(0,0,0);
   const group=new THREE.Group();scene.add(group);
   const light=(color:number,power:number,position:[number,number,number])=>{const x=new THREE.DirectionalLight(color,power);x.position.set(...position);scene.add(x);return x};
   scene.add(new THREE.HemisphereLight(0xffead1,0x352822,.85));
   const key=light(0xffe6d8,1.65,[-4,4,5]),fill=light(0xe6efff,.85,[4,1,3]);light(0xff8b4c,1.9,[0,3,-4]);
   try{
     renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
     renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
     renderer.toneMappingExposure=.88;
     renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.setAttribute('data-guara-webgl','true');
     el.appendChild(renderer.domElement);
     pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();
     env=pmrem.fromScene(room,.035);scene.environment=env.texture;room.dispose();scene.environmentIntensity=.58;
   }catch{renderer?.dispose();onFallback();return;}
   const gl=renderer;const applyPalette=()=>{scene.environmentIntensity=palette.current==='light'?.65:.55;key.intensity=palette.current==='light'?1.45:1.65;fill.intensity=palette.current==='light'?.95:.85};applyPalette();
   let x=0,y=0,prev=performance.now(),spinSeen=-1,spinStart=0,spinFrom=0;
   const move=(e:PointerEvent)=>{const r=el.getBoundingClientRect();x=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));y=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2))};
   const leave=()=>{x=0;y=0};
   const render=(now:number)=>{frame=0;if(disposed||!active||!prepared||document.hidden)return;const dt=Math.min(.05,(now-prev)/1000);prev=now;const t=now/1000;
      if(!animateRef.current){group.rotation.set(0,0,0);spinSeen=-1;applyPalette();gl.render(scene,camera);return;}
      const targetX=-y*.16+Math.sin(t*.55)*.022,targetY=.14+x*.32+Math.sin(t*.45)*.055;
      if(spinSeen!==spinRef.current){spinSeen=spinRef.current;spinStart=now;spinFrom=group.rotation.y;}
      const pct=Math.max(0,Math.min(1,(now-spinStart)/2350)),curve=pct*pct*(3-2*pct);
      group.rotation.x=THREE.MathUtils.damp(group.rotation.x,targetX,5,dt);if(pct<1){group.rotation.y=spinFrom+Math.PI*2*curve}else{group.rotation.y=THREE.MathUtils.damp(Math.atan2(Math.sin(group.rotation.y),Math.cos(group.rotation.y)),targetY,5,dt)};
      applyPalette();
      gl.render(scene,camera);frame=requestAnimationFrame(render);
   };
   const start=()=>{if(!frame&&active&&prepared&&!document.hidden&&!disposed){prev=performance.now();frame=requestAnimationFrame(render)}};
   const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0};
   wake.current=()=>{if(disposed||!prepared)return;if(!animateRef.current){stop();group.rotation.set(0,0,0);spinSeen=-1;gl.render(scene,camera)}else start()};
   const resize=()=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const aspect=r.width/r.height;const scale=Math.max(4.28,4.0/aspect);camera.left=-scale*aspect/2;camera.right=scale*aspect/2;camera.top=scale/2;camera.bottom=-scale/2;camera.updateProjectionMatrix();gl.setPixelRatio(Math.min(devicePixelRatio,1.4));gl.setSize(r.width,r.height,false);if(prepared)gl.render(scene,camera)};
   const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)start();else stop()},{threshold:.03});
   observer.observe(el);
   const ro=new ResizeObserver(resize);ro.observe(el);resize();
   const visibility=()=>{if(document.hidden)stop();else start()};
   document.addEventListener('visibilitychange',visibility);
   el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave);
   const lose=(e:Event)=>{e.preventDefault();stop();onFallback()};gl.domElement.addEventListener('webglcontextlost',lose);
   const decoder=new DRACOLoader().setDecoderPath('/brand/v05/draco/').setWorkerLimit(1);
   new GLTFLoader().setDRACOLoader(decoder).load('/brand/v05/guara.glb',g=>{
      if(disposed){g.scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});return}
      model=g.scene;group.add(model);const box=new THREE.Box3().setFromObject(model);model.position.sub(box.getCenter(new THREE.Vector3()));
      prepared=true;resize();gl.render(scene,camera);onReady();start();
   },undefined,()=>{if(!disposed)onFallback()});
   return()=>{disposed=true;wake.current=undefined;stop();observer.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',visibility);el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);gl.domElement.removeEventListener('webglcontextlost',lose);model?.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});decoder.dispose();env?.dispose();pmrem?.dispose();gl.dispose();gl.domElement.remove()};
 },[onReady,onFallback]);
 return <div className="guara-live-surface" ref={host}/>;
}


