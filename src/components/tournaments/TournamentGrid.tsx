'use client';

import { useState } from 'react';
import { EventRow } from './EventRow';
import type { TournamentWithStatus, TournamentLevel } from '@/types';
import { LEVEL_LABELS } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useRequireAuth } from '@/lib/use-require-auth';
import { Heart } from 'lucide-react';

interface Props {
  tournaments: TournamentWithStatus[];
  defaultStatus?: 'all' | 'upcoming' | 'ongoing' | 'completed';
}

type FilterLevel = 'all' | TournamentLevel;
type FilterStatus = 'all' | 'upcoming' | 'ongoing' | 'completed';

const STATUS_CN: Record<string, string> = {
  all: '全部',
  upcoming: '即将开赛',
  ongoing: '进行中',
  completed: '已结束',
};

export function TournamentGrid({ tournaments, defaultStatus = 'all' }: Props) {
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<FilterLevel>('all');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>(defaultStatus);
  const [wishConfirm, setWishConfirm] = useState<{ id: string; name: string; action: 'add' | 'remove' } | null>(null);
  const { isBucketListed, addToBucketList, removeFromBucketList } = useAppStore();
  const { requireAuth } = useRequireAuth();

  const filtered = tournaments.filter(t => {
    const matchesLevel = levelFilter === 'all' || t.level === levelFilter;
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesLevel && matchesStatus && [t.name, t.nameCn, t.city, t.cityCn, t.countryCn]
      .some(v => v?.toLowerCase().includes(query.trim().toLowerCase()));
  });

  return (
    <div>
      <input type="search" aria-label="搜索赛事或城市" placeholder="搜索赛事或城市，如 北京、Melbourne"
        className="mb-3 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base"
        value={query} onChange={e => setQuery(e.target.value)} />
      <div className="mb-4 flex items-center gap-3 border-b border-black/15 pb-3">
        <select aria-label="赛事级别" value={levelFilter} onChange={e => setLevelFilter(e.target.value as FilterLevel)} className="min-h-11 bg-transparent text-sm">
          <option value="all">全部级别</option>
          {Array.from(new Set(tournaments.map(t => t.level))).map(l => <option key={l} value={l}>{l === 'GS' ? '大满贯' : LEVEL_LABELS[l]}</option>)}
        </select>
        <select aria-label="比赛状态" value={statusFilter} onChange={e => setStatusFilter(e.target.value as FilterStatus)} className="min-h-11 bg-transparent text-sm">
          {Object.entries(STATUS_CN).map(([k,v]) => <option key={k} value={k}>{k === 'all' ? '全部状态' : v}</option>)}
        </select>
        <span className="ml-auto text-xs text-[var(--text-secondary)]" aria-live="polite">{filtered.length} 站</span>
      </div>
      <div className="divide-y divide-black/10">
        {filtered.map(t => (
          <div key={t.id} className="flex items-center">
            <EventRow event={t} />
            {/* Heart button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                requireAuth(() => {
                  if (isBucketListed(t.id)) {
                    setWishConfirm({ id: t.id, name: t.nameCn || t.name, action: 'remove' });
                  } else {
                    setWishConfirm({ id: t.id, name: t.nameCn || t.name, action: 'add' });
                  }
                });
              }}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-rose-50 transition-colors z-10"
              title={isBucketListed(t.id) ? '移出心愿单' : '加入心愿单'}
            >
              <Heart
                size={17}
                className={isBucketListed(t.id) ? 'text-rose-500 fill-rose-500' : 'text-gray-500 hover:text-rose-400'}
              />
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card-flat p-8 text-center text-sm text-[var(--text-muted)]">
          没找到这场比赛。<button className="underline" onClick={() => { setQuery(""); setStatusFilter("all"); setLevelFilter("all"); }}>清空筛选</button>
        </div>
      )}

      {/* 心愿单确认弹窗 */}
      {wishConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="bg-white rounded-2xl p-6 mx-4 max-w-xs w-full shadow-xl text-center">
            {wishConfirm.action === 'add' ? (
              <>
                <div className="text-3xl mb-2">❤️</div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>加入心愿单</p>
                <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>确定要将「{wishConfirm.name}」加入心愿单吗？</p>
              </>
            ) : (
              <>
                <div className="text-3xl mb-2">💔</div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>移出心愿单</p>
                <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>确定要将「{wishConfirm.name}」从心愿单中移除吗？</p>
              </>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setWishConfirm(null)}
                className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ background: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)' }}
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (wishConfirm.action === 'add') {
                    addToBucketList(wishConfirm.id);
                  } else {
                    removeFromBucketList(wishConfirm.id);
                  }
                  setWishConfirm(null);
                }}
                className="flex-1 py-2 rounded-lg text-sm font-medium text-white transition-colors"
                style={{ background: wishConfirm.action === 'add' ? 'var(--tennis-green)' : '#ef4444' }}
              >
                {wishConfirm.action === 'add' ? '确认加入' : '确认移除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
