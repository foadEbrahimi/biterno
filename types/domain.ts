export type Locale = 'fa' | 'en';

export type AssetCategory = 'fiat' | 'stablecoin' | 'regional' | 'crypto';

export type VerificationStatus = 'verified' | 'pending' | 'unverified';

export type TransactionType =
  | 'buy'
  | 'sell'
  | 'deposit'
  | 'withdraw'
  | 'convert'
  | 'bot'
  | 'pool';

export type TransactionStatus = 'success' | 'pending' | 'failed' | 'cancelled';

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'USDT'
  | 'BTC'
  | 'ETH'
  | 'TRY'
  | 'CHF'
  | 'IRR';

export interface ChartSeriesPoint {
  readonly path: string;
  readonly area: string;
  readonly labels: readonly string[];
}

export interface Currency {
  readonly code: CurrencyCode;
  readonly symbol: string;
  readonly nameFa: string;
  readonly nameEn: string;
  readonly regionEn: string;
  readonly category: AssetCategory;
  readonly precision: number;
  readonly buyToman: string;
  readonly sellToman: string;
  readonly change24h: string;
  readonly low24h: string;
  readonly high24h: string;
  readonly minAmount: string;
  readonly sparkline: string;
  readonly aboutFa: string;
  readonly aboutEn: string;
  readonly chartSeries: {
    readonly '24H': ChartSeriesPoint;
    readonly '7D': ChartSeriesPoint;
    readonly '1M': ChartSeriesPoint;
  };
  readonly badgeStyle: 'navy' | 'midnight' | 'subtle' | 'lime-soft';
  readonly isDemo: true;
}

export interface Balance {
  readonly code: CurrencyCode;
  readonly nameFa: string;
  readonly nameEn: string;
  readonly available: string;
  readonly locked: string;
  readonly total: string;
  readonly valueToman: string;
  readonly sharePct: string;
  readonly precision: number;
  readonly barColor: string;
  readonly badgeClass: string;
  readonly isDemo: true;
}

export interface Wallet {
  readonly totalValueToman: string;
  readonly availableValueToman: string;
  readonly lockedValueToman: string;
  readonly availablePct: string;
  readonly lockedPct: string;
  readonly totalUsdtEquivalent: string;
  readonly change24hPct: string;
  readonly change24hToman: string;
  readonly balances: readonly Balance[];
  readonly isDemo: true;
}

export interface ExchangeQuote {
  readonly quoteId: string;
  readonly fromCode: CurrencyCode;
  readonly toCode: CurrencyCode;
  readonly fromAmount: string;
  readonly rate: string;
  readonly grossAmount: string;
  readonly feeRate: string;
  readonly feeAmount: string;
  readonly netAmount: string;
  readonly feeInToman: string;
  readonly expiresAt: number;
  readonly status: 'active' | 'expired' | 'confirmed';
  readonly isDemo: true;
}

export interface ExchangeConfirmation {
  readonly transactionId: string;
  readonly quoteId: string;
  readonly fromCode: CurrencyCode;
  readonly toCode: CurrencyCode;
  readonly fromAmount: string;
  readonly netAmount: string;
  readonly feeAmount: string;
  readonly executedAt: string;
  readonly status: 'simulated_settled';
  readonly isDemo: true;
}

export interface Transaction {
  readonly id: string;
  readonly type: TransactionType;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly asset: string;
  readonly amountDisplay: string;
  readonly dateFa: string;
  readonly dateEn: string;
  readonly status: TransactionStatus;
  readonly referenceCode: string;
  readonly feeDisplay?: string;
  readonly channelOrMethod?: string;
  readonly noteFa?: string;
  readonly noteEn?: string;
  readonly isDemo: true;
}

export interface DepositRequest {
  readonly id: string;
  readonly assetCode: CurrencyCode;
  readonly amount: string;
  readonly channelType?: 'fiat' | 'crypto';
  readonly methodOrNetwork?: string;
  readonly note?: string;
  readonly status: 'demo_recorded';
  readonly createdAt: string;
  readonly isDemo: true;
}

export interface WithdrawalRequest {
  readonly id: string;
  readonly assetCode: CurrencyCode;
  readonly amount: string;
  readonly channelType?: 'fiat' | 'crypto';
  readonly methodOrNetwork?: string;
  readonly destinationLabel: string;
  readonly status: 'pending_review';
  readonly createdAt: string;
  readonly isDemo: true;
}

export interface SavedAddress {
  readonly id: string;
  readonly assetCode: CurrencyCode;
  readonly label: string;
  readonly networkOrChannel: string;
  readonly addressMasked: string;
  readonly addressFull: string;
  readonly category: 'fiat' | 'crypto';
  readonly createdAt: string;
  readonly isDemo: true;
}

export interface BotExecutionEvent {
  readonly id: string;
  readonly timeFa: string;
  readonly timeEn: string;
  readonly eventFa: string;
  readonly eventEn: string;
  readonly amount: string;
  readonly status: 'recorded' | 'pending' | 'paused';
}

export interface TradingBotConfig {
  readonly id: string;
  readonly nameFa: string;
  readonly nameEn: string;
  readonly shortLabel?: string;
  readonly pair: string;
  readonly schedule: 'daily' | 'weekly' | 'monthly';
  readonly amountPerCycle: string;
  readonly status: 'draft' | 'pending' | 'paused' | 'scheduled_demo' | 'terminated';
  readonly assetCode?: CurrencyCode;
  readonly mode?: 'conservative' | 'balanced';
  readonly riskLevel?: 'low' | 'medium' | 'high';
  readonly allocatedCapital?: string;
  readonly estimatedValue?: string;
  readonly realizedResult?: string;
  readonly unrealizedResult?: string;
  readonly demoIndexPct?: string;
  readonly startDateFa?: string;
  readonly startDateEn?: string;
  readonly executionHistory?: readonly BotExecutionEvent[];
  readonly isDemo: true;
}

export interface ParticipationPoolConfig {
  readonly id: string;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly shortTitleFa?: string;
  readonly shortTitleEn?: string;
  readonly descriptionFa?: string;
  readonly descriptionEn?: string;
  readonly assetCode: CurrencyCode;
  readonly allocationAmount: string;
  readonly minAmount?: string;
  readonly availability?: 'available' | 'full';
  readonly riskLevel?: 'low' | 'low_medium' | 'medium';
  readonly featured?: boolean;
  readonly status: 'configurable_preview' | 'demo_enrolled';
  readonly isDemo: true;
}

export interface PoolActivityEvent {
  readonly id: string;
  readonly dateFa: string;
  readonly dateEn: string;
  readonly descFa: string;
  readonly descEn: string;
  readonly amount: string;
  readonly status: 'recorded' | 'pending';
}

export interface UserPoolParticipation {
  readonly id: string;
  readonly poolId: string;
  readonly poolTitleFa: string;
  readonly poolTitleEn: string;
  readonly assetCode: CurrencyCode;
  readonly allocatedAmount: string;
  readonly dateFa: string;
  readonly dateEn: string;
  readonly status: 'active' | 'pending';
  readonly estimatedValue: string;
  readonly realizedResult: string;
  readonly unrealizedResult: string;
  readonly exitSupported: boolean;
  readonly events: readonly PoolActivityEvent[];
  readonly isDemo: true;
}

export interface User {
  readonly id: string;
  readonly signedIn: boolean;
  readonly nameFa: string;
  readonly nameEn: string;
  readonly initialsFa: string;
  readonly initialsEn: string;
  readonly identifier: string;
  readonly email: string;
  readonly phone: string;
  readonly verificationStatus: VerificationStatus;
  readonly twoFactorEnabled: boolean;
  readonly nationalCode?: string;
  readonly birthDate?: string;
  readonly occupation?: string;
  readonly memberSinceFa?: string;
  readonly memberSinceEn?: string;
  readonly avatarUrl?: string;
  readonly referralCode?: string;
}

export interface SessionItem {
  readonly id: string;
  readonly device: string;
  readonly browser: string;
  readonly ip: string;
  readonly locationFa: string;
  readonly locationEn: string;
  readonly lastActiveFa: string;
  readonly lastActiveEn: string;
  readonly isCurrent: boolean;
  revoked?: boolean;
}

export interface LoginHistoryItem {
  readonly id: string;
  readonly dateFa: string;
  readonly dateEn: string;
  readonly device: string;
  readonly browser: string;
  readonly ip: string;
  readonly locationFa: string;
  readonly locationEn: string;
  readonly status: 'success' | 'failed';
  readonly securityAlertFa?: string;
  readonly securityAlertEn?: string;
}

export type KycStatus =
  | 'not_started'
  | 'in_progress'
  | 'review_pending'
  | 'in_review'
  | 'approved'
  | 'needs_revision'
  | 'rejected';

export interface KycDetails {
  readonly status: KycStatus;
  readonly currentStep: number;
  readonly totalSteps: number;
  readonly fatherName?: string;
  readonly nationalCode?: string;
  readonly birthDate?: string;
  readonly postalCode?: string;
  readonly address?: string;
  readonly documentType?: string;
  readonly frontUploaded?: boolean;
  readonly backUploaded?: boolean;
  readonly referenceCode: string;
  readonly submissionDateFa: string;
  readonly submissionDateEn: string;
  readonly remarksFa?: string;
  readonly remarksEn?: string;
}

export interface NotificationCategoryPref {
  readonly inApp: boolean;
  readonly email: boolean;
  readonly sms: boolean;
}

export interface NotificationPreferences {
  readonly security: NotificationCategoryPref;
  readonly transactions: NotificationCategoryPref;
  readonly priceAlerts: NotificationCategoryPref;
  readonly announcements: NotificationCategoryPref;
}

export interface AccountPreferences {
  readonly language: 'fa' | 'en';
  readonly theme: 'dark';
  readonly calendar: 'jalali' | 'gregorian';
  readonly baseCurrency: 'IRR' | 'USDT' | 'USD';
}

export type NotificationCategory =
  | 'financial'
  | 'security'
  | 'trades'
  | 'bots_pools'
  | 'announcements';

export interface NotificationItem {
  readonly id: string;
  readonly category?: NotificationCategory;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly descFa: string;
  readonly descEn: string;
  readonly timeFa: string;
  readonly timeEn: string;
  readonly dateFa?: string;
  readonly dateEn?: string;
  readonly relatedTxRef?: string;
  readonly unread: boolean;
}

export type SupportTicketCategory =
  | 'exchange'
  | 'wallet'
  | 'kyc'
  | 'technical'
  | 'account'
  | 'bots'
  | 'pools'
  | 'other';

export type SupportTicketStatus = 'open' | 'in_review' | 'answered' | 'closed';

export interface SupportTicketReply {
  readonly id: string;
  readonly sender: 'user' | 'agent';
  readonly senderFa: string;
  readonly senderEn: string;
  readonly message: string;
  readonly timeFa: string;
  readonly timeEn: string;
  readonly attachmentName?: string;
}

export interface SupportTicket {
  readonly id: string;
  readonly subject: string;
  readonly category: SupportTicketCategory;
  readonly status: SupportTicketStatus;
  readonly createdAt: string;
  readonly createdFa?: string;
  readonly updatedFa?: string;
  readonly updatedEn?: string;
  readonly relatedTxRef?: string;
  readonly attachmentName?: string;
  readonly message: string;
  readonly replies?: readonly SupportTicketReply[];
}

export type ReferralInviteStatus = 'signed_up' | 'pending_review' | 'invited';
export type ReferralEligibilityStatus = 'eligible' | 'evaluating' | 'not_signed_up';
export type ReferralRewardStatus = 'recorded_demo' | 'unavailable' | 'none';

export interface ReferralRecord {
  readonly id: string;
  readonly maskedUserId: string;
  readonly signupDateFa: string;
  readonly signupDateEn: string;
  readonly inviteStatus: ReferralInviteStatus;
  readonly eligibilityStatus: ReferralEligibilityStatus;
  readonly rewardStatus: ReferralRewardStatus;
  readonly isDemo: true;
}

export interface ReferralMetricsSummary {
  readonly totalInvited: number;
  readonly signedUp: number;
  readonly eligible: number;
}

export interface ApiSuccess<T> {
  readonly success: true;
  readonly data: T;
}

export interface ApiError {
  readonly success: false;
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: readonly { field: string; message: string }[];
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
