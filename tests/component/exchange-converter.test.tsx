import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExchangeConverter } from '@/features/exchange/exchange-converter';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { SEED_CURRENCIES } from '@/server/repositories/mock-data';

describe('ExchangeConverter component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches quote, shows validation on invalid input, and confirms simulated swap', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/v1/exchange/quote')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              quote: {
                quoteId: 'qt-mock-1',
                fromCode: 'USD',
                toCode: 'IRR',
                fromAmount: '100.00',
                rate: '68650',
                grossAmount: '6865000',
                feeRate: '0.002',
                feeAmount: '13730',
                netAmount: '6851270',
                feeInToman: '13730',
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
              transactionId: 'tx-demo-999',
              quoteId: 'qt-mock-1',
              fromCode: 'USD',
              toCode: 'IRR',
              fromAmount: '100.00',
              netAmount: '6851270',
              feeAmount: '13730',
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
    render(<ExchangeConverter locale="en" dict={dict} currencies={SEED_CURRENCIES} />);

    await waitFor(() => {
      expect(screen.getByText(/6,851,270 IRR/)).toBeInTheDocument();
    });

    const amountInput = screen.getByLabelText(dict.exchange.fromLabel);
    fireEvent.change(amountInput, { target: { value: '0' } });
    fireEvent.click(screen.getByText(dict.exchange.refreshQuoteBtn));

    expect(screen.getByRole('alert')).toHaveTextContent(dict.exchange.validation.positiveAmount);

    fireEvent.change(amountInput, { target: { value: '100' } });
    fireEvent.click(screen.getByText(dict.exchange.refreshQuoteBtn));

    await waitFor(() => {
      expect(screen.getByText(dict.exchange.confirmBtn)).not.toBeDisabled();
    });

    fireEvent.click(screen.getByText(dict.exchange.confirmBtn));

    await waitFor(() => {
      expect(screen.getByTestId('exchange-receipt')).toBeInTheDocument();
      expect(screen.getByText('tx-demo-999')).toBeInTheDocument();
    });
  });
});
