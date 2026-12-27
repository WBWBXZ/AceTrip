'use client';
import { useRouter } from 'next/navigation';
export default function Picker({year,id,events}:{year:number;id:string;events:{id:string;label:string}[]}) {
  const router=useRouter();
  const index=events.findIndex(t=>t.id===id);
  function choose(i:number){router.push('/draws?season='+year+'&event='+encodeURIComponent(events[i].id))}
  return <div className="draw-picker">
    <select aria-label="赛季" value={year} onChange={e=>router.push('/draws?season='+e.target.value)}>
      {[2027,2026].map(y=><option key={y} value={y}>{y} 赛季</option>)}
    </select>
    <button aria-label="上一站" disabled={!index} onClick={()=>choose(index-1)}>‹</button>
    <select aria-label="赛事" value={index} onChange={e=>choose(Number(e.target.value))}>
      {events.map((t,i)=><option key={t.id} value={i}>{t.label}</option>)}
    </select>
    <button aria-label="下一站" disabled={index===events.length-1} onClick={()=>choose(index+1)}>›</button>
  </div>
}
