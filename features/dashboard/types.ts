import type {
  Currency,
  CurrencyCode,
  DepositRequest,
  NotificationItem,
  ParticipationPoolConfig,
  SavedAddress,
  SupportTicket,
  TradingBotConfig,
  Transaction,
  User,
  Wallet,
  WithdrawalRequest,
} from '@/types/domain';

export type DashboardTab =
  | 'overview'
  | 'quick-trade'
  | 'markets'
  | 'favorites'
  | 'wallet'
  | 'deposit'
  | 'withdraw'
  | 'addresses'
  | 'transactions'
  | 'bots'
  | 'pools'
  | 'referral'
  | 'profile'
  | 'kyc'
  | 'security'
  | 'settings'
  | 'notifications'
  | 'tickets'
  | 'help';

export interface DashboardSnapshot {
  readonly user: User;
  readonly wallet: Wallet;
  readonly transactions: Transaction[];
  readonly markets: Currency[];
  readonly favorites: CurrencyCode[];
  readonly addresses: SavedAddress[];
  readonly notifications: NotificationItem[];
  readonly bots: TradingBotConfig[];
  readonly pools: ParticipationPoolConfig[];
  readonly poolParticipations?: import('@/types/domain').UserPoolParticipation[];
  readonly tickets: SupportTicket[];
  readonly deposits: DepositRequest[];
  readonly withdrawals: WithdrawalRequest[];
  readonly sessions?: import('@/types/domain').SessionItem[];
  readonly loginHistory?: import('@/types/domain').LoginHistoryItem[];
  readonly kyc?: import('@/types/domain').KycDetails;
  readonly notificationPrefs?: import('@/types/domain').NotificationPreferences;
  readonly accountPrefs?: import('@/types/domain').AccountPreferences;
  readonly referrals?: import('@/types/domain').ReferralRecord[];
}
