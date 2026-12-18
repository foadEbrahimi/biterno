'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  SearchX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  filterHelpArticles,
  type HelpArticleItem,
} from '@/lib/support/workspace-helpers';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';

export function DashboardHelpModule({
  locale,
  dict,
  initialArticleId,
  onOpenSupport,
}: {
  locale: Locale;
  dict: Dictionary;
  initialArticleId?: string | null;
  onOpenSupport: () => void;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.helpCenter;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  const articles: readonly HelpArticleItem[] = copy.articles;

  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    initialArticleId ?? null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  const selectedArticle = useMemo(
    () => (selectedArticleId ? articles.find((a) => a.id === selectedArticleId) ?? null : null),
    [articles, selectedArticleId]
  );

  const filteredArticles = useMemo(() => {
    if (previewEmpty) return [];
    return filterHelpArticles(articles, { query: searchQuery, topicId: selectedTopicId });
  }, [articles, previewEmpty, searchQuery, selectedTopicId]);

  const openArticle = (articleId: string) => {
    setFeedbackGiven(false);
    setSelectedArticleId(articleId);
  };

  // ==================== HELP ARTICLE DETAIL VIEW ====================
  if (selectedArticle) {
    const related = selectedArticle.relatedIds
      .map((id) => articles.find((a) => a.id === id))
      .filter((a): a is HelpArticleItem => Boolean(a));

    return (
      <div className="flex flex-col gap-6 max-w-6xl">
        <div className="flex items-center gap-3 border-b border-brand-border/70 pb-4">
          <button
            type="button"
            onClick={() => setSelectedArticleId(null)}
            aria-label={copy.articleView.backAria}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackIcon className="h-4 w-4" />
          </button>
          <span className="text-xs text-brand-text-muted truncate">
            {selectedArticle.topicLabel} / {selectedArticle.title}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <article className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-brand-soft-light px-3 py-0.5 text-xs font-semibold text-brand-on-lime">
                {selectedArticle.topicLabel}
              </span>
              <span className="text-xs text-brand-text-muted tabular-nums">
                {copy.articleView.lastUpdatedPrefix} {selectedArticle.updatedAt}{' '}
                {copy.articleView.demoTag}
              </span>
            </div>

            <h2 className="text-xl font-bold text-brand-text">{selectedArticle.title}</h2>
            <p className="text-sm leading-7 text-brand-text-muted">{selectedArticle.summary}</p>

            <h3 className="pt-2 text-base font-bold text-brand-text">
              {copy.articleView.stepsTitle}
            </h3>
            <ol
              className={`flex flex-col gap-2 text-sm text-brand-text-muted list-decimal ${
                isRtl ? 'pr-5' : 'pl-5'
              }`}
            >
              {selectedArticle.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
              <span className="text-xs text-brand-text-muted">
                {copy.articleView.helpfulPrompt}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setFeedbackGiven(true)}
                >
                  {copy.articleView.helpfulYesBtn}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setFeedbackGiven(true)}
                >
                  {copy.articleView.helpfulMoreBtn}
                </Button>
              </div>
            </div>

            {feedbackGiven && (
              <p role="status" className="text-xs font-medium text-brand-lime">
                {copy.articleView.feedbackThanks}
              </p>
            )}
          </article>

          <aside className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-4">
            <h3 className="text-base font-bold text-brand-text">{copy.articleView.relatedTitle}</h3>
            <div className="flex flex-col gap-2.5">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => openArticle(rel.id)}
                  className="text-start text-xs font-medium text-brand-lime hover:underline cursor-pointer"
                >
                  {rel.title}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== HELP CENTER OVERVIEW ====================
  const featuredArticles = filteredArticles.filter((a) => a.featured);
  const displayFeatured =
    featuredArticles.length > 0 ? featuredArticles : filteredArticles.slice(0, 3);
  const popularQuestions = filteredArticles.filter((a) => Boolean(a.popularQuestion));
  const displayPopular =
    popularQuestions.length > 0 ? popularQuestions : filteredArticles.slice(0, 2);

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewEmpty(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              !previewEmpty
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted'
            }`}
          >
            {copy.stateArticles}
          </button>
          <button
            type="button"
            onClick={() => setPreviewEmpty(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              previewEmpty
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted'
            }`}
          >
            {copy.stateEmpty}
          </button>
        </div>
      </div>

      {/* Search Hero */}
      <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-bg to-brand-surface p-6 shadow-sm">
        <h3 className="text-xl font-bold text-brand-text">{copy.heroTitle}</h3>
        <div className="relative max-w-2xl">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
              isRtl ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setPreviewEmpty(false);
              setSearchQuery(e.target.value);
            }}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className={`w-full rounded-lg border border-brand-border bg-brand-surface py-3 text-sm text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
              isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>
      </section>

      {filteredArticles.length === 0 ? (
        <section className="flex flex-col items-center gap-2.5 rounded-2xl border border-brand-border bg-brand-surface p-10 text-center">
          <SearchX className="h-8 w-8 text-brand-text-muted" />
          <h3 className="text-base font-bold text-brand-text">{copy.emptyTitle}</h3>
          <p className="text-xs text-brand-text-muted max-w-md">{copy.emptyDesc}</p>
          <div className="mt-2">
            <Button type="button" variant="lime" size="sm" onClick={onOpenSupport}>
              {copy.askSupportBtn}
            </Button>
          </div>
        </section>
      ) : (
        <>
          {/* 8 Topic Categories */}
          <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-brand-text">{copy.topicsTitle}</h3>
              {selectedTopicId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedTopicId('all')}
                  className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                >
                  {copy.allTopicsLabel}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {copy.topics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    const match = articles.find((a) => a.topicId === topic.id);
                    if (match) openArticle(match.id);
                    else setSelectedTopicId(topic.id);
                  }}
                  className="rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2 text-xs font-medium text-brand-text transition-colors hover:border-brand-lime cursor-pointer"
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </section>

          {/* Featured Articles & Popular Questions */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-7">
              <h3 className="text-base font-bold text-brand-text">{copy.featuredTitle}</h3>
              <div className="flex flex-col divide-y divide-brand-border">
                {displayFeatured.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => openArticle(art.id)}
                    className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-start transition-colors hover:bg-brand-bg cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-brand-text">{art.title}</span>
                    <ChevronIcon className="h-4 w-4 shrink-0 text-brand-text-muted" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-5">
              <h3 className="text-base font-bold text-brand-text">{copy.popularTitle}</h3>
              <div className="flex flex-col gap-2.5">
                {displayPopular.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => openArticle(art.id)}
                    className="text-start text-xs font-medium text-brand-lime hover:underline cursor-pointer"
                  >
                    {art.popularQuestion ?? art.title}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
