import { Trophy } from 'lucide-react';
import type { TournamentWithStatus } from '@/types';
import { LEVEL_LABELS, getTournamentById } from '@/lib/data';

export function EventRow({ event: t }: { event: TournamentWithStatus }) {
  const previous = t.status === 'completed' ? undefined : getTournamentById(t.id.replace(/-\d{4}$/, ''));
  const defending = previous && Number(previous.dateStart.slice(0,4)) + 1 === Number(t.dateStart.slice(0,4)) ? previous.winner : undefined;
  const [, month, day] = t.dateStart.split('-');
  const [, endMonth, endDay] = t.dateEnd.split('-');
  return (
    <a href={'/tournaments/' + t.id}
      className="group flex min-w-0 flex-1 items-center gap-3 py-4 transition-colors hover:bg-emerald-900/[.035] sm:gap-6">
      <div className="w-20 shrink-0 tabular-nums text-[var(--tennis-green-dark)] sm:w-28">
        <time dateTime={t.dateStart} className="block text-base font-semibold">{+month} 月 {+day} 日</time>
        <time dateTime={t.dateEnd} className="text-xs text-[var(--text-secondary)]">至 {month !== endMonth && +endMonth + ' 月 '}{+endDay} 日</time>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-semibold leading-snug group-hover:underline underline-offset-4 sm:text-base">{t.nameCn || t.name}</h3>
        <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
          {t.cityCn || t.city} · {t.level === 'GS' ? '大满贯' : LEVEL_LABELS[t.level]}
          <span className="hidden sm:inline"> · {t.surface === 'Hard' ? '硬地' : t.surface === 'Clay' ? '红土' : '草地'}</span>
        </p>
        {t.status === 'ongoing' && <span className="text-xs text-emerald-700">进行中</span>}
        {defending && <p className="champion"><Trophy size={14} strokeWidth={1.6} />上届冠军 · {defending.nameCn || defending.name}</p>}
        {t.status === 'completed' && t.winner && <p className="champion"><Trophy size={14} strokeWidth={1.6} />冠军 · {t.winner.nameCn || t.winner.name}</p>}
      </div>
    </a>
  );
}
