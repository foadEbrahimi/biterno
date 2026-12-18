'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Info,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/state-views';
import type { Dictionary } from '@/messages';
import type { ApiResponse, CurrencyCode, Locale, SavedAddress } from '@/types/domain';
import type { DashboardTab } from './types';

interface DashboardAddressesViewProps {
  locale: Locale;
  dict: Dictionary;
  addresses: readonly SavedAddress[];
  onNavigateTab: (tab: DashboardTab) => void;
  onUpdated: () => Promise<void>;
}

const ADDRESS_CURRENCIES: readonly CurrencyCode[] = ['USDT', 'BTC', 'ETH', 'IRR', 'USD', 'EUR'];

export function DashboardAddressesView({
  locale,
  dict,
  addresses,
  onNavigateTab,
  onUpdated,
}: DashboardAddressesViewProps) {
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);

  const [assetCode, setAssetCode] = useState<CurrencyCode>('USDT');
  const [category, setCategory] = useState<'crypto' | 'fiat'>('crypto');
  const [label, setLabel] = useState('');
  const [networkOrChannel, setNetworkOrChannel] = useState('Sample Network A');
  const [addressFull, setAddressFull] = useState('');
  const [editLabel, setEditLabel] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const BackArrow = locale === 'fa' ? ArrowRight : ArrowLeft;
  const visibleAddresses = previewEmpty ? [] : addresses;

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetCode,
          category,
          label,
          networkOrChannel,
          addressFull,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ addresses: SavedAddress[] }>;
      if (!res.ok || !json.success) {
        setFormError(!json.success ? json.error.message : dict.common.errors.genericTitle);
        return;
      }
      setLabel('');
      setAddressFull('');
      setAddOpen(false);
      setPreviewEmpty(false);
      await onUpdated();
    } catch {
      setFormError(dict.common.errors.genericTitle);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/addresses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editing.id, label: editLabel }),
      });
      const json = (await res.json()) as ApiResponse<{ addresses: SavedAddress[] }>;
      if (!res.ok || !json.success) {
        setFormError(!json.success ? json.error.message : dict.common.errors.genericTitle);
        return;
      }
      setEditing(null);
      await onUpdated();
    } catch {
      setFormError(dict.common.errors.genericTitle);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removing) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/addresses?id=${encodeURIComponent(removing.id)}`, {
        method: 'DELETE',
      });
      const json = (await res.json()) as ApiResponse<{ removed: boolean }>;
      if (res.ok && json.success) {
        setRemoving(null);
        await onUpdated();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigateTab('wallet')}
          >
            <BackArrow className="h-4 w-4" />
            <span>{dict.dashboard.addresses.backToWallet}</span>
          </Button>
          <div>
            <h2 className="text-xl font-bold text-brand-text">
              {dict.dashboard.addresses.title}
            </h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">
              {dict.dashboard.addresses.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPreviewEmpty((v) => !v)}
          >
            {dict.dashboard.addresses.previewEmptyBtn}
          </Button>
          <Button
            type="button"
            variant="lime"
            size="sm"
            onClick={() => {
              setFormError(null);
              setAddOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{dict.dashboard.addresses.addNewBtn}</span>
          </Button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-surface p-3.5 text-xs text-brand-text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-lime" />
        <span>{dict.dashboard.addresses.securityNote}</span>
      </div>

      {visibleAddresses.length === 0 ? (
        <EmptyState
          title={dict.dashboard.addresses.emptyTitle}
          description={dict.dashboard.addresses.emptyDesc}
          actionLabel={dict.dashboard.addresses.addNewBtn}
          onAction={() => {
            setPreviewEmpty(false);
            setAddOpen(true);
          }}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-6 py-4">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.dashboard.addresses.listTitle}
            </h3>
            <span className="text-xs text-brand-text-muted">
              {dict.dashboard.addresses.maskedNote}
            </span>
          </div>

          <div className="divide-y divide-brand-border">
            {visibleAddresses.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-elevated font-mono text-xs font-bold text-brand-lime">
                    {item.assetCode}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-brand-text">
                        {item.label}
                      </span>
                      <Badge variant="muted">{item.networkOrChannel}</Badge>
                    </div>
                    <div className="mt-1 font-mono text-xs text-brand-text-muted" dir="ltr">
                      {item.addressMasked}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFormError(null);
                      setEditLabel(item.label);
                      setEditing(item);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{dict.dashboard.addresses.editLabelBtn}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="bg-negative-surface text-brand-danger hover:bg-negative-surface/80"
                    onClick={() => setRemoving(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{dict.dashboard.addresses.removeBtn}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add Address Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={dict.dashboard.addresses.addModalTitle}
        closeLabel={dict.common.actions.close}
      >
        <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-danger/40 bg-negative-surface px-3 py-2 text-xs text-brand-danger"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="addr-add-asset" className="text-xs font-medium text-brand-text">
                {dict.dashboard.addresses.assetLabel}
              </label>
              <Select
                id="addr-add-asset"
                value={assetCode}
                onChange={(e) => {
                  const val = e.target.value as CurrencyCode;
                  setAssetCode(val);
                  if (val === 'IRR') {
                    setCategory('fiat');
                    setNetworkOrChannel('Configurable Fiat Rail');
                  } else {
                    setCategory('crypto');
                    setNetworkOrChannel('Sample Network A');
                  }
                }}
              >
                {ADDRESS_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="addr-add-cat" className="text-xs font-medium text-brand-text">
                {dict.dashboard.addresses.categoryLabel}
              </label>
              <Select
                id="addr-add-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as 'crypto' | 'fiat')}
              >
                <option value="crypto">{dict.dashboard.addresses.categoryCrypto}</option>
                <option value="fiat">{dict.dashboard.addresses.categoryFiat}</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="addr-add-label" className="text-xs font-medium text-brand-text">
              {dict.dashboard.addresses.labelLabel}
            </label>
            <Input
              id="addr-add-label"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="addr-add-net" className="text-xs font-medium text-brand-text">
              {dict.dashboard.addresses.networkLabel}
            </label>
            <Input
              id="addr-add-net"
              required
              value={networkOrChannel}
              onChange={(e) => setNetworkOrChannel(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="addr-add-value" className="text-xs font-medium text-brand-text">
              {dict.dashboard.addresses.addressLabel}
            </label>
            <Input
              id="addr-add-value"
              required
              dir="ltr"
              className="font-mono text-start"
              value={addressFull}
              onChange={(e) => setAddressFull(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              {dict.dashboard.addresses.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting}>
              {dict.dashboard.addresses.saveBtn}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Edit Label Dialog */}
      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={dict.dashboard.addresses.editModalTitle}
        closeLabel={dict.common.actions.close}
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-danger/40 bg-negative-surface px-3 py-2 text-xs text-brand-danger"
            >
              {formError}
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="addr-edit-label" className="text-xs font-medium text-brand-text">
              {dict.dashboard.addresses.labelLabel}
            </label>
            <Input
              id="addr-edit-label"
              required
              value={editLabel}
              onChange={(e) => setEditLabel(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              {dict.dashboard.addresses.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting}>
              {dict.dashboard.addresses.updateBtn}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Remove Confirmation Dialog */}
      <Dialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={dict.dashboard.addresses.removeModalTitle}
        closeLabel={dict.common.actions.close}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 text-xs text-brand-text-muted">
            <Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-brand-danger" />
            <p>{dict.dashboard.addresses.removeModalDesc}</p>
          </div>
          {removing && (
            <div className="rounded-lg border border-brand-border bg-brand-bg p-3 text-xs">
              <div className="font-semibold text-brand-text">{removing.label}</div>
              <div className="mt-1 font-mono text-brand-text-muted" dir="ltr">
                {removing.addressMasked}
              </div>
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRemoving(null)}>
              {dict.dashboard.addresses.cancelBtn}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="bg-negative-surface text-brand-danger hover:bg-negative-surface/80"
              disabled={submitting}
              onClick={() => void handleConfirmRemove()}
            >
              {dict.dashboard.addresses.confirmRemoveBtn}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
