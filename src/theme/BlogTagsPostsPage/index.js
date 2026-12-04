import React, { useMemo, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from "@docusaurus/theme-common";
import { useBlogTagsPostsPageTitle } from "@docusaurus/theme-common/internal";
import Layout from "@theme/Layout";
import SearchMetadata from "@theme/SearchMetadata";
import Unlisted from "@theme/ContentVisibility/Unlisted";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import Grid from "@site/src/components/Layout/Grid";
import OpenGraphInfo from "@site/src/components/Layout/OpenGraphInfo";
import NewsCard from "@site/src/components/News/NewsCard";
import NewsCtaBanner from "@site/src/components/News/NewsCtaBanner";
import NewsHeroBokeh from "@site/src/components/News/NewsHeroBokeh";
import newsIndex from "@site/src/data/newsIndex.json";
import {
  getCategoryDescriptions,
  getCategoryLabels,
} from "@site/src/utils/news/categories";
import {
  filterNews,
  isRoutineSeries,
  selectLeadStory,
} from "@site/src/utils/news/newsModel";
import styles from "./styles.module.css";

const PAGE_SIZE = 12;
const NAV_CATEGORY_ORDER = [
  "ecosystem",
  "development",
  "governance",
  "community",
  "research",
  "education",
  "events",
];

function BlogTagsPostsPageMetadata({ tag }) {
  const title = useBlogTagsPostsPageTitle(tag);
  return (
    <>
      <PageMetadata title={title} description={tag.description} />
      <SearchMetadata tag="blog_tags_posts" />
    </>
  );
}

export default function BlogTagsPostsPage(props) {
  const { tag, listMetadata } = props;
  const tagKey = (tag.permalink || "").replace(/\/$/, "").split("/").pop();
  const categoryLabels = getCategoryLabels();
  const categoryDescriptions = getCategoryDescriptions();

  const label = categoryLabels[tagKey] || tag.label;
  const description = categoryDescriptions[tagKey] || tag.description;

  const pageNumber = listMetadata?.page || 1;
  const allCategoryPosts = useMemo(
    () => filterNews(newsIndex, { category: tagKey }),
    [tagKey]
  );

  const hasMixedScope = useMemo(
    () =>
      allCategoryPosts.some((p) => isRoutineSeries(p)) &&
      allCategoryPosts.some((p) => !isRoutineSeries(p)),
    [allCategoryPosts]
  );

  const defaultScope = pageNumber > 1 || !hasMixedScope ? "all" : "editorial";
  const [scopeState, setScopeState] = useState({
    key: tagKey,
    scope: defaultScope,
  });
  const activeScope = !hasMixedScope
    ? "all"
    : scopeState.key === tagKey
      ? scopeState.scope
      : defaultScope;

  const [queryState, setQueryState] = useState({ key: tagKey, query: "" });
  const query = queryState.key === tagKey ? queryState.query : "";
  const trimmedQuery = query.trim();

  const filteredPosts = useMemo(
    () =>
      filterNews(newsIndex, {
        category: tagKey,
        scope: activeScope,
        query: trimmedQuery,
      }),
    [tagKey, activeScope, trimmedQuery]
  );

  const hasLead =
    pageNumber === 1 && !trimmedQuery && filteredPosts.length >= 2;
  const leadPost = useMemo(
    () => (hasLead ? selectLeadStory(filteredPosts) : null),
    [hasLead, filteredPosts]
  );
  const restPosts = useMemo(
    () =>
      leadPost
        ? filteredPosts.filter((p) => p.slug !== leadPost.slug)
        : filteredPosts,
    [filteredPosts, leadPost]
  );

  const initialCount = Math.max(1, pageNumber) * PAGE_SIZE;
  const stateKey = `${tagKey}:${activeScope}:${trimmedQuery}`;
  const [pagination, setPagination] = useState({
    key: stateKey,
    count: initialCount,
  });
  const visibleCount =
    pagination.key === stateKey ? pagination.count : initialCount;
  const visibleRest = restPosts.slice(0, visibleCount);
  const canLoadMore = visibleCount < restPosts.length;
  const totalShown = (leadPost ? 1 : 0) + visibleRest.length;

  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogTagPostListPage
      )}
    >
      <BlogTagsPostsPageMetadata tag={tag} />
      <Layout>
        <OpenGraphInfo pageName="cardano-news" />
        <main className={styles.main}>
          {tag.unlisted && <Unlisted />}

          <header className={styles.hero}>
            <NewsHeroBokeh />
            <BoundaryBox className={styles.heroInner}>
              <nav
                className={styles.breadcrumb}
                aria-label={translate({
                  id: "news.tag.breadcrumbLabel",
                  message: "News breadcrumb",
                })}
              >
                <Link to="/news" className={styles.breadcrumbLink}>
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
                  <Translate id="news.tag.allNewsLink">
                    Cardano Newsroom
                  </Translate>
                </Link>
              </nav>

              <div className={styles.heroHeadingRow}>
                <h1 className={styles.heroTitle}>{label}</h1>
                <span className={styles.countPill}>
                  <Translate
                    id="news.tag.postCount"
                    values={{ count: allCategoryPosts.length }}
                  >
                    {"{count} stories"}
                  </Translate>
                </span>
              </div>

              {description && <p className={styles.heroDesc}>{description}</p>}
            </BoundaryBox>
          </header>

          <div className={styles.navStrip}>
            <BoundaryBox>
              <div className={styles.navRow}>
                <nav
                  className={styles.tabGroup}
                  aria-label={translate({
                    id: "news.tag.categoriesNavLabel",
                    message: "News categories",
                  })}
                >
                  <Link to="/news" className={styles.navTab}>
                    <Translate id="news.tag.allCategoriesPill">All</Translate>
                  </Link>
                  {NAV_CATEGORY_ORDER.map((slug) => {
                    const active = slug === tagKey;
                    return (
                      <Link
                        key={slug}
                        to={`/news/tags/${slug}`}
                        className={clsx(
                          styles.navTab,
                          active && styles.navTabActive
                        )}
                        aria-current={active ? "page" : undefined}
                      >
                        {categoryLabels[slug]}
                      </Link>
                    );
                  })}
                </nav>

                <div className={styles.navTools}>
                  {hasMixedScope && (
                    <div
                      className={styles.segmented}
                      role="group"
                      aria-label={translate({
                        id: "news.stories.scopeToggleLabel",
                        message: "Story selection",
                      })}
                    >
                      <button
                        type="button"
                        className={clsx(
                          styles.segBtn,
                          activeScope === "editorial" && styles.segBtnActive
                        )}
                        aria-pressed={activeScope === "editorial"}
                        onClick={() =>
                          setScopeState({ key: tagKey, scope: "editorial" })
                        }
                      >
                        <Translate id="news.stories.scopeEditorial">
                          Feature Stories
                        </Translate>
                      </button>
                      <button
                        type="button"
                        className={clsx(
                          styles.segBtn,
                          activeScope === "all" && styles.segBtnActive
                        )}
                        aria-pressed={activeScope === "all"}
                        onClick={() =>
                          setScopeState({ key: tagKey, scope: "all" })
                        }
                      >
                        <Translate id="news.tag.scopeAll">All</Translate>
                      </button>
                    </div>
                  )}

                  <div className={styles.searchWrap}>
                    <svg
                      className={styles.searchIcon}
                      viewBox="0 0 20 20"
                      width="15"
                      height="15"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="9"
                        cy="9"
                        r="6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M13.5 13.5L17 17"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="search"
                      className={styles.searchInput}
                      placeholder={translate({
                        id: "news.tag.filterPlaceholder",
                        message: "Filter topic...",
                      })}
                      aria-label={translate({
                        id: "news.tag.filterLabel",
                        message: "Filter stories in this topic",
                      })}
                      value={query}
                      onChange={(e) =>
                        setQueryState({ key: tagKey, query: e.target.value })
                      }
                    />
                    {query && (
                      <button
                        type="button"
                        className={styles.searchClear}
                        onClick={() => setQueryState({ key: tagKey, query: "" })}
                        aria-label={translate({
                          id: "news.filter.clearSearch",
                          message: "Clear news filter",
                        })}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          width="13"
                          height="13"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 4L12 12M12 4L4 12"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </BoundaryBox>
          </div>

          <section className={styles.listSection}>
            <BoundaryBox>
              {leadPost && (
                <div className={styles.leadWrap}>
                  <NewsCard post={leadPost} variant="lead" headingLevel={2} />
                </div>
              )}

              {filteredPosts.length > 0 ? (
                <>
                  <Grid
                    minItemWidth="340px"
                    gap="var(--site-space-md)"
                    className={styles.cardsGrid}
                  >
                    {visibleRest.map((post) => (
                      <NewsCard
                        key={post.slug}
                        post={post}
                        variant="grid"
                        headingLevel={leadPost ? 3 : 2}
                      />
                    ))}
                  </Grid>

                  <div className={styles.loadMoreBar}>
                    {canLoadMore && (
                      <button
                        type="button"
                        className={clsx(
                          "button button--primary button--lg",
                          styles.loadMoreBtn
                        )}
                        onClick={() =>
                          setPagination({
                            key: stateKey,
                            count: visibleCount + PAGE_SIZE,
                          })
                        }
                      >
                        <Translate id="news.list.loadMore">
                          Load more articles
                        </Translate>
                      </button>
                    )}
                    <p className={styles.progressNote}>
                      <Translate
                        id="news.tag.progressNote"
                        values={{
                          shown: totalShown,
                          total: filteredPosts.length,
                        }}
                      >
                        {"Showing {shown} of {total} stories"}
                      </Translate>
                    </p>
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  <h2 className={styles.emptyTitle}>
                    <Translate id="news.empty.title">
                      No matching stories found
                    </Translate>
                  </h2>
                  <p className={styles.emptyDesc}>
                    <Translate id="news.tag.emptyDescription">
                      Clear your topic filter or switch to all stories in this
                      category.
                    </Translate>
                  </p>
                  <button
                    type="button"
                    className="button button--primary button--lg"
                    onClick={() => {
                      setQueryState({ key: tagKey, query: "" });
                      setScopeState({ key: tagKey, scope: "all" });
                    }}
                  >
                    <Translate id="news.filter.resetAll">
                      Clear all filters
                    </Translate>
                  </button>
                </div>
              )}
            </BoundaryBox>
          </section>

          <NewsCtaBanner />
        </main>
      </Layout>
    </HtmlClassNameProvider>
  );
}
