import Decimal from 'decimal.js';
import {
  SEED_ACCOUNT_PREFS,
  SEED_ADDRESSES,
  SEED_BALANCES,
  SEED_BOTS,
  SEED_CURRENCIES,
  SEED_FAVORITES,
  SEED_KYC,
  SEED_LOGIN_HISTORY,
  SEED_NOTIFICATIONS,
  SEED_NOTIFICATION_PREFS,
  SEED_POOLS,
  SEED_POOL_PARTICIPATIONS,
  SEED_REFERRALS,
  SEED_SESSIONS,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
  SEED_USER,
} from './mock-data';
import type {
  AccountRepository,
  ExchangeRepository,
  MarketRepository,
  WalletRepository,
} from './interfaces';
import type {
  AccountPreferences,
  AssetCategory,
  Balance,
  Currency,
  CurrencyCode,
  DepositRequest,
  ExchangeConfirmation,
  ExchangeQuote,
  KycDetails,
  LoginHistoryItem,
  NotificationItem,
  NotificationPreferences,
  ParticipationPoolConfig,
  SavedAddress,
  SessionItem,
  SupportTicket,
  TradingBotConfig,
  Transaction,
  User,
  Wallet,
  WithdrawalRequest,
} from '@/types/domain';

interface MockStoreState {
  currencies: Currency[];
  balances: Balance[];
  transactions: Transaction[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  addresses: SavedAddress[];
  favorites: CurrencyCode[];
  quotes: Map<string, ExchangeQuote>;
  confirmationsByIdempotencyKey: Map<string, ExchangeConfirmation>;
  user: User;
  notifications: NotificationItem[];
  tickets: SupportTicket[];
  bots: TradingBotConfig[];
  pools: ParticipationPoolConfig[];
  poolParticipations: import('@/types/domain').UserPoolParticipation[];
  sessions: SessionItem[];
  loginHistory: LoginHistoryItem[];
  kyc: KycDetails;
  notificationPrefs: NotificationPreferences;
  accountPrefs: AccountPreferences;
  referrals: import('@/types/domain').ReferralRecord[];
}

function createInitialState(): MockStoreState {
  return {
    currencies: SEED_CURRENCIES.map((c) => ({ ...c })),
    balances: SEED_BALANCES.map((b) => ({ ...b })),
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    deposits: [],
    withdrawals: [],
    addresses: SEED_ADDRESSES.map((a) => ({ ...a })),
    favorites: [...SEED_FAVORITES],
    quotes: new Map(),
    confirmationsByIdempotencyKey: new Map(),
    user: { ...SEED_USER },
    notifications: SEED_NOTIFICATIONS.map((n) => ({ ...n })),
    tickets: SEED_TICKETS.map((t) => ({ ...t })),
    bots: SEED_BOTS.map((b) => ({ ...b })),
    pools: SEED_POOLS.map((p) => ({ ...p })),
    poolParticipations: SEED_POOL_PARTICIPATIONS.map((p) => ({ ...p })),
    sessions: SEED_SESSIONS.map((s) => ({ ...s })),
    loginHistory: [...SEED_LOGIN_HISTORY],
    kyc: { ...SEED_KYC },
    notificationPrefs: JSON.parse(JSON.stringify(SEED_NOTIFICATION_PREFS)),
    accountPrefs: { ...SEED_ACCOUNT_PREFS },
    referrals: SEED_REFERRALS.map((r) => ({ ...r })),
  };
}

const globalForBiterno = globalThis as unknown as {
  __biternoMockState?: MockStoreState;
};

function getState(): MockStoreState {
  if (!globalForBiterno.__biternoMockState) {
    globalForBiterno.__biternoMockState = createInitialState();
  }
  return globalForBiterno.__biternoMockState;
}

export function resetMockStore(): void {
  globalForBiterno.__biternoMockState = createInitialState();
}

export const mockMarketRepository: MarketRepository = {
  async listCurrencies(filter?: { category?: AssetCategory | 'all'; query?: string }) {
    const state = getState();
    let list = state.currencies;
    if (filter?.category && filter.category !== 'all') {
      list = list.filter((c) => c.category === filter.category);
    }
    if (filter?.query && filter.query.trim()) {
      const q = filter.query.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.nameFa.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.regionEn.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getCurrencyByCode(code: string) {
    const normalized = code.trim().toUpperCase();
    return getState().currencies.find((c) => c.code === normalized) ?? null;
  },
};

export const mockWalletRepository: WalletRepository = {
  async getWallet(): Promise<Wallet> {
    const state = getState();
    const rateMap = new Map(state.currencies.map((c) => [c.code, new Decimal(c.buyToman)]));

    let totalToman = new Decimal(0);
    let availableToman = new Decimal(0);
    let lockedToman = new Decimal(0);

    const enriched = state.balances.map((b) => {
      const rate = rateMap.get(b.code) ?? new Decimal(1);
      const avail = new Decimal(b.available || '0');
      const locked = new Decimal(b.locked || '0');
      const total = avail.plus(locked);
      const val = total.mul(rate);

      totalToman = totalToman.plus(val);
      availableToman = availableToman.plus(avail.mul(rate));
      lockedToman = lockedToman.plus(locked.mul(rate));

      return {
        ...b,
        total: total.toFixed(b.precision),
        valueToman: val.toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toFixed(0),
      };
    });

    const safeTotal = totalToman.gt(0) ? totalToman : new Decimal(1);
    const balancesWithShare: Balance[] = enriched.map((b) => ({
      ...b,
      sharePct: new Decimal(b.valueToman)
        .div(safeTotal)
        .mul(100)
        .toDecimalPlaces(1, Decimal.ROUND_HALF_UP)
        .toFixed(1),
    }));

    const availPct = availableToman
      .div(safeTotal)
      .mul(100)
      .toDecimalPlaces(1, Decimal.ROUND_HALF_UP)
      .toFixed(1);
    const lockPct = lockedToman
      .div(safeTotal)
      .mul(100)
      .toDecimalPlaces(1, Decimal.ROUND_HALF_UP)
      .toFixed(1);

    const usdtBuy = rateMap.get('USDT') ?? new Decimal(68150);
    const totalUsdt = totalToman
      .div(usdtBuy)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toFixed(2);

    return {
      totalValueToman: totalToman.toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toFixed(0),
      availableValueToman: availableToman.toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toFixed(0),
      lockedValueToman: lockedToman.toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toFixed(0),
      availablePct: availPct,
      lockedPct: lockPct,
      totalUsdtEquivalent: totalUsdt,
      change24hPct: '+2.41',
      change24hToman: '3024000',
      balances: balancesWithShare,
      isDemo: true,
    };
  },

  async getBalances() {
    const w = await this.getWallet();
    return [...w.balances];
  },

  async updateBalance(code: CurrencyCode, updater: (prev: Balance) => Balance) {
    const state = getState();
    const idx = state.balances.findIndex((b) => b.code === code);
    if (idx >= 0) {
      state.balances[idx] = updater(state.balances[idx]);
      return;
    }
    const currency = state.currencies.find((c) => c.code === code);
    const zeroBalance: Balance = {
      code,
      nameFa: currency?.nameFa ?? code,
      nameEn: currency?.nameEn ?? code,
      available: '0',
      locked: '0',
      total: '0',
      valueToman: '0',
      sharePct: '0.0',
      precision: currency?.precision ?? 2,
      barColor: '#B8E45A',
      badgeClass: 'bg-brand-elevated text-brand-text',
      isDemo: true,
    };
    state.balances.push(updater(zeroBalance));
  },

  async listTransactions(filter?: { type?: Transaction['type'] | 'all' }) {
    const state = getState();
    if (!filter?.type || filter.type === 'all') {
      return [...state.transactions];
    }
    return state.transactions.filter((t) => t.type === filter.type);
  },

  async prependTransaction(tx: Transaction) {
    getState().transactions.unshift(tx);
  },

  async listDeposits() {
    return [...getState().deposits];
  },

  async addDeposit(dep: DepositRequest) {
    getState().deposits.unshift(dep);
  },

  async listWithdrawals() {
    return [...getState().withdrawals];
  },

  async addWithdrawal(wd: WithdrawalRequest) {
    getState().withdrawals.unshift(wd);
  },

  async listAddresses() {
    return [...getState().addresses];
  },

  async addAddress(addr: SavedAddress) {
    getState().addresses.unshift(addr);
    return addr;
  },

  async updateAddressLabel(id: string, label: string) {
    const state = getState();
    const idx = state.addresses.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    state.addresses[idx] = { ...state.addresses[idx], label };
    return state.addresses[idx];
  },

  async removeAddress(id: string) {
    const state = getState();
    const before = state.addresses.length;
    state.addresses = state.addresses.filter((a) => a.id !== id);
    return state.addresses.length < before;
  },
};

export const mockExchangeRepository: ExchangeRepository = {
  async saveQuote(quote: ExchangeQuote) {
    getState().quotes.set(quote.quoteId, quote);
  },

  async getQuote(quoteId: string) {
    return getState().quotes.get(quoteId) ?? null;
  },

  async markQuoteConfirmed(quoteId: string) {
    const state = getState();
    const existing = state.quotes.get(quoteId);
    if (existing) {
      state.quotes.set(quoteId, { ...existing, status: 'confirmed' });
    }
  },

  async getConfirmationByIdempotencyKey(key: string) {
    return getState().confirmationsByIdempotencyKey.get(key) ?? null;
  },

  async saveConfirmation(idempotencyKey: string, confirmation: ExchangeConfirmation) {
    getState().confirmationsByIdempotencyKey.set(idempotencyKey, confirmation);
  },
};

export const mockAccountRepository: AccountRepository = {
  async getUser() {
    return { ...getState().user };
  },

  async updateUser(patch: Partial<User>) {
    const state = getState();
    state.user = { ...state.user, ...patch };
    return { ...state.user };
  },

  async listFavorites() {
    return [...getState().favorites];
  },

  async toggleFavorite(assetCode: CurrencyCode) {
    const state = getState();
    if (state.favorites.includes(assetCode)) {
      state.favorites = state.favorites.filter((c) => c !== assetCode);
    } else {
      state.favorites = [...state.favorites, assetCode];
    }
    return [...state.favorites];
  },

  async listNotifications() {
    return [...getState().notifications];
  },

  async markAllNotificationsRead() {
    const state = getState();
    state.notifications = state.notifications.map((n) => ({ ...n, unread: false }));
    return [...state.notifications];
  },

  async markNotificationRead(id: string) {
    const state = getState();
    state.notifications = state.notifications.map((n) =>
      n.id === id ? { ...n, unread: false } : n
    );
    return [...state.notifications];
  },

  async listSupportTickets() {
    return [...getState().tickets];
  },

  async addSupportTicket(ticket: SupportTicket) {
    getState().tickets.unshift(ticket);
    return ticket;
  },

  async replySupportTicket(ticketId, reply, nextStatus) {
    const state = getState();
    const idx = state.tickets.findIndex((t) => t.id === ticketId);
    if (idx < 0) return null;
    const current = state.tickets[idx];
    const nowEn = new Date().toISOString().slice(0, 10);
    state.tickets[idx] = {
      ...current,
      status: nextStatus,
      updatedFa: 'هم‌اکنون',
      updatedEn: nowEn,
      replies: reply ? [...(current.replies ?? []), reply] : current.replies,
    };
    return state.tickets[idx];
  },

  async listBots() {
    return [...getState().bots];
  },

  async addBot(bot: TradingBotConfig) {
    getState().bots.unshift(bot);
    return bot;
  },

  async toggleBotStatus(id: string) {
    return this.updateBotStatus(id, 'toggle');
  },

  async updateBotStatus(
    id: string,
    action: 'toggle' | 'pause' | 'resume' | 'terminate' = 'toggle'
  ) {
    const state = getState();
    const idx = state.bots.findIndex((b) => b.id === id);
    if (idx < 0) return null;
    const current = state.bots[idx];
    let nextStatus: TradingBotConfig['status'] = current.status;
    if (action === 'pause') nextStatus = 'paused';
    else if (action === 'resume') nextStatus = 'scheduled_demo';
    else if (action === 'terminate') nextStatus = 'terminated';
    else nextStatus = current.status === 'paused' ? 'scheduled_demo' : 'paused';

    const eventFa =
      nextStatus === 'paused'
        ? 'توقف موقت ربات (دمو)'
        : nextStatus === 'terminated'
          ? 'توقف کامل و خاتمه ربات (دمو)'
          : 'فعال‌سازی مجدد ربات (دمو)';
    const eventEn =
      nextStatus === 'paused'
        ? 'Bot Paused (Demo)'
        : nextStatus === 'terminated'
          ? 'Bot Terminated (Demo)'
          : 'Bot Resumed (Demo)';

    const nextEvent = {
      id: `exec-${Date.now()}`,
      timeFa: 'هم‌اکنون',
      timeEn: new Date().toISOString().slice(0, 16).replace('T', ' '),
      eventFa,
      eventEn,
      amount: `${current.estimatedValue ?? current.amountPerCycle} ${current.assetCode ?? 'USDT'}`,
      status: nextStatus === 'paused' ? ('paused' as const) : ('recorded' as const),
    };

    state.bots[idx] = {
      ...current,
      status: nextStatus,
      executionHistory: [nextEvent, ...(current.executionHistory ?? [])],
    };
    return state.bots[idx];
  },

  async listPools() {
    return [...getState().pools];
  },

  async enrollPool(poolId: string, allocationAmount: string) {
    const state = getState();
    const idx = state.pools.findIndex((p) => p.id === poolId);
    if (idx < 0) return null;
    state.pools[idx] = {
      ...state.pools[idx],
      allocationAmount,
      status: 'demo_enrolled',
    };
    return state.pools[idx];
  },

  async listPoolParticipations() {
    return [...getState().poolParticipations];
  },

  async addPoolParticipation(participation) {
    getState().poolParticipations.unshift(participation);
    return participation;
  },

  async listSessions() {
    return getState().sessions.filter((s) => !s.revoked);
  },

  async revokeSession(id: string) {
    const state = getState();
    const session = state.sessions.find((s) => s.id === id);
    if (!session) return false;
    session.revoked = true;
    return true;
  },

  async revokeAllOtherSessions() {
    const state = getState();
    state.sessions.forEach((s) => {
      if (!s.isCurrent) {
        s.revoked = true;
      }
    });
  },

  async listLoginHistory() {
    return [...getState().loginHistory];
  },

  async getKycDetails() {
    return { ...getState().kyc };
  },

  async updateKycDetails(patch: Partial<KycDetails>) {
    const state = getState();
    state.kyc = { ...state.kyc, ...patch };
    return { ...state.kyc };
  },

  async getNotificationPreferences() {
    return JSON.parse(JSON.stringify(getState().notificationPrefs));
  },

  async updateNotificationPreferences(patch: NotificationPreferences) {
    const state = getState();
    state.notificationPrefs = JSON.parse(JSON.stringify(patch));
    return JSON.parse(JSON.stringify(state.notificationPrefs));
  },

  async getAccountPreferences() {
    return { ...getState().accountPrefs };
  },

  async updateAccountPreferences(patch: AccountPreferences) {
    const state = getState();
    state.accountPrefs = { ...state.accountPrefs, ...patch };
    return { ...state.accountPrefs };
  },

  async listReferrals() {
    return [...getState().referrals];
  },
};
