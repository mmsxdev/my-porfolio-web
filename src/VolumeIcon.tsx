import {createContext,useContext,useId} from 'react';
import {Code2,Palette,BookOpen,GraduationCap,FlaskConical,Layers3,Sparkles,Network,Boxes,Monitor,ScanLine,MapPin,Mail,MessageCircle,Instagram,Github,Linkedin,Globe,CheckCircle2} from 'lucide-react';
export type IconStyle='volume'|'line';
export const IconStyleContext=createContext<IconStyle>('volume');
const glyphs={code:Code2,palette:Palette,book:BookOpen,graduation:GraduationCap,flask:FlaskConical,layers:Layers3,spark:Sparkles,network:Network,boxes:Boxes,monitor:Monitor,scan:ScanLine,pin:MapPin,mail:Mail,message:MessageCircle,instagram:Instagram,github:Github,linkedin:Linkedin,globe:Globe,check:CheckCircle2};
type Name=keyof typeof glyphs;
const rendered:Partial<Record<Name,string>>={
 code:'computer',monitor:'computer',palette:'color-palette',book:'notebook',graduation:'medal',
 flask:'lab',layers:'copy',spark:'star',network:'link',boxes:'cube',scan:'zoom',
 pin:'map-pin',mail:'mail',message:'chat-bubble',check:'tick',globe:'fluent-globe'
};
const ribbonAssets:Partial<Record<Name,string>>={code:'fluent-laptop',graduation:'fluent-graduation_cap',flask:'fluent-microscope',layers:'color-palette',spark:'fluent-brain'};
export function VisualIcon({name,size=24,variant}:{name:Name;size?:number;variant?:'ribbon'}){
 const mode=useContext(IconStyleContext),id=useId().replace(/:/g,'');
 const Line=glyphs[name];if(mode==='line')return <Line width={size} height={size} aria-hidden="true"/>;
 const asset=(variant==='ribbon'?ribbonAssets[name]:undefined)??rendered[name];
 // The brand glyphs remain vectors to preserve recognition at small sizes.
 if(asset)return <img className="volume-icon volume-render" data-volume-icon={name} src={'/icons/guara-v14/'+asset+'.webp'} width={size} height={size} alt="" aria-hidden="true" draggable={false} decoding="async"/>;
 const metal='url(#'+id+'-metal)',light='url(#'+id+'-light)',deep='url(#'+id+'-deep)',screen='url(#'+id+'-screen)';
 const ink='#46271e',highlight='#ffe2bf',side='#9a4a28';
 const shape=(()=>{
 switch(name){
 case 'code':case 'monitor':return <><rect x="3" y="6" width="26" height="19" rx="4" fill={deep}/><rect x="3" y="3" width="26" height="19" rx="4" fill={metal} stroke={highlight} strokeWidth=".55"/><rect x="5.5" y="5.5" width="21" height="13.7" rx="2" fill={screen}/><path d="M13 22h6v5h5v2H8v-2h5z" fill={deep}/><path d="M12 9 9 12l3 3m8-6 3 3-3 3m-3-7-2 8" fill="none" stroke={highlight} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></>;
 case 'palette':return <><path d="M28 16c0 8-6 13-13 13S3 23 3 16 9 4 17 4c7 0 12 4 12 10 0 3-3 4-6 4-2 0-4 1-3 3 0 2 4 2 4 0" fill={deep}/><path d="M28 13c0 8-8 6-8 9 0 1.6 2 2.5 1 4-1 1.6-4 2-6 2C7 28 3 22 3 15 3 7 9 3 17 3c6 0 11 4 11 10Z" fill={metal} stroke={highlight} strokeWidth=".6"/><circle cx="9" cy="14" r="2.5" fill="#663e2b"/><circle cx="13" cy="8.5" r="2.5" fill="#f7e1bd"/><circle cx="20" cy="8.5" r="2.5" fill="#ba6139"/><circle cx="24" cy="14" r="2.4" fill="#873f2e"/><circle cx="11" cy="21" r="3" fill={ink}/></>;
 case 'book':return <><path d="M16 9C10 5 5 6 2.5 8v19c5-2 9-1 13.5 2 4.5-3 8.5-4 13.5-2V8C27 6 22 5 16 9Z" fill={deep}/><path d="M16 7C11 3 5 4 3 6v19c4-2 8-1 13 2 5-3 9-4 13-2V6c-2-2-8-3-13 1Z" fill={metal} stroke={highlight} strokeWidth=".5"/><path d="M16 7v20L4 24V6c5-2 9 0 12 1Z" fill={light} opacity=".42"/><path d="M16 8v16M7 11l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1" stroke={ink} strokeWidth="1.35" strokeLinecap="round" opacity=".8"/></>;
 case 'graduation':return <><path d="m8 15 8-4 8 4v9c-5 5-11 5-16 0Z" fill={deep}/><path d="m2 12 14-7 14 7v3l-14 7-14-7z" fill={deep}/><path d="m2 11 14-7 14 7-14 7z" fill={metal} stroke={highlight} strokeWidth=".5"/><path d="m28 12 0 10m0-1.5-1 5h2Z" fill={light} stroke={highlight} strokeWidth="1.2" strokeLinecap="round"/></>;
 case 'flask':return <><path d="M12 4h8v9l8 12c1 2-1 4-3 4H7c-3 0-4-2-3-4l8-12z" fill={deep}/><path d="M12 3h8v9l8 12c1 2-1 3-3 3H7c-3 0-4-2-3-3l8-12Z" fill={metal} stroke={highlight} strokeWidth=".6"/><path d="M8.5 19c5-4 9 4 15-1l4 6c.5 1-.5 2-2 2H7c-1 0-2-1-1-2z" fill={screen}/><rect x="10" y="2" width="12" height="4" rx="2" fill={light}/><circle cx="15" cy="21" r="1.5" fill={highlight}/><circle cx="21" cy="23" r="1" fill={highlight}/></>;
 case 'layers':case 'boxes':return <>{[20,13,6].map((y,i)=><g key={y}><path d={`m3 ${y} 13-6 13 6v3l-13 7-13-7Z`} fill={deep}/><path d={`m3 ${y} 13-6 13 6-13 7Z`} fill={i===2?light:metal} stroke={highlight} strokeWidth=".45"/></g>)}</>;
 case 'spark':return <><path d="m14 5 4 10 10 4-10 4-4 9-4-9-10-4 10-4z" fill={deep} transform="translate(1 -2) scale(.96)"/><path d="m14 2 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={metal} stroke={highlight} strokeWidth=".6"/><path d="M25 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={light}/></>;
 case 'network':return <><path d="M8 8l8 8 9-8M16 16 7 25m9-9 9 9" stroke={deep} strokeWidth="5" strokeLinecap="round"/><path d="M8 7l8 8 9-8M16 15 7 23m9-8 9 8" stroke={metal} strokeWidth="3" strokeLinecap="round"/>{[[7,6],[25,6],[16,15],[7,25],[25,25]].map(([x,y])=><g key={x+':'+y}><circle cx={x} cy={y+1.5} r="4.6" fill={deep}/><circle cx={x} cy={y} r="4.3" fill={light} stroke={highlight} strokeWidth=".45"/></g>)}</>;
 case 'mail':return <><rect x="3" y="8" width="26" height="19" rx="4" fill={deep}/><rect x="3" y="5" width="26" height="19" rx="4" fill={metal} stroke={highlight} strokeWidth=".6"/><path d="m4 8 12 9L28 8M4 21l8-7m16 7-8-7" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round"/></>;
 case 'message':return <><path d="M5 6h22v20H13l-6 4 1-5H5Z" fill={deep}/><path d="M3 9a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H13l-7 4 1-5a6 6 0 0 1-4-5Z" fill={metal} stroke={highlight} strokeWidth=".65"/>{[10,16,22].map(x=><circle key={x} cx={x} cy="14" r="1.8" fill={ink}/>)}</>;
 case 'pin':return <><path d="M16 3c7 0 12 5 12 12 0 6-6 11-12 16C10 26 4 21 4 15 4 8 9 3 16 3Z" fill={deep}/><path d="M16 1c7 0 12 5 12 12 0 6-6 11-12 16C10 24 4 19 4 13 4 6 9 1 16 1Z" fill={metal} stroke={highlight} strokeWidth=".65"/><circle cx="16" cy="13" r="4.5" fill={ink}/></>;
 case 'check':return <><circle cx="16" cy="18" r="12" fill={deep}/><circle cx="16" cy="15.5" r="12" fill={metal} stroke={highlight} strokeWidth=".5"/><path d="m9 15 5 5 9-10" stroke={ink} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>;
 default:return <><rect x="3" y="5" width="26" height="25" rx="8" fill={deep}/><rect x="3" y="2" width="26" height="25" rx="8" fill={metal} stroke={highlight} strokeWidth=".6"/><svg x="6.5" y="5.5" width="19" height="19" viewBox="0 0 24 24"><Line size={24} color={ink} strokeWidth={2} /></svg></>;
 }
 })();
 return <svg className="volume-icon" data-volume-icon={name} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false"><defs><linearGradient id={id+'-metal'} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#ffe1b8"/><stop offset=".48" stopColor="#e89260"/><stop offset="1" stopColor="#b05431"/></linearGradient><linearGradient id={id+'-light'} x1="0" y1="0" x2=".6" y2="1"><stop stopColor="#fff0cf"/><stop offset="1" stopColor="#de8a55"/></linearGradient><linearGradient id={id+'-deep'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a65e3d"/><stop offset="1" stopColor="#5c2c22"/></linearGradient><linearGradient id={id+'-screen'} x2=".75" y2="1"><stop stopColor="#574139"/><stop offset="1" stopColor="#231c19"/></linearGradient></defs>{shape}</svg>;
}
