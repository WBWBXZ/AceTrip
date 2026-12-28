'use client';
import { useAuth } from '@/lib/auth-context';
import { authConfigured } from '@/lib/supabase';
import { useAppStore } from '@/lib/store';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function PersonalPage({trip=false,children}:{trip?:boolean;children:ReactNode}) {
  const {user,loading}=useAuth();
  const ready=useAppStore(s=>s.userId===user?.id);
  const failed=useAppStore(s=>s.syncFailed);
  const guest=!authConfigured && process.env.NODE_ENV==='development';
  const message=loading?'正在读取…':!user&&!guest?'登录后查看'+(trip?'我的旅程':'我的关注'):
    failed?'暂时无法同步':!ready&&!guest?'正在同步…':'';
  return <div className="personal animate-fade-in">
    <div className="container-tight page-heading">
      <div className="personal-head">
        <h1>{trip?'我的旅程':'我的关注'}</h1>
        <Link href={trip?'/tournaments':'/players'}>{trip?'添加赛事':'添加球员'} ＋</Link>
      </div>
    </div>
    {message ? <div className="container-tight"><div className="personal-empty">
      <h2 role="status">{message}</h2>
      {!loading && !user && !guest && <Link href={trip?'/login?back=trip':'/login?back=follow'}>登录 →</Link>}
      {user && failed && <button onClick={()=>useAppStore.getState().loadFromSupabase(user.id)}>重试</button>}
    </div></div> : children}
  </div>
}
