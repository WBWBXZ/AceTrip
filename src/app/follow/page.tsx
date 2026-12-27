import { FollowPageClient } from '@/components/map/FollowPageClient';
import { getAllPlayers, getAllTournaments } from '@/lib/data';

export const metadata = {
  title: '追踪球员 | AceTrip',
  description: '追踪你喜爱的 WTA 球员在全球的参赛路线',
};

export default function FollowPage() {
  const players = getAllPlayers();
  const tournaments = getAllTournaments();

  return (
    <div className="animate-fade-in">
      <div className="container-tight page-heading">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-serif)" }}>我的关注</h1>

      </div>
      <FollowPageClient players={players} tournaments={tournaments} />
    </div>
  );
}
