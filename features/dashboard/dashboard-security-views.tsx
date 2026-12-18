'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import type { Dictionary } from '@/messages';
import type { Locale, LoginHistoryItem, SessionItem, User } from '@/types/domain';

export function DashboardSecurityCenterView({
  locale,
  dict,
  user,
  onNavigateSubView,
}: {
  locale: Locale;
  dict: Dictionary;
  user: User;
  onNavigateSubView: (sub: string) => void;
}) {
  const isRtl = locale === 'fa';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h2 className="text-xl font-bold text-brand-text md:text-2xl">
          {dict.dashboard.security.title}
        </h2>
        <p className="mt-1 text-sm text-brand-text-muted">
          {dict.dashboard.security.subtitle}
        </p>
      </div>

      <DemoNoticeBanner text={dict.exchange.demoNotice} />

      {/* Main Score Banner */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Score Card */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-lime/40 bg-brand-surface p-6 text-center lg:col-span-5">
          <h3 className="text-sm font-semibold text-brand-text">
            {dict.dashboard.security.gaugeTitle}
          </h3>

          <div className="relative mt-4 flex h-36 w-36 items-center justify-center">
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
                {dict.dashboard.security.gaugeScore}
              </span>
              <span className="text-[11px] font-semibold text-brand-lime">
                {dict.dashboard.security.gaugeGrade}
              </span>
            </div>
          </div>

          <p className="mt-3 text-xs text-brand-text-muted max-w-xs">
            {dict.dashboard.security.gaugeDesc}
          </p>
        </div>

        {/* Security Checklist Card */}
        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-7">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-text">
            {dict.dashboard.security.checklist.title}
          </h3>

          <div className="mt-2 flex flex-col gap-2.5">
            <div className="flex items-center gap-3 rounded-xl border border-brand-border/60 bg-brand-bg p-3">
              <CheckCircle2 className="h-4 w-4 text-brand-success shrink-0" />
              <span className="text-xs text-brand-text font-medium">
                {dict.dashboard.security.checklist.passwordItem}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand-border/60 bg-brand-bg p-3">
              <CheckCircle2 className="h-4 w-4 text-brand-success shrink-0" />
              <span className="text-xs text-brand-text font-medium">
                {dict.dashboard.security.checklist.twoFactorItem}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand-border/60 bg-brand-bg p-3">
              <CheckCircle2 className="h-4 w-4 text-brand-success shrink-0" />
              <span className="text-xs text-brand-text font-medium">
                {dict.dashboard.security.checklist.emailItem}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand-border/60 bg-brand-bg p-3">
              <CheckCircle2 className="h-4 w-4 text-brand-success shrink-0" />
              <span className="text-xs text-brand-text font-medium">
                {dict.dashboard.security.checklist.phoneItem}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand-border/60 bg-brand-bg p-3">
              <CheckCircle2 className="h-4 w-4 text-brand-lime shrink-0" />
              <span className="text-xs text-brand-text font-medium">
                {dict.dashboard.security.checklist.sessionsItem}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Main Action Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Change Password */}
        <div
          onClick={() => onNavigateSubView('security-password')}
          className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 transition-all hover:border-brand-lime hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <KeyRound className="h-5 w-5" />
            </div>
            <ArrowIcon className="h-4 w-4 text-brand-text-muted transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-bold text-brand-text">
              {dict.dashboard.security.actions.changePassword}
            </h4>
            <p className="mt-1 text-xs text-brand-text-muted">
              {dict.dashboard.security.changePasswordView.subtitle}
            </p>
          </div>
        </div>

        {/* 2FA Setup */}
        <div
          onClick={() => onNavigateSubView('security-2fa')}
          className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 transition-all hover:border-brand-lime hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <QrCode className="h-5 w-5" />
            </div>
            <ArrowIcon className="h-4 w-4 text-brand-text-muted transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-bold text-brand-text">
              {dict.dashboard.security.actions.setup2fa}
            </h4>
            <p className="mt-1 text-xs text-brand-text-muted">
              {dict.dashboard.security.twoFactorView.subtitle}
            </p>
          </div>
        </div>

        {/* Active Sessions */}
        <div
          onClick={() => onNavigateSubView('security-sessions')}
          className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 transition-all hover:border-brand-lime hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <Smartphone className="h-5 w-5" />
            </div>
            <ArrowIcon className="h-4 w-4 text-brand-text-muted transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-bold text-brand-text">
              {dict.dashboard.security.actions.sessions}
            </h4>
            <p className="mt-1 text-xs text-brand-text-muted">
              {dict.dashboard.security.sessionsView.subtitle}
            </p>
          </div>
        </div>

        {/* Login History */}
        <div
          onClick={() => onNavigateSubView('security-logins')}
          className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 transition-all hover:border-brand-lime hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <History className="h-5 w-5" />
            </div>
            <ArrowIcon className="h-4 w-4 text-brand-text-muted transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-bold text-brand-text">
              {dict.dashboard.security.actions.loginHistory}
            </h4>
            <p className="mt-1 text-xs text-brand-text-muted">
              {dict.dashboard.security.loginHistoryView.subtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardChangePasswordView({
  locale,
  dict,
  onBack,
}: {
  locale: Locale;
  dict: Dictionary;
  onBack: () => void;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Password Strength Calculation
  const hasMin8 = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

  const score = [hasMin8, hasUpper && hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  const strength = score <= 1 ? 'weak' : score <= 3 ? 'fair' : 'strong';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword !== confirmPassword) {
      setErrorMsg(isRtl ? 'کلمه عبور جدید با تکرار آن یکسان نیست.' : 'New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change-password',
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          onBack();
        }, 1500);
      } else {
        const data = await res.json();
        setErrorMsg(data.error?.message || 'Error updating password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <BackIcon className="h-4 w-4" />
          <span>{dict.dashboard.security.changePasswordView.backToSecurity}</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h2 className="text-lg font-bold text-brand-text">
          {dict.dashboard.security.changePasswordView.title}
        </h2>
        <p className="mt-1 text-xs text-brand-text-muted">
          {dict.dashboard.security.changePasswordView.subtitle}
        </p>

        {success && (
          <div className="mt-4 rounded-xl border border-brand-success/40 bg-positive-surface p-4 text-xs font-semibold text-brand-success">
            {dict.dashboard.security.changePasswordView.successToast}
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-brand-danger/40 bg-danger-surface p-4 text-xs font-semibold text-brand-danger">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {/* Current Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.security.changePasswordView.currentPassword}
            </label>
            <div className="relative">
              <Input
                type={showCurrent ? 'text' : 'password'}
                dir="ltr"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 end-3 flex items-center text-brand-text-muted hover:text-brand-text"
                onClick={() => setShowCurrent(!showCurrent)}
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.security.changePasswordView.newPassword}
            </label>
            <div className="relative">
              <Input
                type={showNew ? 'text' : 'password'}
                dir="ltr"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 end-3 flex items-center text-brand-text-muted hover:text-brand-text"
                onClick={() => setShowNew(!showNew)}
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Password Strength Meter */}
          {newPassword && (
            <div className="flex flex-col gap-1.5 rounded-xl border border-brand-border bg-brand-bg p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-brand-text-muted">
                  {dict.dashboard.security.changePasswordView.strengthLabel}:
                </span>
                <span
                  className={`font-semibold ${
                    strength === 'strong'
                      ? 'text-brand-success'
                      : strength === 'fair'
                      ? 'text-brand-warning'
                      : 'text-brand-danger'
                  }`}
                >
                  {dict.dashboard.security.changePasswordView.strengths[strength]}
                </span>
              </div>
              <div className="flex h-1.5 w-full gap-1">
                <span
                  className={`h-full flex-1 rounded-full ${
                    score >= 1
                      ? strength === 'strong'
                        ? 'bg-brand-success'
                        : strength === 'fair'
                        ? 'bg-brand-warning'
                        : 'bg-brand-danger'
                      : 'bg-brand-border'
                  }`}
                />
                <span
                  className={`h-full flex-1 rounded-full ${
                    score >= 2
                      ? strength === 'strong'
                        ? 'bg-brand-success'
                        : 'bg-brand-warning'
                      : 'bg-brand-border'
                  }`}
                />
                <span
                  className={`h-full flex-1 rounded-full ${
                    score >= 4 ? 'bg-brand-success' : 'bg-brand-border'
                  }`}
                />
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.security.changePasswordView.confirmPassword}
            </label>
            <Input
              type="password"
              dir="ltr"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {/* Requirements Checklist */}
          <div className="rounded-xl border border-brand-border/60 bg-brand-bg p-3.5 text-xs">
            <span className="font-semibold text-brand-text">
              {dict.dashboard.security.changePasswordView.requirementsTitle}
            </span>
            <ul className="mt-2 flex flex-col gap-1 text-[11px] text-brand-text-muted">
              <li className={`flex items-center gap-1.5 ${hasMin8 ? 'text-brand-success' : ''}`}>
                <Check className="h-3 w-3" />
                <span>{dict.dashboard.security.changePasswordView.reqMin8}</span>
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  hasUpper && hasLower ? 'text-brand-success' : ''
                }`}
              >
                <Check className="h-3 w-3" />
                <span>{dict.dashboard.security.changePasswordView.reqUpperLower}</span>
              </li>
              <li className={`flex items-center gap-1.5 ${hasNumber ? 'text-brand-success' : ''}`}>
                <Check className="h-3 w-3" />
                <span>{dict.dashboard.security.changePasswordView.reqNumber}</span>
              </li>
              <li className={`flex items-center gap-1.5 ${hasSpecial ? 'text-brand-success' : ''}`}>
                <Check className="h-3 w-3" />
                <span>{dict.dashboard.security.changePasswordView.reqSpecial}</span>
              </li>
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-brand-border/60 pt-4">
            <Button type="button" variant="secondary" onClick={onBack}>
              {dict.dashboard.addresses.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting || !hasMin8}>
              {submitting ? '...' : dict.dashboard.security.changePasswordView.submitBtn}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Dashboard2faSetupView({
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

  const secretKey = 'JBSWY3DPEHPK3PXP';
  const backupCodes = [
    '8391-4021',
    '9102-3341',
    '2210-9844',
    '7712-0049',
    '5541-8912',
    '3490-1288',
    '6642-7719',
    '1190-4458',
  ];

  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const copyKey = () => {
    void navigator.clipboard?.writeText(secretKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const copyAllCodes = () => {
    void navigator.clipboard?.writeText(backupCodes.join('\n'));
    setCopiedCodes(true);
    setTimeout(() => setCopiedCodes(false), 2000);
  };

  const downloadCodes = () => {
    const element = document.createElement('a');
    const file = new Blob([backupCodes.join('\n')], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'biterno-demo-backup-codes.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleToggle2fa = async () => {
    setLoading(true);
    try {
      await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle-2fa' }),
      });
      await onUpdated();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <BackIcon className="h-4 w-4" />
          <span>{dict.dashboard.security.twoFactorView.backToSecurity}</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-brand-text">
              {dict.dashboard.security.twoFactorView.title}
            </h2>
            <p className="mt-1 text-xs text-brand-text-muted">
              {dict.dashboard.security.twoFactorView.subtitle}
            </p>
          </div>
          <Badge variant={user.twoFactorEnabled ? 'positive' : 'secondary'} className="self-start">
            {dict.dashboard.security.twoFactorView.statusActiveBadge}
          </Badge>
        </div>

        {/* Step 1: QR & Secret Key */}
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-brand-border bg-brand-bg p-5">
          <div>
            <h3 className="text-xs font-bold text-brand-text">
              {dict.dashboard.security.twoFactorView.step1Title}
            </h3>
            <p className="mt-0.5 text-xs text-brand-text-muted">
              {dict.dashboard.security.twoFactorView.step1Desc}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {/* Simulated QR Pattern */}
            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-white p-2">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="black">
                {/* 3 corner finder patterns */}
                <rect x="10" y="10" width="24" height="24" />
                <rect x="14" y="14" width="16" height="16" fill="white" />
                <rect x="18" y="18" width="8" height="8" />

                <rect x="66" y="10" width="24" height="24" />
                <rect x="70" y="14" width="16" height="16" fill="white" />
                <rect x="74" y="18" width="8" height="8" />

                <rect x="10" y="66" width="24" height="24" />
                <rect x="14" y="70" width="16" height="16" fill="white" />
                <rect x="18" y="74" width="8" height="8" />

                {/* Inner simulated data dots */}
                <rect x="42" y="15" width="6" height="6" />
                <rect x="52" y="15" width="6" height="6" />
                <rect x="42" y="25" width="6" height="6" />
                <rect x="42" y="42" width="16" height="16" />
                <rect x="66" y="42" width="8" height="8" />
                <rect x="66" y="60" width="8" height="8" />
                <rect x="42" y="68" width="8" height="8" />
                <rect x="78" y="78" width="12" height="12" />
              </svg>
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <span className="text-[11px] text-brand-text-muted">
                {dict.dashboard.security.twoFactorView.secretKeyLabel}
              </span>
              <div className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-surface px-3 py-2 font-mono text-xs font-bold text-brand-lime">
                <span dir="ltr">{secretKey}</span>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={copyKey}>
                  {copiedKey ? (
                    <Check className="h-3.5 w-3.5 text-brand-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Backup Codes */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xs font-bold text-brand-text">
                {dict.dashboard.security.twoFactorView.step2Title}
              </h3>
              <p className="mt-0.5 text-xs text-brand-text-muted">
                {dict.dashboard.security.twoFactorView.step2Desc}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 sm:pt-0">
              <Button variant="secondary" size="sm" onClick={copyAllCodes}>
                {copiedCodes ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{dict.dashboard.security.twoFactorView.copyAllCodesBtn}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={downloadCodes}>
                <Download className="h-3.5 w-3.5" />
                <span>{dict.dashboard.security.twoFactorView.downloadCodesBtn}</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs text-brand-text" dir="ltr">
            {backupCodes.map((c, i) => (
              <div key={i} className="rounded-lg border border-brand-border bg-brand-surface p-2 text-center">
                {c}
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Verification Code */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-5">
          <h3 className="text-xs font-bold text-brand-text">
            {dict.dashboard.security.twoFactorView.step3Title}
          </h3>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              dir="ltr"
              maxLength={6}
              className="max-w-xs font-mono text-center tracking-widest text-base"
              placeholder={dict.dashboard.security.twoFactorView.codePlaceholder}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button
              variant={user.twoFactorEnabled ? 'secondary' : 'lime'}
              disabled={loading}
              onClick={handleToggle2fa}
            >
              {user.twoFactorEnabled
                ? dict.dashboard.security.twoFactorView.disableBtn
                : dict.dashboard.security.twoFactorView.enableBtn}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardSessionsView({
  locale,
  dict,
  sessions = [],
  onBack,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  sessions?: readonly SessionItem[];
  onBack: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [confirmAllModal, setConfirmAllModal] = useState(false);
  const [terminating, setTerminating] = useState(false);

  const revokeSession = async (id: string) => {
    await fetch(`/api/v1/sessions?id=${id}`, { method: 'DELETE' });
    await onUpdated();
  };

  const terminateAllOther = async () => {
    setTerminating(true);
    try {
      await fetch('/api/v1/sessions?allOther=true', { method: 'DELETE' });
      await onUpdated();
      setConfirmAllModal(false);
    } finally {
      setTerminating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onBack}>
            <BackIcon className="h-4 w-4" />
            <span>{dict.dashboard.security.sessionsView.backToSecurity}</span>
          </Button>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.security.sessionsView.title}
          </h2>
        </div>

        {sessions.length > 1 && (
          <Button variant="danger" size="sm" onClick={() => setConfirmAllModal(true)}>
            <LogOut className="h-4 w-4" />
            <span>{dict.dashboard.security.sessionsView.revokeAllBtn}</span>
          </Button>
        )}
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <p className="text-sm text-brand-text-muted">
          {dict.dashboard.security.sessionsView.subtitle}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                sess.isCurrent
                  ? 'border-brand-lime/40 bg-brand-lime/5'
                  : 'border-brand-border bg-brand-bg'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-elevated text-brand-text">
                  {sess.device.includes('موبایل') || sess.device.includes('iOS') ? (
                    <Smartphone className="h-5 w-5 text-brand-lime" />
                  ) : (
                    <Laptop className="h-5 w-5 text-brand-lime" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-text">{sess.device}</span>
                    <span className="text-[11px] text-brand-text-muted">({sess.browser})</span>
                    {sess.isCurrent && (
                      <Badge variant="positive" className="text-[10px]">
                        {dict.dashboard.security.sessionsView.currentBadge}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-brand-text-muted">
                    <span dir="ltr">{sess.ip}</span>
                    <span>•</span>
                    <span>{isRtl ? sess.locationFa : sess.locationEn}</span>
                    <span>•</span>
                    <span>{isRtl ? sess.lastActiveFa : sess.lastActiveEn}</span>
                  </div>
                </div>
              </div>

              {!sess.isCurrent && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="self-end sm:self-center"
                  onClick={() => revokeSession(sess.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-brand-danger" />
                  <span className="text-brand-danger">{dict.dashboard.security.sessionsView.revokeBtn}</span>
                </Button>
              )}
            </div>
          ))}

          {sessions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Shield className="h-10 w-10 text-brand-text-muted" />
              <h3 className="mt-2 text-sm font-semibold text-brand-text">
                {dict.dashboard.security.sessionsView.emptyTitle}
              </h3>
              <p className="mt-1 text-xs text-brand-text-muted">
                {dict.dashboard.security.sessionsView.emptyDesc}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={confirmAllModal}
        onClose={() => setConfirmAllModal(false)}
        title={dict.dashboard.security.sessionsView.terminateModalTitle}
      >
        <div className="flex flex-col gap-4 text-xs">
          <p className="text-brand-text-muted">
            {dict.dashboard.security.sessionsView.terminateModalDesc}
          </p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setConfirmAllModal(false)}>
              {dict.dashboard.security.sessionsView.cancelBtn}
            </Button>
            <Button variant="danger" disabled={terminating} onClick={terminateAllOther}>
              {dict.dashboard.security.sessionsView.confirmTerminateBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function DashboardLoginHistoryView({
  locale,
  dict,
  loginHistory = [],
  onBack,
}: {
  locale: Locale;
  dict: Dictionary;
  loginHistory?: readonly LoginHistoryItem[];
  onBack: () => void;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [showEmptyPreview, setShowEmptyPreview] = useState(false);

  const displayList = showEmptyPreview ? [] : loginHistory;

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onBack}>
            <BackIcon className="h-4 w-4" />
            <span>{dict.dashboard.security.loginHistoryView.backToSecurity}</span>
          </Button>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.security.loginHistoryView.title}
          </h2>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowEmptyPreview(!showEmptyPreview)}
        >
          <span>{dict.dashboard.security.loginHistoryView.previewEmptyBtn}</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <p className="text-sm text-brand-text-muted">
          {dict.dashboard.security.loginHistoryView.subtitle}
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-brand-border text-brand-text-muted">
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colDate}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colDevice}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colIp}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colLocation}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colStatus}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.security.loginHistoryView.colAlert}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40 text-brand-text">
              {displayList.map((item) => (
                <tr key={item.id} className="hover:bg-brand-bg/60">
                  <td className="py-3.5 font-mono text-brand-text-muted" dir="ltr">
                    {isRtl ? item.dateFa : item.dateEn}
                  </td>
                  <td className="py-3.5 font-medium">
                    {item.device} ({item.browser})
                  </td>
                  <td className="py-3.5 font-mono" dir="ltr">
                    {item.ip}
                  </td>
                  <td className="py-3.5 text-brand-text-muted">
                    {isRtl ? item.locationFa : item.locationEn}
                  </td>
                  <td className="py-3.5">
                    <Badge variant={item.status === 'success' ? 'positive' : 'negative'}>
                      {item.status === 'success'
                        ? dict.dashboard.security.loginHistoryView.statusSuccess
                        : dict.dashboard.security.loginHistoryView.statusFailed}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-xs">
                    <span
                      className={
                        item.status === 'failed' ? 'text-brand-danger font-semibold' : 'text-brand-text-muted'
                      }
                    >
                      {isRtl ? item.securityAlertFa : item.securityAlertEn}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {displayList.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <History className="h-10 w-10 text-brand-text-muted" />
              <h3 className="mt-2 text-sm font-semibold text-brand-text">
                {dict.dashboard.security.loginHistoryView.emptyTitle}
              </h3>
              <p className="mt-1 text-xs text-brand-text-muted">
                {dict.dashboard.security.loginHistoryView.emptyDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
