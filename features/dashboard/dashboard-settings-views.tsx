'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  Globe,
  Lock,
  Moon,
  Palette,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import type { Dictionary } from '@/messages';
import type { AccountPreferences, Locale, NotificationPreferences } from '@/types/domain';

export function DashboardNotificationSettingsView({
  locale,
  dict,
  preferences,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  preferences?: NotificationPreferences;
  onUpdated?: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';

  const [prefs, setPrefs] = useState<NotificationPreferences>(
    preferences ?? {
      security: { inApp: true, email: true, sms: true },
      transactions: { inApp: true, email: true, sms: false },
      priceAlerts: { inApp: true, email: false, sms: false },
      announcements: { inApp: true, email: true, sms: false },
    }
  );

  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const toggle = (
    category: keyof NotificationPreferences,
    channel: 'inApp' | 'email' | 'sms'
  ) => {
    setPrefs((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [channel]: !prev[category][channel],
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedToast(false);
    try {
      await fetch('/api/v1/notifications/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      });
      setSavedToast(true);
      await onUpdated?.();
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-brand-text md:text-2xl">
          {dict.dashboard.notificationSettings.title}
        </h2>
        <p className="mt-1 text-sm text-brand-text-muted">
          {dict.dashboard.notificationSettings.subtitle}
        </p>
      </div>

      <DemoNoticeBanner text={dict.exchange.demoNotice} />

      {savedToast && (
        <div className="rounded-xl border border-brand-success/40 bg-positive-surface p-4 text-xs font-semibold text-brand-success">
          {dict.dashboard.notificationSettings.savedToast}
        </div>
      )}

      {/* Matrix Table */}
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-brand-border text-brand-text-muted">
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.notificationSettings.categoryCol}
                </th>
                <th className="pb-3 text-center font-semibold w-24">
                  {dict.dashboard.notificationSettings.inAppCol}
                </th>
                <th className="pb-3 text-center font-semibold w-24">
                  {dict.dashboard.notificationSettings.emailCol}
                </th>
                <th className="pb-3 text-center font-semibold w-24">
                  {dict.dashboard.notificationSettings.smsCol}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40 text-brand-text">
              {/* Security Alerts */}
              <tr>
                <td className="py-4 pe-4">
                  <div className="font-bold text-brand-text">
                    {dict.dashboard.notificationSettings.categories.security.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-text-muted">
                    {dict.dashboard.notificationSettings.categories.security.desc}
                  </p>
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.security.inApp}
                    onChange={() => toggle('security', 'inApp')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.security.email}
                    onChange={() => toggle('security', 'email')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.security.sms}
                    onChange={() => toggle('security', 'sms')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
              </tr>

              {/* Transactions */}
              <tr>
                <td className="py-4 pe-4">
                  <div className="font-bold text-brand-text">
                    {dict.dashboard.notificationSettings.categories.transactions.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-text-muted">
                    {dict.dashboard.notificationSettings.categories.transactions.desc}
                  </p>
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.transactions.inApp}
                    onChange={() => toggle('transactions', 'inApp')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.transactions.email}
                    onChange={() => toggle('transactions', 'email')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.transactions.sms}
                    onChange={() => toggle('transactions', 'sms')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
              </tr>

              {/* Price Alerts */}
              <tr>
                <td className="py-4 pe-4">
                  <div className="font-bold text-brand-text">
                    {dict.dashboard.notificationSettings.categories.priceAlerts.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-text-muted">
                    {dict.dashboard.notificationSettings.categories.priceAlerts.desc}
                  </p>
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.priceAlerts.inApp}
                    onChange={() => toggle('priceAlerts', 'inApp')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.priceAlerts.email}
                    onChange={() => toggle('priceAlerts', 'email')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.priceAlerts.sms}
                    onChange={() => toggle('priceAlerts', 'sms')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
              </tr>

              {/* Announcements */}
              <tr>
                <td className="py-4 pe-4">
                  <div className="font-bold text-brand-text">
                    {dict.dashboard.notificationSettings.categories.announcements.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-text-muted">
                    {dict.dashboard.notificationSettings.categories.announcements.desc}
                  </p>
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.announcements.inApp}
                    onChange={() => toggle('announcements', 'inApp')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.announcements.email}
                    onChange={() => toggle('announcements', 'email')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
                <td className="py-4 text-center">
                  <input
                    type="checkbox"
                    checked={prefs.announcements.sms}
                    onChange={() => toggle('announcements', 'sms')}
                    className="h-4 w-4 rounded border-brand-border bg-brand-bg text-brand-lime accent-brand-lime cursor-pointer"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-brand-border/60 pt-4">
          <Button variant="lime" disabled={saving} onClick={handleSave}>
            {saving ? '...' : dict.dashboard.notificationSettings.saveBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DashboardAccountSettingsView({
  locale,
  dict,
  preferences,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  preferences?: AccountPreferences;
  onUpdated?: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';

  const [language, setLanguage] = useState<'fa' | 'en'>(locale);
  const [calendar, setCalendar] = useState<'jalali' | 'gregorian'>(
    preferences?.calendar ?? 'jalali'
  );
  const [baseCurrency, setBaseCurrency] = useState<'IRR' | 'USDT' | 'USD'>(
    preferences?.baseCurrency ?? 'IRR'
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [freezeModal, setFreezeModal] = useState(false);
  const [freezing, setFreezing] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await fetch('/api/v1/settings/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          theme: 'dark',
          calendar,
          baseCurrency,
        }),
      });
      setSavedToast(true);
      await onUpdated?.();
      setTimeout(() => setSavedToast(false), 2500);

      if (language !== locale) {
        window.location.href = `/${language}/dashboard?tab=settings`;
      }
    } finally {
      setSaving(false);
    }
  };

  const handleFreeze = async () => {
    setFreezing(true);
    setTimeout(() => {
      setFreezing(false);
      setFreezeModal(false);
      alert(
        isRtl
          ? 'حساب کاربری دمو با موفقیت موقتاً مسدود گردید (شبیه‌سازی).'
          : 'Demo account frozen successfully (Simulation).'
      );
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-brand-text md:text-2xl">
          {dict.dashboard.accountSettings.title}
        </h2>
        <p className="mt-1 text-sm text-brand-text-muted">
          {dict.dashboard.accountSettings.subtitle}
        </p>
      </div>

      <DemoNoticeBanner text={dict.exchange.demoNotice} />

      {savedToast && (
        <div className="rounded-xl border border-brand-success/40 bg-positive-surface p-4 text-xs font-semibold text-brand-success">
          {dict.dashboard.accountSettings.savedToast}
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <div className="flex flex-col gap-5">
          {/* Language Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.accountSettings.langSection}
            </label>
            <Select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'fa' | 'en')}
            >
              <option value="fa">فارسی (Persian - RTL)</option>
              <option value="en">English (US - LTR)</option>
            </Select>
          </div>

          {/* Theme Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.accountSettings.themeSection}
            </label>
            <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Moon className="h-4 w-4 text-brand-lime" />
                <span className="text-xs font-semibold text-brand-text">
                  {dict.dashboard.accountSettings.themeDark}
                </span>
              </div>
              <Badge variant="lime" className="text-[10px]">
                {isRtl ? 'پیش‌فرض لوکس' : 'Default Dark'}
              </Badge>
            </div>
          </div>

          {/* Calendar Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.accountSettings.calendarSection}
            </label>
            <Select
              value={calendar}
              onChange={(e) => setCalendar(e.target.value as 'jalali' | 'gregorian')}
            >
              <option value="jalali">{dict.dashboard.accountSettings.calendarJalali}</option>
              <option value="gregorian">{dict.dashboard.accountSettings.calendarGregorian}</option>
            </Select>
          </div>

          {/* Base Currency */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.accountSettings.currencySection}
            </label>
            <Select
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value as 'IRR' | 'USDT' | 'USD')}
            >
              <option value="IRR">{dict.dashboard.accountSettings.currIrr}</option>
              <option value="USDT">{dict.dashboard.accountSettings.currUsdt}</option>
              <option value="USD">{dict.dashboard.accountSettings.currUsd}</option>
            </Select>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-brand-border/60 pt-4">
          <Button type="submit" variant="lime" disabled={saving}>
            {saving ? '...' : dict.dashboard.accountSettings.saveBtn}
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-brand-danger/30 bg-brand-surface p-6">
        <h3 className="text-sm font-bold text-brand-danger">
          {dict.dashboard.accountSettings.dangerZoneTitle}
        </h3>
        <p className="mt-1 text-xs text-brand-text-muted">
          {dict.dashboard.accountSettings.freezeModalDesc}
        </p>

        <div className="mt-4 pt-2">
          <Button variant="danger" size="sm" onClick={() => setFreezeModal(true)}>
            {dict.dashboard.accountSettings.freezeBtn}
          </Button>
        </div>
      </div>

      {/* Freeze Confirmation Modal */}
      <Modal
        open={freezeModal}
        onClose={() => setFreezeModal(false)}
        title={dict.dashboard.accountSettings.freezeModalTitle}
      >
        <div className="flex flex-col gap-4 text-xs">
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-warning/30 bg-warning-surface p-3 text-brand-warning">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{dict.dashboard.accountSettings.freezeModalDesc}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setFreezeModal(false)}>
              {dict.dashboard.accountSettings.cancelBtn}
            </Button>
            <Button variant="danger" disabled={freezing} onClick={handleFreeze}>
              {freezing ? '...' : dict.dashboard.accountSettings.confirmFreezeBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
