import crypto from 'node:crypto';
import Decimal from 'decimal.js';
import { ASSET_PRECISION, normalizeDecimalInput } from '@/lib/finance/decimal';
import { mockWalletRepository } from '@/server/repositories/mock-repositories';
import type {
  CurrencyCode,
  DepositRequest,
  SavedAddress,
  Transaction,
  Wallet,
  WithdrawalRequest,
} from '@/types/domain';

export class WalletServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
  }
}

function maskAddress(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 10) return clean;
  return `${clean.slice(0, 8)}...-${clean.slice(-4)}`;
}

export class WalletService {
  async getWallet(): Promise<Wallet> {
    return mockWalletRepository.getWallet();
  }

  async listTransactions(type?: Transaction['type'] | 'all'): Promise<Transaction[]> {
    return mockWalletRepository.listTransactions({ type });
  }

  async listDepositHistory(): Promise<DepositRequest[]> {
    return mockWalletRepository.listDeposits();
  }

  async listWithdrawalHistory(): Promise<WithdrawalRequest[]> {
    return mockWalletRepository.listWithdrawals();
  }

  async listAddresses(): Promise<SavedAddress[]> {
    return mockWalletRepository.listAddresses();
  }

  async addAddress(input: {
    assetCode: CurrencyCode;
    label: string;
    networkOrChannel: string;
    addressFull: string;
    category: 'fiat' | 'crypto';
  }): Promise<SavedAddress> {
    const cleanFull = input.addressFull.trim();
    const saved: SavedAddress = {
      id: `addr-${crypto.randomUUID().slice(0, 8)}`,
      assetCode: input.assetCode,
      label: input.label.trim(),
      networkOrChannel: input.networkOrChannel.trim(),
      addressMasked: maskAddress(cleanFull),
      addressFull: cleanFull,
      category: input.category,
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    return mockWalletRepository.addAddress(saved);
  }

  async updateAddressLabel(id: string, label: string): Promise<SavedAddress | null> {
    return mockWalletRepository.updateAddressLabel(id, label.trim());
  }

  async removeAddress(id: string): Promise<boolean> {
    return mockWalletRepository.removeAddress(id);
  }

  async recordDemoDeposit(input: {
    assetCode: CurrencyCode;
    amount: string;
    channelType?: 'fiat' | 'crypto';
    methodOrNetwork?: string;
    note?: string;
  }): Promise<DepositRequest> {
    const precision = ASSET_PRECISION[input.assetCode];
    const amt = new Decimal(normalizeDecimalInput(input.amount));
    if (!amt.isFinite() || amt.lte(0)) {
      throw new WalletServiceError('INVALID_AMOUNT', 'Deposit amount must be positive', 400);
    }

    const formatted = amt.toFixed(precision);

    await mockWalletRepository.updateBalance(input.assetCode, (prev) => ({
      ...prev,
      available: new Decimal(prev.available || '0').plus(amt).toFixed(precision),
    }));

    const deposit: DepositRequest = {
      id: `dep-${crypto.randomUUID().slice(0, 8)}`,
      assetCode: input.assetCode,
      amount: formatted,
      channelType: input.channelType,
      methodOrNetwork: input.methodOrNetwork,
      note: input.note,
      status: 'demo_recorded',
      createdAt: new Date().toISOString(),
      isDemo: true,
    };

    await mockWalletRepository.addDeposit(deposit);
    await mockWalletRepository.prependTransaction({
      id: `tx-${crypto.randomUUID().slice(0, 8)}`,
      type: 'deposit',
      titleFa: `واریز نمایشی ${input.assetCode} (دمو)`,
      titleEn: `Demo Deposit ${input.assetCode}`,
      asset: input.assetCode,
      amountDisplay: `${formatted} ${input.assetCode}`,
      dateFa: 'هم‌اکنون (دمو)',
      dateEn: 'Just now (Demo)',
      status: 'success',
      referenceCode: `BT-DEP-${Math.floor(10000 + Math.random() * 89999)}`,
      isDemo: true,
    });

    return deposit;
  }

  async requestDemoWithdrawal(input: {
    assetCode: CurrencyCode;
    amount: string;
    channelType?: 'fiat' | 'crypto';
    methodOrNetwork?: string;
    destinationLabel: string;
  }): Promise<WithdrawalRequest> {
    const precision = ASSET_PRECISION[input.assetCode];
    const amt = new Decimal(normalizeDecimalInput(input.amount));
    if (!amt.isFinite() || amt.lte(0)) {
      throw new WalletServiceError('INVALID_AMOUNT', 'Withdrawal amount must be positive', 400);
    }

    const balances = await mockWalletRepository.getBalances();
    const current = balances.find((b) => b.code === input.assetCode);
    const available = new Decimal(current?.available ?? '0');

    if (amt.gt(available)) {
      throw new WalletServiceError(
        'INSUFFICIENT_BALANCE',
        'Insufficient available demo balance for withdrawal',
        422
      );
    }

    const formatted = amt.toFixed(precision);

    await mockWalletRepository.updateBalance(input.assetCode, (prev) => ({
      ...prev,
      available: new Decimal(prev.available).minus(amt).toFixed(precision),
      locked: new Decimal(prev.locked || '0').plus(amt).toFixed(precision),
    }));

    const withdrawal: WithdrawalRequest = {
      id: `wd-${crypto.randomUUID().slice(0, 8)}`,
      assetCode: input.assetCode,
      amount: formatted,
      channelType: input.channelType,
      methodOrNetwork: input.methodOrNetwork,
      destinationLabel: input.destinationLabel,
      status: 'pending_review',
      createdAt: new Date().toISOString(),
      isDemo: true,
    };

    await mockWalletRepository.addWithdrawal(withdrawal);
    await mockWalletRepository.prependTransaction({
      id: `tx-${crypto.randomUUID().slice(0, 8)}`,
      type: 'withdraw',
      titleFa: `درخواست برداشت ${input.assetCode} (دمو)`,
      titleEn: `Demo Withdrawal ${input.assetCode}`,
      asset: input.assetCode,
      amountDisplay: `${formatted} ${input.assetCode}`,
      dateFa: 'هم‌اکنون (دمو)',
      dateEn: 'Just now (Demo)',
      status: 'pending',
      referenceCode: `BT-WD-${Math.floor(10000 + Math.random() * 89999)}`,
      isDemo: true,
    });

    return withdrawal;
  }
}

export const walletService = new WalletService();
