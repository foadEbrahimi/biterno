'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  Eye,
  FileText,
  Layers,
  Pause,
  Play,
  Plus,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import {
  BotDetailsView,
  BotPerformanceView,
  BotSetupView,
  MyBotsView,
} from './dashboard-bots-subpages';
import type { Dictionary } from '@/messages';
import type { Balance, Locale, TradingBotConfig } from '@/types/domain';

type BotsSubView = 'overview' | 'my-bots' | 'details' | 'setup' | 'performance';

export function DashboardBotsDetailedView({
  locale,
  dict,
  bots = [],
  balances = [],
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  bots?: readonly TradingBotConfig[];
  balances?: readonly Balance[];
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';

  const [subView, setSubView] = useState<BotsSubView>('overview');
  const [selectedBotId, setSelectedBotId] = useState<string>(bots[0]?.id ?? 'bot-1');

  const [filter, setFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [createModal, setCreateModal] = useState(false);
  const [inspectBot, setInspectBot] = useState<TradingBotConfig | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [pair, setPair] = useState('IRR → USDT');
  const [schedule, setSchedule] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [amountPerCycle, setAmountPerCycle] = useState('5000000');
  const [submitting, setSubmitting] = useState(false);

  const selectedBot = bots.find((b) => b.id === selectedBotId) ?? bots[0];

  const toggleBot = async (id: string) => {
    await fetch('/api/v1/bots', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    await onUpdated();
    if (inspectBot && inspectBot.id === id) {
      setInspectBot((prev) =>
        prev
          ? {
              ...prev,
              status: prev.status === 'paused' ? 'scheduled_demo' : 'paused',
            }
          : null
      );
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await fetch('/api/v1/bots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, pair, schedule, amountPerCycle }),
      });
      setName('');
      setCreateModal(false);
      await onUpdated();
    } finally {
      setSubmitting(false);
    }
  };

  const subNavBar = (
    <div className="flex flex-wrap items-center gap-2 border-b border-brand-border/60 pb-3">
      <button
        type="button"
        onClick={() => setSubView('overview')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          subView === 'overview'
            ? 'bg-brand-lime text-brand-on-lime'
            : 'bg-brand-surface text-brand-text-muted hover:text-brand-text border border-brand-border'
        }`}
      >
        <Layers className="h-3.5 w-3.5" />
        <span>{dict.dashboard.botsDetailed.subNav.overview}</span>
      </button>
      <button
        type="button"
        onClick={() => setSubView('my-bots')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          subView === 'my-bots'
            ? 'bg-brand-lime text-brand-on-lime'
            : 'bg-brand-surface text-brand-text-muted hover:text-brand-text border border-brand-border'
        }`}
      >
        <BarChart3 className="h-3.5 w-3.5" />
        <span>
          {dict.dashboard.botsDetailed.subNav.myBots} ({bots.length})
        </span>
      </button>
      <button
        type="button"
        onClick={() => setSubView('setup')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          subView === 'setup'
            ? 'bg-brand-lime text-brand-on-lime'
            : 'bg-brand-surface text-brand-text-muted hover:text-brand-text border border-brand-border'
        }`}
      >
        <Rocket className="h-3.5 w-3.5" />
        <span>{dict.dashboard.botsDetailed.subNav.setupBot}</span>
      </button>
    </div>
  );

  if (subView === 'details' && selectedBot) {
    return (
      <BotDetailsView
        locale={locale}
        dict={dict}
        bot={selectedBot}
        onBack={() => setSubView('overview')}
        onStartSetup={() => setSubView('setup')}
      />
    );
  }

  if (subView === 'setup') {
    return (
      <BotSetupView
        locale={locale}
        dict={dict}
        bots={bots}
        balances={balances}
        initialBotId={selectedBotId}
        onBack={() => setSubView('details')}
        onCancel={() => setSubView('overview')}
        onViewMyBots={() => setSubView('my-bots')}
        onUpdated={onUpdated}
      />
    );
  }

  if (subView === 'my-bots') {
    return (
      <div className="flex flex-col gap-6 max-w-6xl">
        {subNavBar}
        <MyBotsView
          locale={locale}
          dict={dict}
          bots={bots}
          onLaunchNew={() => setSubView('setup')}
          onSelectBotPerformance={(b) => {
            setSelectedBotId(b.id);
            setSubView('performance');
          }}
        />
      </div>
    );
  }

  if (subView === 'performance' && selectedBot) {
    return (
      <BotPerformanceView
        locale={locale}
        dict={dict}
        bot={selectedBot}
        onBack={() => setSubView('my-bots')}
        onUpdated={onUpdated}
      />
    );
  }

  const filteredBots = bots.filter((b) => {
    if (filter === 'active') return b.status === 'scheduled_demo';
    if (filter === 'paused') return b.status === 'paused';
    return true;
  });

  const featuredBot = bots.find((b) => b.id === 'bot-1') || bots[0];

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {subNavBar}

      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-brand-text md:text-2xl">
            {dict.dashboard.botsDetailed.title}
          </h2>
          <p className="mt-1 text-sm text-brand-text-muted">
            {dict.dashboard.botsDetailed.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSubView('my-bots')}>
            <BarChart3 className="h-4 w-4" />
            <span>{dict.dashboard.botsDetailed.subNav.myBots}</span>
          </Button>
          <Button variant="lime" size="sm" onClick={() => setCreateModal(true)}>
            <Plus className="h-4 w-4" />
            <span>{dict.dashboard.botsDetailed.createNewBtn}</span>
          </Button>
        </div>
      </div>

      <DemoNoticeBanner text={dict.dashboard.botsDetailed.disclaimer} />

      {/* Featured Alpha Demo Bot Card */}
      {featuredBot && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-brand-lime/40 bg-brand-surface p-6 shadow-xl">
          <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-brand-lime/10 blur-2xl pointer-events-none" />

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-lime text-brand-bg font-black shadow-lg">
                <Bot className="h-7 w-7" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="lime" className="text-[10px]">
                    <Sparkles className="h-3 w-3" />
                    <span>{dict.dashboard.botsDetailed.featuredBadge}</span>
                  </Badge>
                  <Badge
                    variant={featuredBot.status === 'scheduled_demo' ? 'positive' : 'secondary'}
                    className="text-[10px]"
                  >
                    {featuredBot.status === 'scheduled_demo' ? (
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-success animate-pulse" />
                        {dict.dashboard.botsDetailed.activeBots}
                      </span>
                    ) : (
                      dict.dashboard.botsDetailed.pausedBots
                    )}
                  </Badge>
                </div>

                <h3 className="mt-2 text-base font-bold text-brand-text">
                  {isRtl ? featuredBot.nameFa : featuredBot.nameEn}
                </h3>
                <p className="mt-1 text-xs text-brand-text-muted max-w-xl">
                  {dict.dashboard.botsDetailed.alphaBotDesc}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-mono">
                  <span className="rounded-md border border-brand-border bg-brand-bg px-2.5 py-1 text-brand-lime">
                    {featuredBot.pair}
                  </span>
                  <span className="text-brand-text-muted">
                    {dict.dashboard.botsDetailed.scheduleLabel}:{' '}
                    <strong className="text-brand-text font-semibold">
                      {dict.dashboard.bots.schedules[featuredBot.schedule]}
                    </strong>
                  </span>
                  <span className="text-brand-text-muted">
                    {dict.dashboard.botsDetailed.amountLabel}:{' '}
                    <strong className="text-brand-text font-semibold" dir="ltr">
                      {Number(featuredBot.amountPerCycle).toLocaleString()}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedBotId(featuredBot.id);
                  setSubView('details');
                }}
              >
                <FileText className="h-4 w-4" />
                <span>{dict.dashboard.botsDetailed.details.title}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setInspectBot(featuredBot)}
              >
                <Eye className="h-4 w-4" />
                <span>{dict.dashboard.botsDetailed.inspectBtn}</span>
              </Button>
              <Button
                variant={featuredBot.status === 'scheduled_demo' ? 'secondary' : 'lime'}
                size="sm"
                onClick={() => toggleBot(featuredBot.id)}
              >
                {featuredBot.status === 'scheduled_demo' ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>{dict.dashboard.botsDetailed.pauseBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>{dict.dashboard.botsDetailed.resumeBtn}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-brand-border/60 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-brand-elevated text-brand-lime shadow'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {dict.dashboard.botsDetailed.allBots} ({bots.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === 'active'
                ? 'bg-brand-elevated text-brand-lime shadow'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {dict.dashboard.botsDetailed.activeBots} (
            {bots.filter((b) => b.status === 'scheduled_demo').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('paused')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === 'paused'
                ? 'bg-brand-elevated text-brand-lime shadow'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {dict.dashboard.botsDetailed.pausedBots} (
            {bots.filter((b) => b.status === 'paused').length})
          </button>
        </div>
      </div>

      {/* Bot Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredBots.map((bot) => (
          <div
            key={bot.id}
            className="flex flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 transition-colors hover:border-brand-border/90"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-brand-border bg-brand-bg px-2 py-0.5 font-mono text-[11px] font-bold text-brand-lime">
                  {bot.pair}
                </span>
                <Badge
                  variant={bot.status === 'scheduled_demo' ? 'positive' : 'secondary'}
                  className="text-[10px]"
                >
                  {bot.status === 'scheduled_demo'
                    ? dict.dashboard.botsDetailed.activeBots
                    : bot.status === 'paused'
                      ? dict.dashboard.botsDetailed.pausedBots
                      : bot.status === 'pending'
                        ? dict.dashboard.botsDetailed.myBots.statusPending
                        : dict.dashboard.botsDetailed.myBots.statusTerminated}
                </Badge>
              </div>

              <h4 className="mt-3 text-sm font-bold text-brand-text">
                {isRtl ? bot.nameFa : bot.nameEn}
              </h4>

              <div className="mt-3 flex flex-col gap-1.5 border-t border-brand-border/40 pt-3 text-xs text-brand-text-muted">
                <div className="flex items-center justify-between">
                  <span>{dict.dashboard.botsDetailed.scheduleLabel}:</span>
                  <span className="font-semibold text-brand-text">
                    {dict.dashboard.bots.schedules[bot.schedule]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{dict.dashboard.botsDetailed.amountLabel}:</span>
                  <span className="font-mono font-semibold text-brand-text" dir="ltr">
                    {Number(bot.amountPerCycle).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-brand-border/40 pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedBotId(bot.id);
                  setSubView('details');
                }}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{dict.dashboard.botsDetailed.details.title}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setInspectBot(bot)}>
                <Eye className="h-3.5 w-3.5" />
                <span>{dict.dashboard.botsDetailed.inspectBtn}</span>
              </Button>
              <Button
                variant={bot.status === 'scheduled_demo' ? 'secondary' : 'lime'}
                size="sm"
                onClick={() => toggleBot(bot.id)}
              >
                {bot.status === 'scheduled_demo' ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>
                  {bot.status === 'scheduled_demo'
                    ? dict.dashboard.botsDetailed.pauseBtn
                    : dict.dashboard.botsDetailed.resumeBtn}
                </span>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Inspect Bot Modal */}
      <Modal
        open={!!inspectBot}
        onClose={() => setInspectBot(null)}
        title={dict.dashboard.botsDetailed.inspectModalTitle}
      >
        {inspectBot && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
              <span className="text-brand-text-muted">{dict.dashboard.botsDetailed.botNameInput}:</span>
              <span className="font-bold text-brand-text">
                {isRtl ? inspectBot.nameFa : inspectBot.nameEn}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
              <span className="text-brand-text-muted">{dict.dashboard.botsDetailed.botPairInput}:</span>
              <span className="font-mono font-bold text-brand-lime">{inspectBot.pair}</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
              <span className="text-brand-text-muted">{dict.dashboard.botsDetailed.scheduleSelect}:</span>
              <span className="font-semibold text-brand-text">
                {dict.dashboard.bots.schedules[inspectBot.schedule]}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
              <span className="text-brand-text-muted">{dict.dashboard.botsDetailed.cycleAmountInput}:</span>
              <span className="font-mono font-bold text-brand-text" dir="ltr">
                {Number(inspectBot.amountPerCycle).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
              <span className="text-brand-text-muted">{dict.dashboard.botsDetailed.statusLabel}:</span>
              <Badge variant={inspectBot.status === 'scheduled_demo' ? 'positive' : 'secondary'}>
                {inspectBot.status === 'scheduled_demo'
                  ? dict.dashboard.botsDetailed.activeBots
                  : dict.dashboard.botsDetailed.pausedBots}
              </Badge>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setInspectBot(null)}>
                {dict.dashboard.addresses.cancelBtn}
              </Button>
              <Button
                variant={inspectBot.status === 'scheduled_demo' ? 'secondary' : 'lime'}
                onClick={() => toggleBot(inspectBot.id)}
              >
                {inspectBot.status === 'scheduled_demo'
                  ? dict.dashboard.botsDetailed.pauseBtn
                  : dict.dashboard.botsDetailed.resumeBtn}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Bot Modal */}
      <Modal
        open={createModal}
        onClose={() => setCreateModal(false)}
        title={dict.dashboard.botsDetailed.createModalTitle}
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-brand-text">
              {dict.dashboard.botsDetailed.botNameInput}
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="DCA Bitcoin Weekly"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-brand-text">
              {dict.dashboard.botsDetailed.botPairInput}
            </label>
            <Select value={pair} onChange={(e) => setPair(e.target.value)}>
              <option value="IRR → USDT">IRR → USDT</option>
              <option value="USDT → BTC">USDT → BTC</option>
              <option value="USD → IRR">USD → IRR</option>
              <option value="IRR → BTC">IRR → BTC</option>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-brand-text">
              {dict.dashboard.botsDetailed.scheduleSelect}
            </label>
            <Select
              value={schedule}
              onChange={(e) => setSchedule(e.target.value as 'daily' | 'weekly' | 'monthly')}
            >
              <option value="daily">{dict.dashboard.bots.schedules.daily}</option>
              <option value="weekly">{dict.dashboard.bots.schedules.weekly}</option>
              <option value="monthly">{dict.dashboard.bots.schedules.monthly}</option>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-brand-text">
              {dict.dashboard.botsDetailed.cycleAmountInput}
            </label>
            <Input
              dir="ltr"
              className="font-mono"
              value={amountPerCycle}
              onChange={(e) => setAmountPerCycle(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button type="button" variant="secondary" onClick={() => setCreateModal(false)}>
              {dict.dashboard.botsDetailed.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting}>
              {submitting ? '...' : dict.dashboard.botsDetailed.saveBotBtn}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
