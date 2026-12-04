import React from "react";
import clsx from "clsx";
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import Translate, { translate } from "@docusaurus/Translate";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import OpenGraphInfo from "@site/src/components/Layout/OpenGraphInfo";
import NewsCtaBanner from "@site/src/components/News/NewsCtaBanner";
import RelatedNews from "@site/src/components/News/RelatedNews";
import newsIndex from "@site/src/data/newsIndex.json";
import { getCategoryLabels } from "@site/src/utils/news/categories";
import useCopyToClipboard from "@site/src/utils/useCopyToClipboard";
import styles from "./styles.module.css";

function normalizeNewsPath(pathname) {
  return pathname
    .replace(/^\/(?:ja|de|es|vi)(?=\/)/, "")
    .replace(/\/$/, "");
}

export default function BlogLayout(props) {
  const { toc, children, ...layoutProps } = props;
  const { pathname } = useLocation();
  const [copied, copyLink] = useCopyToClipboard({ resetAfter: 1800 });

  const normalizedPath = normalizeNewsPath(pathname);
  const currentPost = newsIndex.find(
    (item) => item.permalink.replace(/\/$/, "") === normalizedPath
  );
  const categoryLabels = getCategoryLabels();
  const primaryCategory = currentPost?.tags?.[0];
  const primaryCategoryLabel = primaryCategory
    ? categoryLabels[primaryCategory]
    : null;
  const hasToc = Boolean(toc);

  const formatOrSource = currentPost?.youtubeId
    ? translate({ id: "news.card.video", message: "Video" })
    : currentPost?.externalHost || null;

  const handleCopy = () => {
    if (!ExecutionEnvironment.canUseDOM) return;
    copyLink(window.location.href);
  };

  return (
    <Layout {...layoutProps}>
      {/* Blog posts set og:type "article" through the theme, so leave it out here */}
      <OpenGraphInfo pageName="cardano-news" type={null} />

      <div className={styles.newsPage}>
        <header className={styles.topBar}>
          <BoundaryBox className={styles.topBarInner}>
            <nav
              className={styles.breadcrumbNav}
              aria-label={translate({
                id: "news.article.breadcrumbLabel",
                message: "Newsroom navigation",
              })}
            >
              <Link to="/news" className={styles.crumbPill}>
                <svg
                  viewBox="0 0 16 16"
                  width="13"
                  height="13"
                  aria-hidden="true"
                >
                  <path
                    d="M10 3.5L5.5 8L10 12.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <Translate id="news.article.backToNews">
                  Cardano Newsroom
                </Translate>
              </Link>

              {primaryCategory && primaryCategoryLabel && (
                <>
                  <span className={styles.crumbSep} aria-hidden="true">
                    /
                  </span>
                  <Link
                    to={`/news/tags/${primaryCategory}`}
                    className={styles.crumbCategory}
                  >
                    {primaryCategoryLabel}
                  </Link>
                </>
              )}
            </nav>

            <div className={styles.topUtils}>
              {formatOrSource && (
                <span className={styles.sourceBadge}>{formatOrSource}</span>
              )}

              {currentPost && (
                <button
                  type="button"
                  className={clsx(
                    styles.copyBtn,
                    copied && styles.copyBtnDone
                  )}
                  onClick={handleCopy}
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="13"
                    height="13"
                    fill="none"
                    aria-hidden="true"
                  >
                    {copied ? (
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <>
                        <rect
                          x="5.5"
                          y="5.5"
                          width="8"
                          height="8"
                          rx="1.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                        <path
                          d="M10.5 5.5V3.5C10.5 2.67 9.83 2 9 2H3.5C2.67 2 2 2.67 2 3.5V9C2 9.83 2.67 10.5 3.5 10.5H5.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                      </>
                    )}
                  </svg>
                  <span>
                    {copied
                      ? translate({
                          id: "news.article.copied",
                          message: "Copied",
                        })
                      : translate({
                          id: "news.article.copyLink",
                          message: "Copy link",
                        })}
                  </span>
                </button>
              )}

              <Link to="/news/tags" className={styles.barLink}>
                <Translate id="news.article.allCategories">
                  All Categories
                </Translate>
              </Link>
              <Link to="/news/archive" className={styles.barLink}>
                <Translate id="news.article.archive">Archive</Translate>
              </Link>
            </div>
          </BoundaryBox>
        </header>

        <BoundaryBox className={styles.contentWrap}>
          <div
            className={clsx(
              styles.readingGrid,
              hasToc && styles.readingGridToc
            )}
          >
            <main
              className={clsx(
                styles.articleBody,
                !currentPost && styles.listCard
              )}
              itemScope
              itemType="https://schema.org/Blog"
            >
              {children}
            </main>
            {hasToc && <aside className={styles.tocCol}>{toc}</aside>}
          </div>

          {currentPost && (
            <RelatedNews
              currentSlug={currentPost.slug}
              tags={currentPost.tags}
            />
          )}
        </BoundaryBox>

        <NewsCtaBanner />
      </div>
    </Layout>
  );
}
