import {Check} from 'lucide-react';
export type BriefPhase='idle'|'preparing'|'ready';
export default function BriefFoldButton({phase}:{phase:BriefPhase}){
 const preparing=phase==='preparing';
 return <button type="submit" className="btn primary cta-action brief-fold-button" data-phase={phase} aria-busy={preparing} disabled={preparing||phase==='ready'}>
  <span className="cta-copy"><b>{phase==='ready'?'Briefing pronto para revisar':preparing?'Preparando briefing…':'Preparar briefing'}</b></span>
  <span className="cta-arrow brief-fold-tile" aria-hidden="true">
   <svg className="brief-fold-svg" viewBox="0 0 32 32" width="26" height="26" fill="none">
    <g className="brief-sheet"><path d="M10 5h11l5 5v17H10a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M21 5v5h5M12 14h9M12 18h7M12 22h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g className="brief-plane">
      <path className="brief-wing-back" d="m3 14 26-10-10 25-5-10Z" fill="currentColor" opacity=".65"/>
      <path className="brief-wing-front" d="m3 14 26-10-15 15Z" fill="currentColor"/>
      <path d="m14 19 15-15-10 25-5-10Z" fill="currentColor" opacity=".85"/>
      <path d="M14 19 29 4" stroke="var(--accent-ink)" strokeWidth="1.15" strokeLinecap="round" opacity=".65"/>
    </g>
    <path className="brief-trail" d="M4 25l6-6M3 20l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
   </svg>
   <Check className="brief-ready-check" size={20} strokeWidth={2.7}/>
  </span>
 </button>;
}
