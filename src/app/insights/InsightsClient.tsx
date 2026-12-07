'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Article } from '@/types/content';
import { ArrowIcon } from '@/components/experience/Sections';

interface InsightsClientProps {
  articles: Article[];
}

const CATEGORIES = [
  'All',
  'AI & Automation',
  'Software Engineering',
  'SaaS & Digital Products',
  'Ecommerce & Digital Experience',
  'Cloud & Architecture',
  'Business & Technology Strategy',
];

export default function InsightsClient({ articles }: InsightsClientProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const featuredArticle = articles[0];

  const filteredArticles = articles.filter((article) => {
    const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const showFeatured = selectedCategory === 'All' && searchQuery === '' && featuredArticle;
  const gridArticles = showFeatured ? filteredArticles.filter((a) => a.slug !== featuredArticle.slug) : filteredArticles;

  return (
    <div className="sx-journal">
      {/* Featured article */}
      {showFeatured && (
        <article className="sx-lead" data-reveal>
          <Link href={`/insights/${featuredArticle.slug}`} className="sx-lead__media" tabIndex={-1} aria-hidden="true" data-cursor="Read">
            <Image
              src={featuredArticle.coverImage || '/images/insights/ai-automation-roadmap.jpg'}
              alt=""
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 58vw"
            />
            <span className="sx-lead__flag sx-mono">Featured perspective</span>
          </Link>
          <div className="sx-lead__body">
            <p className="sx-article__meta sx-mono">
              {featuredArticle.category} · {featuredArticle.readingTime} · {featuredArticle.publishedAt}
            </p>
            <h2 className="sx-lead__title">
              <Link href={`/insights/${featuredArticle.slug}`}>{featuredArticle.title}</Link>
            </h2>
            <p className="sx-lead__excerpt">{featuredArticle.excerpt}</p>
            <div className="sx-byline">
              <span className="sx-byline__avatar">
                <Image
                  src={featuredArticle.author.avatar || '/images/avatar-editorial.png'}
                  alt=""
                  fill
                  sizes="40px"
                />
              </span>
              <span>
                <strong>{featuredArticle.author.name}</strong>
                <span>{featuredArticle.author.role}</span>
              </span>
            </div>
            <Link href={`/insights/${featuredArticle.slug}`} className="sx-link sx-link--ink">
              Read the full article <ArrowIcon />
            </Link>
          </div>
        </article>
      )}

      {/* Filters & search */}
      <div className="sx-filterbar" data-reveal>
        <div className="sx-filters" role="group" aria-label="Filter articles by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              className="sx-filter"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="sx-search">
          <span className="sx-sr">Search articles</span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="7" cy="7" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by topic..."
          />
        </label>
      </div>

      <p className="sx-sr" aria-live="polite">
        {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'} shown
      </p>

      {/* Article grid */}
      {filteredArticles.length === 0 ? (
        <div className="sx-empty">
          <h3>No articles match your criteria</h3>
          <p>Try clearing your search query or selecting another category.</p>
          <button
            type="button"
            className="sx-pill"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul className="sx-cards" data-stagger key={`${selectedCategory}|${searchQuery}`}>
          {gridArticles.map((article) => (
            <li key={article.slug} className="sx-card">
              <Link href={`/insights/${article.slug}`} className="sx-article__link">
                <span className="sx-article__media sx-article__media--small">
                  <Image
                    src={article.coverImage || '/images/insights/ai-automation-roadmap.jpg'}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <span className="sx-card__cat sx-mono">{article.category}</span>
                </span>
                <span className="sx-article__meta sx-mono">
                  {article.publishedAt} · {article.readingTime}
                </span>
                <span className="sx-article__title sx-article__title--small">{article.title}</span>
                <span className="sx-card__excerpt">{article.excerpt}</span>
                <span className="sx-card__foot">
                  <span className="sx-card__tags">
                    {article.tags.slice(0, 3).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </span>
                  <span className="sx-card__read">
                    Read <ArrowIcon diagonal />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
