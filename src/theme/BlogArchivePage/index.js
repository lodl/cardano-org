import React, { useMemo, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from "@docusaurus/theme-common";
import Layout from "@theme/Layout";
import SearchMetadata from "@theme/SearchMetadata";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import OpenGraphInfo from "@site/src/components/Layout/OpenGraphInfo";
import NewsCtaBanner from "@site/src/components/News/NewsCtaBanner";
import NewsHeroBokeh from "@site/src/components/News/NewsHeroBokeh";
import newsIndex from "@site/src/data/newsIndex.json";
import {
  CATEGORY_ORDER,
  getCategoryLabels,
} from "@site/src/utils/news/categories";
import {
  collectFilterOptions,
  filterNews,
  formatShortNewsDate,
} from "@site/src/utils/news/newsModel";
import styles from "./styles.module.css";

function ChevronIcon() {
  return (
    <svg
      className={styles.rowChevron}
      viewBox="0 0 14 14"
      width="13"
      height="13"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 3L9 7L5 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BlogArchivePage() {
  const { i18n } = useDocusaurusContext();
  const dateLocale =
    i18n.localeConfigs[i18n.currentLocale]?.htmlLang || i18n.currentLocale;
  const categoryLabels = getCategoryLabels();

  const title = translate({
    id: "theme.blog.archive.title",
    message: "Archive",
    description: "The page & hero title of the blog archive page",
  });
  const description = translate({
    id: "news.archive.metaDescription",
    message:
      "Chronological archive of all Cardano Newsroom articles, developer reports, research summaries, and governance updates.",
  });

  const filterOptions = useMemo(() => collectFilterOptions(newsIndex), []);

  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [query, setQuery] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const yearCounts = useMemo(() => {
    const basePosts = filterNews(newsIndex, {
      category: selectedCategory,
      query: query.trim(),
    });
    const map = new Map();
    for (const post of basePosts) {
      const y = (post.date || "").slice(0, 4);
      if (y) map.set(y, (map.get(y) || 0) + 1);
    }
    return { map, total: basePosts.length };
  }, [selectedCategory, query]);

  const filteredPosts = useMemo(
    () =>
      filterNews(newsIndex, {
        year: selectedYear,
        category: selectedCategory,
        query: query.trim(),
      }),
    [selectedYear, selectedCategory, query]
  );

  const groupedYears = useMemo(() => {
    const map = new Map();
    for (const post of filteredPosts) {
      const year = (post.date || "").slice(0, 4) || "Unknown";
      const list = map.get(year);
      if (list) list.push(post);
      else map.set(year, [post]);
    }
    return [...map.entries()].map(([year, posts]) => ({ year, posts }));
  }, [filteredPosts]);

  const sortedYearsAsc = useMemo(
    () => [...filterOptions.years].sort(),
    [filterOptions.years]
  );
  const firstYear = sortedYearsAsc[0] || "";
  const latestYear = sortedYearsAsc[sortedYearsAsc.length - 1] || "";
  const hasFilters = Boolean(selectedYear || selectedCategory || query.trim());
  const activeFilterCount =
    (selectedYear ? 1 : 0) +
    (selectedCategory ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const resetFilters = () => {
    setSelectedYear(null);
    setSelectedCategory(null);
    setQuery("");
  };

  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page?.blogArchivePage || "blog-archive-page"
      )}
    >
      <PageMetadata title={title} description={description} />
      <SearchMetadata tag="blog_archive" />
      <Layout>
        <OpenGraphInfo pageName="cardano-news" />
        <main className={styles.main}>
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

              <h1 className={styles.heroTitle}>
                <Translate id="news.archive.heading">Newsroom Archive</Translate>
              </h1>

              <p className={styles.heroDesc}>
                <Translate id="news.archive.deck">
                  Browse every dispatch, research summary, governance update,
                  and ecosystem milestone chronologically.
                </Translate>
              </p>

              <div className={styles.statsPill}>
                <span>
                  <Translate
                    id="news.masthead.countArticles"
                    values={{ count: filterOptions.totalCount }}
                  >
                    {"{count} Articles"}
                  </Translate>
                </span>
                {firstYear && latestYear && (
                  <>
                    <span className={styles.statsSep} aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {firstYear} - {latestYear}
                    </span>
                  </>
                )}
              </div>
            </BoundaryBox>
          </header>

          <section className={styles.directorySection}>
            <BoundaryBox>
              <div className={styles.mobileFilterBar}>
                <button
                  type="button"
                  className={styles.mobileFilterToggle}
                  aria-expanded={mobileFiltersOpen}
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 4h12M4 8h8M6 12h4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>
                    <Translate id="news.nav.filters">Filters</Translate>
                  </span>
                  {activeFilterCount > 0 && (
                    <span className={styles.mobileFilterCount}>
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              <div className={styles.directoryLayout}>
                <aside
                  className={clsx(
                    styles.filterSidebar,
                    mobileFiltersOpen && styles.filterSidebarOpen
                  )}
                  aria-label={translate({
                    id: "news.archive.yearGroupLabel",
                    message: "Filter archive by year",
                  })}
                >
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
                        id: "news.nav.searchPlaceholder",
                        message: "Filter stories...",
                      })}
                      aria-label={translate({
                        id: "news.filter.searchLabel",
                        message: "Filter news by title, topic, or source",
                      })}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        type="button"
                        className={styles.searchClear}
                        onClick={() => setQuery("")}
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

                  <div className={styles.filterGroup}>
                    <h2 className={styles.filterGroupTitle}>
                      <Translate id="news.filter.yearTitle">Year</Translate>
                    </h2>
                    <div
                      className={styles.radioList}
                      role="radiogroup"
                      aria-label={translate({
                        id: "news.archive.yearGroupLabel",
                        message: "Filter archive by year",
                      })}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={!selectedYear}
                        className={clsx(
                          styles.radioRow,
                          !selectedYear && styles.radioRowActive
                        )}
                        onClick={() => setSelectedYear(null)}
                      >
                        <span className={styles.radioDot} aria-hidden="true" />
                        <span className={styles.radioLabel}>
                          <Translate id="news.filter.allYears">
                            All years
                          </Translate>
                        </span>
                        <span className={styles.radioCount}>
                          {yearCounts.total}
                        </span>
                      </button>
                      {filterOptions.years.map((year) => {
                        const active = selectedYear === year;
                        return (
                          <button
                            key={year}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={clsx(
                              styles.radioRow,
                              active && styles.radioRowActive
                            )}
                            onClick={() =>
                              setSelectedYear(active ? null : year)
                            }
                          >
                            <span
                              className={styles.radioDot}
                              aria-hidden="true"
                            />
                            <span className={styles.radioLabel}>{year}</span>
                            <span className={styles.radioCount}>
                              {yearCounts.map.get(year) || 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.filterGroup}>
                    <h2 className={styles.filterGroupTitle}>
                      <Translate id="news.filter.categoryTitle">
                        Category
                      </Translate>
                    </h2>
                    <select
                      className={styles.select}
                      aria-label={translate({
                        id: "news.filter.categoryGroup",
                        message: "Filter by category",
                      })}
                      value={selectedCategory || ""}
                      onChange={(e) =>
                        setSelectedCategory(e.target.value || null)
                      }
                    >
                      <option value="">
                        {translate({
                          id: "news.archive.allCategoriesOption",
                          message: "All categories",
                        })}
                      </option>
                      {CATEGORY_ORDER.map((slug) => (
                        <option key={slug} value={slug}>
                          {categoryLabels[slug]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {hasFilters && (
                    <button
                      type="button"
                      className={styles.sidebarResetBtn}
                      onClick={resetFilters}
                    >
                      <Translate id="news.filter.reset">Clear filters</Translate>
                    </button>
                  )}
                </aside>

                <div className={styles.timelineCol}>
                  {groupedYears.length > 0 ? (
                    <div className={styles.yearSections}>
                      {groupedYears.map(({ year, posts }) => (
                        <section
                          key={year}
                          id={`archive-${year}`}
                          className={styles.yearSection}
                          aria-labelledby={`year-heading-${year}`}
                        >
                          <div className={styles.yearHeader}>
                            <h2
                              id={`year-heading-${year}`}
                              className={styles.yearHeading}
                            >
                              {year}
                            </h2>
                            <span className={styles.yearTotalMeta}>
                              <Translate
                                id="news.tag.postCount"
                                values={{ count: posts.length }}
                              >
                                {"{count} stories"}
                              </Translate>
                            </span>
                          </div>

                          <div className={styles.yearCard}>
                            {posts.map((post) => {
                              const primaryCategory = post.tags?.[0];
                              const categoryLabel = primaryCategory
                                ? categoryLabels[primaryCategory]
                                : null;
                              const sourceLabel =
                                post.externalHost ||
                                post.authors?.[0]?.name ||
                                null;

                              return (
                                <Link
                                  key={post.slug}
                                  to={post.permalink}
                                  className={styles.archiveRow}
                                >
                                  <time
                                    className={styles.rowDate}
                                    dateTime={post.date}
                                  >
                                    {formatShortNewsDate(post.date, dateLocale)}
                                  </time>

                                  <div className={styles.rowBadges}>
                                    {categoryLabel && (
                                      <span className={styles.catPill}>
                                        {categoryLabel}
                                      </span>
                                    )}
                                    {post.youtubeId && (
                                      <span className={styles.videoTag}>
                                        {translate({
                                          id: "news.card.video",
                                          message: "Video",
                                        })}
                                      </span>
                                    )}
                                  </div>

                                  <span className={styles.rowTitle}>
                                    {post.title}
                                  </span>

                                  <span className={styles.rowMeta}>
                                    {sourceLabel && (
                                      <span className={styles.rowSource}>
                                        {sourceLabel}
                                      </span>
                                    )}
                                    <ChevronIcon />
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.emptyState}>
                      <h2 className={styles.emptyTitle}>
                        <Translate id="news.empty.title">
                          No matching stories found
                        </Translate>
                      </h2>
                      <p className={styles.emptyDesc}>
                        <Translate id="news.archive.emptyDescription">
                          Try clearing the year, category, or search filter to
                          view more entries.
                        </Translate>
                      </p>
                      {hasFilters && (
                        <button
                          type="button"
                          className="button button--primary button--lg"
                          onClick={resetFilters}
                        >
                          <Translate id="news.filter.resetAll">
                            Clear all filters
                          </Translate>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </BoundaryBox>
          </section>

          <NewsCtaBanner />
        </main>
      </Layout>
    </HtmlClassNameProvider>
  );
}
