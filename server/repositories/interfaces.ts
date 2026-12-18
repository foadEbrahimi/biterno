import type {
  AssetCategory,
  Balance,
  Currency,
  CurrencyCode,
  DepositRequest,
  ExchangeConfirmation,
  ExchangeQuote,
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

export interface MarketRepository {
  listCurrencies(filter?: { category?: AssetCategory | 'all'; query?: string }): Promise<Currency[]>;
  getCurrencyByCode(code: string): Promise<Currency | null>;
}

export interface WalletRepository {
  getWallet(): Promise<Wallet>;
  getBalances(): Promise<Balance[]>;
  updateBalance(code: CurrencyCode, updater: (prev: Balance) => Balance): Promise<void>;
  listTransactions(filter?: { type?: Transaction['type'] | 'all' }): Promise<Transaction[]>;
  prependTransaction(tx: Transaction): Promise<void>;
  listDeposits(): Promise<DepositRequest[]>;
  addDeposit(dep: DepositRequest): Promise<void>;
  listWithdrawals(): Promise<WithdrawalRequest[]>;
  addWithdrawal(wd: WithdrawalRequest): Promise<void>;
  listAddresses(): Promise<SavedAddress[]>;
  addAddress(addr: SavedAddress): Promise<SavedAddress>;
  updateAddressLabel(id: string, label: string): Promise<SavedAddress | null>;
  removeAddress(id: string): Promise<boolean>;
}

export interface ExchangeRepository {
  saveQuote(quote: ExchangeQuote): Promise<void>;
  getQuote(quoteId: string): Promise<ExchangeQuote | null>;
  markQuoteConfirmed(quoteId: string): Promise<void>;
  getConfirmationByIdempotencyKey(key: string): Promise<ExchangeConfirmation | null>;
  saveConfirmation(idempotencyKey: string, confirmation: ExchangeConfirmation): Promise<void>;
}

export interface AccountRepository {
  getUser(): Promise<User>;
  updateUser(patch: Partial<User>): Promise<User>;
  listFavorites(): Promise<CurrencyCode[]>;
  toggleFavorite(assetCode: CurrencyCode): Promise<CurrencyCode[]>;
  listNotifications(): Promise<NotificationItem[]>;
  markAllNotificationsRead(): Promise<NotificationItem[]>;
  markNotificationRead(id: string): Promise<NotificationItem[]>;
  listSupportTickets(): Promise<SupportTicket[]>;
  addSupportTicket(ticket: SupportTicket): Promise<SupportTicket>;
  replySupportTicket(
    ticketId: string,
    reply: import('@/types/domain').SupportTicketReply | null,
    nextStatus: SupportTicket['status']
  ): Promise<SupportTicket | null>;
  listBots(): Promise<TradingBotConfig[]>;
  addBot(bot: TradingBotConfig): Promise<TradingBotConfig>;
  toggleBotStatus(id: string): Promise<TradingBotConfig | null>;
  updateBotStatus(
    id: string,
    action?: 'toggle' | 'pause' | 'resume' | 'terminate'
  ): Promise<TradingBotConfig | null>;
  listPools(): Promise<ParticipationPoolConfig[]>;
  enrollPool(poolId: string, allocationAmount: string): Promise<ParticipationPoolConfig | null>;
  listPoolParticipations(): Promise<import('@/types/domain').UserPoolParticipation[]>;
  addPoolParticipation(
    participation: import('@/types/domain').UserPoolParticipation
  ): Promise<import('@/types/domain').UserPoolParticipation>;
  listSessions(): Promise<import('@/types/domain').SessionItem[]>;
  revokeSession(id: string): Promise<boolean>;
  revokeAllOtherSessions(): Promise<void>;
  listLoginHistory(): Promise<import('@/types/domain').LoginHistoryItem[]>;
  getKycDetails(): Promise<import('@/types/domain').KycDetails>;
  updateKycDetails(patch: Partial<import('@/types/domain').KycDetails>): Promise<import('@/types/domain').KycDetails>;
  getNotificationPreferences(): Promise<import('@/types/domain').NotificationPreferences>;
  updateNotificationPreferences(patch: import('@/types/domain').NotificationPreferences): Promise<import('@/types/domain').NotificationPreferences>;
  getAccountPreferences(): Promise<import('@/types/domain').AccountPreferences>;
  updateAccountPreferences(patch: import('@/types/domain').AccountPreferences): Promise<import('@/types/domain').AccountPreferences>;
  listReferrals(): Promise<import('@/types/domain').ReferralRecord[]>;
}
