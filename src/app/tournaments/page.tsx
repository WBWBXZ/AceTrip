import { getTournamentsWithStatus } from '@/lib/data';
import { TournamentGrid } from '@/components/tournaments/TournamentGrid';

export const metadata = {
  title: '赛事 | AceTrip',
  description: 'WTA 巡回赛 — 大满贯、WTA 1000、WTA 500 及年终总决赛',
};

export default async function TournamentsPage({ searchParams }: {
  searchParams: Promise<{ season?: string }>;
}) {
  const season = (await searchParams).season === '2026' ? '2026' : '2027';
  const tournaments = getTournamentsWithStatus().filter(t => t.dateStart.startsWith(season));

  return (
    <div className="animate-fade-in">
      <div className="container-tight page-heading">
        <h1 className="text-2xl font-semibold tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-serif)" }}>赛事日历</h1>
        <nav aria-label="赛季" className="flex items-center gap-2 mb-4">
          {['2027', '2026'].map(y => <a key={y} href={'?season=' + y}
            aria-current={season === y ? 'page' : undefined}
            className={'px-3 py-3 text-sm font-semibold border-b-2 ' + (season === y ? 'border-[var(--tennis-green-dark)] text-[var(--tennis-green-dark)]' : 'border-transparent text-[var(--text-muted)]')}>
            {y} 赛季
          </a>)}
        </nav>
      </div>

      <div className="container-tight calendar-list">
        <TournamentGrid tournaments={tournaments} key={season} />
      </div>
    </div>
  );
}
