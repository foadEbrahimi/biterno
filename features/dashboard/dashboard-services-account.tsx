'use client';

import React, { useState } from 'react';
import {
  Bell,
  Sliders,
} from 'lucide-react';
import { DashboardBotsDetailedView } from './dashboard-bots-view';
import { DashboardHelpModule } from './dashboard-help-views';
import { DashboardPoolsModule } from './dashboard-pools-views';
import { DashboardReferralModule } from './dashboard-referral-views';
import { DashboardSupportModule } from './dashboard-support-views';
import {
  DashboardEditProfileView,
  DashboardProfileView,
} from './dashboard-profile-views';
import {
  DashboardKycIdentityFormView,
  DashboardKycOverviewView,
  DashboardKycStatusView,
  DashboardKycUploadView,
} from './dashboard-kyc-views';
import {
  Dashboard2faSetupView,
  DashboardChangePasswordView,
  DashboardLoginHistoryView,
  DashboardSecurityCenterView,
  DashboardSessionsView,
} from './dashboard-security-views';
import {
  DashboardAccountSettingsView,
  DashboardNotificationSettingsView,
} from './dashboard-settings-views';
import type { DashboardTab } from './types';
import type { Dictionary } from '@/messages';
import type {
  AccountPreferences,
  Balance,
  KycDetails,
  Locale,
  LoginHistoryItem,
  NotificationPreferences,
  ParticipationPoolConfig,
  ReferralRecord,
  SessionItem,
  SupportTicket,
  TradingBotConfig,
  User,
  UserPoolParticipation,
} from '@/types/domain';

export function DashboardBotsView({
  locale,
  dict,
  bots,
  balances = [],
  onUpdated,
  onNavigateTab,
}: {
  locale: Locale;
  dict: Dictionary;
  bots: readonly TradingBotConfig[];
  balances?: readonly Balance[];
  onUpdated: () => Promise<void>;
  onNavigateTab?: (tab: DashboardTab) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {onNavigateTab && (
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-1 md:hidden">
          <button
            type="button"
            onClick={() => onNavigateTab('bots')}
            aria-current="page"
            className="rounded-lg bg-brand-bg border border-brand-lime/50 py-2 text-xs font-semibold text-brand-lime cursor-pointer"
          >
            {dict.dashboard.mobileHub.switchBots}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('pools')}
            className="rounded-lg py-2 text-xs font-semibold text-brand-text-muted hover:text-brand-text cursor-pointer"
          >
            {dict.dashboard.mobileHub.switchPools}
          </button>
        </div>
      )}
      <DashboardBotsDetailedView
        locale={locale}
        dict={dict}
        bots={bots}
        balances={balances}
        onUpdated={onUpdated}
      />
    </div>
  );
}

export function DashboardPoolsView({
  locale,
  dict,
  pools,
  participations = [],
  balances = [],
  onUpdated,
  onNavigateTab,
}: {
  locale: Locale;
  dict: Dictionary;
  pools: readonly ParticipationPoolConfig[];
  participations?: readonly UserPoolParticipation[];
  balances?: readonly Balance[];
  onUpdated: () => Promise<void>;
  onNavigateTab?: (tab: DashboardTab) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {onNavigateTab && (
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-1 md:hidden">
          <button
            type="button"
            onClick={() => onNavigateTab('bots')}
            className="rounded-lg py-2 text-xs font-semibold text-brand-text-muted hover:text-brand-text cursor-pointer"
          >
            {dict.dashboard.mobileHub.switchBots}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('pools')}
            aria-current="page"
            className="rounded-lg bg-brand-bg border border-brand-lime/50 py-2 text-xs font-semibold text-brand-lime cursor-pointer"
          >
            {dict.dashboard.mobileHub.switchPools}
          </button>
        </div>
      )}
      <DashboardPoolsModule
        locale={locale}
        dict={dict}
        pools={pools}
        participations={participations}
        balances={balances}
        onUpdated={onUpdated}
      />
    </div>
  );
}

export function DashboardAccountViews({
  tab,
  locale = 'fa',
  dict,
  user,
  tickets = [],
  sessions = [],
  loginHistory = [],
  kyc,
  notificationPrefs,
  accountPrefs,
  referrals = [],
  initialArticleId,
  onNavigateTab,
  onUpdated,
}: {
  tab: 'referral' | 'profile' | 'kyc' | 'security' | 'settings' | 'tickets' | 'help';
  locale?: Locale;
  dict: Dictionary;
  user: User;
  tickets?: readonly SupportTicket[];
  sessions?: readonly SessionItem[];
  loginHistory?: readonly LoginHistoryItem[];
  kyc?: KycDetails;
  notificationPrefs?: NotificationPreferences;
  accountPrefs?: AccountPreferences;
  referrals?: readonly ReferralRecord[];
  initialArticleId?: string | null;
  onNavigateTab?: (tab: DashboardTab, extra?: Record<string, string>) => void;
  onUpdated: () => Promise<void>;
}) {
  const [activeSubView, setActiveSubView] = useState<string>('');
  const [settingsSection, setSettingsSection] = useState<'general' | 'notifications'>('general');

  // Profile flows
  if (tab === 'profile') {
    if (activeSubView === 'profile-edit') {
      return (
        <DashboardEditProfileView
          locale={locale}
          dict={dict}
          user={user}
          onBack={() => setActiveSubView('')}
          onUpdated={onUpdated}
        />
      );
    }
    if (activeSubView === 'security-password') {
      return (
        <DashboardChangePasswordView
          locale={locale}
          dict={dict}
          onBack={() => setActiveSubView('')}
        />
      );
    }
    return (
      <DashboardProfileView
        locale={locale}
        dict={dict}
        user={user}
        sessionsCount={sessions.length}
        onNavigateTab={onNavigateTab}
        onNavigateSubView={(sub) => {
          if (sub === 'security-overview') {
            if (onNavigateTab) onNavigateTab('security');
            else setActiveSubView(sub);
          } else if (sub === 'kyc-overview') {
            if (onNavigateTab) onNavigateTab('kyc');
            else setActiveSubView(sub);
          } else {
            setActiveSubView(sub);
          }
        }}
        onUpdated={onUpdated}
      />
    );
  }

  // KYC flows
  if (tab === 'kyc') {
    if (activeSubView === 'kyc-identity') {
      return (
        <DashboardKycIdentityFormView
          locale={locale}
          dict={dict}
          kyc={kyc}
          onBack={() => setActiveSubView('')}
          onNext={() => setActiveSubView('kyc-upload')}
          onUpdated={onUpdated}
        />
      );
    }
    if (activeSubView === 'kyc-upload') {
      return (
        <DashboardKycUploadView
          locale={locale}
          dict={dict}
          onBack={() => setActiveSubView('kyc-identity')}
          onNext={() => setActiveSubView('kyc-status')}
          onUpdated={onUpdated}
        />
      );
    }
    if (activeSubView === 'kyc-status') {
      return (
        <DashboardKycStatusView
          locale={locale}
          dict={dict}
          kyc={kyc}
          onReupload={() => setActiveSubView('kyc-upload')}
          onContactSupport={() => {
            if (onNavigateTab) onNavigateTab('tickets');
            else setActiveSubView('');
          }}
        />
      );
    }
    return (
      <DashboardKycOverviewView
        locale={locale}
        dict={dict}
        kyc={kyc}
        onNavigateSubView={(sub) => setActiveSubView(sub)}
      />
    );
  }

  // Security flows
  if (tab === 'security' || activeSubView.startsWith('security-')) {
    if (activeSubView === 'security-password') {
      return (
        <DashboardChangePasswordView
          locale={locale}
          dict={dict}
          onBack={() => setActiveSubView('')}
        />
      );
    }
    if (activeSubView === 'security-2fa') {
      return (
        <Dashboard2faSetupView
          locale={locale}
          dict={dict}
          user={user}
          onBack={() => setActiveSubView('')}
          onUpdated={onUpdated}
        />
      );
    }
    if (activeSubView === 'security-sessions') {
      return (
        <DashboardSessionsView
          locale={locale}
          dict={dict}
          sessions={sessions}
          onBack={() => setActiveSubView('')}
          onUpdated={onUpdated}
        />
      );
    }
    if (activeSubView === 'security-logins') {
      return (
        <DashboardLoginHistoryView
          locale={locale}
          dict={dict}
          loginHistory={loginHistory}
          onBack={() => setActiveSubView('')}
        />
      );
    }
    return (
      <DashboardSecurityCenterView
        locale={locale}
        dict={dict}
        user={user}
        onNavigateSubView={(sub) => setActiveSubView(sub)}
      />
    );
  }

  // Settings & Notifications flow
  if (tab === 'settings') {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 border-b border-brand-border/60 pb-3">
          <button
            type="button"
            onClick={() => setSettingsSection('general')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              settingsSection === 'general'
                ? 'bg-brand-elevated text-brand-lime shadow'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>{dict.dashboard.accountSettings.title}</span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsSection('notifications')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              settingsSection === 'notifications'
                ? 'bg-brand-elevated text-brand-lime shadow'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>{dict.dashboard.notificationSettings.title}</span>
          </button>
        </div>

        {settingsSection === 'general' ? (
          <DashboardAccountSettingsView
            locale={locale}
            dict={dict}
            preferences={accountPrefs}
            onUpdated={onUpdated}
          />
        ) : (
          <DashboardNotificationSettingsView
            locale={locale}
            dict={dict}
            preferences={notificationPrefs}
            onUpdated={onUpdated}
          />
        )}
      </div>
    );
  }

  // Referral flow
  if (tab === 'referral') {
    return <DashboardReferralModule locale={locale} dict={dict} user={user} referrals={referrals} />;
  }

  // Support Tickets flow
  if (tab === 'tickets') {
    return (
      <DashboardSupportModule
        locale={locale}
        dict={dict}
        user={user}
        tickets={tickets}
        onUpdated={onUpdated}
        onOpenHelpCenter={() => onNavigateTab?.('help')}
        onOpenHelpArticle={(articleId) =>
          articleId ? onNavigateTab?.('help', { article: articleId }) : onNavigateTab?.('help')
        }
      />
    );
  }

  // Help flow
  return (
    <DashboardHelpModule
      key={initialArticleId ?? 'help-center'}
      locale={locale}
      dict={dict}
      initialArticleId={initialArticleId}
      onOpenSupport={() => onNavigateTab?.('tickets')}
    />
  );
}
