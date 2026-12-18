import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getHealth } from '@/app/api/v1/health/route';
import { GET as getMarkets } from '@/app/api/v1/markets/route';
import { POST as postQuote } from '@/app/api/v1/exchange/quote/route';
import { POST as postConfirm } from '@/app/api/v1/exchange/confirm/route';
import { POST as postDeposit } from '@/app/api/v1/wallet/deposit/route';
import { POST as postWithdraw } from '@/app/api/v1/wallet/withdraw/route';
import { resetMockStore } from '@/server/repositories/mock-repositories';
import { exchangeService } from '@/server/services/exchange.service';

describe('API v1 routes and backend services integration', () => {
  beforeEach(() => {
    resetMockStore();
  });

  it('returns healthy status and market listing', async () => {
    const healthRes = await getHealth();
    const healthJson = await healthRes.json();
    expect(healthRes.status).toBe(200);
    expect(healthJson.success).toBe(true);
    expect(healthJson.data.status).toBe('healthy');

    const req = new NextRequest('http://localhost:3000/api/v1/markets?category=fiat');
    const marketsRes = await getMarkets(req);
    const marketsJson = await marketsRes.json();
    expect(marketsRes.status).toBe(200);
    expect(marketsJson.data.markets.every((m: { category: string }) => m.category === 'fiat')).toBe(
      true
    );
  });

  it('creates an instant exchange quote and executes idempotent confirmation', async () => {
    const quoteReq = new NextRequest('http://localhost:3000/api/v1/exchange/quote', {
      method: 'POST',
      body: JSON.stringify({ fromCode: 'USDT', toCode: 'IRR', amount: '100' }),
    });
    const quoteRes = await postQuote(quoteReq);
    const quoteJson = await quoteRes.json();
    expect(quoteRes.status).toBe(200);
    const quoteId = quoteJson.data.quote.quoteId as string;

    const idempotencyKey = 'idem-test-key-0001';
    const confirmReq1 = new NextRequest('http://localhost:3000/api/v1/exchange/confirm', {
      method: 'POST',
      body: JSON.stringify({ quoteId, idempotencyKey }),
    });
    const confirmRes1 = await postConfirm(confirmReq1);
    const confirmJson1 = await confirmRes1.json();
    expect(confirmRes1.status).toBe(200);
    expect(confirmJson1.data.confirmation.status).toBe('simulated_settled');

    // Duplicate call with same idempotencyKey returns identical receipt without double-settling
    const confirmReq2 = new NextRequest('http://localhost:3000/api/v1/exchange/confirm', {
      method: 'POST',
      body: JSON.stringify({ quoteId, idempotencyKey }),
    });
    const confirmRes2 = await postConfirm(confirmReq2);
    const confirmJson2 = await confirmRes2.json();
    expect(confirmRes2.status).toBe(200);
    expect(confirmJson2.data.confirmation.transactionId).toBe(
      confirmJson1.data.confirmation.transactionId
    );
  });

  it('rejects expired quotes on confirmation', async () => {
    const quote = await exchangeService.createQuote({
      fromCode: 'USD',
      toCode: 'IRR',
      amount: '50',
    });
    // Force expiry timestamp into past
    (quote as { expiresAt: number }).expiresAt = Date.now() - 5000;

    const confirmReq = new NextRequest('http://localhost:3000/api/v1/exchange/confirm', {
      method: 'POST',
      body: JSON.stringify({ quoteId: quote.quoteId, idempotencyKey: 'idem-expired-1' }),
    });
    const confirmRes = await postConfirm(confirmReq);
    expect(confirmRes.status).toBe(410);
  });

  it('credits demo deposits and rejects over-balance withdrawals', async () => {
    const depReq = new NextRequest('http://localhost:3000/api/v1/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify({ assetCode: 'USDT', amount: '50' }),
    });
    const depRes = await postDeposit(depReq);
    expect(depRes.status).toBe(201);

    const badWdReq = new NextRequest('http://localhost:3000/api/v1/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({
        assetCode: 'USDT',
        amount: '9999999',
        destinationLabel: 'Over Balance Test',
      }),
    });
    const badWdRes = await postWithdraw(badWdReq);
    expect(badWdRes.status).toBe(422);
  });

  it('handles KYC status, identity submission, and document uploads', async () => {
    const { GET: getKyc, POST: postKyc } = await import('@/app/api/v1/kyc/route');
    const getRes = await getKyc();
    const getJson = await getRes.json();
    expect(getRes.status).toBe(200);
    expect(getJson.data.kyc.referenceCode).toBeDefined();

    const identReq = new NextRequest('http://localhost:3000/api/v1/kyc', {
      method: 'POST',
      body: JSON.stringify({
        legalFirstName: 'Amirhossein',
        legalLastName: 'Rezaei',
        fatherName: 'Mohammadreza',
        nationalCode: '0012345678',
        birthDate: '1372/05/18',
        postalCode: '1987654321',
        address: 'Tehran, Valiasr St, No 12',
      }),
    });
    const identRes = await postKyc(identReq);
    const identJson = await identRes.json();
    expect(identRes.status).toBe(200);
    expect(identJson.data.kyc.fatherName).toBe('Mohammadreza');

    const docReq = new NextRequest('http://localhost:3000/api/v1/kyc', {
      method: 'POST',
      body: JSON.stringify({
        action: 'submit-documents',
        documentType: 'national_id',
        frontFilename: 'sample_front.jpg',
        backFilename: 'sample_back.jpg',
      }),
    });
    const docRes = await postKyc(docReq);
    const docJson = await docRes.json();
    expect(docRes.status).toBe(200);
    expect(docJson.data.kyc.status).toBe('review_pending');
  });

  it('manages sessions and terminates active sessions', async () => {
    const { GET: getSessions, DELETE: deleteSession } = await import('@/app/api/v1/sessions/route');
    const getRes = await getSessions();
    const getJson = await getRes.json();
    expect(getRes.status).toBe(200);
    expect(getJson.data.sessions.length).toBeGreaterThan(0);

    const termReq = new NextRequest('http://localhost:3000/api/v1/sessions?allOther=true', {
      method: 'DELETE',
    });
    const termRes = await deleteSession(termReq);
    const termJson = await termRes.json();
    expect(termRes.status).toBe(200);
    expect(termJson.data.sessions.every((s: { isCurrent: boolean }) => s.isCurrent)).toBe(true);
  });

  it('retrieves login audit history', async () => {
    const { GET: getLoginHistory } = await import('@/app/api/v1/login-history/route');
    const res = await getLoginHistory();
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.data.loginHistory.length).toBeGreaterThan(0);
  });

  it('updates and persists notification and account preferences', async () => {
    const { GET: getNotifPrefs, POST: postNotifPrefs } = await import(
      '@/app/api/v1/notifications/preferences/route'
    );
    const notifReq = new NextRequest('http://localhost:3000/api/v1/notifications/preferences', {
      method: 'POST',
      body: JSON.stringify({
        security: { inApp: true, email: true, sms: false },
        transactions: { inApp: true, email: false, sms: false },
        priceAlerts: { inApp: false, email: false, sms: false },
        announcements: { inApp: true, email: true, sms: true },
      }),
    });
    const notifRes = await postNotifPrefs(notifReq);
    expect(notifRes.status).toBe(200);

    const { GET: getAccPrefs, POST: postAccPrefs } = await import(
      '@/app/api/v1/settings/preferences/route'
    );
    const accReq = new NextRequest('http://localhost:3000/api/v1/settings/preferences', {
      method: 'POST',
      body: JSON.stringify({
        language: 'en',
        theme: 'dark',
        calendar: 'gregorian',
        baseCurrency: 'USDT',
      }),
    });
    const accRes = await postAccPrefs(accReq);
    const accJson = await accRes.json();
    expect(accRes.status).toBe(200);
    expect(accJson.data.preferences.baseCurrency).toBe('USDT');
  });

  it('creates, pauses, resumes, and terminates trading bots via /api/v1/bots', async () => {
    const { GET: getBots, POST: postBot, PATCH: patchBot } = await import(
      '@/app/api/v1/bots/route'
    );
    const { GET: getDashboard } = await import('@/app/api/v1/dashboard/route');

    // Insufficient balance rejected with 422
    const badReq = new NextRequest('http://localhost:3000/api/v1/bots', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Oversized Bot',
        pair: 'USDT → BTC',
        schedule: 'weekly',
        amountPerCycle: '999999',
        assetCode: 'USDT',
        mode: 'conservative',
      }),
    });
    const badRes = await postBot(badReq);
    expect(badRes.status).toBe(422);
    const badJson = await badRes.json();
    expect(badJson.error.code).toBe('INSUFFICIENT_BALANCE');

    // Valid creation deducts available USDT and adds bot + transaction
    const createReq = new NextRequest('http://localhost:3000/api/v1/bots', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Integration Alpha (USDT)',
        pair: 'USDT → BTC',
        schedule: 'daily',
        amountPerCycle: '100.00',
        assetCode: 'USDT',
        mode: 'balanced',
      }),
    });
    const createRes = await postBot(createReq);
    expect(createRes.status).toBe(201);
    const createJson = await createRes.json();
    const createdId = createJson.data.bot.id as string;
    expect(createJson.data.bot.status).toBe('scheduled_demo');

    // Pause -> Resume -> Terminate
    const pauseRes = await patchBot(
      new NextRequest('http://localhost:3000/api/v1/bots', {
        method: 'PATCH',
        body: JSON.stringify({ id: createdId, action: 'pause' }),
      })
    );
    const pauseJson = await pauseRes.json();
    expect(pauseJson.data.bot.status).toBe('paused');

    const resumeRes = await patchBot(
      new NextRequest('http://localhost:3000/api/v1/bots', {
        method: 'PATCH',
        body: JSON.stringify({ id: createdId, action: 'resume' }),
      })
    );
    const resumeJson = await resumeRes.json();
    expect(resumeJson.data.bot.status).toBe('scheduled_demo');

    const termRes = await patchBot(
      new NextRequest('http://localhost:3000/api/v1/bots', {
        method: 'PATCH',
        body: JSON.stringify({ id: createdId, action: 'terminate' }),
      })
    );
    const termJson = await termRes.json();
    expect(termJson.data.bot.status).toBe('terminated');

    const listJson = await (await getBots()).json();
    expect(listJson.data.bots.some((b: { id: string }) => b.id === createdId)).toBe(true);

    const dashJson = await (await getDashboard()).json();
    expect(dashJson.data.transactions[0].type).toBe('bot');
  });

  it('enrolls in participation pools and rejects full pools or insufficient balance', async () => {
    const { GET: getPools, POST: postPool } = await import('@/app/api/v1/pools/route');

    const initialRes = await getPools();
    const initialJson = await initialRes.json();
    expect(initialRes.status).toBe(200);
    expect(initialJson.data.pools.length).toBeGreaterThanOrEqual(3);
    expect(initialJson.data.participations.length).toBeGreaterThanOrEqual(2);

    // Reject full pool
    const fullRes = await postPool(
      new NextRequest('http://localhost:3000/api/v1/pools', {
        method: 'POST',
        body: JSON.stringify({
          poolId: 'pool-full-b',
          allocationAmount: '100',
          assetCode: 'USDT',
        }),
      })
    );
    expect(fullRes.status).toBe(422);
    expect((await fullRes.json()).error.code).toBe('POOL_FULL');

    // Reject insufficient wallet balance
    const overRes = await postPool(
      new NextRequest('http://localhost:3000/api/v1/pools', {
        method: 'POST',
        body: JSON.stringify({
          poolId: 'pool-usdt',
          allocationAmount: '999999',
          assetCode: 'USDT',
        }),
      })
    );
    expect(overRes.status).toBe(422);
    expect((await overRes.json()).error.code).toBe('INSUFFICIENT_BALANCE');

    // Successful participation enrollment
    const okRes = await postPool(
      new NextRequest('http://localhost:3000/api/v1/pools', {
        method: 'POST',
        body: JSON.stringify({
          poolId: 'pool-usdt',
          allocationAmount: '150.00',
          assetCode: 'USDT',
        }),
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.data.participation.allocatedAmount).toBe('150.00');
    expect(okJson.data.participations.length).toBe(initialJson.data.participations.length + 1);
  });

  it('marks single and all notifications read via /api/v1/notifications', async () => {
    const { GET: getNotifications, PATCH: patchNotifications } = await import(
      '@/app/api/v1/notifications/route'
    );

    const singleRes = await patchNotifications(
      new NextRequest('http://localhost:3000/api/v1/notifications', {
        method: 'PATCH',
        body: JSON.stringify({ id: 'notif-1' }),
      })
    );
    expect(singleRes.status).toBe(200);
    const singleJson = await singleRes.json();
    const n1 = singleJson.data.notifications.find((n: { id: string }) => n.id === 'notif-1');
    const n2 = singleJson.data.notifications.find((n: { id: string }) => n.id === 'notif-2');
    expect(n1.unread).toBe(false);
    expect(n2.unread).toBe(true);

    const allRes = await patchNotifications(
      new NextRequest('http://localhost:3000/api/v1/notifications', { method: 'PATCH' })
    );
    expect(allRes.status).toBe(200);
    const listJson = await (await getNotifications()).json();
    expect(listJson.data.notifications.every((n: { unread: boolean }) => !n.unread)).toBe(true);
  });

  it('creates, replies to, and blocks replies on closed support tickets via /api/v1/support', async () => {
    const { GET: getSupport, POST: postSupport, PATCH: patchSupport } = await import(
      '@/app/api/v1/support/route'
    );

    const createRes = await postSupport(
      new NextRequest('http://localhost:3000/api/v1/support', {
        method: 'POST',
        body: JSON.stringify({
          subject: 'Integration Support Follow-up',
          category: 'wallet',
          relatedTxRef: 'BT-DEMO-90412',
          attachmentName: 'demo-attachment.png',
          message: 'Testing creation of a support ticket with optional reference.',
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    const ticketId = createdJson.data.ticket.id as string;
    expect(createdJson.data.ticket.relatedTxRef).toBe('BT-DEMO-90412');

    // Reply appends to conversation
    const replyRes = await patchSupport(
      new NextRequest('http://localhost:3000/api/v1/support', {
        method: 'PATCH',
        body: JSON.stringify({
          ticketId,
          action: 'reply',
          message: 'Additional details from user.',
        }),
      })
    );
    expect(replyRes.status).toBe(200);
    const replyJson = await replyRes.json();
    expect(replyJson.data.ticket.replies.length).toBeGreaterThanOrEqual(2);

    // Closed ticket rejects new replies with 409 TICKET_CLOSED
    const closedReplyRes = await patchSupport(
      new NextRequest('http://localhost:3000/api/v1/support', {
        method: 'PATCH',
        body: JSON.stringify({
          ticketId: 'TK-DEMO-098',
          action: 'reply',
          message: 'Should be rejected because closed.',
        }),
      })
    );
    expect(closedReplyRes.status).toBe(409);
    expect((await closedReplyRes.json()).error.code).toBe('TICKET_CLOSED');

    const allJson = await (await getSupport()).json();
    expect(allJson.data.tickets.some((t: { id: string }) => t.id === ticketId)).toBe(true);
  });

  it('returns demo referrals and masked referral records from /api/v1/dashboard', async () => {
    const { GET: getDashboard } = await import('@/app/api/v1/dashboard/route');
    const res = await getDashboard();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.user.referralCode).toBe('DEMO-REF-8492');
    expect(json.data.referrals).toHaveLength(12);
    expect(json.data.referrals[0].maskedUserId).toBe('USR-***-901');
  });
});


