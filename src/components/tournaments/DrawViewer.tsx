'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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

  const [tree,setTree]=useState(false);
  const directory = useMemo(()=>{
    if (!data?.html || parsedDraw || !activePart) return [];
    const doc = new DOMParser().parseFromString(data.html,'text/html');
    const parts = Array.from(doc.querySelectorAll('.cDrawPart')).filter(el=>el.getAttribute('data-id')===activePart);
    const text=(el:Element|null)=>el?.textContent?.trim().replace(/\s+/g,' ')||'';
    return parts.flatMap(part=>Array.from(part.querySelectorAll('.cDrawEntry, .cDrawTrophyDiv')).map(el=>({
      label:text(el.querySelector('.cDrawEntryRank,.cDrawTrophyYear')),
      name:Array.from(el.querySelectorAll('.cDrawEntryPlayer,.cDrawTrophyName')).map(text).join(' · '),
    }))).filter(row=>row.name);
  },[activePart,data,parsedDraw]);

  const handlePartClick = useCallback((part: string) => { setTree(false); setRound(null); setPage(0); setQuery(""); setActivePart(part); }, []);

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
  const drawTree=tree&&!term;
  const start=drawTree?Math.min(selected,Math.max(0,rounds.length-3)):selected;
  const rows=rounds.flatMap((r,i)=>r.matches.filter(m=>term?
    [m.player1,m.player2].some(p=>[p.name,p.nameCn].join(' ').toLowerCase().includes(term)):i===selected
  ).map(m=>({m,label:names[r.name]||r.name})));
  const people=directory.filter(item=>(item.name+' '+item.label).toLowerCase().includes(term));
  const size=drawTree?4:parsedDraw?6:10;
  const count=drawTree?rounds[start]?.matches.length:parsedDraw?rows.length:people.length;
  const pages=Math.ceil(count/size);
  const pager=pages>1 && <div className="match-pages">
    <button disabled={!page} onClick={()=>setPage(page-1)}>上一{drawTree?'区':'页'}</button>
    {page+1} / {pages}
    <button disabled={page+1>=pages} onClick={()=>setPage(page+1)}>下一{drawTree?'区':'页'}</button>
  </div>;
  const search=<input type="search" aria-label="查找球员" placeholder={parsedDraw?'搜索全部轮次':'搜索名单'} value={query}
    onChange={e=>{setQuery(e.target.value);setPage(0)}}/>;
  return (
    <div className="py-8">
      <h2 className="mb-4 font-noto-serif text-2xl font-bold text-gray-900">签表</h2>

      {data.drawNotPublished && <p className="mb-4 text-sm italic text-gray-400">{completed?'暂无本站历史签表':'签表尚未公布'}</p>}

      <div className="draw-board">
        <nav className="compact-tools">
          <select aria-label="项目" value={activePart} onChange={e=>handlePartClick(e.target.value)}>
            {data.parts.map(part=><option value={part} key={part}>{PART_LABELS[part]||part}</option>)}
          </select>
          {parsedDraw && <>
            <select aria-label="轮次" value={term?-1:selected} onChange={e=>{setRound(+e.target.value);setPage(0);setQuery('')}}>
              {term&&<option value={-1} disabled>全部轮次</option>}
              {rounds.map((r,i)=><option key={i} value={i}>{names[r.name]||r.name}</option>)}
            </select>
            <button aria-pressed={drawTree} onClick={()=>{setTree(!drawTree);setPage(0);setQuery('')}}>{drawTree?'对阵列表':'晋级图'}</button>
          </>}
          {search}
        </nav>
        {pager}
        {parsedDraw ? drawTree ? <BracketView data={{rounds:rounds.slice(start,start+3).map((r,i)=>({
          name:names[r.name]||r.name,matches:r.matches.slice(page*4/(2**i),(page+1)*4/(2**i))
        }))}}/> : <>
            {!rows.length && <p>没有匹配的对阵</p>}
            <div className="match-list">{rows.slice(page*size,(page+1)*size).map(({m,label},i)=>
              <article key={i}>
                <small>{label}</small>
                <div>{[m.player1,m.player2].map((p,n)=>
                  <div key={n} className={m.winner===n+1?'font-bold':''}>
                    {p.seed && <sup>{p.seed} </sup>}{p.bye?'轮空':p.nameCn||p.name}
                    {m.winner===n+1?' ✓':''}
                  </div>)}</div>
                <span>{m.score||m.time}</span>
              </article>)}</div>
          </> : <div className="draw-directory">
            {!people.length && <p>{term?'没有匹配的球员':'暂无可显示的数据'}</p>}
            {people.slice(page*size,(page+1)*size).map((row,i)=>
              <div key={i}><small>{row.label}</small><span>{row.name}</span></div>)}
          </div>}
      </div>
    </div>
  );
}
