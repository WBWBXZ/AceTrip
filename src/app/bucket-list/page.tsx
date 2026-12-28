import { PersonalPage } from '@/components/ui/PersonalPage';
import { BucketListClient } from '@/components/tournaments/BucketListClient';
import { getAllTournaments } from '@/lib/data';

export const metadata = {
  title: '我的旅程 | AceTrip',
  description: '我的网球旅程 — 想要亲临现场的赛事',
};

export default function BucketListPage() {
  const tournaments = getAllTournaments();

  return (
    <PersonalPage trip>
      <BucketListClient tournaments={tournaments} />
    </PersonalPage>
  );
}
