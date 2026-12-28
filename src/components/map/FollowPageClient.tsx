'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Player, Tournament } from '@/types';
import { useAppStore } from '@/lib/store';
import { useFollowConfirm, FollowDialogs } from '@/components/ui/FollowDialogs';
import { getCountryFlag } from '@/lib/data';
import { UserPlus, X } from 'lucide-react';
import playerScheduleData from '../../../data/player_schedule.json';
import { latestSeason } from '@/lib/data';

const TOURNAMENT_NAME_CN: Record<string,string> = {};
const EXTRA_NAMES: Record<string, string> = {
  // WTA API 赛事名 → 中文名
  'HOBART': '霍巴特国际赛', 'PARMA 125': '帕尔马站', 'PARMA': '帕尔马站',
  'QUEENS': '女王杯', "QUEEN'S CLUB": '女王杯', 'EASTBOURNE': '伊斯特本站',
  'AUCKLAND': '奥克兰站', 'ATHENS': '雅典站', 'ROUEN': '鲁昂站',
  'CLEVELAND': '克利夫兰站', 'SAN DIEGO': '圣迪亚哥站', 'LYON': '里昂站',
  'NOTTINGHAM': '诺丁汉站', 'BIRMINGHAM': '伯明翰站', 'LAUSANNE': '洛桑站',
  'BUDAPEST': '布达佩斯站', 'PRAGUE': '布拉格站', 'PALERMO': '帕勒莫站',
  'PORTOROZ': '波尔托罗兹站', 'TENERIFE': '特内里费站', 'COURMAYEUR': '库尔马耶站',
  'TRANSYLVANIA': '特兰西瓦尼亚站', 'IASI': '亚西站', 'HAMBURG': '汉堡站',
  'MONASTIR': '莫纳斯提尔站', 'TOKYO': '東京站', 'OSAKA': '大阪站',
  'HONG KONG': '香港站', 'GUANGZHOU': '广州站', 'ZHENGZHOU': '郑州站',
  'NANCHANG': '南昌站', 'TIANJIN': '天津站', 'JIANGXI': '江西站',
  'BAOTOU': '包头站', 'MAANSHAN': '马鞍山站', 'CHENNAI': '金奈站',
  'SEOUL': '首尔站', 'TAIPEI': '台北站', 'TASHKENT': '塔什干站',
  'UNITED CUP': '联合杯', 'WTA FINALS': 'WTA 年终总决赛',
  'CARY': '卡瑞站', 'MIDLAND': '米德兰站', 'ANGERS': '昂热站',
  'NINGBO': '宁波公开赛', 'SINGAPORE': '新加坡公开赛',
  'GUADALAJARA': '瓜达拉哈拉站', 'MONTERREY': '蒙特雷站',
  // 城市名映射（WTA API 用城市名而非赛事名）
  'DOHA': '卡塔尔公开赛', 'DUBAI': '迪拜冠军赛',
  'INDIAN WELLS': '印第安维尔斯大师赛', 'MIAMI': '迈阿密公开赛',
  'MADRID': '马德里大师赛', 'MADRID 1000': '马德里大师赛',
  'ROME': '罗马大师赛', 'TORONTO': '加拿大公开赛',
  'CINCINNATI': '辛辛那提公开赛', 'BEIJING': '中国网球公开赛',
  'WUHAN': '武汉网球公开赛',
  'AUSTRALIAN OPEN': '澳大利亚网球公开赛',
  'ROLAND GARROS': '法国网球公开赛',
  'WIMBLEDON': '温布尔登网球锦标赛',
  'US OPEN': '美国网球公开赛',
  'BRISBANE': '布里斯班国际赛', 'ADELAIDE': '阿德莱德国际赛',
  'ABU DHABI': '阿布扎比站', 'MERIDA': '梅里达站', 'MÉRIDA': '梅里达站',
  'CHARLESTON': '查尔斯顿站', 'LINZ': '林茨站',
  'STUTTGART': '斯图加特大奖赛', 'STRASBOURG': '斯特拉斯堡站',
  'BERLIN': '柏林公开赛', 'BAD HOMBURG': '巴德洪堡站',
  'WASHINGTON': '华盛顿站', 'WASHINGTON DC': '华盛顿站',
};
Object.assign(TOURNAMENT_NAME_CN, EXTRA_NAMES);

interface Props {
  players: Player[];
  tournaments: Tournament[];
}

const ROUND_CN: Record<string, string> = {
  F: '决赛',
  S: '半决赛',
  Q: '1/4决赛',
  R16: '16 强',
  R32: '32 强',
  R64: '64 强',
  R128: '128 强',
};

// ── 类型 ─────────────────────────────────────────────────

interface ScheduleResult {
  name: string;
  startDate: string;
  bestRound: string;
  isChampion: boolean;
  tournamentId: string | null;
}

interface PlayerScheduleData {
  tournamentIds: string[];
  totalTournaments: number;
  totalWins: number;
  totalLosses: number;
  titles: number;
  thisYearTournaments?: number;
  thisYearWins?: number;
  thisYearLosses?: number;
  thisYearTitles?: number;
  results: ScheduleResult[];
}

type PlayerScheduleMap = Record<string, PlayerScheduleData>;
const staticScheduleMap = playerScheduleData as PlayerScheduleMap;

export function FollowPageClient({ players, tournaments }: Props) {
  const { followedPlayers, reorderFollowedPlayers, bucketList } = useAppStore();
  const followConfirm = useFollowConfirm();
  const [activeTab, setActiveTab] = useState<string | null>(null);

  // 拖拽状态
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  // bounce 动画触发
  const [bouncingIdx, setBouncingIdx] = useState<number | null>(null);

  const followedPlayerData = followedPlayers
    .map(fp => players.find(p => p.id === fp.playerId))
    .filter(Boolean) as Player[];

  const currentPlayerId = followedPlayerData.find(p=>p.id===activeTab)?.id ?? followedPlayerData[0]?.id;
  const currentPlayer = followedPlayerData.find(p => p.id === currentPlayerId);
  const [season,setSeason]=useState(Math.min(latestSeason,new Date().getFullYear()));
  const [view,setView]=useState('赛历');
  const [cache,setCache]=useState<PlayerScheduleMap>({});
  const key=currentPlayerId+'-'+season;
  const [failed,setFailed]=useState('');
  const live=cache[key];
  useEffect(()=>{
    if (!currentPlayerId || live || season>new Date().getFullYear()) return;
    const controller=new AbortController();
    fetch('/api/player-stats/'+encodeURIComponent(currentPlayerId)+'?season='+season,{signal:controller.signal})
      .then(res=>{if(!res.ok) throw Error();return res.json()})
      .then(value=>{if(!controller.signal.aborted) setCache(prev=>({...prev,[key]:value}))})
      .catch(()=>{if(!controller.signal.aborted) setFailed(key)});
    return ()=>controller.abort();
  },[currentPlayerId,season,key,live]);

  const seasonEvents=tournaments.filter(t=>t.dateStart.startsWith(season+'-'));
  const inSeason=(r:ScheduleResult)=>r.startDate?.startsWith(season+'-');
  const fresh=live?.results.filter(inSeason)??[];
  const schedule=fresh.length?live:staticScheduleMap[currentPlayerId??''];
  const results=(schedule?.results??[]).filter(inSeason).map(r=>{
    const slug=r.tournamentId?.replace(/-\d{4}$/,'');
    const event=seasonEvents.find(t=>slug?t.id.replace(/-\d{4}$/,'')===slug:t.name.toUpperCase()===r.name.toUpperCase());
    return {r,event,saved:!!event && bucketList.some(b=>b.tournamentId===event.id)};
  }).sort((a,b)=>b.r.startDate.localeCompare(a.r.startDate));
  const titles=results.filter(x=>x.r.isChampion).length;
  const shown=results.filter(({r,saved})=>view==='赛历'||(view==='高光'?(r.isChampion||['F','S','SF'].includes(r.bestRound)):saved));
  const pending=!live && failed!==key && season<=new Date().getFullYear();
  // ── 空状态
  if (followedPlayerData.length === 0) {
    return (
      <div className="container-tight pb-24 md:pb-12">
        <div className="personal-empty">
          <UserPlus size={48} className="mx-auto text-[var(--text-muted)] mb-4" />
          <h3 className="text-lg font-semibold mb-2">还没有关注球员</h3>

          <Link
            href="/players"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-medium"
            style={{ background: 'var(--tennis-green)' }}
          >
            浏览球员
          </Link>
        </div>
      </div>
    );
  }

  // ── 拖拽处理
  const handleDragStart = (idx: number) => {
    setDragIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== idx) {
      setDragOverIdx(idx);
    }
  };

  const handleDrop = (idx: number) => {
    if (dragIdx !== null && dragIdx !== idx) {
      const ids = followedPlayerData.map(p => p.id);
      const [moved] = ids.splice(dragIdx, 1);
      ids.splice(idx, 0, moved);
      reorderFollowedPlayers(ids);
      // 触发 bounce 动画
      setBouncingIdx(idx > dragIdx ? idx - 1 : idx);
      setTimeout(() => setBouncingIdx(null), 400);
    }
    setDragIdx(null);
    setDragOverIdx(null);
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDragOverIdx(null);
  };

  return (
    <div className="container-tight pb-24 md:pb-12">

      {/* ── 球员卡片横滑（可拖拽排序）── */}
      <div className="player-tabs">
        {followedPlayerData.map((player, idx) => {
          const isActive = currentPlayerId === player.id;

          const isDragging = dragIdx === idx;
          const isDragTarget = dragOverIdx === idx && dragIdx !== idx;
          const isBouncing = bouncingIdx === idx;

          return (
            <div
              key={player.id}
              aria-current={isActive?'true':undefined}
              tabIndex={0}
              onKeyDown={e=>{if(e.target===e.currentTarget && e.key==='Enter') setActiveTab(player.id)}}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={() => handleDrop(idx)}
              onDragEnd={handleDragEnd}
              onClick={() => setActiveTab(player.id)}
              className={`min-w-[148px] flex-shrink-0 cursor-grab select-none rounded-2xl p-3 active:cursor-grabbing md:min-w-[160px] ${
                isActive
                  ? 'bg-[var(--tennis-green)] text-white shadow-lg'
                  : 'bg-white border hover:shadow-md'
              } ${
                isDragTarget
                  ? 'border-2 border-dashed border-[var(--tennis-green)] scale-[1.01]'
                  : isActive
                  ? ''
                  : 'border-black/8'
              }`}
              style={{
                // 拖拽时：放大 + 阴影加深 + 透明度 0.8
                transform: isDragging
                  ? 'scale(1.06)'
                  : isBouncing
                  ? 'scale(1.04)'
                  : isActive
                  ? 'scale(1.02)'
                  : 'scale(1)',
                opacity: isDragging ? 0.8 : 1,
                boxShadow: isDragging
                  ? '0 12px 32px rgba(0,0,0,0.22)'
                  : undefined,
                transition: isDragging
                  ? 'transform 0.1s ease, opacity 0.1s ease, box-shadow 0.1s ease'
                  : isBouncing
                  ? 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)'
                  : 'transform 0.2s ease, opacity 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <div className="flex items-center gap-2.5">
                {player.headshot && (
                  <img
                    src={player.headshot}
                    alt=""
                    className={`w-10 h-10 rounded-full object-cover border-2 ${isActive ? 'border-white/40' : 'border-black/8'}`}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{player.nameCn || player.displayName}</div>
                  <div className={`text-[11px] mt-0.5 ${isActive ? 'text-white/70' : 'text-[var(--text-muted)]'}`}>
                    #{player.rank} {getCountryFlag(player.country)}
                  </div>
                </div>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label="取消关注"
                  onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.click()}}
                  onClick={(e) => { e.stopPropagation(); followConfirm.requestFollow(player.id, player.nameCn || player.displayName); }}
                  className={`rounded-full p-1 transition-colors cursor-pointer flex-shrink-0 ${isActive ? 'hover:bg-white/20' : 'hover:bg-black/10'}`}
                >
                  <X size={12} />
                </span>
              </div>
            </div>
          );
        })}
      </div>


      {currentPlayer && <>
        <div className="season-line">
          <Link href={'/players/'+currentPlayer.id}>{currentPlayer.nameCn||currentPlayer.displayName} ↗</Link>
          <select aria-label="选择赛季" value={season} onChange={e=>setSeason(Number(e.target.value))}>
            {[2027,2026].map(y=><option key={y} value={y}>{y} 赛季</option>)}
          </select>
        </div>
        {!!results.length && <p className="season-summary">
          {results.length} 站　{titles} 冠
          {fresh.length>0 && live.thisYearWins!=null && live.thisYearLosses!=null &&
            <>　{live.thisYearWins} 胜 {live.thisYearLosses} 负</>}
        </p>}
        <nav className="season-tabs">{['赛历','高光','我的旅程'].map(v=>
          <button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</nav>
        {!shown.length && <div className="py-8 text-sm">
          {!results.length?(pending?'正在加载…':failed===key?'参赛记录暂时无法加载':season+' 赛季暂无参赛记录'):
            view==='高光'?'本赛季暂无四强及以上成绩':'本赛季暂无匹配的旅程'}
          <Link className="block mt-4 underline" href={'/tournaments?season='+season}>查看 {season} 赛历</Link>
        </div>}
        {shown.map(({r,event},i)=>{
          const name=event?.nameCn||TOURNAMENT_NAME_CN[r.name.toUpperCase()]||r.name;
          return <div className="season-stop" key={r.startDate+r.name+i}>
            <time>{r.startDate.slice(5,10).replace('-','.')}</time>
            {event?<Link href={'/tournaments/'+event.id}>{name}</Link>:<span>{name}</span>}
            <strong>{r.isChampion?'冠军':r.bestRound==='F'?'决赛':ROUND_CN[r.bestRound]||r.bestRound}</strong>
            {event?.liveTennisId && <Link href={'/draws?season='+season+'&event='+event.id}>签表 ↗</Link>}
          </div>
        })}
      </>}
      <FollowDialogs
        state={followConfirm.state}
        confirmFollow={followConfirm.confirmFollow}
        confirmUnfollow={followConfirm.confirmUnfollow}
        dismiss={followConfirm.dismiss}
      />
    </div>
  );
}
