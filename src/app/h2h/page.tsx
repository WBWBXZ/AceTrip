import type { Metadata } from 'next';
import { H2HClient, type SelectedPlayer } from '@/components/h2h/H2HClient';
import { getAllPlayers } from '@/lib/data';
import { createSeoMetadata } from '@/lib/seo';

export const metadata: Metadata = createSeoMetadata({
  title: '球员历史交手记录 | AceTrip',
  description: '查询 WTA 球员之间的历史交手记录、胜负关系、胜率与逐场比分，辅助赛前对比分析。',
  path: '/h2h',
});

interface Props {
  searchParams: Promise<{ p1?: string; p2?: string }>;
}

export default async function H2HPage({ searchParams }: Props) {
  const { p1, p2 } = await searchParams;
  const players = getAllPlayers();
  const availablePlayers: SelectedPlayer[] = players
    .filter(player => player.wtaId)
    .sort((a, b) => a.rank - b.rank)
    .map(player => ({
      id: String(player.wtaId),
      name: player.nameCn || player.displayName,
      nameCn: player.nameCn,
      nameEn: player.displayName,
      country: player.country,
      rank: player.rank,
      headshot: player.headshot,
    }));

  function resolvePlayer(id: string | undefined): SelectedPlayer | null {
    if (!id) return null;
    return availablePlayers.find(player => player.id === id)
      ?? (/^\d+$/.test(id) ? { id, name: `球员 ${id}`, nameCn: `球员 ${id}`, nameEn: '' } : null);
  }

  return (
    <main className="animate-fade-in pb-12 md:pb-16">
      <div className="container-tight page-heading"><h1>交手记录</h1></div>
      <div className="container-tight pt-1">
        <H2HClient initialPlayers={[resolvePlayer(p1), resolvePlayer(p2)]} availablePlayers={availablePlayers} />
      </div>
    </main>
  );
}
