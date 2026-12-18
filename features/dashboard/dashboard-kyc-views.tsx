'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UploadCloud,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import type { Dictionary } from '@/messages';
import type { KycDetails, Locale } from '@/types/domain';

export function DashboardKycOverviewView({
  locale,
  dict,
  kyc,
  onNavigateSubView,
}: {
  locale: Locale;
  dict: Dictionary;
  kyc?: KycDetails;
  onNavigateSubView: (sub: string) => void;
}) {
  const isRtl = locale === 'fa';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-brand-text md:text-2xl">
            {dict.dashboard.kyc.title}
          </h2>
          <p className="mt-1 text-sm text-brand-text-muted">
            {dict.dashboard.kyc.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 pt-2 md:pt-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigateSubView('kyc-status')}
          >
            <Clock className="h-4 w-4" />
            <span>{dict.dashboard.kyc.statusView.title}</span>
          </Button>
          <Button
            variant="lime"
            size="sm"
            onClick={() => onNavigateSubView('kyc-identity')}
          >
            <span>{dict.dashboard.kyc.continueBtn}</span>
            <ArrowIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <DemoNoticeBanner text={dict.exchange.demoNotice} />

      {/* Current Tier Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-lime/40 bg-brand-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-lime/10 text-brand-lime">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-brand-text">
                {dict.dashboard.kyc.currentTierTitle}
              </h3>
              <Badge variant="warning" className="text-xs">
                {kyc?.status === 'approved'
                  ? dict.dashboard.kyc.statusView.statuses.approved
                  : kyc?.status === 'rejected' || kyc?.status === 'needs_revision'
                  ? dict.dashboard.kyc.statusView.statuses.rejected
                  : kyc?.status === 'review_pending' || kyc?.status === 'in_review'
                  ? dict.dashboard.kyc.statusView.statuses.review_pending
                  : dict.dashboard.kyc.statusView.statuses.in_progress}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-brand-text-muted">
              {kyc?.remarksFa && isRtl ? kyc.remarksFa : dict.dashboard.kyc.currentTierDesc}
            </p>
          </div>
        </div>

        <Button
          variant="lime"
          size="sm"
          className="shrink-0"
          onClick={() => onNavigateSubView('kyc-identity')}
        >
          {dict.dashboard.kyc.continueBtn}
        </Button>
      </div>

      {/* 4 Steps Stepper */}
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-brand-text">
          {dict.dashboard.kyc.title}
        </h3>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Step 1 */}
          <div className="flex flex-col gap-3 rounded-xl border border-brand-success/30 bg-positive-surface/40 p-4">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-success text-brand-bg text-xs font-bold">
                <Check className="h-4 w-4 stroke-[3]" />
              </span>
              <Badge variant="positive" className="text-[10px]">
                {isRtl ? 'تکمیل شده' : 'Completed'}
              </Badge>
            </div>
            <div>
              <h4 className="text-xs font-bold text-brand-text">
                {dict.dashboard.kyc.steps.step1.title}
              </h4>
              <p className="mt-1 text-[11px] text-brand-text-muted">
                {dict.dashboard.kyc.steps.step1.desc}
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col gap-3 rounded-xl border border-brand-lime bg-brand-lime/5 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-lime text-brand-bg text-xs font-bold">
                ۲
              </span>
              <Badge variant="lime" className="text-[10px]">
                {isRtl ? 'در حال تکمیل' : 'In Progress'}
              </Badge>
            </div>
            <div>
              <h4 className="text-xs font-bold text-brand-text">
                {dict.dashboard.kyc.steps.step2.title}
              </h4>
              <p className="mt-1 text-[11px] text-brand-text-muted">
                {dict.dashboard.kyc.steps.step2.desc}
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-4 opacity-75">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-border bg-brand-elevated text-xs font-bold text-brand-text-muted">
                ۳
              </span>
              <Badge variant="secondary" className="text-[10px]">
                {isRtl ? 'در انتظار' : 'Pending'}
              </Badge>
            </div>
            <div>
              <h4 className="text-xs font-bold text-brand-text">
                {dict.dashboard.kyc.steps.step3.title}
              </h4>
              <p className="mt-1 text-[11px] text-brand-text-muted">
                {dict.dashboard.kyc.steps.step3.desc}
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-4 opacity-75">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-border bg-brand-elevated text-xs font-bold text-brand-text-muted">
                ۴
              </span>
              <Badge variant="secondary" className="text-[10px]">
                {isRtl ? 'بررسی نهایی' : 'Review'}
              </Badge>
            </div>
            <div>
              <h4 className="text-xs font-bold text-brand-text">
                {dict.dashboard.kyc.steps.step4.title}
              </h4>
              <p className="mt-1 text-[11px] text-brand-text-muted">
                {dict.dashboard.kyc.steps.step4.desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Limits Comparison Table */}
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-sm font-bold text-brand-text">
          {dict.dashboard.kyc.limitsTable.title}
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-brand-border text-brand-text-muted">
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.profile.levelBadge.split(':')[0]}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.kyc.limitsTable.dailyWithdraw}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.kyc.limitsTable.fiatDepositLimit}
                </th>
                <th className="pb-3 text-start font-semibold">
                  {dict.dashboard.kyc.limitsTable.monthlyWithdraw}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40 text-brand-text">
              <tr>
                <td className="py-3.5 font-medium text-brand-text-muted">
                  {dict.dashboard.kyc.limitsTable.tier1}
                </td>
                <td className="py-3.5 font-mono">{dict.dashboard.kyc.limitsTable.tier1LimitDaily}</td>
                <td className="py-3.5 font-mono">۲۵,۰۰۰,۰۰۰ تومان</td>
                <td className="py-3.5 font-mono">۱,۰۰۰,۰۰۰,۰۰۰ تومان</td>
              </tr>
              <tr className="bg-brand-lime/5">
                <td className="py-3.5 font-bold text-brand-lime">
                  {dict.dashboard.kyc.limitsTable.tier2} ★
                </td>
                <td className="py-3.5 font-mono font-bold text-brand-text">
                  {dict.dashboard.kyc.limitsTable.tier2LimitDaily}
                </td>
                <td className="py-3.5 font-mono font-bold text-brand-text">۲۰۰,۰۰۰,۰۰۰ تومان</td>
                <td className="py-3.5 font-mono font-bold text-brand-text">۵,۰۰۰,۰۰۰,۰۰۰ تومان</td>
              </tr>
              <tr>
                <td className="py-3.5 font-medium text-brand-text-muted">
                  {dict.dashboard.kyc.limitsTable.tier3}
                </td>
                <td className="py-3.5 font-mono">{dict.dashboard.kyc.limitsTable.tier3LimitDaily}</td>
                <td className="py-3.5 font-mono">نامحدود</td>
                <td className="py-3.5 font-mono">نامحدود</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DashboardKycIdentityFormView({
  locale,
  dict,
  kyc,
  onBack,
  onNext,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  kyc?: KycDetails;
  onBack: () => void;
  onNext: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const NextIcon = isRtl ? ArrowLeft : ArrowRight;

  const [legalFirstName, setLegalFirstName] = useState(isRtl ? 'امیرحسین' : 'Amirhossein');
  const [legalLastName, setLegalLastName] = useState(isRtl ? 'رضایی' : 'Rezaei');
  const [fatherName, setFatherName] = useState(kyc?.fatherName || 'محمدرضا');
  const [nationalCode, setNationalCode] = useState(kyc?.nationalCode || '0012345678');
  const [birthDate, setBirthDate] = useState(kyc?.birthDate || '1372/05/18');
  const [postalCode, setPostalCode] = useState(kyc?.postalCode || '1987654321');
  const [address, setAddress] = useState(
    kyc?.address || (isRtl ? 'تهران، میدان ونک، خیابان ولیعصر، پلاک ۱۲' : 'No 12, Valiasr St, Tehran')
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch('/api/v1/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          legalFirstName,
          legalLastName,
          fatherName,
          nationalCode,
          birthDate,
          postalCode,
          address,
        }),
      });
      await onUpdated();
      onNext();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <BackIcon className="h-4 w-4" />
          <span>{dict.dashboard.kyc.identityForm.backBtn}</span>
        </Button>
        <span className="text-xs font-semibold text-brand-lime">
          {dict.dashboard.kyc.identityForm.title}
        </span>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h2 className="text-lg font-bold text-brand-text">
          {dict.dashboard.kyc.identityForm.title}
        </h2>
        <p className="mt-1 text-xs text-brand-text-muted">
          {dict.dashboard.kyc.identityForm.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.identityForm.legalFirstName}
              </label>
              <Input
                value={legalFirstName}
                onChange={(e) => setLegalFirstName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.identityForm.legalLastName}
              </label>
              <Input
                value={legalLastName}
                onChange={(e) => setLegalLastName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.identityForm.fatherName}
              </label>
              <Input
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.identityForm.nationalCode}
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
                {dict.dashboard.kyc.identityForm.birthDate}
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
                {dict.dashboard.kyc.identityForm.postalCode}
              </label>
              <Input
                dir="ltr"
                className="font-mono"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.kyc.identityForm.address}
            </label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-brand-border/60 pt-4">
            <Button type="button" variant="secondary" onClick={onBack}>
              {dict.dashboard.addresses.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting}>
              <span>{dict.dashboard.kyc.identityForm.submitBtn}</span>
              <NextIcon className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DashboardKycUploadView({
  locale,
  dict,
  onBack,
  onNext,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  onBack: () => void;
  onNext: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const NextIcon = isRtl ? ArrowLeft : ArrowRight;

  const [documentType, setDocumentType] = useState<'national_id' | 'passport' | 'birth_cert'>('national_id');
  const [frontFile, setFrontFile] = useState<string | null>('demo_national_front.jpg');
  const [backFile, setBackFile] = useState<string | null>('demo_national_back.jpg');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontFile) return;
    setSubmitting(true);
    try {
      await fetch('/api/v1/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit-documents',
          documentType,
          frontFilename: frontFile,
          backFilename: backFile ?? undefined,
        }),
      });
      await onUpdated();
      onNext();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <BackIcon className="h-4 w-4" />
          <span>{dict.dashboard.kyc.uploadView.backBtn}</span>
        </Button>
        <span className="text-xs font-semibold text-brand-lime">
          {dict.dashboard.kyc.uploadView.title}
        </span>
      </div>

      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h2 className="text-lg font-bold text-brand-text">
          {dict.dashboard.kyc.uploadView.title}
        </h2>
        <p className="mt-1 text-xs text-brand-text-muted">
          {dict.dashboard.kyc.uploadView.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5 max-w-sm">
            <label className="text-xs font-semibold text-brand-text">
              {dict.dashboard.kyc.uploadView.docTypeLabel}
            </label>
            <Select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as any)}
            >
              <option value="national_id">{dict.dashboard.kyc.uploadView.types.national_id}</option>
              <option value="passport">{dict.dashboard.kyc.uploadView.types.passport}</option>
              <option value="birth_cert">{dict.dashboard.kyc.uploadView.types.birth_cert}</option>
            </Select>
          </div>

          {/* Upload Dropzones */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Front Dropzone */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.uploadView.frontDropzone}
              </span>
              <div
                onClick={() => setFrontFile('uploaded_national_front_sample.jpg')}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-border bg-brand-bg p-6 text-center transition-colors hover:border-brand-lime/60 hover:bg-brand-surface"
              >
                <UploadCloud className="h-8 w-8 text-brand-lime" />
                <span className="mt-2 text-xs font-medium text-brand-text">
                  {frontFile ? (
                    <span className="text-brand-success font-semibold flex items-center gap-1 justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {frontFile}
                    </span>
                  ) : (
                    dict.dashboard.kyc.uploadView.dropzoneHint
                  )}
                </span>
                <span className="mt-1 text-[10px] text-brand-text-muted">
                  JPG, PNG, PDF (Max 5MB)
                </span>
              </div>
            </div>

            {/* Back Dropzone */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-brand-text">
                {dict.dashboard.kyc.uploadView.backDropzone}
              </span>
              <div
                onClick={() => setBackFile('uploaded_national_back_sample.jpg')}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-border bg-brand-bg p-6 text-center transition-colors hover:border-brand-lime/60 hover:bg-brand-surface"
              >
                <UploadCloud className="h-8 w-8 text-brand-text-muted" />
                <span className="mt-2 text-xs font-medium text-brand-text">
                  {backFile ? (
                    <span className="text-brand-success font-semibold flex items-center gap-1 justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {backFile}
                    </span>
                  ) : (
                    dict.dashboard.kyc.uploadView.dropzoneHint
                  )}
                </span>
                <span className="mt-1 text-[10px] text-brand-text-muted">
                  JPG, PNG, PDF (Max 5MB)
                </span>
              </div>
            </div>
          </div>

          {/* Quality Guide */}
          <div className="rounded-xl border border-brand-border bg-brand-bg p-4">
            <h4 className="text-xs font-bold text-brand-text">
              {dict.dashboard.kyc.uploadView.guideTitle}
            </h4>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 text-xs text-brand-text-muted sm:grid-cols-2">
              {dict.dashboard.kyc.uploadView.guideItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="h-3.5 w-3.5 text-brand-lime shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-brand-border/60 pt-4">
            <Button type="button" variant="secondary" onClick={onBack}>
              {dict.dashboard.kyc.uploadView.backBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting || !frontFile}>
              <span>{dict.dashboard.kyc.uploadView.submitDocsBtn}</span>
              <NextIcon className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DashboardKycStatusView({
  locale,
  dict,
  kyc,
  onReupload,
  onContactSupport,
}: {
  locale: Locale;
  dict: Dictionary;
  kyc?: KycDetails;
  onReupload: () => void;
  onContactSupport: () => void;
}) {
  const isRtl = locale === 'fa';
  const [activePreviewStatus, setActivePreviewStatus] = useState<
    'in_progress' | 'review_pending' | 'approved' | 'rejected'
  >(
    kyc?.status === 'approved' ||
      kyc?.status === 'rejected' ||
      kyc?.status === 'in_progress'
      ? kyc.status
      : 'review_pending'
  );

  const [copiedRef, setCopiedRef] = useState(false);
  const refCode = kyc?.referenceCode || 'KYC-DEMO-88219';

  const copyRef = () => {
    void navigator.clipboard?.writeText(refCode);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-brand-text md:text-2xl">
          {dict.dashboard.kyc.statusView.title}
        </h2>
        <p className="mt-1 text-sm text-brand-text-muted">
          {dict.dashboard.kyc.statusView.subtitle}
        </p>
      </div>

      {/* State Switcher Tabs (Demo preview capability) */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-border bg-brand-surface p-2">
        <span className="text-xs text-brand-text-muted px-2">
          {isRtl ? 'پیش‌نمایش وضعیت‌ها:' : 'Preview States:'}
        </span>
        <button
          type="button"
          onClick={() => setActivePreviewStatus('in_progress')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activePreviewStatus === 'in_progress'
              ? 'bg-brand-elevated text-brand-lime shadow'
              : 'text-brand-text-muted hover:text-brand-text'
          }`}
        >
          {dict.dashboard.kyc.statusView.statuses.in_progress}
        </button>
        <button
          type="button"
          onClick={() => setActivePreviewStatus('review_pending')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activePreviewStatus === 'review_pending'
              ? 'bg-brand-elevated text-brand-warning shadow'
              : 'text-brand-text-muted hover:text-brand-text'
          }`}
        >
          {dict.dashboard.kyc.statusView.statuses.review_pending}
        </button>
        <button
          type="button"
          onClick={() => setActivePreviewStatus('approved')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activePreviewStatus === 'approved'
              ? 'bg-brand-elevated text-brand-success shadow'
              : 'text-brand-text-muted hover:text-brand-text'
          }`}
        >
          {dict.dashboard.kyc.statusView.statuses.approved}
        </button>
        <button
          type="button"
          onClick={() => setActivePreviewStatus('rejected')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activePreviewStatus === 'rejected'
              ? 'bg-brand-elevated text-brand-danger shadow'
              : 'text-brand-text-muted hover:text-brand-text'
          }`}
        >
          {dict.dashboard.kyc.statusView.statuses.rejected}
        </button>
      </div>

      {/* Current Status Card */}
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                activePreviewStatus === 'approved'
                  ? 'bg-positive-surface text-brand-success'
                  : activePreviewStatus === 'rejected'
                  ? 'bg-danger-surface text-brand-danger'
                  : 'bg-warning-surface text-brand-warning'
              }`}
            >
              {activePreviewStatus === 'approved' ? (
                <ShieldCheck className="h-6 w-6" />
              ) : activePreviewStatus === 'rejected' ? (
                <ShieldAlert className="h-6 w-6" />
              ) : (
                <Clock className="h-6 w-6" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-brand-text">
                  {dict.dashboard.kyc.statusView.statusCardTitle}
                </h3>
                <Badge
                  variant={
                    activePreviewStatus === 'approved'
                      ? 'positive'
                      : activePreviewStatus === 'rejected'
                      ? 'negative'
                      : 'warning'
                  }
                  className="text-xs"
                >
                  {dict.dashboard.kyc.statusView.statuses[activePreviewStatus]}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-brand-text-muted">
                {activePreviewStatus === 'approved'
                  ? isRtl
                    ? 'مدارک شما با موفقیت تایید گردید و دسترسی سطح ۲ حساب فعال است.'
                    : 'Your documents were successfully verified and Level 2 limits are active.'
                  : activePreviewStatus === 'rejected'
                  ? isRtl
                    ? 'تصویر ارسال‌شده دارای بازتاب نور است. لطفاً مدرک را مجدداً ارسال کنید.'
                    : 'The uploaded photo had glare. Please re-upload a clear copy.'
                  : isRtl
                  ? 'پرونده شما در صف بررسی کارشناسان قرار دارد (زمان تقریبی ۱۵ دقیقه).'
                  : 'Your application is currently in the compliance review queue.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3 py-2">
            <div className="text-[11px] text-brand-text-muted">
              {dict.dashboard.kyc.statusView.trackingCodeLabel}:
            </div>
            <span className="font-mono text-xs font-bold text-brand-text" dir="ltr">
              {refCode}
            </span>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={copyRef}>
              {copiedRef ? (
                <Check className="h-3.5 w-3.5 text-brand-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>

        {/* Timeline Events */}
        <div className="mt-6 border-t border-brand-border/60 pt-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-text-muted">
            {dict.dashboard.kyc.statusView.timelineTitle}
          </h4>

          <div className="mt-4 flex flex-col gap-4">
            {dict.dashboard.kyc.statusView.timelineEvents.map((ev, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    ev.status === 'completed'
                      ? 'bg-brand-success text-brand-bg font-bold'
                      : ev.status === 'current'
                      ? 'bg-brand-lime text-brand-bg font-bold ring-4 ring-brand-lime/20'
                      : 'border border-brand-border bg-brand-elevated text-brand-text-muted'
                  }`}
                >
                  {ev.status === 'completed' ? <Check className="h-3 w-3 stroke-[3]" /> : idx + 1}
                </span>

                <div className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-semibold text-brand-text">{ev.title}</span>
                  <span className="text-[11px] font-mono text-brand-text-muted" dir="ltr">
                    {ev.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-brand-border/60 pt-4">
          <Button variant="secondary" onClick={onContactSupport}>
            {dict.dashboard.kyc.statusView.contactSupportBtn}
          </Button>
          <Button variant="lime" onClick={onReupload}>
            {dict.dashboard.kyc.statusView.reuploadBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}
