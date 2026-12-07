import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ARTICLES } from '@/config/insights';
import { PageHero } from '@/components/experience/PageHero';
import { Sec, SecHead, ArrowIcon } from '@/components/experience/Sections';
import { ArticleToc } from '@/components/experience/ArticleToc';

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return {
      title: 'Article Not Found | SOLVIXBIT',
    };
  }

  const url = `https://www.solvixbit.com/insights/${article.slug}`;

  return {
    title: `${article.seoTitle || article.title}`,
    description: article.seoDescription || article.excerpt,
    keywords: [...(article.tags || []), article.category, 'SOLVIXBIT Insights'],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author.name],
      tags: article.tags,
      url,
    },
  };
}

function renderInlineText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+?\*\*|`[^`]+?`|\*[^*]+?\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plainText = text.substring(lastIndex, match.index).replace(/\*\*/g, '');
      if (plainText) {
        parts.push(plainText);
      }
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      const boldContent = token.slice(2, -2).replace(/\*\*/g, '');
      parts.push(
        <strong key={`b-${match.index}`}>
          {boldContent}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const codeContent = token.slice(1, -1);
      parts.push(
        <code key={`c-${match.index}`}>
          {codeContent}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const italicContent = token.slice(1, -1).replace(/\*\*/g, '');
      parts.push(
        <em key={`i-${match.index}`}>
          {italicContent}
        </em>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    const trailingText = text.substring(lastIndex).replace(/\*\*/g, '');
    if (trailingText) {
      parts.push(trailingText);
    }
  }

  return parts;
}

interface ContentBlock {
  type: 'p' | 'ol' | 'ul';
  items?: string[];
  text?: string;
}

function renderFormattedContent(rawContent: string | string[]): React.ReactNode {
  const contentString = Array.isArray(rawContent) ? rawContent.join('\n\n') : rawContent;
  const normalized = contentString.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  const blocks: ContentBlock[] = [];
  let currentBlock: ContentBlock | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      if (currentBlock) {
        blocks.push(currentBlock);
        currentBlock = null;
      }
      continue;
    }

    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    const bulletMatch = trimmed.match(/^[*•-]\s+(.*)$/);

    if (numMatch) {
      if (!currentBlock || currentBlock.type !== 'ol') {
        if (currentBlock) blocks.push(currentBlock);
        currentBlock = { type: 'ol', items: [] };
      }
      currentBlock.items?.push(numMatch[2]);
    } else if (bulletMatch) {
      if (!currentBlock || currentBlock.type !== 'ul') {
        if (currentBlock) blocks.push(currentBlock);
        currentBlock = { type: 'ul', items: [] };
      }
      currentBlock.items?.push(bulletMatch[1]);
    } else {
      if (!currentBlock || currentBlock.type !== 'p') {
        if (currentBlock) blocks.push(currentBlock);
        currentBlock = { type: 'p', text: trimmed };
      } else {
        currentBlock.text += ' ' + trimmed;
      }
    }
  }

  if (currentBlock) {
    blocks.push(currentBlock);
  }

  return (
    <div className="sx-prose__blocks">
      {blocks.map((block, idx) => {
        if (block.type === 'ol') {
          return (
            <ol key={idx}>
              {block.items?.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {renderInlineText(item)}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx}>
              {block.items?.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {renderInlineText(item)}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx}>
            {renderInlineText(block.text || '')}
          </p>
        );
      })}
    </div>
  );
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  // Related articles
  const relatedArticles = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  // Structured Data (Schema.org BlogPosting)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Organization',
      name: article.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: 'SOLVIXBIT',
      url: 'https://www.solvixbit.com',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.solvixbit.com/insights/${article.slug}`,
    },
  };

  const toc =
    article.tableOfContents && article.tableOfContents.length > 0
      ? article.tableOfContents
      : article.sections.map((sec) => ({ id: sec.id, title: sec.heading }));

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Schema.org Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PageHero
        size="md"
        crumbs={[{ label: 'Insights', href: '/insights' }, { label: article.category }]}
        eyebrow={`${article.category} · ${article.readingTime}`}
        title={article.title}
        lead={article.excerpt}
      >
        <div className="sx-heroby">
          <span className="sx-byline__avatar">
            <Image src={article.author.avatar || '/images/avatar-editorial.png'} alt="" fill sizes="44px" />
          </span>
          <span>
            <strong>{article.author.name}</strong>
            <span>
              {article.author.role} · Published {article.publishedAt}
            </span>
          </span>
        </div>
      </PageHero>

      <Sec tone="white" label="Article" className="sx-readsec">
        {article.coverImage && (
          <div className="sx-cover">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1440px) 100vw, 1200px"
            />
          </div>
        )}

        <div className="sx-read">
          <aside className="sx-read__aside">
            <ArticleToc items={toc} />
          </aside>

          <div className="sx-read__main">
            <article className="sx-prose" data-article-body>
              {article.sections.map((sec) => (
                <section key={sec.id} id={sec.id}>
                  <h2>{sec.heading}</h2>
                  {renderFormattedContent(sec.content)}
                </section>
              ))}
            </article>

            <div className="sx-read__tags">
              <span className="sx-mono">Tags</span>
              <ul className="sx-tags">
                {article.tags.map((tag) => (
                  <li key={tag}>#{tag}</li>
                ))}
              </ul>
            </div>

            {article.relatedSolutionSlug && article.relatedSolutionTitle && (
              <div className="sx-applycard">
                <p className="sx-eyebrow sx-applycard__eyebrow">
                  <span className="sx-dot" aria-hidden="true" /> Relevant solution discipline
                </p>
                <h3 className="sx-applycard__title">
                  Applying {article.relatedSolutionTitle} to your organization
                </h3>
                <p className="sx-applycard__body">
                  Interested in implementing these architectural patterns? Our engineering team works alongside your stakeholders to evaluate technical debt, architect scalable solutions, and accelerate deployment.
                </p>
                <div className="sx-index__actions">
                  <Link href={`/start-a-project?solution=${article.relatedSolutionSlug}`} className="sx-pill sx-pill--light">
                    <span className="sx-btn__dot" aria-hidden="true" />
                    Discuss This Solution
                  </Link>
                  <Link href={`/solutions/${article.relatedSolutionSlug}`} className="sx-link">
                    View Solution Scope <ArrowIcon />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </Sec>

      {relatedArticles.length > 0 && (
        <Sec tone="paper" label="More perspectives">
          <SecHead
            eyebrow="Keep reading"
            title={<>More <em>perspectives.</em></>}
            aside={
              <Link href="/insights" className="sx-link sx-link--ink">
                All insights <ArrowIcon />
              </Link>
            }
          />
          <ul className="sx-cards sx-cards--two" data-stagger>
            {relatedArticles.map((rel) => (
              <li key={rel.slug} className="sx-card">
                <Link href={`/insights/${rel.slug}`} className="sx-article__link">
                  <span className="sx-article__media sx-article__media--small">
                    <Image
                      src={rel.coverImage || '/images/insights/ai-automation-roadmap.jpg'}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 100vw, 50vw"
                    />
                    <span className="sx-card__cat sx-mono">{rel.category}</span>
                  </span>
                  <span className="sx-article__meta sx-mono">
                    {rel.publishedAt} · {rel.readingTime}
                  </span>
                  <span className="sx-article__title sx-article__title--small">{rel.title}</span>
                  <span className="sx-card__excerpt">{rel.excerpt}</span>
                  <span className="sx-card__foot">
                    <span className="sx-card__tags">{rel.category}</span>
                    <span className="sx-card__read">
                      Read perspective <ArrowIcon diagonal />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Sec>
      )}
    </main>
  );
}
