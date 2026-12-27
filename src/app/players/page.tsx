import Link from 'next/link';
import { Portrait } from '@/components/players/Portrait';
import { getPlayersWithLiveRankings } from '@/lib/data';
import { createSeoMetadata } from '@/lib/seo';
import { PlayerList } from '@/components/players/PlayerList';

export const metadata = createSeoMetadata({
  title: 'WTA 球员排名与资料 | AceTrip',
  description: '查看 WTA 女子网球球员排名、积分、国籍、头像与详细资料，持续追踪全球顶尖球员动态。',
  path: '/players',
});

export default async function PlayersPage() {
  const players = await getPlayersWithLiveRankings();
  return (
    <div className="directory container-tight page-heading">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-serif)" }}>球员排名</h1>
      </div>
      <div className="podium">
        {players.slice(0,3).map((player,index) => <Link key={player.id} href={'/players/'+player.id}>
          <span>0{index+1}</span><Portrait player={player} index={index}/>
          <strong>{player.nameCn || player.lastName}</strong><small>{player.points.toLocaleString('en-US')} pts</small>
        </Link>)}
      </div>
      <div className="pb-12">
        <PlayerList players={players} />
      </div>
    </div>
  );
}
