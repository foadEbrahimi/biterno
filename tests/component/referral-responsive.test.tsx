import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardMarketsView } from '@/features/dashboard/dashboard-markets-views';
import { DashboardReferralModule } from '@/features/dashboard/dashboard-referral-views';
import { DashboardShell } from '@/features/dashboard/dashboard-shell';
import { DashboardWalletView } from '@/features/dashboard/dashboard-wallet-views';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_ADDRESSES,
  SEED_BOTS,
  SEED_CURRENCIES,
  SEED_FAVORITES,
  SEED_NOTIFICATIONS,
  SEED_POOLS,
  SEED_POOL_PARTICIPATIONS,
  SEED_REFERRALS,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
  SEED_USER,
} from '@/server/repositories/mock-data';
import { walletService } from '@/server/services/wallet.service';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/fa/dashboard',
}));

describe('Referral Overview, Referral History, and Responsive Tablet/Mobile Shells', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn(async () => {}) },
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Invite Friends overview metrics, copies code/link, and switches to Referral History & Empty State', () => {
    const dict = getDictionary('fa');
    render(
      <div dir="rtl">
        <DashboardReferralModule
          locale="fa"
          dict={dict}
          user={SEED_USER}
          referrals={SEED_REFERRALS}
        />
      </div>
    );

    expect(screen.getByText('DEMO-REF-8492')).toBeInTheDocument();
    expect(screen.getByText('https://biterno.app/ref/DEMO-REF-8492')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText(dict.dashboard.referralCenter.metrics.rewardConfigurable)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.referralCenter.copyCodeBtn));
    expect(screen.getByRole('status')).toHaveTextContent(dict.dashboard.referralCenter.copiedToast);

    // Navigate to History sub-view
    fireEvent.click(screen.getByText(dict.dashboard.referralCenter.historyBtn));
    expect(screen.getByText(dict.dashboard.referralCenter.history.title)).toBeInTheDocument();
    expect(screen.getAllByText('USR-***-901').length).toBeGreaterThan(0);
    expect(screen.getAllByText('USR-***-842').length).toBeGreaterThan(0);
    expect(screen.getAllByText('USR-***-773').length).toBeGreaterThan(0);

    // Toggle Empty State
    fireEvent.click(screen.getByText(dict.dashboard.referralCenter.history.stateEmpty));
    expect(screen.getByText(dict.dashboard.referralCenter.history.emptyTitle)).toBeInTheDocument();

    // Return to Overview
    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.referralCenter.history.backAria })
    );
    expect(screen.getByText(dict.dashboard.referralCenter.heroTitle)).toBeInTheDocument();
  });

  it('renders Tablet icon rail, Mobile 5-slot bottom nav, and compact mobile Markets & Wallet views in English LTR', async () => {
    const dict = getDictionary('en');
    const wallet = await walletService.getWallet();

    render(
      <div dir="ltr">
        <DashboardShell
          locale="en"
          dict={dict}
          initialSnapshot={{
            user: SEED_USER,
            wallet,
            transactions: [...SEED_TRANSACTIONS],
            markets: [...SEED_CURRENCIES],
            favorites: [...SEED_FAVORITES],
            addresses: [...SEED_ADDRESSES],
            notifications: [...SEED_NOTIFICATIONS],
            bots: [...SEED_BOTS],
            pools: [...SEED_POOLS],
            poolParticipations: [...SEED_POOL_PARTICIPATIONS],
            tickets: [...SEED_TICKETS],
            deposits: [],
            withdrawals: [],
            referrals: [...SEED_REFERRALS],
          }}
        />
      </div>
    );

    // Tablet compact navigation rail present
    expect(
      screen.getByRole('complementary', { name: dict.dashboard.tabletNav.railAria })
    ).toBeInTheDocument();

    // Mobile bottom 5-tab navigation bar present
    const mobileNav = screen.getByRole('navigation', {
      name: dict.dashboard.mobileNav.ariaLabel,
    });
    expect(mobileNav).toBeInTheDocument();
    expect(mobileNav).toHaveTextContent(dict.dashboard.mobileNav.home);
    expect(mobileNav).toHaveTextContent(dict.dashboard.mobileNav.markets);
    expect(mobileNav).toHaveTextContent(dict.dashboard.mobileNav.trade);
    expect(mobileNav).toHaveTextContent(dict.dashboard.mobileNav.wallet);
    expect(mobileNav).toHaveTextContent(dict.dashboard.mobileNav.account);

    // Overview 4th quick action tile present
    expect(screen.getByText(dict.dashboard.mobileNav.botsAndPools)).toBeInTheDocument();

    cleanup();

    // Verify Markets view supports Favorites quick filter
    render(
      <div dir="ltr">
        <DashboardMarketsView
          locale="en"
          dict={dict}
          markets={SEED_CURRENCIES}
          favorites={SEED_FAVORITES}
          balances={wallet.balances}
          onSelectAsset={vi.fn()}
          onToggleFavorite={vi.fn(async () => {})}
          onStartExchange={vi.fn()}
          onNavigateTab={vi.fn()}
        />
      </div>
    );
    fireEvent.click(screen.getByRole('tab', { name: dict.dashboard.navItems.favorites }));
    expect(screen.getAllByText(/BTC/).length).toBeGreaterThan(0);

    cleanup();

    // Verify Wallet view renders asset rows cleanly
    render(
      <div dir="ltr">
        <DashboardWalletView
          locale="en"
          dict={dict}
          wallet={wallet}
          transactions={SEED_TRANSACTIONS}
          onSelectAsset={vi.fn()}
          onNavigateTab={vi.fn()}
          onStartExchange={vi.fn()}
          onGoOperation={vi.fn()}
        />
      </div>
    );
    expect(screen.getAllByText(/IRR/).length).toBeGreaterThan(0);
  });
});
