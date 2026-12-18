'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  KeyRound,
  MessageSquare,
  MonitorSmartphone,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import type { Dictionary } from '@/messages';
import type { Locale, User } from '@/types/domain';
import type { DashboardTab } from './types';

interface DashboardProfileProps {
  locale: Locale;
  dict: Dictionary;
  user: User;
  sessionsCount?: number;
  onNavigateTab?: (tab: DashboardTab) => void;
  onNavigateSubView?: (subView: string) => void;
  onUpdated: () => Promise<void>;
}

export function DashboardProfileView({
  locale,
  dict,
  user,
  sessionsCount = 2,
  onNavigateTab,
  onNavigateSubView,
}: DashboardProfileProps) {
  const isRtl = locale === 'fa';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const HubChevron = isRtl ? ChevronLeft : ChevronRight;
  const [copiedRef, setCopiedRef] = useState(false);

  const copyReferral = () => {
    const code = user.referralCode || 'DEMO-REF-8492';
    void navigator.clipboard?.writeText(code);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-brand-text md:text-2xl">
            {dict.dashboard.profile.title}
          </h2>
          <p className="mt-1 text-sm text-brand-text-muted">
            {dict.dashboard.profile.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0">
          <Button
            variant="lime"
            size="sm"
            onClick={() => onNavigateSubView?.('profile-edit')}
          >
            <Edit3 className="h-4 w-4" />
            <span>{dict.dashboard.profile.editProfileBtn}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigateSubView?.('security-password')}
          >
            <KeyRound className="h-4 w-4" />
            <span>{dict.dashboard.profile.changePasswordBtn}</span>
          </Button>
        </div>
      </div>

      <DemoNoticeBanner text={dict.exchange.demoNotice} />

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* User Card */}
        <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-brand-lime bg-brand-elevated text-2xl font-black text-brand-lime shadow-lg">
              {isRtl ? user.initialsFa : user.initialsEn}
              <span
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand-lime text-brand-bg shadow"
                title="Verified Demo"
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
            </div>

            <div className="flex flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-brand-text">
                  {isRtl ? user.nameFa : user.nameEn}
                </h3>
                <Badge variant="positive" className="text-xs">
                  {dict.dashboard.profile.levelBadge}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-brand-text-muted">
                <span dir="ltr">{user.email}</span>
                <span>•</span>
                <span dir="ltr">{user.phone}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-brand-border bg-brand-bg px-2 py-0.5 text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.memberSinceLabel}:{' '}
                  <strong className="text-brand-text font-medium">
                    {isRtl ? user.memberSinceFa || '۱۴۰۳/۰۴/۱۲' : user.memberSinceEn || '2024-07-02'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-brand-border/60 pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-text-muted">
              {dict.dashboard.profile.accountOverview}
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-brand-border bg-brand-bg p-3">
                <div className="text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.userIdLabel}
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-brand-text" dir="ltr">
                  {user.id}
                </div>
              </div>

              <div className="rounded-xl border border-brand-border bg-brand-bg p-3">
                <div className="text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.nationalCodeLabel}
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-brand-text" dir="ltr">
                  {user.nationalCode ? `${user.nationalCode.slice(0, 3)}****${user.nationalCode.slice(-3)}` : '001****678'}
                </div>
              </div>

              <div className="rounded-xl border border-brand-border bg-brand-bg p-3">
                <div className="text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.birthDateLabel}
                </div>
                <div className="mt-1 text-sm font-semibold text-brand-text" dir="ltr">
                  {user.birthDate || '1372/05/18'}
                </div>
              </div>

              <div className="rounded-xl border border-brand-border bg-brand-bg p-3">
                <div className="text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.occupationLabel}
                </div>
                <div className="mt-1 truncate text-sm font-semibold text-brand-text">
                  {user.occupation || (isRtl ? 'مهندس نرم‌افزار' : 'Software Engineer')}
                </div>
              </div>
            </div>
          </div>

          {/* Referral Code Box */}
          <div className="rounded-xl border border-brand-lime/30 bg-brand-lime/5 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-semibold text-brand-lime">
                  {dict.dashboard.profile.referralCodeLabel}
                </div>
                <p className="mt-0.5 text-xs text-brand-text-muted">
                  {dict.dashboard.account.referralDesc}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-brand-text" dir="ltr">
                  {user.referralCode || 'DEMO-REF-8492'}
                </span>
                <Button variant="secondary" size="sm" onClick={copyReferral}>
                  {copiedRef ? (
                    <Check className="h-3.5 w-3.5 text-brand-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedRef ? dict.dashboard.account.copied : dict.dashboard.account.copyCode}</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Gauge & Fast Navigation */}
        <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-text">
              {dict.dashboard.profile.securityGaugeTitle}
            </h3>
            <span className="rounded-full bg-brand-lime/10 px-2.5 py-0.5 text-xs font-bold text-brand-lime">
              {dict.dashboard.profile.securityLevel}
            </span>
          </div>

          {/* Gauge Visualization */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  strokeWidth="8"
                  className="stroke-brand-border"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  strokeWidth="8"
                  strokeDasharray="264"
                  strokeDashoffset="39.6"
                  strokeLinecap="round"
                  className="stroke-brand-lime transition-all duration-700"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="font-mono text-3xl font-extrabold text-brand-text">
                  {dict.dashboard.profile.securityScore}
                </span>
                <span className="text-[11px] text-brand-text-muted">
                  {dict.dashboard.profile.securityLevel}
                </span>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-brand-text-muted">
              {dict.dashboard.security.gaugeDesc}
            </p>
          </div>

          {/* Security Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-brand-border/60 pt-4">
            <Badge variant="positive" className="text-xs">
              <Check className="h-3 w-3" />
              <span>{dict.dashboard.profile.emailVerifiedBadge}</span>
            </Badge>
            <Badge variant="positive" className="text-xs">
              <Smartphone className="h-3 w-3" />
              <span>{dict.dashboard.profile.phoneVerifiedBadge}</span>
            </Badge>
            <Badge variant="positive" className="text-xs">
              <ShieldCheck className="h-3 w-3" />
              <span>{dict.dashboard.profile.twoFactorActiveBadge}</span>
            </Badge>
          </div>

          {/* Quick Actions List */}
          <div className="mt-auto flex flex-col gap-2 pt-2">
            <Button
              variant="secondary"
              className="justify-between"
              onClick={() => onNavigateSubView?.('security-overview')}
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-lime" />
                <span>{dict.dashboard.profile.securityCenterBtn}</span>
              </span>
              <ArrowIcon className="h-4 w-4 text-brand-text-muted" />
            </Button>

            <Button
              variant="secondary"
              className="justify-between"
              onClick={() => onNavigateSubView?.('kyc-overview')}
            >
              <span className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-brand-lime" />
                <span>{dict.dashboard.profile.kycStatusBtn}</span>
              </span>
              <ArrowIcon className="h-4 w-4 text-brand-text-muted" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Account & Services Hub (code_96edccbb) */}
      {onNavigateTab && (
        <section className="flex flex-col gap-2 md:hidden">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted px-1">
            {dict.dashboard.mobileHub.accountTitle}
          </h3>
          <div className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
            <button
              type="button"
              onClick={() => onNavigateTab('kyc')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <UserCheck className="h-4 w-4 text-brand-lime" />
                <span>{dict.dashboard.mobileHub.kycRow}</span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <ShieldCheck className="h-4 w-4 text-brand-text" />
                <span>{dict.dashboard.mobileHub.securityRow}</span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <MonitorSmartphone className="h-4 w-4 text-brand-text" />
                <span>
                  {dict.dashboard.mobileHub.sessionsRow} ({sessionsCount})
                </span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('bots')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <Bot className="h-4 w-4 text-brand-text" />
                <span>{dict.dashboard.mobileHub.botsPoolsRow}</span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('notifications')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <MessageSquare className="h-4 w-4 text-brand-text" />
                <span>{dict.dashboard.mobileHub.notificationsSupportRow}</span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="flex w-full items-center justify-between p-3.5 text-start hover:bg-brand-elevated/60 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-brand-text">
                <Settings className="h-4 w-4 text-brand-text" />
                <span>{dict.dashboard.mobileHub.settingsRow}</span>
              </span>
              <HubChevron className="h-4 w-4 text-brand-text-muted" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export function DashboardEditProfileView({
  locale,
  dict,
  user,
  onBack,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  user: User;
  onBack: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [nameFa, setNameFa] = useState(user.nameFa);
  const [nameEn, setNameEn] = useState(user.nameEn);
  const [fatherName, setFatherName] = useState('محمدرضا');
  const [nationalCode, setNationalCode] = useState(user.nationalCode || '0012345678');
  const [birthDate, setBirthDate] = useState(user.birthDate || '1372/05/18');
  const [occupation, setOccupation] = useState(user.occupation || 'مهندس نرم‌افزار');
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameFa,
          nameEn,
          email,
          phone,
          nationalCode,
          birthDate,
          occupation,
        }),
      });
      setSavedNotice(true);
      await onUpdated();
      setTimeout(() => {
        onBack();
      }, 1500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {/* Header with back */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onBack}>
            <BackIcon className="h-4 w-4" />
            <span>{dict.dashboard.profile.editView.backToProfile}</span>
          </Button>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.profile.editView.title}
          </h2>
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <p className="text-sm text-brand-text-muted">
          {dict.dashboard.profile.editView.subtitle}
        </p>

        {savedNotice && (
          <div className="mt-4 rounded-xl border border-brand-success/40 bg-positive-surface p-4 text-xs font-semibold text-brand-success">
            {dict.dashboard.profile.editView.successToast}
          </div>
        )}

        {/* Avatar Section */}
        <div className="mt-6 flex flex-col gap-4 border-b border-brand-border/60 pb-6 sm:flex-row sm:items-center">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-brand-lime bg-brand-elevated text-2xl font-black text-brand-lime">
            {isRtl ? user.initialsFa : user.initialsEn}
            <button
              type="button"
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-lime text-brand-bg hover:opacity-90 transition-opacity"
              title={dict.dashboard.profile.editView.changeAvatarBtn}
              onClick={() => setSavedNotice(true)}
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div>
            <div className="text-sm font-semibold text-brand-text">
              {dict.dashboard.profile.editView.avatarLabel}
            </div>
            <p className="text-xs text-brand-text-muted">
              {dict.dashboard.profile.editView.avatarNote}
            </p>
          </div>
        </div>

        {/* Security Banner Note */}
        <div className="mt-6 rounded-xl border border-brand-warning/30 bg-warning-surface p-4 text-xs text-brand-warning">
          <div className="flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{dict.dashboard.profile.editView.bannerNote}</span>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.firstNameFa}
              </label>
              <Input
                value={nameFa}
                onChange={(e) => setNameFa(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.lastNameFa}
              </label>
              <Input
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.fatherName}
              </label>
              <Input
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.nationalCode}
              </label>
              <Input
                dir="ltr"
                className="font-mono"
                value={nationalCode}
                onChange={(e) => setNationalCode(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.birthDate}
              </label>
              <Input
                dir="ltr"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.occupation}
              </label>
              <Input
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.email}
              </label>
              <Input
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.profile.editView.phone}
              </label>
              <Input
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-brand-border/60 pt-4">
            <Button type="button" variant="secondary" onClick={onBack} disabled={saving}>
              {dict.dashboard.profile.editView.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={saving}>
              {saving ? '...' : dict.dashboard.profile.editView.saveBtn}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
