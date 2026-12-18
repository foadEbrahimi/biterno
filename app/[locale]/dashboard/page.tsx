import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { DashboardShell } from '@/features/dashboard/dashboard-shell';
import { LoadingState } from '@/components/ui/state-views';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { accountService } from '@/server/services/account.service';
import { marketService } from '@/server/services/market.service';
import { walletService } from '@/server/services/wallet.service';
import type { Locale } from '@/types/domain';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: `${dict.dashboard.title} — ${dict.common.brandName}`,
    description: dict.dashboard.subtitle,
  };
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);

  const [
    user,
    wallet,
    transactions,
    markets,
    favorites,
    addresses,
    notifications,
    bots,
    pools,
    poolParticipations,
    tickets,
    deposits,
    withdrawals,
    sessions,
    loginHistory,
    kyc,
    notificationPrefs,
    accountPrefs,
    referrals,
  ] = await Promise.all([
    accountService.getSessionUser(),
    walletService.getWallet(),
    walletService.listTransactions(),
    marketService.listMarkets(),
    accountService.listFavorites(),
    walletService.listAddresses(),
    accountService.listNotifications(),
    accountService.listBots(),
    accountService.listPools(),
    accountService.listPoolParticipations(),
    accountService.listSupportTickets(),
    walletService.listDepositHistory(),
    walletService.listWithdrawalHistory(),
    accountService.listSessions(),
    accountService.listLoginHistory(),
    accountService.getKycDetails(),
    accountService.getNotificationPreferences(),
    accountService.getAccountPreferences(),
    accountService.listReferrals(),
  ]);

  return (
    <Suspense fallback={<div className="p-6"><LoadingState rows={5} /></div>}>
      <DashboardShell
        locale={safeLocale}
        dict={dict}
        initialSnapshot={{
          user,
          wallet,
          transactions,
          markets,
          favorites,
          addresses,
          notifications,
          bots,
          pools,
          poolParticipations,
          tickets,
          deposits,
          withdrawals,
          sessions,
          loginHistory,
          kyc,
          notificationPrefs,
          accountPrefs,
          referrals,
        }}
      />
    </Suspense>
  );
}
