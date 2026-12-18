'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Paperclip,
  Search,
  Send,
  Ticket,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  filterSupportTickets,
  type TicketStatusFilter,
} from '@/lib/support/workspace-helpers';
import type { Dictionary } from '@/messages';
import type {
  ApiResponse,
  Locale,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketStatus,
  User,
} from '@/types/domain';

type SupportSubView = 'overview' | 'my-tickets' | 'create' | 'conversation';
type CreatePreviewState = 'default' | 'success' | 'error';
type ConversationPreviewState = 'replied' | 'waiting' | 'closed';

function getTicketStatusVariant(status: SupportTicketStatus) {
  switch (status) {
    case 'answered':
      return 'positive' as const;
    case 'open':
    case 'in_review':
      return 'warning' as const;
    case 'closed':
    default:
      return 'secondary' as const;
  }
}

export function DashboardSupportModule({
  locale,
  dict,
  user,
  tickets,
  onUpdated,
  onOpenHelpArticle,
  onOpenHelpCenter,
}: {
  locale: Locale;
  dict: Dictionary;
  user: User;
  tickets: readonly SupportTicket[];
  onUpdated: () => Promise<void>;
  onOpenHelpArticle: (articleId?: string) => void;
  onOpenHelpCenter: () => void;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.supportCenter;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [subView, setSubView] = useState<SupportSubView>('overview');
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    tickets[0]?.id ?? 'TK-DEMO-104'
  );

  // My Tickets state
  const [ticketQuery, setTicketQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatusFilter>('all');
  const [ticketsPreviewEmpty, setTicketsPreviewEmpty] = useState(false);

  // Create Ticket state
  const [createPreviewState, setCreatePreviewState] = useState<CreatePreviewState>('default');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicketCategory>('wallet');
  const [relatedTxRef, setRelatedTxRef] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentName, setAttachmentName] = useState<string>('demo-attachment.png');
  const [createErrorMsg, setCreateErrorMsg] = useState<string | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Conversation state
  const [convPreviewState, setConvPreviewState] = useState<ConversationPreviewState>('replied');
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [sendingReply, setSendingReply] = useState(false);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? tickets[0] ?? null,
    [tickets, selectedTicketId]
  );

  const filteredTickets = useMemo(() => {
    if (ticketsPreviewEmpty) return [];
    return filterSupportTickets(tickets, { status: statusFilter, query: ticketQuery });
  }, [tickets, ticketsPreviewEmpty, statusFilter, ticketQuery]);

  const openCreateWithCategory = (cat?: SupportTicketCategory) => {
    if (cat) setCategory(cat);
    setCreatePreviewState('default');
    setCreateErrorMsg(null);
    setSubView('create');
  };

  const openConversation = (ticket: SupportTicket) => {
    setSelectedTicketId(ticket.id);
    if (ticket.status === 'closed') {
      setConvPreviewState('closed');
    } else if ((ticket.replies ?? []).some((r) => r.sender === 'agent')) {
      setConvPreviewState('replied');
    } else {
      setConvPreviewState('waiting');
    }
    setReplyError(null);
    setSubView('conversation');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErrorMsg(null);

    if (subject.trim().length < 4 || message.trim().length < 10) {
      setCreateErrorMsg(copy.create.validationError);
      return;
    }

    setSubmittingTicket(true);
    try {
      const res = await fetch('/api/v1/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          category,
          relatedTxRef: relatedTxRef.trim() || undefined,
          attachmentName: attachmentName || undefined,
          message: message.trim(),
        }),
      });
      const json = (await res.json()) as ApiResponse<{ ticket: SupportTicket }>;
      if (!res.ok || !json.success) {
        setCreatePreviewState('error');
        setCreateErrorMsg(json.success ? copy.create.errorBanner : json.error.message);
        return;
      }

      setCreatePreviewState('success');
      setSelectedTicketId(json.data.ticket.id);
      setSubject('');
      setRelatedTxRef('');
      setMessage('');
      await onUpdated();
    } catch {
      setCreatePreviewState('error');
      setCreateErrorMsg(copy.create.errorBanner);
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setReplyError(null);
    setSendingReply(true);
    try {
      const res = await fetch('/api/v1/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          action: 'reply',
          message: replyText.trim(),
        }),
      });
      const json = (await res.json()) as ApiResponse<{ ticket: SupportTicket }>;
      if (!res.ok || !json.success) {
        setReplyError(json.success ? copy.create.errorBanner : json.error.message);
        return;
      }
      setReplyText('');
      await onUpdated();
    } catch {
      setReplyError(copy.create.errorBanner);
    } finally {
      setSendingReply(false);
    }
  };

  const categoryButtons: readonly { id: SupportTicketCategory; label: string }[] = [
    { id: 'account', label: copy.categories.account },
    { id: 'wallet', label: copy.categories.wallet },
    { id: 'exchange', label: copy.categories.exchange },
    { id: 'bots', label: copy.categories.bots },
    { id: 'pools', label: copy.categories.pools },
    { id: 'technical', label: copy.categories.technical },
    { id: 'other', label: copy.categories.other },
  ];

  // ==================== 1. CREATE TICKET VIEW ====================
  if (subView === 'create') {
    return (
      <div className="flex flex-col gap-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView('overview')}
              aria-label={copy.create.backAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <h2 className="text-xl font-bold text-brand-text">{copy.create.title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCreatePreviewState('default');
                setCreateErrorMsg(null);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                createPreviewState === 'default'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.create.stateDefault}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatePreviewState('success');
                setCreateErrorMsg(null);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                createPreviewState === 'success'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.create.stateSuccess}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatePreviewState('error');
                setCreateErrorMsg(copy.create.errorBanner);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                createPreviewState === 'error'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.create.stateError}
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleCreateSubmit(e)}
          className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm"
        >
          {createPreviewState === 'success' && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-success/40 bg-positive-surface p-3 text-xs text-brand-success"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{copy.create.successBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setSubView('my-tickets')}
                className="font-semibold underline cursor-pointer"
              >
                {copy.create.viewMyTicketsBtn}
              </button>
            </div>
          )}

          {(createPreviewState === 'error' || createErrorMsg) && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-brand-danger/40 bg-negative-surface p-3 text-xs text-brand-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{createErrorMsg ?? copy.create.errorBanner}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="support-subject" className="text-xs font-semibold text-brand-text">
                {copy.create.subjectLabel}
              </label>
              <Input
                id="support-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={copy.create.subjectPlaceholder}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="support-category" className="text-xs font-semibold text-brand-text">
                {copy.create.categoryLabel}
              </label>
              <Select
                id="support-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
              >
                <option value="wallet">{copy.categories.wallet}</option>
                <option value="account">{copy.categories.account}</option>
                <option value="exchange">{copy.categories.exchange}</option>
                <option value="bots">{copy.categories.bots}</option>
                <option value="pools">{copy.categories.pools}</option>
                <option value="technical">{copy.categories.technical}</option>
                <option value="kyc">{copy.categories.kyc}</option>
                <option value="other">{copy.categories.other}</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="support-ref" className="text-xs font-semibold text-brand-text">
              {copy.create.relatedTxLabel}
            </label>
            <Input
              id="support-ref"
              dir="ltr"
              value={relatedTxRef}
              onChange={(e) => setRelatedTxRef(e.target.value)}
              placeholder={copy.create.relatedTxPlaceholder}
              className="font-mono text-xs"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="support-msg" className="text-xs font-semibold text-brand-text">
              {copy.create.messageLabel}
            </label>
            <textarea
              id="support-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.create.messagePlaceholder}
              required
              className="w-full rounded-lg border border-brand-border bg-brand-bg p-3 text-sm text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-brand-border bg-brand-bg p-4">
            <span className="text-xs text-brand-text-muted">
              {copy.create.attachmentLabel} —{' '}
              <span className="font-mono text-brand-lime" dir="ltr">
                {attachmentName ? copy.create.attachmentSample : '—'}
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                setAttachmentName((prev) => (prev ? '' : 'demo-attachment.png'))
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-elevated px-3 py-1.5 text-xs font-semibold text-brand-text hover:text-brand-lime cursor-pointer"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span>{copy.create.attachmentBtn}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-brand-border pt-4">
            <Button type="button" variant="secondary" onClick={() => setSubView('overview')}>
              {copy.create.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submittingTicket}>
              {copy.create.submitBtn}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // ==================== 2. MY TICKETS VIEW ====================
  if (subView === 'my-tickets') {
    const statusChips: readonly { id: TicketStatusFilter; label: string }[] = [
      { id: 'all', label: copy.myTickets.filterAll },
      { id: 'open', label: copy.statuses.open },
      { id: 'in_review', label: copy.statuses.in_review },
      { id: 'answered', label: copy.statuses.answered },
      { id: 'closed', label: copy.statuses.closed },
    ];

    return (
      <div className="flex flex-col gap-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView('overview')}
              aria-label={copy.myTickets.backAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-brand-text">{copy.myTickets.title}</h2>
              <p className="mt-0.5 text-xs text-brand-text-muted">{copy.myTickets.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTicketsPreviewEmpty(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                !ticketsPreviewEmpty
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.myTickets.stateList}
            </button>
            <button
              type="button"
              onClick={() => setTicketsPreviewEmpty(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                ticketsPreviewEmpty
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.myTickets.stateEmpty}
            </button>
            <Button type="button" variant="lime" size="sm" onClick={() => openCreateWithCategory()}>
              {copy.myTickets.submitTicketBtn}
            </Button>
          </div>
        </div>

        {/* Search + 5 Status Chips */}
        <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
                isRtl ? 'right-3' : 'left-3'
              }`}
            />
            <input
              type="search"
              value={ticketQuery}
              onChange={(e) => {
                setTicketsPreviewEmpty(false);
                setTicketQuery(e.target.value);
              }}
              placeholder={copy.myTickets.searchPlaceholder}
              aria-label={copy.myTickets.searchPlaceholder}
              className={`h-10 w-full rounded-lg border border-brand-border bg-brand-bg py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
                isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
              }`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {statusChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setTicketsPreviewEmpty(false);
                  setStatusFilter(chip.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === chip.id && !ticketsPreviewEmpty
                    ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                    : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </section>

        {filteredTickets.length === 0 ? (
          <section className="flex flex-col items-center gap-2.5 rounded-2xl border border-brand-border bg-brand-surface p-10 text-center">
            <Ticket className="h-8 w-8 text-brand-text-muted" />
            <h3 className="text-base font-bold text-brand-text">{copy.myTickets.emptyTitle}</h3>
            <p className="text-xs text-brand-text-muted max-w-md">{copy.myTickets.emptyDesc}</p>
            <div className="mt-2">
              <Button type="button" variant="lime" size="sm" onClick={() => openCreateWithCategory()}>
                {copy.myTickets.submitTicketBtn}
              </Button>
            </div>
          </section>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>{copy.myTickets.colId}</TableHead>
                  <TableHead>{copy.myTickets.colSubject}</TableHead>
                  <TableHead>{copy.myTickets.colCategory}</TableHead>
                  <TableHead>{copy.myTickets.colCreated}</TableHead>
                  <TableHead>{copy.myTickets.colUpdated}</TableHead>
                  <TableHead>{copy.myTickets.colStatus}</TableHead>
                  <TableHead>{copy.myTickets.colView}</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs text-brand-text-muted whitespace-nowrap" dir="ltr">
                      {t.id}
                    </TableCell>
                    <TableCell className="font-semibold text-brand-text">{t.subject}</TableCell>
                    <TableCell className="text-xs text-brand-text-muted whitespace-nowrap">
                      {copy.categories[t.category] ?? t.category}
                    </TableCell>
                    <TableCell className="text-xs text-brand-text-muted tabular-nums whitespace-nowrap">
                      {isRtl ? t.createdFa ?? t.createdAt.slice(0, 10) : t.createdAt.slice(0, 10)}
                    </TableCell>
                    <TableCell className="text-xs text-brand-text-muted tabular-nums whitespace-nowrap">
                      {isRtl ? t.updatedFa ?? t.createdAt.slice(0, 10) : t.updatedEn ?? t.createdAt.slice(0, 10)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge variant={getTicketStatusVariant(t.status)}>
                        {copy.statuses[t.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openConversation(t)}
                        className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                      >
                        {copy.myTickets.conversationLink}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
      </div>
    );
  }

  // ==================== 3. TICKET CONVERSATION VIEW ====================
  if (subView === 'conversation' && selectedTicket) {
    const baseReplies =
      selectedTicket.replies && selectedTicket.replies.length > 0
        ? selectedTicket.replies
        : [
            {
              id: 'initial',
              sender: 'user' as const,
              senderFa: `شما (${user.nameFa})`,
              senderEn: `You (${user.nameEn})`,
              message: selectedTicket.message,
              timeFa: selectedTicket.createdFa ?? 'هم‌اکنون',
              timeEn: selectedTicket.createdAt.slice(0, 16).replace('T', ' '),
              attachmentName: selectedTicket.attachmentName,
            },
          ];

    const visibleReplies =
      convPreviewState === 'waiting'
        ? baseReplies.filter((r) => r.sender === 'user')
        : baseReplies;

    const isClosedState = convPreviewState === 'closed' || selectedTicket.status === 'closed';

    return (
      <div className="flex flex-col gap-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSubView('my-tickets')}
              aria-label={copy.conversation.backAria}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-brand-text truncate">{selectedTicket.subject}</h2>
              <p className="text-xs text-brand-text-muted">
                <span className="font-mono" dir="ltr">
                  {selectedTicket.id}
                </span>{' '}
                {copy.conversation.demoSuffix}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConvPreviewState('replied')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                convPreviewState === 'replied'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.conversation.stateReplied}
            </button>
            <button
              type="button"
              onClick={() => setConvPreviewState('waiting')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                convPreviewState === 'waiting'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.conversation.stateWaiting}
            </button>
            <button
              type="button"
              onClick={() => setConvPreviewState('closed')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                convPreviewState === 'closed'
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted'
              }`}
            >
              {copy.conversation.stateClosed}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm">
          {selectedTicket.relatedTxRef && (
            <div className="flex items-center gap-2 rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs text-brand-text-muted">
              <span>{copy.conversation.relatedTxPrefix}</span>
              <span className="font-mono font-semibold text-brand-lime" dir="ltr">
                {selectedTicket.relatedTxRef}
              </span>
            </div>
          )}

          {visibleReplies.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-2 rounded-xl border border-brand-border p-4 ${
                msg.sender === 'agent' ? 'bg-brand-elevated' : 'bg-brand-bg'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-text-muted">
                <span className="font-semibold text-brand-text">
                  {isRtl ? msg.senderFa : msg.senderEn}
                </span>
                <span className="tabular-nums">{isRtl ? msg.timeFa : msg.timeEn}</span>
              </div>
              <p className="text-sm leading-6 text-brand-text">{msg.message}</p>
              {msg.attachmentName && (
                <span className="text-xs text-brand-lime">
                  {copy.conversation.attachmentPrefix}{' '}
                  <span className="font-mono" dir="ltr">
                    {msg.attachmentName}
                  </span>
                </span>
              )}
            </div>
          ))}

          {convPreviewState === 'waiting' && (
            <div className="rounded-lg border border-brand-border bg-brand-elevated px-3 py-2.5 text-center text-xs text-brand-text-muted">
              {copy.conversation.waitingPlaceholderNotice}
            </div>
          )}

          {isClosedState ? (
            <div
              role="status"
              className="rounded-lg border border-brand-border bg-brand-elevated p-3 text-center text-xs text-brand-text-muted"
            >
              {copy.conversation.closedNotice}
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleReplySubmit(e)}
              className="flex flex-col gap-3 border-t border-brand-border pt-4"
            >
              {replyError && (
                <p role="alert" className="text-xs text-brand-danger">
                  {replyError}
                </p>
              )}
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={copy.conversation.replyPlaceholder}
                  aria-label={copy.conversation.replyPlaceholder}
                  className="flex-1 rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none"
                />
                <Button type="submit" variant="lime" disabled={sendingReply}>
                  <Send className="h-3.5 w-3.5" />
                  <span>{copy.conversation.replyBtn}</span>
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ==================== 4. SUPPORT OVERVIEW (DEFAULT) ====================
  const overviewFaqs = dict.dashboard.helpCenter.articles.filter((a) =>
    a.id === 'art-instant-exchange' || a.id === 'art-track-tx'
  );

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.overview.title}</h2>
          <p className="mt-0.5 text-xs text-brand-text-muted">{copy.overview.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={() => setSubView('my-tickets')}>
            {copy.overview.myTicketsBtn}
          </Button>
          <Button type="button" variant="lime" size="sm" onClick={() => openCreateWithCategory()}>
            {copy.overview.createTicketBtn}
          </Button>
        </div>
      </div>

      {/* 7 Support Categories */}
      <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm">
        <h3 className="text-base font-bold text-brand-text">{copy.overview.categoriesTitle}</h3>
        <div className="flex flex-wrap gap-2.5">
          {categoryButtons.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => openCreateWithCategory(cat.id)}
              className="rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2 text-xs font-medium text-brand-text transition-colors hover:border-brand-lime cursor-pointer"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Open & Recent Tickets + FAQ Preview */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-text">{copy.overview.openRecentTitle}</h3>
            <button
              type="button"
              onClick={() => setSubView('my-tickets')}
              className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
            >
              {copy.overview.viewAllLink}
            </button>
          </div>

          <div className="flex flex-col divide-y divide-brand-border">
            {tickets.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => openConversation(t)}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-start transition-colors hover:bg-brand-bg cursor-pointer"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold text-brand-text truncate">{t.subject}</span>
                  <span className="mt-0.5 text-xs text-brand-text-muted tabular-nums">
                    <span className="font-mono" dir="ltr">
                      {t.id}
                    </span>{' '}
                    • {isRtl ? t.createdFa ?? t.createdAt.slice(0, 10) : t.createdAt.slice(0, 10)}
                  </span>
                </div>
                <Badge variant={getTicketStatusVariant(t.status)}>
                  {copy.statuses[t.status]}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-text">{copy.overview.faqTitle}</h3>
            <button
              type="button"
              onClick={onOpenHelpCenter}
              className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
            >
              {copy.overview.helpCenterLink}
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {overviewFaqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                onClick={() => onOpenHelpArticle(faq.id)}
                className="rounded-lg border border-brand-border bg-brand-bg p-3 text-start text-xs font-medium text-brand-text transition-colors hover:border-brand-lime cursor-pointer"
              >
                {faq.title}
              </button>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
