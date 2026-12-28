import { PersonalPage } from '@/components/ui/PersonalPage';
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
    <PersonalPage>
      <FollowPageClient players={players} tournaments={tournaments} />
    </PersonalPage>
  );
}
