'use client';

import React, { Suspense, useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Bell,
  Bookmark,
  Bot,
  CandlestickChart,
  Gift,
  HelpCircle,
  History,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  User as UserIcon,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { BiternoLogo } from '@/components/layout/biterno-logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { ExchangeConverter } from '@/features/exchange/exchange-converter';
import { DashboardAddressesView } from './dashboard-addresses-view';
import {
  DashboardFavoritesView,
  DashboardMarketsView,
} from './dashboard-markets-views';
import { DashboardOverview } from './dashboard-overview';
import { DashboardNotificationsView } from './dashboard-notifications-views';
import {
  DashboardAccountViews,
  DashboardBotsView,
  DashboardPoolsView,
} from './dashboard-services-account';
import {
  DashboardDepositWithdrawView,
  DashboardTransactionsView,
  DashboardWalletView,
} from './dashboard-wallet-views';
import type { Dictionary } from '@/messages';
import type { ApiResponse, CurrencyCode, Locale } from '@/types/domain';
import type { DashboardSnapshot, DashboardTab } from './types';
import { cn } from '@/lib/utils';

interface DashboardShellProps {
  locale: Locale;
  dict: Dictionary;
  initialSnapshot: DashboardSnapshot;
  initialTab?: DashboardTab;
}

const VALID_TABS: readonly DashboardTab[] = [
  'overview',
  'quick-trade',
  'markets',
  'favorites',
  'wallet',
  'deposit',
  'withdraw',
  'addresses',
  'transactions',
  'bots',
  'pools',
  'referral',
  'profile',
  'kyc',
  'security',
  'settings',
  'notifications',
  'tickets',
  'help',
];

export function DashboardShell({
  locale,
  dict,
  initialSnapshot,
  initialTab = 'overview',
}: DashboardShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get('tab') as DashboardTab | null;
  const activeTab: DashboardTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : initialTab;

  const assetParam = searchParams.get('asset') as CurrencyCode | null;
  const fromParam = (searchParams.get('from') as CurrencyCode | null) ?? 'USDT';
  const toParam = (searchParams.get('to') as CurrencyCode | null) ?? 'IRR';
  const channelParam = searchParams.get('channel') === 'fiat' ? 'fiat' : 'crypto';
  const idParam = searchParams.get('id');
  const txRefParam = searchParams.get('txRef');
  const articleParam = searchParams.get('article');

  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(initialSnapshot);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshDashboard = useCallback(async () => {
    const res = await fetch('/api/v1/dashboard', { cache: 'no-store' });
    const json = (await res.json()) as ApiResponse<DashboardSnapshot>;
    if (json.success) {
      setSnapshot(json.data);
    }
  }, []);

  const navigateWithParams = (next: DashboardTab, extra?: Record<string, string>) => {
    setDrawerOpen(false);
    setQuickActionsOpen(false);
    const params = new URLSearchParams({ tab: next });
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (v) params.set(k, v);
      }
    }
    router.replace(`/${locale}/dashboard?${params.toString()}`, { scroll: false });
  };

  const navigateTab = (next: DashboardTab) => {
    navigateWithParams(next);
  };

  const handleToggleFavorite = async (assetCode: CurrencyCode) => {
    const res = await fetch('/api/v1/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetCode }),
    });
    const json = (await res.json()) as ApiResponse<{ favorites: CurrencyCode[] }>;
    if (res.ok && json.success) {
      setSnapshot((prev) => ({ ...prev, favorites: json.data.favorites }));
    }
  };

  const unreadCount = snapshot.notifications.filter((n) => n.unread).length;

  const navGroups: {
    groupLabel: string;
    items: { id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      groupLabel: dict.dashboard.groups.overview,
      items: [{ id: 'overview', label: dict.dashboard.navItems.overview, icon: LayoutDashboard }],
    },
    {
      groupLabel: dict.dashboard.groups.trade,
      items: [
        { id: 'quick-trade', label: dict.dashboard.navItems['quick-trade'], icon: ArrowLeftRight },
        { id: 'markets', label: dict.dashboard.navItems.markets, icon: CandlestickChart },
        { id: 'favorites', label: dict.dashboard.navItems.favorites, icon: Star },
        { id: 'wallet', label: dict.dashboard.navItems.wallet, icon: WalletIcon },
        { id: 'deposit', label: dict.dashboard.navItems.deposit, icon: ArrowDownToLine },
        { id: 'withdraw', label: dict.dashboard.navItems.withdraw, icon: ArrowUpFromLine },
        { id: 'addresses', label: dict.dashboard.navItems.addresses, icon: Bookmark },
        { id: 'transactions', label: dict.dashboard.navItems.transactions, icon: History },
      ],
    },
    {
      groupLabel: dict.dashboard.groups.services,
      items: [
        { id: 'bots', label: dict.dashboard.navItems.bots, icon: Bot },
        { id: 'pools', label: dict.dashboard.navItems.pools, icon: Layers },
        { id: 'referral', label: dict.dashboard.navItems.referral, icon: Gift },
      ],
    },
    {
      groupLabel: dict.dashboard.groups.account,
      items: [
        { id: 'profile', label: dict.dashboard.navItems.profile, icon: UserIcon },
        { id: 'kyc', label: dict.dashboard.navItems.kyc, icon: ShieldCheck },
        { id: 'security', label: dict.dashboard.navItems.security, icon: Shield },
        { id: 'settings', label: dict.dashboard.navItems.settings, icon: Settings },
      ],
    },
    {
      groupLabel: dict.dashboard.groups.support,
      items: [
        { id: 'notifications', label: dict.dashboard.navItems.notifications, icon: Bell },
        { id: 'tickets', label: dict.dashboard.navItems.tickets, icon: MessageSquare },
        { id: 'help', label: dict.dashboard.navItems.help, icon: HelpCircle },
      ],
    },
  ];

  const tabletRailItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: dict.dashboard.navItems.overview, icon: LayoutDashboard },
    { id: 'markets', label: dict.dashboard.navItems.markets, icon: CandlestickChart },
    { id: 'quick-trade', label: dict.dashboard.navItems['quick-trade'], icon: ArrowLeftRight },
    { id: 'wallet', label: dict.dashboard.navItems.wallet, icon: WalletIcon },
    { id: 'bots', label: dict.dashboard.navItems.bots, icon: Bot },
    { id: 'tickets', label: dict.dashboard.navItems.tickets, icon: MessageSquare },
  ];

  const mobileBottomItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    matchTabs: readonly DashboardTab[];
  }[] = [
    {
      id: 'overview',
      label: dict.dashboard.mobileNav.home,
      icon: Home,
      matchTabs: ['overview'],
    },
    {
      id: 'markets',
      label: dict.dashboard.mobileNav.markets,
      icon: CandlestickChart,
      matchTabs: ['markets', 'favorites'],
    },
    {
      id: 'quick-trade',
      label: dict.dashboard.mobileNav.trade,
      icon: ArrowLeftRight,
      matchTabs: ['quick-trade'],
    },
    {
      id: 'wallet',
      label: dict.dashboard.mobileNav.wallet,
      icon: WalletIcon,
      matchTabs: ['wallet', 'deposit', 'withdraw', 'addresses', 'transactions'],
    },
    {
      id: 'profile',
      label: dict.dashboard.mobileNav.account,
      icon: UserIcon,
      matchTabs: [
        'profile',
        'kyc',
        'security',
        'settings',
        'referral',
        'notifications',
        'tickets',
        'help',
        'bots',
        'pools',
      ],
    },
  ];

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const matched = navGroups
        .flatMap((g) => g.items)
        .find((item) => item.label.toLowerCase().includes(q) || item.id.includes(q));
      if (matched) {
        navigateTab(matched.id);
        setSearchQuery('');
      }
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between gap-4 p-4">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between px-2">
          <Link href={`/${locale}`}>
            <BiternoLogo variant="horizontal" locale={locale} size={30} />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-md p-1 text-brand-text-muted hover:text-brand-text lg:hidden cursor-pointer"
            aria-label={dict.common.actions.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-col gap-4">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="flex flex-col gap-1">
              <span className="px-2.5 text-[11px] font-semibold uppercase tracking-wide text-brand-text-muted">
                {group.groupLabel}
              </span>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer text-start',
                      active
                        ? 'bg-brand-lime text-brand-on-lime font-semibold'
                        : 'text-brand-text-muted hover:bg-brand-elevated hover:text-brand-text'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <button
        type="button"
        onClick={async () => {
          await fetch('/api/v1/auth/logout', { method: 'POST' });
          router.push(`/${locale}/login`);
        }}
        className="flex items-center gap-2.5 rounded-lg border border-brand-border bg-brand-bg px-3 py-2.5 text-xs font-semibold text-brand-text-muted hover:border-brand-danger hover:text-brand-danger cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
        <span>{dict.dashboard.logout}</span>
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-bg text-brand-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-brand-border bg-brand-surface lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Tablet Collapsible Icon Rail (md only, 768px-1023px) */}
      <aside
        aria-label={dict.dashboard.tabletNav.railAria}
        className="hidden md:flex lg:hidden w-[76px] shrink-0 border-e border-brand-border bg-brand-surface flex-col items-center py-4 gap-4"
      >
        <div className="sticky top-4 flex w-full flex-col items-center gap-4 px-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={dict.dashboard.tabletNav.menuOpenAria}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <nav aria-label={dict.dashboard.tabletNav.railAria} className="flex w-full flex-col gap-2">
            {tabletRailItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-11 w-full items-center justify-center rounded-lg transition-colors cursor-pointer',
                    active
                      ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                      : 'text-brand-text-muted hover:bg-brand-elevated hover:text-brand-text'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Mobile & Tablet Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside className="h-full w-72 overflow-y-auto border-e border-brand-border bg-brand-surface">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[60px] md:h-[72px] items-center justify-between gap-2 sm:gap-4 border-b border-brand-border bg-brand-bg/95 px-3 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-surface text-brand-text md:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href={`/${locale}`} className="flex items-center md:hidden shrink-0">
              <BiternoLogo variant="horizontal" locale={locale} size={26} />
            </Link>

            <div className="relative hidden md:block md:w-72 lg:w-80">
              <Search
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
                  locale === 'fa' ? 'right-3' : 'left-3'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={dict.dashboard.searchPlaceholder}
                className={`w-full rounded-lg border border-brand-border bg-brand-surface py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
                  locale === 'fa' ? 'pr-9 pl-3' : 'pl-9 pr-3'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Badge variant="positive" className="hidden lg:inline-flex">
              {snapshot.user.verificationStatus === 'verified'
                ? dict.dashboard.verifiedBadge
                : dict.dashboard.pendingBadge}
            </Badge>

            <Suspense fallback={<div className="h-8 w-12 rounded-md bg-brand-surface" />}>
              <LanguageSwitcher locale={locale} label={dict.common.language.switchLabel} />
            </Suspense>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label={dict.dashboard.notificationsTitle}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-surface text-brand-text hover:border-brand-lime cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-lime text-[10px] font-bold text-brand-on-lime">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute top-11 z-40 w-80 rounded-xl border border-brand-border bg-brand-surface p-4 shadow-2xl ${
                    locale === 'fa' ? 'left-0' : 'right-0'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between border-b border-brand-border pb-2">
                    <span className="text-xs font-bold text-brand-text">
                      {dict.dashboard.notificationsTitle}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch('/api/v1/notifications', { method: 'PATCH' });
                        await refreshDashboard();
                      }}
                      className="text-[11px] font-semibold text-brand-lime hover:underline cursor-pointer"
                    >
                      {dict.dashboard.markAllRead}
                    </button>
                  </div>
                  <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto">
                    {snapshot.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigateWithParams('notifications', { id: n.id });
                        }}
                        className="w-full rounded-lg border border-brand-border bg-brand-bg p-2.5 text-start text-xs transition-colors hover:border-brand-lime cursor-pointer"
                      >
                        <div className="flex items-center justify-between font-semibold text-brand-text">
                          <span>{locale === 'fa' ? n.titleFa : n.titleEn}</span>
                          {n.unread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-lime" />}
                        </div>
                        <p className="mt-1 text-brand-text-muted line-clamp-2">
                          {locale === 'fa' ? n.descFa : n.descEn}
                        </p>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigateTab('notifications');
                    }}
                    className="mt-3 w-full rounded-lg border border-brand-border bg-brand-elevated py-2 text-center text-xs font-semibold text-brand-lime hover:border-brand-lime cursor-pointer"
                  >
                    {dict.dashboard.viewAllNotifications}
                  </button>
                </div>
              )}
            </div>

            {/* Profile Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-brand-border bg-brand-surface px-2.5 py-1.5 hover:border-brand-lime cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-lime text-[11px] font-bold text-brand-on-lime">
                  {locale === 'fa' ? snapshot.user.initialsFa : snapshot.user.initialsEn}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-brand-text">
                  {locale === 'fa' ? snapshot.user.nameFa : snapshot.user.nameEn}
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  className={`absolute top-11 z-40 w-52 rounded-xl border border-brand-border bg-brand-surface p-2 shadow-2xl ${
                    locale === 'fa' ? 'left-0' : 'right-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigateTab('profile');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-brand-text hover:bg-brand-elevated cursor-pointer"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-brand-lime" />
                    <span>{dict.dashboard.navItems.profile}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigateTab('security');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-brand-text hover:bg-brand-elevated cursor-pointer"
                  >
                    <Shield className="h-3.5 w-3.5 text-brand-lime" />
                    <span>{dict.dashboard.navItems.security}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Sub-View */}
        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">
          <div className="mx-auto max-w-[1200px]">
            {activeTab === 'overview' && (
              <DashboardOverview
                locale={locale}
                dict={dict}
                wallet={snapshot.wallet}
                transactions={snapshot.transactions}
                markets={snapshot.markets}
                onNavigateTab={navigateTab}
                onOpenQuickActions={() => setQuickActionsOpen(true)}
              />
            )}

            {activeTab === 'quick-trade' && (
              <ExchangeConverter
                key={`${fromParam}-${toParam}`}
                locale={locale}
                dict={dict}
                currencies={snapshot.markets}
                initialFrom={fromParam}
                initialTo={toParam}
                initialAmount="250"
                mode="guided"
                balances={snapshot.wallet.balances}
                onNavigateTab={navigateTab}
                onCompleted={refreshDashboard}
              />
            )}

            {activeTab === 'markets' && (
              <DashboardMarketsView
                locale={locale}
                dict={dict}
                markets={snapshot.markets}
                favorites={snapshot.favorites}
                balances={snapshot.wallet.balances}
                selectedAsset={assetParam}
                onSelectAsset={(code) =>
                  code ? navigateWithParams('markets', { asset: code }) : navigateTab('markets')
                }
                onToggleFavorite={handleToggleFavorite}
                onStartExchange={(from, to) => navigateWithParams('quick-trade', { from, to })}
                onNavigateTab={navigateTab}
              />
            )}

            {activeTab === 'favorites' && (
              <DashboardFavoritesView
                locale={locale}
                dict={dict}
                markets={snapshot.markets}
                favorites={snapshot.favorites}
                onToggleFavorite={handleToggleFavorite}
                onSelectAsset={(code) => navigateWithParams('markets', { asset: code })}
                onStartExchange={(from, to) => navigateWithParams('quick-trade', { from, to })}
                onNavigateTab={navigateTab}
              />
            )}

            {activeTab === 'wallet' && (
              <DashboardWalletView
                locale={locale}
                dict={dict}
                wallet={snapshot.wallet}
                transactions={snapshot.transactions}
                selectedAsset={assetParam}
                onSelectAsset={(code) =>
                  code ? navigateWithParams('wallet', { asset: code }) : navigateTab('wallet')
                }
                onNavigateTab={navigateTab}
                onStartExchange={(from, to) => navigateWithParams('quick-trade', { from, to })}
                onGoOperation={(tab, asset, channel) =>
                  navigateWithParams(tab, { asset, channel })
                }
              />
            )}

            {(activeTab === 'deposit' || activeTab === 'withdraw') && (
              <DashboardDepositWithdrawView
                key={`${activeTab}-${channelParam}-${assetParam ?? ''}`}
                mode={activeTab}
                dict={dict}
                wallet={snapshot.wallet}
                deposits={snapshot.deposits}
                withdrawals={snapshot.withdrawals}
                addresses={snapshot.addresses}
                initialChannel={channelParam}
                initialAsset={assetParam ?? undefined}
                onNavigateTab={navigateTab}
                onUpdated={refreshDashboard}
              />
            )}

            {activeTab === 'addresses' && (
              <DashboardAddressesView
                locale={locale}
                dict={dict}
                addresses={snapshot.addresses}
                onNavigateTab={navigateTab}
                onUpdated={refreshDashboard}
              />
            )}

            {activeTab === 'transactions' && (
              <DashboardTransactionsView
                key={txRefParam ?? 'transactions-list'}
                locale={locale}
                dict={dict}
                transactions={snapshot.transactions}
                initialTxRef={txRefParam}
                onNavigateTab={navigateTab}
              />
            )}

            {activeTab === 'notifications' && (
              <DashboardNotificationsView
                key={idParam ?? 'notifications-list'}
                locale={locale}
                dict={dict}
                notifications={snapshot.notifications}
                initialNotificationId={idParam}
                onUpdated={refreshDashboard}
                onViewTransaction={(txRef) =>
                  txRef
                    ? navigateWithParams('transactions', { txRef })
                    : navigateTab('transactions')
                }
                onNavigateTab={navigateTab}
                referralCode={snapshot.user.referralCode}
              />
            )}

            {activeTab === 'bots' && (
              <DashboardBotsView
                locale={locale}
                dict={dict}
                bots={snapshot.bots}
                balances={snapshot.wallet.balances}
                onUpdated={refreshDashboard}
                onNavigateTab={navigateTab}
              />
            )}

            {activeTab === 'pools' && (
              <DashboardPoolsView
                locale={locale}
                dict={dict}
                pools={snapshot.pools}
                participations={snapshot.poolParticipations ?? []}
                balances={snapshot.wallet.balances}
                onUpdated={refreshDashboard}
                onNavigateTab={navigateTab}
              />
            )}

            {(activeTab === 'referral' ||
              activeTab === 'profile' ||
              activeTab === 'kyc' ||
              activeTab === 'security' ||
              activeTab === 'settings' ||
              activeTab === 'tickets' ||
              activeTab === 'help') && (
              <DashboardAccountViews
                key={activeTab}
                tab={activeTab}
                locale={locale}
                dict={dict}
                user={snapshot.user}
                tickets={snapshot.tickets}
                sessions={snapshot.sessions}
                loginHistory={snapshot.loginHistory}
                kyc={snapshot.kyc}
                notificationPrefs={snapshot.notificationPrefs}
                accountPrefs={snapshot.accountPrefs}
                referrals={snapshot.referrals}
                initialArticleId={articleParam}
                onNavigateTab={navigateWithParams}
                onUpdated={refreshDashboard}
              />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< md) */}
      <nav
        aria-label={dict.dashboard.mobileNav.ariaLabel}
        className="fixed bottom-0 inset-x-0 z-40 grid h-[68px] grid-cols-5 border-t border-brand-border bg-brand-surface md:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = item.matchTabs.includes(activeTab);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer',
                active
                  ? 'border-t-2 border-brand-lime text-brand-lime font-semibold'
                  : 'border-t-2 border-transparent text-brand-text-muted hover:text-brand-text'
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Actions Dialog */}
      <Dialog
        open={quickActionsOpen}
        onClose={() => setQuickActionsOpen(false)}
        title={dict.dashboard.overview.quickActionsTitle}
        subtitle={dict.dashboard.overview.quickActionsSubtitle}
        closeLabel={dict.common.actions.close}
      >
        <div className="grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => navigateTab('quick-trade')}
            className="flex items-center justify-between rounded-xl border border-brand-lime/40 bg-brand-elevated p-4 text-start hover:border-brand-lime cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ArrowLeftRight className="h-5 w-5 text-brand-lime" />
              <span className="text-sm font-semibold text-brand-text">
                {dict.dashboard.navItems['quick-trade']}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigateTab('deposit')}
            className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-4 text-start hover:border-brand-lime cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ArrowDownToLine className="h-5 w-5 text-brand-success" />
              <span className="text-sm font-semibold text-brand-text">
                {dict.dashboard.navItems.deposit}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigateTab('withdraw')}
            className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-4 text-start hover:border-brand-lime cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ArrowUpFromLine className="h-5 w-5 text-brand-warning" />
              <span className="text-sm font-semibold text-brand-text">
                {dict.dashboard.navItems.withdraw}
              </span>
            </div>
          </button>
        </div>
      </Dialog>
    </div>
  );
}
