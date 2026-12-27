import Picker from './Picker';
import { getTournamentsWithStatus, latestSeason } from '@/lib/data';
import { DrawViewer } from '@/components/tournaments/DrawViewer';

export const metadata = { title: '签表 | Ace Trip' };

export default async function Draws({searchParams}: {
  searchParams: Promise<{season?:string; event?:string}>
}) {
  const params = await searchParams;
  const year = params.season === '2026' ? 2026 : latestSeason;
  const events = getTournamentsWithStatus().filter(t => t.liveTennisId && t.dateStart.startsWith(String(year)));
  const current = events.find(t=>t.id===params.event) ?? events.find(t=>t.status!=='completed') ?? events.at(-1);
  if (!current?.liveTennisId) return <p>暂无赛事</p>;
  return <div className="container-tight page-heading draw-page">
    <div className="draw-head">
      <h1>签表</h1>
      <Picker year={year} id={current.id} events={events.map(t=>({
        id:t.id,label:t.dateStart.slice(5).replace('-','.')+'　'+(t.nameCn||t.name)
      }))}/>
      <a href={'/tournaments/'+current.id}>赛事详情 ↗</a>
    </div>
    <DrawViewer key={current.id} year={year} liveTennisId={current.liveTennisId}
      completed={current.status==='completed'} />
  </div>;
}
