'use client';

import { eventTiming } from '@/lib/data';
import { useEffect, useRef } from 'react';
import type { Tournament } from '@/types';
import { useRequireAuth } from '@/lib/use-require-auth';
import { useAppStore } from '@/lib/store';
import { TournamentMap } from '@/components/map/TournamentMap';
import { DrawViewer } from '@/components/tournaments/DrawViewer';
import { WeatherWidget } from '@/components/tournaments/WeatherWidget';
import { ExchangeRateWidget } from '@/components/tournaments/ExchangeRateWidget';
import { CalendarPlus, Heart, MapPin } from 'lucide-react';

interface Props {
  tournament: Tournament;
}

export function TournamentDetailClient({ tournament }: Props) {
  const { isBucketListed, addToBucketList, removeFromBucketList } = useAppStore();
  const {requireAuth}=useRequireAuth();
  const inBucket = isBucketListed(tournament.id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container-tight pb-12">
      {/* Bucket List Button */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => requireAuth(()=>{
            if(!inBucket) addToBucketList(tournament.id);
            else if(window.confirm('移除这站赛事？相关日记和评分也将删除。')) removeFromBucketList(tournament.id);
          })}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
            inBucket
              ? 'bg-rose-500 text-white'
              : 'bg-white border border-black/10 text-[var(--text-primary)] hover:border-rose-400 hover:text-rose-500'
          }`}
        >
          <Heart size={16} fill={inBucket ? 'currentColor' : 'none'} />
          {inBucket ? '已加入旅程' : '加入旅程'}
        </button>
        <a href={'/api/calendar?id=' + encodeURIComponent(tournament.id)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--tennis-green-dark)] px-5 py-3 text-sm font-medium text-white">
          <CalendarPlus size={16} /> 导出日历
        </a>
      </div>

      {tournament.liveTennisId && <section id="draw"><DrawViewer completed={eventTiming(tournament).status==='completed'} liveTennisId={tournament.liveTennisId} year={Number(tournament.dateStart.slice(0,4))} /></section>}
      {/* Map */}
      <div className="mb-8">
        <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
          <MapPin size={20} /> 赛事位置
        </h2>
        <TournamentMap
          tournaments={[tournament]}
          selectedId={tournament.id}
          height={350}
        />
      </div>



      {/* Travel Guide */}
      <div className="mb-8">
        <h2 className="font-noto-serif text-2xl font-bold text-[var(--tennis-green-dark)] mb-6">旅行指南</h2>
        
        {/* Row 1: Weather + Exchange Rate side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div className="sm:col-span-2 p-4 rounded-xl bg-white/40 border border-black/[0.04]">
            <WeatherWidget
              coordinates={[tournament.coordinates.lat, tournament.coordinates.lng]}
              city={tournament.cityCn || tournament.city}
            />
          </div>
          <div className="flex flex-col gap-4">
            <ExchangeRateWidget country={tournament.country} />
            <GuideCard
              emoji="🕐"
              title="当地时区"
              desc={tournament.timezoneCn || tournament.timezone}
            />
          </div>
        </div>


      </div>
    </div>
  );
}

function GuideCard({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-white/40 border border-black/[0.04]">
      <span className="text-xl flex-shrink-0 mt-0.5">{emoji}</span>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
