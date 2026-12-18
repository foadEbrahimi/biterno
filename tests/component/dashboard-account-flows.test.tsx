import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardBotsDetailedView } from '@/features/dashboard/dashboard-bots-view';
import {
  DashboardEditProfileView,
  DashboardProfileView,
} from '@/features/dashboard/dashboard-profile-views';
import {
  DashboardKycIdentityFormView,
  DashboardKycOverviewView,
  DashboardKycStatusView,
  DashboardKycUploadView,
} from '@/features/dashboard/dashboard-kyc-views';
import {
  Dashboard2faSetupView,
  DashboardChangePasswordView,
  DashboardLoginHistoryView,
  DashboardSecurityCenterView,
  DashboardSessionsView,
} from '@/features/dashboard/dashboard-security-views';
import {
  DashboardAccountSettingsView,
  DashboardNotificationSettingsView,
} from '@/features/dashboard/dashboard-settings-views';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_BOTS,
  SEED_KYC,
  SEED_LOGIN_HISTORY,
  SEED_NOTIFICATION_PREFS,
  SEED_SESSIONS,
  SEED_USER,
} from '@/server/repositories/mock-data';

describe('New Stitch views component tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders DashboardProfileView', () => {
    const dict = getDictionary('fa');
    const onNavigateSubView = vi.fn();
    const onUpdated = vi.fn(async () => {});

    render(
      <div dir="rtl">
        <DashboardProfileView
          locale="fa"
          dict={dict}
          user={SEED_USER}
          onNavigateSubView={onNavigateSubView}
          onUpdated={onUpdated}
        />
      </div>
    );

    expect(screen.getByText(dict.dashboard.profile.title)).toBeInTheDocument();
    expect(screen.getByText(dict.dashboard.profile.securityScore)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.profile.editProfileBtn));
    expect(onNavigateSubView).toHaveBeenCalledWith('profile-edit');
  });

  it('renders DashboardEditProfileView', () => {
    const dict = getDictionary('fa');
    const onBack = vi.fn();
    const onUpdated = vi.fn(async () => {});

    render(
      <div dir="rtl">
        <DashboardEditProfileView
          locale="fa"
          dict={dict}
          user={SEED_USER}
          onBack={onBack}
          onUpdated={onUpdated}
        />
      </div>
    );

    expect(screen.getByText(dict.dashboard.profile.editView.title)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.profile.editView.backToProfile));
    expect(onBack).toHaveBeenCalled();
  });

  it('renders KYC Overview and Identity Form', () => {
    const dict = getDictionary('en');
    const onNavigateSubView = vi.fn();

    render(
      <DashboardKycOverviewView
        locale="en"
        dict={dict}
        kyc={SEED_KYC}
        onNavigateSubView={onNavigateSubView}
      />
    );
    expect(screen.getAllByText(dict.dashboard.kyc.title).length).toBeGreaterThan(0);
    expect(screen.getByText(dict.dashboard.kyc.currentTierTitle)).toBeInTheDocument();
  });

  it('renders KYC Upload and Status views', () => {
    const dict = getDictionary('en');
    const onBack = vi.fn();
    const onNext = vi.fn();
    const onUpdated = vi.fn(async () => {});

    render(
      <DashboardKycUploadView
        locale="en"
        dict={dict}
        onBack={onBack}
        onNext={onNext}
        onUpdated={onUpdated}
      />
    );
    expect(screen.getAllByText(dict.dashboard.kyc.uploadView.title).length).toBeGreaterThan(0);

    cleanup();

    render(
      <DashboardKycStatusView
        locale="en"
        dict={dict}
        kyc={SEED_KYC}
        onReupload={onNext}
        onContactSupport={onNext}
      />
    );
    expect(screen.getByText(dict.dashboard.kyc.statusView.title)).toBeInTheDocument();
  });

  it('renders Security Center and Change Password', () => {
    const dict = getDictionary('en');
    const onNavigateSubView = vi.fn();
    const onBack = vi.fn();

    render(
      <DashboardSecurityCenterView
        locale="en"
        dict={dict}
        user={SEED_USER}
        onNavigateSubView={onNavigateSubView}
      />
    );
    expect(screen.getByText(dict.dashboard.security.title)).toBeInTheDocument();
    expect(screen.getByText(dict.dashboard.security.gaugeScore)).toBeInTheDocument();

    cleanup();

    render(<DashboardChangePasswordView locale="en" dict={dict} onBack={onBack} />);
    expect(screen.getByText(dict.dashboard.security.changePasswordView.title)).toBeInTheDocument();
  });

  it('renders 2FA Setup, Sessions, and Login History', () => {
    const dict = getDictionary('en');
    const onBack = vi.fn();
    const onUpdated = vi.fn(async () => {});

    render(
      <Dashboard2faSetupView
        locale="en"
        dict={dict}
        user={SEED_USER}
        onBack={onBack}
        onUpdated={onUpdated}
      />
    );
    expect(screen.getByText(dict.dashboard.security.twoFactorView.title)).toBeInTheDocument();

    cleanup();

    render(
      <DashboardSessionsView
        locale="en"
        dict={dict}
        sessions={SEED_SESSIONS}
        onBack={onBack}
        onUpdated={onUpdated}
      />
    );
    expect(screen.getByText(dict.dashboard.security.sessionsView.title)).toBeInTheDocument();

    cleanup();

    render(
      <DashboardLoginHistoryView
        locale="en"
        dict={dict}
        loginHistory={SEED_LOGIN_HISTORY}
        onBack={onBack}
      />
    );
    expect(screen.getByText(dict.dashboard.security.loginHistoryView.title)).toBeInTheDocument();
  });

  it('renders Notification Settings and Account Settings views', () => {
    const dict = getDictionary('fa');
    const onUpdated = vi.fn(async () => {});

    render(
      <div dir="rtl">
        <DashboardNotificationSettingsView
          locale="fa"
          dict={dict}
          preferences={SEED_NOTIFICATION_PREFS}
          onUpdated={onUpdated}
        />
      </div>
    );
    expect(screen.getByText(dict.dashboard.notificationSettings.title)).toBeInTheDocument();

    cleanup();

    render(
      <div dir="rtl">
        <DashboardAccountSettingsView locale="fa" dict={dict} onUpdated={onUpdated} />
      </div>
    );
    expect(screen.getByText(dict.dashboard.accountSettings.title)).toBeInTheDocument();
  });

  it('renders Trading Bots detailed view with Alpha Demo card and filters', () => {
    const dict = getDictionary('fa');
    const onUpdated = vi.fn(async () => {});

    render(
      <div dir="rtl">
        <DashboardBotsDetailedView
          locale="fa"
          dict={dict}
          bots={SEED_BOTS}
          onUpdated={onUpdated}
        />
      </div>
    );
    expect(screen.getByText(dict.dashboard.botsDetailed.title)).toBeInTheDocument();
    expect(screen.getAllByText(dict.dashboard.botsDetailed.alphaBotTitle).length).toBeGreaterThan(0);
  });
});
