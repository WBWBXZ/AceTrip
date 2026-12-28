'use client';

import { authConfigured } from '@/lib/supabase';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { GitFork, Trophy, Users, MapPin, Heart, Compass, User, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

const NAV_ITEMS = [
  { href: '/', label: '首页', icon: Compass },
  { href: '/tournaments', label: '赛事', icon: Trophy },
  { href: '/draws', label: '签表', icon: GitFork },
  { href: '/players', label: '球员', icon: Users },
  { href: '/follow', label: '关注', icon: MapPin },
  { href: '/bucket-list', label: '我的旅程', icon: Heart },
];

export function Header() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-50 glass-strong">
      <div className="container-tight flex h-14 items-center justify-between md:h-16">
        {/* Logo */}
        <Link href="/" className="flex min-h-11 min-w-11 items-center gap-2.5 group">
          <span className="ace-logo">Ace Trip</span>
          <svg width="32" height="26" viewBox="0 0 32 26" aria-hidden="true">
            <path d="M1 23l11-6M6 25l8-5M4 18l6-3" stroke="#65734c"/>
            <circle cx="21" cy="10" r="9" fill="#d6d858" stroke="#727b38"/>
            <path d="M12 10Q21 10 20 1M22 19Q21 10 30 10" fill="none" stroke="#fffbe6" strokeWidth="2"/>
          </svg>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label }) => {
            const NavItem = href === '/tournaments' || href === '/draws' ? 'a' : Link;
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <NavItem
                key={href} aria-current={active ? 'page' : undefined}
                href={href}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'text-[var(--tennis-green)] bg-[var(--tennis-green)]/8'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/4'
                }`}
              >

                {label}
              </NavItem>
            );
          })}
        </nav>

        {/* 登录/用户 */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs hidden sm:block" style={{ color: 'var(--text-secondary)' }}>
                {user.email?.replace('@acetrip.app', '')}
              </span>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="min-h-11 min-w-11 p-2.5 rounded-lg transition-colors hover:bg-black/5"
                title="退出登录"
              >
                <LogOut size={16} style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex min-h-11 items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all hover:bg-black/5"
              style={{ color: 'var(--tennis-green)' }}
            >
              <User size={15} />
              <span className="text-sm">{authConfigured ? '登录' : '游客'}</span>
            </Link>
          )}
        </div>
      </div>
    </header>

      {/* 退出登录确认弹窗 */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="bg-white rounded-2xl p-6 mx-4 max-w-xs w-full shadow-xl text-center">
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>确认退出登录？</p>
            <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>退出后需要重新登录才能使用关注和我的旅程功能</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ background: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)' }}
              >
                取消
              </button>
              <button
                onClick={() => { setShowLogoutConfirm(false); signOut(); }}
                className="flex-1 py-2 rounded-lg text-sm font-medium text-white transition-colors"
                style={{ background: '#ef4444' }}
              >
                确认退出
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
