import crypto from 'node:crypto';
import Decimal from 'decimal.js';
import { ASSET_PRECISION, normalizeDecimalInput } from '@/lib/finance/decimal';
import {
  mockAccountRepository,
  mockWalletRepository,
} from '@/server/repositories/mock-repositories';
import type {
  CurrencyCode,
  NotificationItem,
  ParticipationPoolConfig,
  SupportTicket,
  TradingBotConfig,
  User,
  UserPoolParticipation,
} from '@/types/domain';

export class AccountServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
  }
}

export class AccountService {
  async getSessionUser(): Promise<User> {
    return mockAccountRepository.getUser();
  }

  async signIn(identifier: string): Promise<User> {
    const clean = identifier.trim();
    const isEmail = clean.includes('@');
    return mockAccountRepository.updateUser({
      signedIn: true,
      identifier: clean,
      email: isEmail ? clean : 'user@biterno.com',
      phone: isEmail ? '09123456789' : clean,
    });
  }

  async register(input: { fullName: string; identifier: string }): Promise<User> {
    const clean = input.identifier.trim();
    const isEmail = clean.includes('@');
    const name = input.fullName.trim();
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

    return mockAccountRepository.updateUser({
      signedIn: true,
      nameFa: name,
      nameEn: name,
      initialsFa: initials || 'BT',
      initialsEn: initials || 'BT',
      identifier: clean,
      email: isEmail ? clean : 'user@biterno.com',
      phone: isEmail ? '09123456789' : clean,
    });
  }

  async signOut(): Promise<User> {
    return mockAccountRepository.updateUser({ signedIn: false });
  }

  async updateProfile(input: {
    nameFa: string;
    nameEn: string;
    email: string;
    phone: string;
  }): Promise<User> {
    return mockAccountRepository.updateUser(input);
  }

  async toggleTwoFactor(): Promise<User> {
    const user = await mockAccountRepository.getUser();
    return mockAccountRepository.updateUser({
      twoFactorEnabled: !user.twoFactorEnabled,
    });
  }

  async listFavorites(): Promise<import('@/types/domain').CurrencyCode[]> {
    return mockAccountRepository.listFavorites();
  }

  async toggleFavorite(
    assetCode: import('@/types/domain').CurrencyCode
  ): Promise<import('@/types/domain').CurrencyCode[]> {
    return mockAccountRepository.toggleFavorite(assetCode);
  }

  async listNotifications(): Promise<NotificationItem[]> {
    return mockAccountRepository.listNotifications();
  }

  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    return mockAccountRepository.markAllNotificationsRead();
  }

  async markNotificationRead(id: string): Promise<NotificationItem[]> {
    return mockAccountRepository.markNotificationRead(id);
  }

  async listSupportTickets(): Promise<SupportTicket[]> {
    return mockAccountRepository.listSupportTickets();
  }

  async createSupportTicket(input: {
    subject: string;
    category: SupportTicket['category'];
    message: string;
    relatedTxRef?: string;
    attachmentName?: string;
  }): Promise<SupportTicket> {
    const nowIso = new Date().toISOString();
    const nowTimeEn = nowIso.slice(0, 16).replace('T', ' ');
    const user = await mockAccountRepository.getUser();
    const ticket: SupportTicket = {
      id: `TK-DEMO-${Math.floor(200 + Math.random() * 799)}`,
      subject: input.subject,
      category: input.category,
      status: 'open',
      createdAt: nowIso,
      createdFa: 'هم‌اکنون',
      updatedFa: 'هم‌اکنون',
      updatedEn: nowIso.slice(0, 10),
      relatedTxRef: input.relatedTxRef?.trim() || undefined,
      attachmentName: input.attachmentName?.trim() || undefined,
      message: input.message,
      replies: [
        {
          id: `rep-${crypto.randomUUID().slice(0, 6)}`,
          sender: 'user',
          senderFa: `شما (${user.nameFa})`,
          senderEn: `You (${user.nameEn})`,
          message: input.message,
          timeFa: 'هم‌اکنون',
          timeEn: nowTimeEn,
          attachmentName: input.attachmentName?.trim() || undefined,
        },
      ],
    };
    return mockAccountRepository.addSupportTicket(ticket);
  }

  async replyOrCloseSupportTicket(input: {
    ticketId: string;
    action?: 'reply' | 'close';
    message?: string;
  }): Promise<SupportTicket> {
    const tickets = await mockAccountRepository.listSupportTickets();
    const existing = tickets.find((t) => t.id === input.ticketId);
    if (!existing) {
      throw new AccountServiceError('TICKET_NOT_FOUND', 'Support ticket not found', 404);
    }

    if (input.action === 'close') {
      const closed = await mockAccountRepository.replySupportTicket(
        input.ticketId,
        null,
        'closed'
      );
      if (!closed) {
        throw new AccountServiceError('TICKET_NOT_FOUND', 'Support ticket not found', 404);
      }
      return closed;
    }

    if (existing.status === 'closed') {
      throw new AccountServiceError(
        'TICKET_CLOSED',
        'This ticket is closed and cannot accept new replies',
        409
      );
    }
    if (!input.message?.trim()) {
      throw new AccountServiceError('INVALID_REPLY', 'Reply message cannot be empty', 400);
    }

    const user = await mockAccountRepository.getUser();
    const nowTimeEn = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const reply = {
      id: `rep-${crypto.randomUUID().slice(0, 6)}`,
      sender: 'user' as const,
      senderFa: `شما (${user.nameFa})`,
      senderEn: `You (${user.nameEn})`,
      message: input.message.trim(),
      timeFa: 'هم‌اکنون',
      timeEn: nowTimeEn,
    };

    const updated = await mockAccountRepository.replySupportTicket(
      input.ticketId,
      reply,
      'in_review'
    );
    if (!updated) {
      throw new AccountServiceError('TICKET_NOT_FOUND', 'Support ticket not found', 404);
    }
    return updated;
  }

  async listBots(): Promise<TradingBotConfig[]> {
    return mockAccountRepository.listBots();
  }

  async createBot(input: {
    name: string;
    pair: string;
    schedule: TradingBotConfig['schedule'];
    amountPerCycle: string;
    assetCode?: CurrencyCode;
    mode?: 'conservative' | 'balanced';
  }): Promise<TradingBotConfig> {
    const cleanAmount = normalizeDecimalInput(input.amountPerCycle);
    const amt = new Decimal(cleanAmount);
    if (!amt.isFinite() || amt.lte(0)) {
      throw new AccountServiceError('INVALID_AMOUNT', 'Allocated capital must be positive', 400);
    }

    const effectiveAsset = input.assetCode;
    if (effectiveAsset) {
      const precision = ASSET_PRECISION[effectiveAsset];
      const balances = await mockWalletRepository.getBalances();
      const bal = balances.find((b) => b.code === effectiveAsset);
      const avail = new Decimal(bal?.available ?? '0');
      if (amt.gt(avail)) {
        throw new AccountServiceError(
          'INSUFFICIENT_BALANCE',
          'Available balance is insufficient for bot capital allocation',
          422
        );
      }

      const formattedAmt = amt.toFixed(precision);
      await mockWalletRepository.updateBalance(effectiveAsset, (prev) => ({
        ...prev,
        available: new Decimal(prev.available || '0').minus(amt).toFixed(precision),
        locked: new Decimal(prev.locked || '0').plus(amt).toFixed(precision),
      }));

      await mockWalletRepository.prependTransaction({
        id: `tx-${crypto.randomUUID().slice(0, 8)}`,
        type: 'bot',
        titleFa: `راه‌اندازی ربات ${input.name} (دمو)`,
        titleEn: `Bot Setup: ${input.name} (Demo)`,
        asset: effectiveAsset,
        amountDisplay: `${formattedAmt} ${effectiveAsset}`,
        dateFa: 'هم‌اکنون (دمو)',
        dateEn: 'Just now (Demo)',
        status: 'success',
        referenceCode: `BT-BOT-${Math.floor(10000 + Math.random() * 89999)}`,
        feeDisplay: 'Configurable',
        channelOrMethod: 'Trading Bots Scheduler',
        isDemo: true,
      });
    }

    const precision = effectiveAsset ? ASSET_PRECISION[effectiveAsset] : 2;
    const formattedCapital = amt.toFixed(precision);
    const nowEn = new Date().toISOString().slice(0, 10);

    return mockAccountRepository.addBot({
      id: `bot-${crypto.randomUUID().slice(0, 6)}`,
      nameFa: input.name,
      nameEn: input.name,
      shortLabel: input.name.slice(0, 24),
      pair: input.pair,
      schedule: input.schedule,
      amountPerCycle: input.amountPerCycle,
      status: 'scheduled_demo',
      assetCode: effectiveAsset ?? 'USDT',
      mode: input.mode ?? 'balanced',
      riskLevel: input.mode === 'conservative' ? 'low' : 'medium',
      allocatedCapital: formattedCapital,
      estimatedValue: formattedCapital,
      realizedResult: '0.00',
      unrealizedResult: '0.00',
      demoIndexPct: '0.00%',
      startDateFa: 'هم‌اکنون',
      startDateEn: nowEn,
      executionHistory: [
        {
          id: `exec-${Date.now()}`,
          timeFa: 'هم‌اکنون',
          timeEn: new Date().toISOString().slice(0, 16).replace('T', ' '),
          eventFa: 'راه‌اندازی اولیه ربات (دمو)',
          eventEn: 'Initial Demo Bot Setup',
          amount: `${formattedCapital} ${effectiveAsset ?? 'USDT'}`,
          status: 'recorded',
        },
      ],
      isDemo: true,
    });
  }

  async toggleBot(
    id: string,
    action: 'toggle' | 'pause' | 'resume' | 'terminate' = 'toggle'
  ): Promise<TradingBotConfig | null> {
    return mockAccountRepository.updateBotStatus(id, action);
  }

  async listPools(): Promise<ParticipationPoolConfig[]> {
    return mockAccountRepository.listPools();
  }

  async listPoolParticipations(): Promise<UserPoolParticipation[]> {
    return mockAccountRepository.listPoolParticipations();
  }

  async enrollPool(
    poolId: string,
    allocationAmount: string,
    assetCode?: CurrencyCode
  ): Promise<{ pool: ParticipationPoolConfig; participation: UserPoolParticipation }> {
    const pools = await mockAccountRepository.listPools();
    const targetPool = pools.find((p) => p.id === poolId);
    if (!targetPool) {
      throw new AccountServiceError('POOL_NOT_FOUND', 'Participation pool not found', 404);
    }
    if (targetPool.availability === 'full') {
      throw new AccountServiceError(
        'POOL_FULL',
        'Pool capacity is currently full in demo configuration',
        422
      );
    }

    const effectiveAsset = assetCode ?? targetPool.assetCode;
    const precision = ASSET_PRECISION[effectiveAsset];
    const amt = new Decimal(normalizeDecimalInput(allocationAmount));
    if (!amt.isFinite() || amt.lte(0)) {
      throw new AccountServiceError('INVALID_AMOUNT', 'Allocation amount must be positive', 400);
    }

    const balances = await mockWalletRepository.getBalances();
    const bal = balances.find((b) => b.code === effectiveAsset);
    const avail = new Decimal(bal?.available ?? '0');
    if (amt.gt(avail)) {
      throw new AccountServiceError(
        'INSUFFICIENT_BALANCE',
        'Available wallet balance is insufficient for this pool allocation',
        422
      );
    }

    const formatted = amt.toFixed(precision);
    await mockWalletRepository.updateBalance(effectiveAsset, (prev) => ({
      ...prev,
      available: new Decimal(prev.available || '0').minus(amt).toFixed(precision),
      locked: new Decimal(prev.locked || '0').plus(amt).toFixed(precision),
    }));

    const updatedPool = await mockAccountRepository.enrollPool(poolId, formatted);
    if (!updatedPool) {
      throw new AccountServiceError('POOL_NOT_FOUND', 'Participation pool not found', 404);
    }

    const nowEn = new Date().toISOString().slice(0, 10);
    const participation: UserPoolParticipation = {
      id: `part-${crypto.randomUUID().slice(0, 6)}`,
      poolId: targetPool.id,
      poolTitleFa: targetPool.shortTitleFa ?? targetPool.titleFa,
      poolTitleEn: targetPool.shortTitleEn ?? targetPool.titleEn,
      assetCode: effectiveAsset,
      allocatedAmount: formatted,
      dateFa: 'هم‌اکنون',
      dateEn: nowEn,
      status: 'active',
      estimatedValue: formatted,
      realizedResult: '0.00',
      unrealizedResult: '0.00',
      exitSupported: false,
      events: [
        {
          id: `pe-${Date.now()}`,
          dateFa: 'هم‌اکنون',
          dateEn: nowEn,
          descFa: 'ثبت مشارکت جدید (دمو)',
          descEn: 'New Demo Pool Participation Recorded',
          amount: formatted,
          status: 'recorded',
        },
      ],
      isDemo: true,
    };
    await mockAccountRepository.addPoolParticipation(participation);

    await mockWalletRepository.prependTransaction({
      id: `tx-${crypto.randomUUID().slice(0, 8)}`,
      type: 'pool',
      titleFa: `مشارکت در ${targetPool.shortTitleFa ?? targetPool.titleFa} (دمو)`,
      titleEn: `Pool Participation: ${targetPool.shortTitleEn ?? targetPool.titleEn}`,
      asset: effectiveAsset,
      amountDisplay: `${formatted} ${effectiveAsset}`,
      dateFa: 'هم‌اکنون (دمو)',
      dateEn: 'Just now (Demo)',
      status: 'success',
      referenceCode: `BT-POOL-${Math.floor(10000 + Math.random() * 89999)}`,
      feeDisplay: 'Configurable',
      channelOrMethod: 'Participation Pool Module',
      isDemo: true,
    });

    return { pool: updatedPool, participation };
  }

  async listSessions(): Promise<import('@/types/domain').SessionItem[]> {
    return mockAccountRepository.listSessions();
  }

  async revokeSession(id: string): Promise<boolean> {
    return mockAccountRepository.revokeSession(id);
  }

  async revokeAllOtherSessions(): Promise<void> {
    return mockAccountRepository.revokeAllOtherSessions();
  }

  async listLoginHistory(): Promise<import('@/types/domain').LoginHistoryItem[]> {
    return mockAccountRepository.listLoginHistory();
  }

  async getKycDetails(): Promise<import('@/types/domain').KycDetails> {
    return mockAccountRepository.getKycDetails();
  }

  async updateKycDetails(
    patch: Partial<import('@/types/domain').KycDetails>
  ): Promise<import('@/types/domain').KycDetails> {
    return mockAccountRepository.updateKycDetails(patch);
  }

  async getNotificationPreferences(): Promise<import('@/types/domain').NotificationPreferences> {
    return mockAccountRepository.getNotificationPreferences();
  }

  async updateNotificationPreferences(
    patch: import('@/types/domain').NotificationPreferences
  ): Promise<import('@/types/domain').NotificationPreferences> {
    return mockAccountRepository.updateNotificationPreferences(patch);
  }

  async getAccountPreferences(): Promise<import('@/types/domain').AccountPreferences> {
    return mockAccountRepository.getAccountPreferences();
  }

  async updateAccountPreferences(
    patch: import('@/types/domain').AccountPreferences
  ): Promise<import('@/types/domain').AccountPreferences> {
    return mockAccountRepository.updateAccountPreferences(patch);
  }

  async changePassword(_oldPass: string, _newPass: string): Promise<{ success: boolean; message: string }> {
    return {
      success: true,
      message: 'Password changed successfully in demo session',
    };
  }

  async listReferrals(): Promise<import('@/types/domain').ReferralRecord[]> {
    return mockAccountRepository.listReferrals();
  }
}

export const accountService = new AccountService();

