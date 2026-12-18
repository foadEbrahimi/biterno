import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardBotsDetailedView } from '@/features/dashboard/dashboard-bots-view';
import { DashboardPoolsModule } from '@/features/dashboard/dashboard-pools-views';
import { DashboardTransactionsView } from '@/features/dashboard/dashboard-transactions-view';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_BALANCES,
  SEED_BOTS,
  SEED_POOLS,
  SEED_POOL_PARTICIPATIONS,
  SEED_TRANSACTIONS,
} from '@/server/repositories/mock-data';

describe('Trading Bots, Participation Pools, and Transaction History Stitch Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('navigates Trading Bots flows: Overview -> Details -> Setup -> My Bots -> Performance', async () => {
    const dict = getDictionary('fa');
    const onUpdated = vi.fn(async () => {});
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        return new Response(
          JSON.stringify({ success: true, data: { bot: SEED_BOTS[0] } }),
          { status: 201 }
        );
      }
      return new Response(
        JSON.stringify({ success: true, data: { bot: SEED_BOTS[0] } }),
        { status: 200 }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <div dir="rtl">
        <DashboardBotsDetailedView
          locale="fa"
          dict={dict}
          bots={SEED_BOTS}
          balances={SEED_BALANCES}
          onUpdated={onUpdated}
        />
      </div>
    );

    // 1. Overview -> Bot Details
    fireEvent.click(screen.getAllByText(dict.dashboard.botsDetailed.details.title)[0]);
    expect(screen.getByText(dict.dashboard.botsDetailed.details.howItWorksTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.dashboard.botsDetailed.details.specsTitle)).toBeInTheDocument();

    // 2. Details -> Bot Setup
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.details.startSetupCta));
    expect(screen.getByText(dict.dashboard.botsDetailed.setup.title)).toBeInTheDocument();

    // Toggle Insufficient Balance state & verify alert
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.setup.stateInsufficient));
    expect(screen.getByRole('alert')).toHaveTextContent(
      dict.dashboard.botsDetailed.setup.errInsufficient
    );

    // Reset to Default state and submit form
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.setup.stateDefault));
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.setup.confirmBtn));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/v1/bots', expect.objectContaining({ method: 'POST' }));
    });
    expect(screen.getByText(dict.dashboard.botsDetailed.setup.successBanner)).toBeInTheDocument();

    // 3. Setup -> My Bots
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.setup.viewMyBotsBtn));
    expect(screen.getByText(dict.dashboard.botsDetailed.myBots.title)).toBeInTheDocument();

    // Filter by Paused
    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.botsDetailed.myBots.filterPaused })
    );
    expect(screen.getByText('Demo Balance')).toBeInTheDocument();

    // 4. My Bots -> Performance
    fireEvent.click(screen.getAllByText(dict.dashboard.botsDetailed.myBots.detailsPerformanceBtn)[0]);
    expect(screen.getByText(dict.dashboard.botsDetailed.performance.chartTitle)).toBeInTheDocument();

    // Switch chart range and open Resume confirmation modal
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.performance.range30D));
    fireEvent.click(screen.getByText(dict.dashboard.botsDetailed.performance.resumeAction));
    expect(
      screen.getByText(dict.dashboard.botsDetailed.performance.confirmResumeTitle)
    ).toBeInTheDocument();
  });

  it('navigates Participation Pools flows in English LTR including full-pool guard and empty preview', async () => {
    const dict = getDictionary('en');
    const onUpdated = vi.fn(async () => {});
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: { pool: SEED_POOLS[0], participation: SEED_POOL_PARTICIPATIONS[0] },
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <div dir="ltr">
        <DashboardPoolsModule
          locale="en"
          dict={dict}
          pools={SEED_POOLS}
          participations={SEED_POOL_PARTICIPATIONS}
          balances={SEED_BALANCES}
          onUpdated={onUpdated}
        />
      </div>
    );

    // Overview renders featured pool and rows
    expect(screen.getByText(dict.dashboard.pools.overview.title)).toBeInTheDocument();

    // Inspect Full Pool (Pool B) -> verify disabled participate CTA
    fireEvent.click(screen.getByText(dict.dashboard.pools.overview.filterFull));
    fireEvent.click(screen.getByText(dict.dashboard.pools.overview.detailsBtn));
    const disabledButtons = screen.getAllByRole('button', {
      name: dict.dashboard.pools.details.fullDisabledCta,
    });
    expect(disabledButtons[0]).toBeDisabled();

    // Go back to Overview and inspect Featured Pool A -> Participate
    fireEvent.click(screen.getByLabelText(dict.dashboard.pools.details.backAria));
    fireEvent.click(screen.getByText(dict.dashboard.pools.overview.viewTermsBtn));
    fireEvent.click(screen.getByText(dict.dashboard.pools.details.participateCta));
    expect(screen.getByText(dict.dashboard.pools.participation.title)).toBeInTheDocument();

    // Toggle Failed state, then Default, then confirm
    fireEvent.click(screen.getByText(dict.dashboard.pools.participation.stateFailed));
    expect(screen.getByRole('alert')).toHaveTextContent(
      dict.dashboard.pools.participation.errFailed
    );
    fireEvent.click(screen.getByText(dict.dashboard.pools.participation.stateDefault));
    fireEvent.click(screen.getByText(dict.dashboard.pools.participation.confirmBtn));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/pools',
        expect.objectContaining({ method: 'POST' })
      );
    });
    expect(screen.getByText(dict.dashboard.pools.participation.successBanner)).toBeInTheDocument();

    // View My Pools -> Toggle Empty State -> List -> Performance
    fireEvent.click(screen.getByText(dict.dashboard.pools.participation.viewMyPoolsBtn));
    expect(screen.getByText(dict.dashboard.pools.myPools.title)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.pools.myPools.emptyBtn));
    expect(screen.getByText(dict.dashboard.pools.myPools.emptyTitle)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.pools.myPools.listBtn));
    fireEvent.click(screen.getAllByText(dict.dashboard.pools.myPools.detailsLink)[0]);
    expect(screen.getByText(dict.dashboard.pools.performance.chartTitle)).toBeInTheDocument();
  });

  it('filters, paginates, opens Transaction Details and Financial Reports views', () => {
    const dict = getDictionary('fa');
    const onNavigateTab = vi.fn();

    render(
      <div dir="rtl">
        <DashboardTransactionsView
          locale="fa"
          dict={dict}
          transactions={SEED_TRANSACTIONS}
          onNavigateTab={onNavigateTab}
        />
      </div>
    );

    // 4 KPI summary cards rendered
    expect(screen.getByText(dict.dashboard.transactions.kpiTotal)).toBeInTheDocument();
    expect(screen.getByText(String(SEED_TRANSACTIONS.length))).toBeInTheDocument();

    // Page 2 pagination check (8 seed items -> page 2 shows items 6..8)
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('DEMO-TX-8601')).toBeInTheDocument();

    // Open full Transaction Details view -> Copy ID -> View Wallet callback -> Back to History
    fireEvent.click(screen.getAllByText(dict.dashboard.transactions.viewBtn)[0]);
    expect(screen.getByText(dict.dashboard.transactions.detailsView.title)).toBeInTheDocument();
    expect(
      screen.getByText(dict.dashboard.transactions.detailsView.timelineTitle)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.transactions.detailsView.copyRefBtn));
    expect(
      screen.getByText(dict.dashboard.transactions.detailsView.copiedToast)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.transactions.detailsView.viewWalletBtn));
    expect(onNavigateTab).toHaveBeenCalledWith('wallet');

    fireEvent.click(screen.getByText(dict.dashboard.transactions.detailsView.backToHistoryBtn));
    expect(screen.getByText(dict.dashboard.transactions.kpiTotal)).toBeInTheDocument();

    // Category filter chip (Pool)
    fireEvent.click(screen.getByRole('button', { name: dict.dashboard.transactions.types.pool }));
    expect(screen.getByText('DEMO-TX-8509')).toBeInTheDocument();

    // Financial Reports full view + 90d range switch + CSV Export & info banner
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-csv');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    fireEvent.click(screen.getByText(dict.dashboard.transactions.reportsBtn));
    expect(screen.getByText(dict.dashboard.transactions.reportsView.title)).toBeInTheDocument();
    expect(screen.getByText('125,000,000')).toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText(dict.dashboard.transactions.reportsView.rangeAria),
      { target: { value: '90d' } }
    );
    expect(screen.getByText('300,000,000')).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.transactions.reportsView.exportBtn));
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText(dict.dashboard.transactions.reportsView.exportNote)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.transactions.reportsView.backToHistoryBtn));

    // Empty State preview toggle
    fireEvent.click(screen.getByText(dict.dashboard.transactions.emptyViewBtn));
    expect(screen.getByText(dict.dashboard.transactions.emptyTitle)).toBeInTheDocument();
  });
});
