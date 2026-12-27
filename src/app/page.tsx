import { Portrait } from '@/components/players/Portrait';
import { latestSeason, getTopPlayersWithLiveRankings, getUpcomingTournaments, getTournamentsWithStatus, formatDateRange } from '@/lib/data';
import { createSeoMetadata } from '@/lib/seo';
import { EventRow } from '@/components/tournaments/EventRow';
import Link from 'next/link';
import { TourMap } from '@/components/ui/TourMap';
import DailyFeed from '@/components/ui/DailyFeed';
export const metadata = createSeoMetadata({
  title: 'AceTrip - WTA 女子网球赛事与球员数据平台',
  description: 'AceTrip 汇集 WTA 女子网球赛事、球员排名、赛程赛果、签表与历史交手数据，帮你追踪喜爱的女子网球球员。',
  path: '/',
});

export default async function HomePage() {
  const topPlayers = await getTopPlayersWithLiveRankings(20);
  const upcoming = getUpcomingTournaments().slice(0, 4);
  const allTournaments = getTournamentsWithStatus().filter(t => t.dateStart.startsWith(String(latestSeason)));
  const recent = allTournaments.filter(t => t.status === 'completed' && t.winner).reverse();
  const events = [...allTournaments.filter(t => t.status === 'ongoing'), ...recent.slice(0, 2), ...upcoming].slice(0, 4);
  const grandSlams = allTournaments.filter(t => t.level === 'GS');
  return (
    <div className="travel-home">
      <section className="container-tight tour-cover">
        <div className="cover-copy">
          <p>WTA TOUR / {latestSeason}</p>
          <h1>Game, Set,<br/> World.</h1>
        </div>
        <TourMap events={grandSlams} />
      </section>
      <nav className="container-tight quick-links" aria-label="常用功能">
        <Link href="/schedule">赛程赛果</Link><Link href="/h2h">交手记录</Link><Link href="/follow">我的关注</Link>
      </nav>
      <section className="container-tight">
        <div className="flex items-center justify-between border-b border-black/15 pb-2">
          <h2 className="text-xl font-semibold text-[var(--tennis-green-dark)] md:text-3xl"><a href="/tournaments">{events.length ? '近期赛事'  : '赛季回顾'}</a></h2>
          <a href="/tournaments" className="py-3 text-sm text-[var(--tennis-green)]">全部赛历 →</a>
        </div>
        <div className="event-sheet">
          {(events.length ? events : allTournaments.slice(-4).reverse()).map(t =>
            <div className="border-b border-black/10" key={t.id}><EventRow event={t} /></div>)}
        </div>
      </section>

      {/* ========== 球员排名 — 横向滑动卡片 ========== */}
      <section className="rank-band">
        <div className="container-tight">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--tennis-green-dark)] md:text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>球员排名</h2>
            <Link href="/players" className="text-sm text-[var(--tennis-green)] hover:underline">全部球员 →</Link>
          </div>

          <div className="portraits">
            {topPlayers.map((player,index) => (
              <Link key={player.id} href={'/players/' + player.id} title={player.displayName}>
                <Portrait player={player} index={index} />
                <strong>{player.rank}. {player.lastName || player.displayName}</strong>

              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="container-tight">
        <h2 className="mb-5">四大满贯</h2>
        <div className="postcards">
          {grandSlams.map(gs => (
            <Link key={gs.id} href={'/tournaments/' + gs.id}>
              <div className={'postcard ' + gs.id.replace(/-\d{4}$/, '')} />
              <strong>{gs.name}</strong>
              <span>{gs.cityCn || gs.city} · {formatDateRange(gs.dateStart, gs.dateEnd)}</span>
            </Link>
          ))}
        </div>
      </section>
      {/* ========== Daily Feed ========== */}
      <DailyFeed />

      <footer className="container-tight py-10 text-sm text-center">Ace Trip · Game, Set, World.</footer>
    </div>
  );
}
