'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import { loginSchema, registerSchema } from '@/lib/validators/schemas';
import type { Dictionary } from '@/messages';
import type { ApiResponse, Locale, User } from '@/types/domain';

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export function AuthView({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: 'user@biterno.com', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', identifier: '', password: '' },
  });

  const BackArrow = locale === 'fa' ? ArrowLeft : ArrowRight;

  const tabs: readonly TabOption<'login' | 'register'>[] = [
    { id: 'login', label: dict.auth.loginTab },
    { id: 'register', label: dict.auth.registerTab },
  ];

  const onLoginSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as ApiResponse<{ user: User }>;
      if (!res.ok || !json.success) {
        setServerError(!json.success ? json.error.message : dict.auth.errorFallback);
        return;
      }
      router.push(`/${locale}/dashboard`);
    } catch {
      setServerError(dict.auth.errorFallback);
    }
  };

  const onRegisterSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as ApiResponse<{ user: User }>;
      if (!res.ok || !json.success) {
        setServerError(!json.success ? json.error.message : dict.auth.errorFallback);
        return;
      }
      router.push(`/${locale}/dashboard`);
    } catch {
      setServerError(dict.auth.errorFallback);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-[460px] flex-col justify-center px-4 py-10">
      <div className="flex flex-col gap-6 rounded-2xl border border-brand-border bg-brand-surface p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col gap-1.5 text-center">
          <h1 className="text-2xl font-bold text-brand-text">
            {mode === 'login' ? dict.auth.loginHeading : dict.auth.registerHeading}
          </h1>
          <p className="text-xs sm:text-sm text-brand-text-muted">
            {mode === 'login' ? dict.auth.loginSubheading : dict.auth.registerSubheading}
          </p>
        </div>

        <Tabs
          options={tabs}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setServerError(null);
            setShowForgotNote(false);
          }}
          fullWidth
          ariaLabel={dict.auth.loginTab}
        />

        <DemoNoticeBanner text={dict.auth.demoCredentialsHint} />

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-brand-danger/40 bg-negative-surface px-3.5 py-2.5 text-xs text-brand-danger"
          >
            {serverError}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-identifier" className="text-xs font-medium text-brand-text">
                {dict.auth.identifierLabel}
              </label>
              <Input
                id="login-identifier"
                type="text"
                dir="ltr"
                placeholder={dict.auth.identifierPlaceholder}
                hasError={Boolean(loginForm.formState.errors.identifier)}
                {...loginForm.register('identifier')}
              />
              {loginForm.formState.errors.identifier && (
                <span className="text-xs text-brand-danger">
                  {loginForm.formState.errors.identifier.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="login-password" className="font-medium text-brand-text">
                  {dict.auth.passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNote((v) => !v)}
                  className="font-medium text-brand-lime hover:underline cursor-pointer"
                >
                  {dict.auth.forgotPassword}
                </button>
              </div>
              <div className="relative flex items-center">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  placeholder="••••••••"
                  hasError={Boolean(loginForm.formState.errors.password)}
                  className={locale === 'fa' ? 'pl-10' : 'pr-10'}
                  {...loginForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className={`absolute text-brand-text-muted hover:text-brand-text cursor-pointer ${
                    locale === 'fa' ? 'left-3' : 'right-3'
                  }`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {loginForm.formState.errors.password && (
                <span className="text-xs text-brand-danger">
                  {loginForm.formState.errors.password.message}
                </span>
              )}
            </div>

            {showForgotNote && (
              <div className="rounded-lg border border-brand-border bg-brand-elevated px-3.5 py-2.5 text-xs text-brand-text-muted">
                {dict.auth.forgotNotice}
              </div>
            )}

            <Button
              type="submit"
              variant="lime"
              size="lg"
              disabled={loginForm.formState.isSubmitting}
              className="mt-1 w-full"
            >
              {loginForm.formState.isSubmitting ? dict.auth.submitting : dict.auth.loginSubmit}
            </Button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-fullname" className="text-xs font-medium text-brand-text">
                {dict.auth.fullNameLabel}
              </label>
              <Input
                id="reg-fullname"
                type="text"
                placeholder={dict.auth.fullNamePlaceholder}
                hasError={Boolean(registerForm.formState.errors.fullName)}
                {...registerForm.register('fullName')}
              />
              {registerForm.formState.errors.fullName && (
                <span className="text-xs text-brand-danger">
                  {registerForm.formState.errors.fullName.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-identifier" className="text-xs font-medium text-brand-text">
                {dict.auth.identifierLabel}
              </label>
              <Input
                id="reg-identifier"
                type="text"
                dir="ltr"
                placeholder={dict.auth.identifierPlaceholder}
                hasError={Boolean(registerForm.formState.errors.identifier)}
                {...registerForm.register('identifier')}
              />
              {registerForm.formState.errors.identifier && (
                <span className="text-xs text-brand-danger">
                  {registerForm.formState.errors.identifier.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-password" className="text-xs font-medium text-brand-text">
                {dict.auth.passwordLabel}
              </label>
              <div className="relative flex items-center">
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  placeholder="••••••••"
                  hasError={Boolean(registerForm.formState.errors.password)}
                  className={locale === 'fa' ? 'pl-10' : 'pr-10'}
                  {...registerForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className={`absolute text-brand-text-muted hover:text-brand-text cursor-pointer ${
                    locale === 'fa' ? 'left-3' : 'right-3'
                  }`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {registerForm.formState.errors.password && (
                <span className="text-xs text-brand-danger">
                  {registerForm.formState.errors.password.message}
                </span>
              )}
            </div>

            <Button
              type="submit"
              variant="lime"
              size="lg"
              disabled={registerForm.formState.isSubmitting}
              className="mt-1 w-full"
            >
              {registerForm.formState.isSubmitting
                ? dict.auth.submitting
                : dict.auth.registerSubmit}
            </Button>
          </form>
        )}

        <div className="flex items-center justify-center gap-2 border-t border-brand-border pt-4 text-xs text-brand-text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-lime" />
          <span>{dict.auth.securityNote}</span>
        </div>

        <Link
          href={`/${locale}`}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-brand-text-muted hover:text-brand-text"
        >
          <span>{dict.common.actions.backHome}</span>
          <BackArrow className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
