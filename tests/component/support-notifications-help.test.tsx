import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardHelpModule } from '@/features/dashboard/dashboard-help-views';
import { DashboardNotificationsView } from '@/features/dashboard/dashboard-notifications-views';
import { DashboardSupportModule } from '@/features/dashboard/dashboard-support-views';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_NOTIFICATIONS,
  SEED_TICKETS,
  SEED_USER,
} from '@/server/repositories/mock-data';

describe('Notifications, Support Center, and Help Center Stitch Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('filters Notifications Center, previews empty/loading states, marks read, and opens Notification Details', async () => {
    const dict = getDictionary('fa');
    const onUpdated = vi.fn(async () => {});
    const onViewTransaction = vi.fn();
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ success: true, data: { notifications: SEED_NOTIFICATIONS } }), {
        status: 200,
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <div dir="rtl">
        <DashboardNotificationsView
          locale="fa"
          dict={dict}
          notifications={SEED_NOTIFICATIONS}
          onUpdated={onUpdated}
          onViewTransaction={onViewTransaction}
        />
      </div>
    );

    // Filter by Financial
    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.notificationsCenter.categories.financial })
    );
    expect(screen.getByText(SEED_NOTIFICATIONS[1].titleFa)).toBeInTheDocument();

    // Preview Empty & Loading states
    fireEvent.click(screen.getByText(dict.dashboard.notificationsCenter.stateEmpty));
    expect(screen.getByText(dict.dashboard.notificationsCenter.emptyTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.notificationsCenter.stateLoading));
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
    fireEvent.click(screen.getByText(dict.dashboard.notificationsCenter.stateList));

    // Reset to All and open unread notification -> View Related Transaction
    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.notificationsCenter.categories.all })
    );
    fireEvent.click(screen.getAllByText(dict.dashboard.notificationsCenter.viewBtn)[0]);
    expect(screen.getByText(dict.dashboard.notificationsCenter.detail.title)).toBeInTheDocument();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/notifications',
        expect.objectContaining({ method: 'PATCH' })
      );
    });

    fireEvent.click(screen.getByText(dict.dashboard.notificationsCenter.detail.viewRelatedTxBtn));
    expect(onViewTransaction).toHaveBeenCalledWith('BT-DEMO-90412');
  });

  it('navigates all 4 Support screens in English LTR: Overview -> Create -> My Tickets -> Conversation', async () => {
    const dict = getDictionary('en');
    const onUpdated = vi.fn(async () => {});
    const onOpenHelpArticle = vi.fn();
    const onOpenHelpCenter = vi.fn();

    const createdTicket = {
      ...SEED_TICKETS[0],
      id: 'TK-DEMO-999',
      subject: 'New Wireframe Verification Ticket',
    };
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        return new Response(
          JSON.stringify({ success: true, data: { ticket: createdTicket } }),
          { status: 201 }
        );
      }
      return new Response(
        JSON.stringify({ success: true, data: { ticket: SEED_TICKETS[0] } }),
        { status: 200 }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <div dir="ltr">
        <DashboardSupportModule
          locale="en"
          dict={dict}
          user={SEED_USER}
          tickets={SEED_TICKETS}
          onUpdated={onUpdated}
          onOpenHelpArticle={onOpenHelpArticle}
          onOpenHelpCenter={onOpenHelpCenter}
        />
      </div>
    );

    // Overview links to Help Center & Categories -> Create Ticket
    expect(screen.getByText(dict.dashboard.supportCenter.overview.title)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.overview.helpCenterLink));
    expect(onOpenHelpCenter).toHaveBeenCalled();

    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.categories.bots));
    expect(screen.getByText(dict.dashboard.supportCenter.create.title)).toBeInTheDocument();

    // Preview Error toggle -> Default -> Fill & Submit
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.create.stateError));
    expect(screen.getByRole('alert')).toHaveTextContent(
      dict.dashboard.supportCenter.create.errorBanner
    );
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.create.stateDefault));

    fireEvent.change(screen.getByLabelText(dict.dashboard.supportCenter.create.subjectLabel), {
      target: { value: 'New Wireframe Verification Ticket' },
    });
    fireEvent.change(screen.getByLabelText(dict.dashboard.supportCenter.create.messageLabel), {
      target: { value: 'Detailed explanation of the demo ticket request.' },
    });
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.create.submitBtn));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/support',
        expect.objectContaining({ method: 'POST' })
      );
    });
    expect(screen.getByText(dict.dashboard.supportCenter.create.successBanner)).toBeInTheDocument();

    // Go to My Tickets -> Filter Closed -> Open Conversation
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.create.viewMyTicketsBtn));
    expect(screen.getByText(dict.dashboard.supportCenter.myTickets.title)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.supportCenter.statuses.closed })
    );
    expect(screen.getByText('TK-DEMO-098')).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.myTickets.stateEmpty));
    expect(screen.getByText(dict.dashboard.supportCenter.myTickets.emptyTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.myTickets.stateList));

    fireEvent.click(
      screen.getByRole('button', { name: dict.dashboard.supportCenter.myTickets.filterAll })
    );
    fireEvent.click(screen.getAllByText(dict.dashboard.supportCenter.myTickets.conversationLink)[0]);

    // Ticket Conversation: switch Replied -> Waiting -> Closed
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.conversation.stateWaiting));
    expect(
      screen.getByText(dict.dashboard.supportCenter.conversation.waitingPlaceholderNotice)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.conversation.stateClosed));
    expect(
      screen.getByText(dict.dashboard.supportCenter.conversation.closedNotice)
    ).toBeInTheDocument();

    // Switch back to Replied and send live reply
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.conversation.stateReplied));
    fireEvent.change(
      screen.getByPlaceholderText(dict.dashboard.supportCenter.conversation.replyPlaceholder),
      { target: { value: 'Thank you for checking' } }
    );
    fireEvent.click(screen.getByText(dict.dashboard.supportCenter.conversation.replyBtn));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/support',
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  it('searches Help Center, handles No Results -> Contact Support, and opens Help Article feedback', () => {
    const dict = getDictionary('fa');
    const onOpenSupport = vi.fn();

    render(
      <div dir="rtl">
        <DashboardHelpModule locale="fa" dict={dict} onOpenSupport={onOpenSupport} />
      </div>
    );

    // Search non-existent -> Empty state -> Contact Support CTA
    fireEvent.change(screen.getByPlaceholderText(dict.dashboard.helpCenter.searchPlaceholder), {
      target: { value: 'zzzz-unmatched-query' },
    });
    expect(screen.getByText(dict.dashboard.helpCenter.emptyTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByText(dict.dashboard.helpCenter.askSupportBtn));
    expect(onOpenSupport).toHaveBeenCalled();

    // Clear search and click featured article -> verify steps + helpful feedback
    fireEvent.change(screen.getByPlaceholderText(dict.dashboard.helpCenter.searchPlaceholder), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByText(dict.dashboard.helpCenter.articles[0].title));
    expect(screen.getByText(dict.dashboard.helpCenter.articleView.stepsTitle)).toBeInTheDocument();

    fireEvent.click(screen.getByText(dict.dashboard.helpCenter.articleView.helpfulYesBtn));
    expect(
      screen.getByText(dict.dashboard.helpCenter.articleView.feedbackThanks)
    ).toBeInTheDocument();
  });
});
