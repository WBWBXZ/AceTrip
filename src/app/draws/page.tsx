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
  return <div className="container-tight page-heading">
    <h1>签表</h1>
    <nav className="flex gap-6 my-5">{[latestSeason,2026].map(y=>
      <a key={y} className={year===y?'underline underline-offset-8':''} href={'?season='+y}>{y} 赛季</a>)}</nav>
    {current?.liveTennisId && <>
      <nav className="draw-stops" aria-label="选择赛事">
        {[current,...events.filter(t=>t!==current)].map(t=>
          <a key={t.id} aria-current={current===t?'page':undefined} href={'?season='+year+'&event='+t.id}>
            {t.dateStart.slice(5).replace('-','.')}　{t.nameCn||t.name}
          </a>)}
      </nav>
      <a className="block mt-6 font-semibold" href={'/tournaments/'+current.id}>{current.nameCn||current.name} ↗</a>
      <DrawViewer key={current.id} year={year} liveTennisId={current.liveTennisId}/>
    </>}
  </div>;
}
