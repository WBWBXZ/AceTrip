'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BracketView } from './BracketView';
import { parseDraw, type DrawData as ParsedDrawData } from '@/lib/parseDraw';

interface DrawResponse {
  html: string;
  isCombined: boolean;
  parts: string[];
  drawNotPublished: boolean;
  error?: string;
}

const PART_LABELS: Record<string, string> = {
  TM: '团体赛',
  WS: '女单',
  MS: '男单',
  WD: '女双',
  MD: '男双',
  QS: '资格赛',
  PS: '女子资格赛',
  WS_ENTRY: '女单参赛名单',
  MS_ENTRY: '男单参赛名单',
  TROPHY: '历届冠军',
};

interface Props {
  liveTennisId: number | string;
  year?: number;
  completed?: boolean;
}

export function DrawViewer({ liveTennisId, year = 2026, completed }: Props) {
  const [data, setData] = useState<DrawResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePart, setActivePart] = useState('');
  const [retry,setRetry] = useState(0);
  const [failed,setFailed] = useState(false);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDraw() {
      setLoading(true); setFailed(false);
      try {
        const response = await fetch(`/api/draw?ltId=${liveTennisId}&year=${year}`, {
          signal: controller.signal,
        });
        const nextData: DrawResponse = await response.json();
        if (nextData.error && !nextData.error.includes("yet")) setFailed(true);
        if (nextData.html && nextData.html.length > 100 && !nextData.error) {
          setData(nextData);
          const defaultPart = nextData.drawNotPublished
            ? (nextData.parts.includes('WS_ENTRY') ? 'WS_ENTRY' : nextData.parts[0] || 'TROPHY')
            : nextData.isCombined ? 'WS' : (nextData.parts[0] || 'MS');
          setActivePart(defaultPart);
        } else {
          setData(null);
        }
      } catch {
        if (!controller.signal.aborted) { setFailed(true); setData(null); }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchDraw();
    return () => controller.abort();
  }, [liveTennisId, year, retry]);

  const parsedDraw = useMemo<ParsedDrawData | null>(() => {
    if (!data?.html || !activePart) return null;
    try {
      return parseDraw(data.html, activePart);
    } catch {
      return null;
    }
  }, [activePart, data]);

  const [round, setRound] = useState<number|null>(null);
  const [page,setPage] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!fallbackRef.current || parsedDraw || !activePart) return;
    fallbackRef.current.querySelectorAll<HTMLElement>('.cDrawPart').forEach(part => {
      part.style.display = part.getAttribute('data-id') === activePart ? '' : 'none';
    });
    fallbackRef.current.querySelectorAll<HTMLImageElement>(
      '.cDrawPart:not([style*="none"]) img[data-original]',
    ).forEach(image => {
      const source = image.getAttribute('data-original');
      if (source) image.src = source;
    });
  }, [activePart, data, parsedDraw]);

  const handlePartClick = useCallback((part: string) => { setRound(null); setPage(0); setQuery(""); setActivePart(part); }, []);

  if (loading) {
    return (
      <div className="py-8">
        <h2 className="mb-6 font-noto-serif text-2xl font-bold text-gray-900">签表</h2>
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--tennis-green)] border-t-transparent" />
          <span className="ml-3 text-sm text-gray-500">加载签表中...</span>
        </div>
      </div>
    );
  }

  if (!data?.parts.length || failed) {
    return (
      <div className="py-8">
        <h2 className="mb-4 font-noto-serif text-2xl font-bold text-gray-900">签表</h2>
        <p>{failed?'签表加载失败':completed?'暂无本站历史签表':'签表尚未公布'} <button className="underline" onClick={()=>setRetry(n=>n+1)}>重新加载</button></p>
      </div>
    );
  }

  const names:Record<string,string>={QF:'八强',SF:'半决赛',F:'决赛',R128:'128 强',R64:'64 强',R32:'32 强',R16:'16 强'};
  const rounds=parsedDraw?.rounds??[];
  const selected=round??(completed?rounds.length-1:0);
  const term=query.trim().toLowerCase();
  const rows=rounds.flatMap((r,i)=>r.matches.filter(m=>term?
    [m.player1,m.player2].some(p=>[p.name,p.nameCn].join(' ').toLowerCase().includes(term)):i===selected
  ).map(m=>({m,label:names[r.name]||r.name})));
  const visibleParts = data.isCombined
    ? data.parts.filter(part => ['TM', 'WS', 'MS', 'WD', 'MD', 'QS', 'PS', 'WS_ENTRY', 'MS_ENTRY', 'TROPHY'].includes(part))
    : data.parts;

  return (
    <div className="py-8">
      <h2 className="mb-4 font-noto-serif text-2xl font-bold text-gray-900">签表</h2>

      {data.drawNotPublished && <p className="mb-4 text-sm italic text-gray-400">{completed?'暂无本站历史签表':'签表尚未公布'}</p>}

      {visibleParts.length > 1 && (
        <div className="draw-types flex flex-wrap gap-2">
          {visibleParts.map(part => (
            <button
              key={part}
              type="button"
              onClick={() => handlePartClick(part)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-all ${
                activePart === part
                  ? 'bg-[var(--tennis-green)] text-white'
                  : 'bg-black/5 text-gray-600 hover:bg-black/10'
              }`}
            >
              {PART_LABELS[part] || part}
            </button>
          ))}
        </div>
      )}

      {parsedDraw ? (
        <div className="draw-board">
          <nav>
            {rounds.map((r,i)=><button key={i} aria-pressed={!term&&selected===i}
              onClick={()=>{setRound(i);setPage(0);setQuery('')}}>{names[r.name]||r.name}</button>)}
            <button aria-pressed={!term&&selected===-1} onClick={()=>{setRound(-1);setPage(0);setQuery('')}}>完整签表</button>
            <input type="search" aria-label="查找球员" placeholder="搜球员 · 全部轮次" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
          </nav>
          {selected===-1 && !term ? <BracketView data={parsedDraw}/> : <>
            {rows.length>8 && <div className="match-pages">
              <button disabled={!page} onClick={()=>setPage(page-1)}>上一页</button>
              {page+1} / {Math.ceil(rows.length/8)}
              <button disabled={(page+1)*8>=rows.length} onClick={()=>setPage(page+1)}>下一页</button>
            </div>}
            {!rows.length && <p>没有匹配的对阵</p>}
            <div className="match-list">{rows.slice(page*8,page*8+8).map(({m,label},i)=>
              <article key={i}>
                <small>{label}</small>
                <div>{[m.player1,m.player2].map((p,n)=>
                  <div key={n} className={m.winner===n+1?'font-bold':''}>
                    {p.seed && <sup>{p.seed} </sup>}{p.bye?'轮空':p.nameCn||p.name}
                    {m.winner===n+1?' ✓':''}
                  </div>)}</div>
                <span>{m.score||m.time}</span>
              </article>)}</div>
          </>}
        </div>
      ) : (
        <div
          ref={fallbackRef}
          className="draw-viewer-fallback overflow-x-auto rounded-xl border border-black/5 bg-white p-3"
          dangerouslySetInnerHTML={{ __html: data.html }}
        />
      )}

      <style jsx global>{`
        .draw-viewer-fallback {
          font-family: Inter, sans-serif;
          font-size: 12px;
          line-height: 1.4;
        }
        .draw-viewer-fallback #iDrawInfo,
        .draw-viewer-fallback #iDrawPartSelector,
        .draw-viewer-fallback .cDrawEntryPortraitImg {
          display: none;
        }
        .draw-viewer-fallback table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }
        .draw-viewer-fallback td {
          min-width: 0;
          padding: 4px 6px;
          overflow-wrap: anywhere;
          border: 1px solid rgba(0, 0, 0, 0.04);
        }
        .draw-viewer-fallback .cDrawEntryWin,
        .draw-viewer-fallback .cDrawEntryWin pname {
          color: var(--tennis-green-dark);
          font-weight: 700;
        }
        .draw-viewer-fallback .cDrawEntryLose,
        .draw-viewer-fallback .cDrawEntryLose pname {
          color: #aaa;
        }
        .draw-viewer-fallback img.playerFlag {
          display: inline-block;
          width: 16px;
          height: 12px;
          margin-right: 4px;
        }
        .draw-viewer-fallback a {
          color: inherit;
          text-decoration: none;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
