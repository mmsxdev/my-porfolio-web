import {ArrowUpRight} from 'lucide-react';
export default function CtaContent({label,compact=false}:{label:string;compact?:boolean}){
 return <><span className="cta-copy"><b>{label}</b></span><span className="cta-arrow" aria-hidden="true"><ArrowUpRight size={compact?16:19}/></span></>;
}
