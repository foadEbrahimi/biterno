import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarketsView } from '@/features/markets/markets-view';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { SEED_CURRENCIES } from '@/server/repositories/mock-data';

describe('MarketsView component', () => {
  it('renders Persian RTL market list and filters by search query', () => {
    const dict = getDictionary('fa');
    render(<MarketsView locale="fa" dict={dict} initialMarkets={SEED_CURRENCIES} />);

    expect(screen.getByText('نرخ لحظه‌ای ارزها')).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(dict.markets.searchPlaceholder);
    fireEvent.change(searchInput, { target: { value: 'BTC' } });

    expect(screen.getAllByText('بیت‌کوین').length).toBeGreaterThan(0);
    expect(screen.queryByText('دلار آمریکا')).not.toBeInTheDocument();
  });

  it('shows empty state and resets filters in English LTR mode', () => {
    const dict = getDictionary('en');
    render(<MarketsView locale="en" dict={dict} initialMarkets={SEED_CURRENCIES} />);

    const searchInput = screen.getByPlaceholderText(dict.markets.searchPlaceholder);
    fireEvent.change(searchInput, { target: { value: 'NONEXISTENT_ASSET' } });

    expect(screen.getByText(dict.markets.emptyTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.markets.resetFilters));
    expect(screen.getAllByText('US Dollar').length).toBeGreaterThan(0);
  });
});
