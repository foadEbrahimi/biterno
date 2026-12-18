import { mockMarketRepository } from '@/server/repositories/mock-repositories';
import type { AssetCategory, Currency } from '@/types/domain';

export class MarketService {
  async listMarkets(params?: {
    category?: AssetCategory | 'all';
    query?: string;
  }): Promise<Currency[]> {
    return mockMarketRepository.listCurrencies(params);
  }

  async getMarketByCode(code: string): Promise<Currency | null> {
    return mockMarketRepository.getCurrencyByCode(code);
  }
}

export const marketService = new MarketService();
