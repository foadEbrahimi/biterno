import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardAddressesView } from '@/features/dashboard/dashboard-addresses-view';
import {
  DashboardFavoritesView,
  DashboardMarketsView,
} from '@/features/dashboard/dashboard-markets-views';
import {
  DashboardDepositWithdrawView,
  DashboardWalletView,
} from '@/features/dashboard/dashboard-wallet-views';
import { ExchangeConverter } from '@/features/exchange/exchange-converter';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_ADDRESSES,
  SEED_BALANCES,
  SEED_CURRENCIES,
  SEED_TRANSACTIONS,
} from '@/server/repositories/mock-data';

const SEED_WALLET = {
  totalValueToman: '128000000',
  availableValueToman: '103500000',
  lockedValueToman: '24500000',
  availablePct: '80.9',
  lockedPct: '19.1',
  totalUsdtEquivalent: '1868.80',
  change24hPct: '+1.42',
  change24hToman: '1820000',
  balances: SEED_BALANCES,
  isDemo: true as const,
};

describe('Guided exchange and remaining dashboard workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('executes 3-step guided instant exchange with balance check, ack checkbox, and result preview tabs', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/v1/exchange/quote')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              quote: {
                quoteId: 'qt-guided-1',
                fromCode: 'USDT',
                toCode: 'IRR',
                fromAmount: '100',
                rate: '68500',
                grossAmount: '6850000',
                feeRate: '0.002',
                feeAmount: '13700',
                netAmount: '6836300',
                feeInToman: '13700',
                expiresAt: Date.now() + 60_000,
                status: 'active',
                isDemo: true,
              },
            },
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            confirmation: {
              transactionId: 'tx-guided-888',
              quoteId: 'qt-guided-1',
              fromCode: 'USDT',
              toCode: 'IRR',
              fromAmount: '100',
              netAmount: '6836300',
              feeAmount: '13700',
              executedAt: new Date().toISOString(),
              status: 'simulated_settled',
              isDemo: true,
            },
          },
        }),
        { status: 200 }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const dict = getDictionary('en');
    const onNavigateTab = vi.fn();
    const onCompleted = vi.fn(async () => {});

    render(
      <ExchangeConverter
        locale="en"
        dict={dict}
        currencies={SEED_CURRENCIES}
        initialFrom="USDT"
        initialTo="IRR"
        initialAmount="100"
        mode="guided"
        balances={SEED_WALLET.balances}
        onNavigateTab={onNavigateTab}
        onCompleted={onCompleted}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/6,836,300 IRR/)).toBeInTheDocument();
    });

    // Insufficient balance check blocks Review & Continue
    const amountInput = screen.getByLabelText(dict.exchange.fromLabel);
    fireEvent.change(amountInput, { target: { value: '99999999' } });
    expect(screen.getByText(dict.exchange.validation.insufficientBalance)).toBeInTheDocument();
    expect(screen.getByText(dict.exchange.guided.reviewContinueBtn).closest('button')).toBeDisabled();

    // Use Max Balance button restores valid balance and refreshes quote
    fireEvent.click(screen.getByText(dict.exchange.guided.maxBtn));
    await waitFor(() => {
      expect(
        screen.getByText(dict.exchange.guided.reviewContinueBtn).closest('button')
      ).not.toBeDisabled();
    });

    // Step 1 -> Step 2 (Trade Preview)
    fireEvent.click(screen.getByText(dict.exchange.guided.reviewContinueBtn));
    expect(screen.getByText(dict.exchange.guided.preview.title)).toBeInTheDocument();

    // Step 2 -> Step 3 (Confirmation with required checkbox)
    fireEvent.click(screen.getByText(dict.exchange.guided.preview.continueBtn));
    expect(screen.getByText(dict.exchange.guided.confirmation.title)).toBeInTheDocument();

    const confirmButton = screen.getByText(dict.exchange.confirmBtn).closest('button')!;
    expect(confirmButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText(dict.exchange.guided.confirmation.ackLabel));
    expect(confirmButton).not.toBeDisabled();

    // Execute swap -> Result screen with preview state tabs
    fireEvent.click(confirmButton);
    await waitFor(() => {
      expect(screen.getByTestId('exchange-receipt')).toBeInTheDocument();
      expect(screen.getByText('tx-guided-888')).toBeInTheDocument();
    });
    expect(onCompleted).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('tab', { name: dict.exchange.guided.result.stateTabs.pending }));
    expect(screen.getByText(dict.exchange.guided.result.pendingTitle)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: dict.exchange.guided.result.stateTabs.failed }));
    expect(screen.getByText(dict.exchange.guided.result.failedTitle)).toBeInTheDocument();
  });

  it('supports DashboardMarketsView, AssetDetailsView, and DashboardFavoritesView in Persian RTL', async () => {
    const dict = getDictionary('fa');
    const onSelectAsset = vi.fn();
    const onToggleFavorite = vi.fn(async () => {});
    const onStartExchange = vi.fn();
    const onNavigateTab = vi.fn();

    const { rerender } = render(
      <div dir="rtl">
        <DashboardMarketsView
          locale="fa"
          dict={dict}
          markets={SEED_CURRENCIES}
          favorites={['BTC', 'USDT']}
          balances={SEED_WALLET.balances}
          selectedAsset={null}
          onSelectAsset={onSelectAsset}
          onToggleFavorite={onToggleFavorite}
          onStartExchange={onStartExchange}
          onNavigateTab={onNavigateTab}
        />
      </div>
    );

    const favBtns = screen.getAllByLabelText(dict.dashboard.marketsSection.removeFavoriteAria);
    expect(favBtns.length).toBeGreaterThan(0);
    fireEvent.click(favBtns[0]);
    expect(onToggleFavorite).toHaveBeenCalled();

    // Drill down to BTC asset details
    rerender(
      <div dir="rtl">
        <DashboardMarketsView
          locale="fa"
          dict={dict}
          markets={SEED_CURRENCIES}
          favorites={['BTC', 'USDT']}
          balances={SEED_WALLET.balances}
          selectedAsset="BTC"
          onSelectAsset={onSelectAsset}
          onToggleFavorite={onToggleFavorite}
          onStartExchange={onStartExchange}
          onNavigateTab={onNavigateTab}
        />
      </div>
    );

    expect(screen.getByText(dict.dashboard.marketsSection.myHoldingTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.marketsSection.timeframes['1Y']));
    fireEvent.click(screen.getByText(dict.dashboard.marketsSection.buyAction));
    expect(onStartExchange).toHaveBeenCalledWith('IRR', 'BTC');

    // Favorites empty state preview
    render(
      <div dir="rtl">
        <DashboardFavoritesView
          locale="fa"
          dict={dict}
          markets={SEED_CURRENCIES}
          favorites={['BTC', 'USDT']}
          onToggleFavorite={onToggleFavorite}
          onSelectAsset={onSelectAsset}
          onStartExchange={onStartExchange}
          onNavigateTab={onNavigateTab}
        />
      </div>
    );

    fireEvent.click(screen.getByText(dict.dashboard.marketsSection.previewEmptyBtn));
    expect(screen.getByText(dict.dashboard.marketsSection.favoritesEmptyTitle)).toBeInTheDocument();
  });

  it('supports DashboardWalletView filters, asset wallet drilldown, and Operation Review/Result flows', async () => {
    const dict = getDictionary('en');
    const onSelectAsset = vi.fn();
    const onNavigateTab = vi.fn();
    const onStartExchange = vi.fn();
    const onGoOperation = vi.fn();
    const onUpdated = vi.fn(async () => {});

    const { rerender } = render(
      <DashboardWalletView
        locale="en"
        dict={dict}
        wallet={SEED_WALLET}
        transactions={SEED_TRANSACTIONS}
        selectedAsset={null}
        onSelectAsset={onSelectAsset}
        onNavigateTab={onNavigateTab}
        onStartExchange={onStartExchange}
        onGoOperation={onGoOperation}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: dict.dashboard.wallet.filterCrypto }));
    expect(screen.getByText('BTC')).toBeInTheDocument();

    // Asset Wallet drilldown
    rerender(
      <DashboardWalletView
        locale="en"
        dict={dict}
        wallet={SEED_WALLET}
        transactions={SEED_TRANSACTIONS}
        selectedAsset="USDT"
        onSelectAsset={onSelectAsset}
        onNavigateTab={onNavigateTab}
        onStartExchange={onStartExchange}
        onGoOperation={onGoOperation}
      />
    );
    expect(screen.getByText(/Asset Wallet/)).toBeInTheDocument();

    // Crypto deposit QR + status simulator + Operation Review -> Result
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            success: true,
            data: {
              deposit: { id: 'dep-demo-77', assetCode: 'USDT', amount: '100' },
              wallet: SEED_WALLET,
            },
          }),
          { status: 201 }
        )
      )
    );

    render(
      <DashboardDepositWithdrawView
        mode="deposit"
        dict={dict}
        wallet={SEED_WALLET}
        deposits={[]}
        withdrawals={[]}
        addresses={SEED_ADDRESSES}
        initialChannel="crypto"
        initialAsset="USDT"
        onNavigateTab={onNavigateTab}
        onUpdated={onUpdated}
      />
    );

    expect(screen.getByText(dict.dashboard.depositWithdraw.qrTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.depositWithdraw.depositStatuses.confirming.label));
    expect(
      screen.getByText(dict.dashboard.depositWithdraw.depositStatuses.confirming.desc)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.depositWithdraw.reviewContinueBtn));
    expect(screen.getByText(dict.dashboard.depositWithdraw.review.title)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.depositWithdraw.submitDeposit));
    await waitFor(() => {
      expect(screen.getByText(dict.dashboard.depositWithdraw.result.successTitle)).toBeInTheDocument();
      expect(screen.getByText('dep-demo-77')).toBeInTheDocument();
    });
  });

  it('renders DashboardAddressesView modals for adding, editing, and removing demo addresses', () => {
    const dict = getDictionary('en');
    render(
      <DashboardAddressesView
        locale="en"
        dict={dict}
        addresses={SEED_ADDRESSES}
        onNavigateTab={vi.fn()}
        onUpdated={vi.fn(async () => {})}
      />
    );

    expect(screen.getByText(SEED_ADDRESSES[0].label)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.addresses.addNewBtn));
    expect(screen.getByText(dict.dashboard.addresses.addModalTitle)).toBeInTheDocument();

    fireEvent.click(screen.getAllByText(dict.dashboard.addresses.editLabelBtn)[0]);
    expect(screen.getByText(dict.dashboard.addresses.editModalTitle)).toBeInTheDocument();

    fireEvent.click(screen.getAllByText(dict.dashboard.addresses.removeBtn)[0]);
    expect(screen.getByText(dict.dashboard.addresses.removeModalTitle)).toBeInTheDocument();
  });
});
