import React, { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import Link from "@docusaurus/Link";
import { useBaseUrlUtils } from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import Grid from "@site/src/components/Layout/Grid";
import NewsCard from "@site/src/components/News/NewsCard";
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
  formatNewsDate,
  formatShortNewsDate,
  selectEditorialShowcase,
  selectLatestVideos,
  selectRecurringSeriesHistory,
} from "@site/src/utils/news/newsModel";
import styles from "./styles.module.css";

const EDITORIAL_INITIAL_COUNT = 6;
const EDITORIAL_STEP = 8;
const FILTERED_PAGE_SIZE = 12;

const NAV_CATEGORY_ORDER = [
  "ecosystem",
  "development",
  "governance",
  "community",
  "research",
  "education",
  "events",
];

const VALID_CATEGORIES = new Set(CATEGORY_ORDER);
const VALID_FORMATS = new Set(["all", "article", "video"]);
const VALID_SCOPES = new Set(["all", "editorial", "briefings"]);

function readFiltersFromUrl() {
  const defaults = {
    category: null,
    author: null,
    format: "all",
    year: null,
    scope: "all",
    query: "",
  };
  if (!ExecutionEnvironment.canUseDOM) return defaults;

  const params = new URLSearchParams(window.location.search);
  const rawCategory = params.get("category");
  const rawSource = params.get("source");
  const rawFormat = params.get("format");
  const rawYear = params.get("year");
  const rawScope = params.get("scope");
  const rawQuery = params.get("q");

  return {
    category:
      rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : null,
    author: rawSource || null,
    format: rawFormat && VALID_FORMATS.has(rawFormat) ? rawFormat : "all",
    year: rawYear && /^\d{4}$/.test(rawYear) ? rawYear : null,
    scope: rawScope && VALID_SCOPES.has(rawScope) ? rawScope : "all",
    query: rawQuery || "",
  };
}

function scrollToStories() {
  if (!ExecutionEnvironment.canUseDOM) return;
  const el = document.getElementById("stories");
  if (!el) return;
  const reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function ChevronDown({ open }) {
  return (
    <svg
      className={clsx(styles.accordionChevron, open && styles.accordionChevronOpen)}
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cardano News directory rendered on /news and /news/page/N.
 *
 * @param {object} props
 * @param {number} [props.initialPage=1] Initial page number from route metadata.
 */
export default function NewsHub({ initialPage = 1 }) {
  const { withBaseUrl } = useBaseUrlUtils();
  const { i18n } = useDocusaurusContext();
  const dateLocale =
    i18n.localeConfigs[i18n.currentLocale]?.htmlLang || i18n.currentLocale;

  const categoryLabels = getCategoryLabels();
  const [filters, setFilters] = useState(() => readFiltersFromUrl());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    format: true,
    source: false,
    year: false,
  });
  const [landingScope, setLandingScope] = useState(() =>
    initialPage > 1 ? "all" : "editorial"
  );
  const [viewMode, setViewMode] = useState("grid");
  const [visibleCount, setVisibleCount] = useState(() =>
    initialPage > 1
      ? initialPage * FILTERED_PAGE_SIZE
      : EDITORIAL_INITIAL_COUNT
  );

  // Sync active filters to URL query string without creating history entries.
  useEffect(() => {
    if (!ExecutionEnvironment.canUseDOM) return;
    const url = new URL(window.location.href);
    const setOrDelete = (key, val) => {
      if (val) url.searchParams.set(key, val);
      else url.searchParams.delete(key);
    };
    setOrDelete("category", filters.category);
    setOrDelete("source", filters.author);
    setOrDelete("format", filters.format !== "all" ? filters.format : null);
    setOrDelete("year", filters.year);
    setOrDelete("scope", filters.scope !== "all" ? filters.scope : null);
    setOrDelete("q", filters.query.trim() || null);

    const next = url.toString();
    if (next !== window.location.href) {
      window.history.replaceState(null, "", next);
    }
  }, [filters]);

  const hasActiveFilters = Boolean(
    filters.category ||
      filters.author ||
      filters.format !== "all" ||
      filters.year ||
      filters.scope !== "all" ||
      filters.query.trim()
  );

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.author ? 1 : 0) +
    (filters.format !== "all" ? 1 : 0) +
    (filters.year ? 1 : 0) +
    (filters.scope !== "all" ? 1 : 0) +
    (filters.query.trim() ? 1 : 0);

  const updateFilters = (patch) => {
    const next = { ...filters, ...patch };
    const nextActive = Boolean(
      next.category ||
        next.author ||
        next.format !== "all" ||
        next.year ||
        next.scope !== "all" ||
        next.query.trim()
    );
    setFilters(next);
    setVisibleCount(
      nextActive ? FILTERED_PAGE_SIZE : EDITORIAL_INITIAL_COUNT
    );
  };

  const resetFilters = () => {
    setFilters({
      category: null,
      author: null,
      format: "all",
      year: null,
      scope: "all",
      query: "",
    });
    setVisibleCount(EDITORIAL_INITIAL_COUNT);
  };

  const toggleGroup = (groupKey) => {
    setOpenGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const showcase = useMemo(() => selectEditorialShowcase(newsIndex), []);
  const recurringSeries = useMemo(
    () => selectRecurringSeriesHistory(newsIndex, 3),
    []
  );
  const latestVideos = useMemo(() => selectLatestVideos(newsIndex, 3), []);
  const filterOptions = useMemo(() => collectFilterOptions(newsIndex), []);

  const showcaseSlugs = useMemo(() => {
    const set = new Set();
    if (showcase.lead) set.add(showcase.lead.slug);
    for (const item of showcase.spotlights) set.add(item.slug);
    return set;
  }, [showcase]);

  // Live category counts matching all non-category filters so sidebar numbers
  // stay accurate while narrowing down by search, format, source, or year.
  const categoryLiveCounts = useMemo(() => {
    const baseScope = hasActiveFilters ? filters.scope : landingScope;
    const basePosts = filterNews(newsIndex, {
      author: filters.author,
      format: filters.format,
      year: filters.year,
      scope: baseScope,
      query: filters.query,
    }).filter((post) => hasActiveFilters || !showcaseSlugs.has(post.slug));

    const counts = { all: basePosts.length };
    for (const slug of NAV_CATEGORY_ORDER) {
      counts[slug] = 0;
    }
    for (const post of basePosts) {
      for (const tag of post.tags || []) {
        if (counts[tag] !== undefined) counts[tag] += 1;
      }
    }
    return counts;
  }, [
    filters.author,
    filters.format,
    filters.year,
    filters.scope,
    filters.query,
    hasActiveFilters,
    landingScope,
    showcaseSlugs,
  ]);

  const filteredPosts = useMemo(() => {
    if (hasActiveFilters) {
      return filterNews(newsIndex, filters);
    }
    return filterNews(newsIndex, { scope: landingScope }).filter(
      (post) => !showcaseSlugs.has(post.slug)
    );
  }, [filters, hasActiveFilters, landingScope, showcaseSlugs]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const canLoadMore = visibleCount < filteredPosts.length;
  const trimmedQuery = filters.query.trim();
  const latestDate = newsIndex[0]?.date
    ? formatNewsDate(newsIndex[0].date, dateLocale)
    : null;

  const seriesLabels = {
    "weekly-dev": translate({
      id: "news.pulse.weeklyDev",
      message: "Weekly Development Report",
    }),
    "community-digest": translate({
      id: "news.pulse.communityDigest",
      message: "Community Digest",
    }),
    "intersect-update": translate({
      id: "news.pulse.intersectUpdate",
      message: "Intersect Weekly Update",
    }),
  };

  const authorLookup = useMemo(() => {
    const map = new Map();
    for (const item of filterOptions.authors) {
      map.set(item.key, item.name);
    }
    return map;
  }, [filterOptions.authors]);

  const activeChips = [];
  if (filters.category) {
    activeChips.push({
      id: "category",
      label: categoryLabels[filters.category] || filters.category,
      onRemove: () => updateFilters({ category: null }),
    });
  }
  if (filters.scope !== "all") {
    activeChips.push({
      id: "scope",
      label:
        filters.scope === "editorial"
          ? translate({
              id: "news.filter.typeEditorial",
              message: "Feature Stories",
            })
          : translate({
              id: "news.filter.typeBriefings",
              message: "Weekly Briefings",
            }),
      onRemove: () => updateFilters({ scope: "all" }),
    });
  }
  if (filters.format === "video") {
    activeChips.push({
      id: "format",
      label: translate({ id: "news.card.video", message: "Video" }),
      onRemove: () => updateFilters({ format: "all" }),
    });
  }
  if (filters.author) {
    activeChips.push({
      id: "author",
      label: authorLookup.get(filters.author) || filters.author,
      onRemove: () => updateFilters({ author: null }),
    });
  }
  if (filters.year) {
    activeChips.push({
      id: "year",
      label: filters.year,
      onRemove: () => updateFilters({ year: null }),
    });
  }
  if (trimmedQuery) {
    activeChips.push({
      id: "query",
      label: `"${trimmedQuery}"`,
      onRemove: () => updateFilters({ query: "" }),
    });
  }

  const activeHeroScope =
    filters.scope !== "all" ? filters.scope : landingScope;

  const handleHeroScope = (nextScope) => {
    if (nextScope === "briefings") {
      updateFilters({ scope: "briefings", format: "all" });
      scrollToStories();
      return;
    }
    setLandingScope(nextScope);
    if (filters.scope !== "all") {
      updateFilters({ scope: "all" });
    } else if (!hasActiveFilters) {
      setVisibleCount(
        nextScope === "all" ? FILTERED_PAGE_SIZE : EDITORIAL_INITIAL_COUNT
      );
    }
  };

  const stepSize =
    hasActiveFilters || viewMode === "row" ? FILTERED_PAGE_SIZE : EDITORIAL_STEP;

  return (
    <main className={styles.main}>
      {/* -------------------------------------------- BAND 1: BOKEH HERO */}
      <header className={styles.hero}>
        <NewsHeroBokeh />
        <BoundaryBox className={styles.heroInner}>
          <div className={styles.heroTop}>
            <h1 className={styles.heroTitle}>
              <Translate id="news.masthead.title">
                Cardano News
              </Translate>
            </h1>
            <p className={styles.heroDeck}>
              <Translate id="news.masthead.deck">
                Protocol breakthroughs, governance milestones, community
                digests, and ecosystem adoption from across the network.
              </Translate>
            </p>
          </div>

          <div className={styles.heroBottom}>
            <div className={styles.heroSwitcherCol}>
              <div
                className={styles.heroSwitcher}
                role="group"
                aria-label={translate({
                  id: "news.stories.scopeToggleLabel",
                  message: "Story selection",
                })}
              >
                <button
                  type="button"
                  className={clsx(
                    styles.switcherBtn,
                    activeHeroScope === "all" && styles.switcherBtnActive
                  )}
                  aria-pressed={activeHeroScope === "all"}
                  onClick={() => handleHeroScope("all")}
                >
                  <Translate id="news.stories.scopeAll">
                    All Dispatches
                  </Translate>
                </button>
                <button
                  type="button"
                  className={clsx(
                    styles.switcherBtn,
                    activeHeroScope === "editorial" && styles.switcherBtnActive
                  )}
                  aria-pressed={activeHeroScope === "editorial"}
                  onClick={() => handleHeroScope("editorial")}
                >
                  <Translate id="news.stories.scopeEditorial">
                    Feature Stories
                  </Translate>
                </button>
                <button
                  type="button"
                  className={clsx(
                    styles.switcherBtn,
                    activeHeroScope === "briefings" && styles.switcherBtnActive
                  )}
                  aria-pressed={activeHeroScope === "briefings"}
                  onClick={() => handleHeroScope("briefings")}
                >
                  <Translate id="news.filter.typeBriefings">
                    Weekly Briefings
                  </Translate>
                </button>
              </div>

              <p className={styles.heroMeta}>
                <span>
                  <Translate
                    id="news.masthead.countArticles"
                    values={{ count: filterOptions.totalCount }}
                  >
                    {"{count} Articles"}
                  </Translate>
                </span>
                {latestDate && (
                  <>
                    <span className={styles.heroMetaSep} aria-hidden="true">
                      ·
                    </span>
                    <span>
                      <Translate
                        id="news.masthead.updated"
                        values={{ date: latestDate }}
                      >
                        {"Updated {date}"}
                      </Translate>
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className={styles.heroActions}>
              <Link
                className={styles.heroBtnPrimary}
                to="/docs/get-involved/create-a-news-article"
              >
                <Translate id="news.hero.linkSubmit">Submit a Story</Translate>
              </Link>
              <Link className={styles.heroBtnOutline} to="/newsletter">
                <Translate id="news.hero.linkNewsletter">Newsletter</Translate>
              </Link>
              <a
                className={styles.heroBtnOutline}
                href={withBaseUrl("/news/rss.xml")}
              >
                <Translate id="news.hero.linkRssShort">RSS</Translate>
              </a>
            </div>
          </div>
        </BoundaryBox>
      </header>

      {/* -------------------------------------------- BAND 2: FRONT PAGE */}
      {!hasActiveFilters && showcase.lead && (
        <section
          className={styles.showcaseSection}
          aria-label={translate({
            id: "news.showcase.ariaLabel",
            message: "Featured stories",
          })}
        >
          <BoundaryBox>
            <NewsCard post={showcase.lead} variant="lead" headingLevel={2} />

            {showcase.spotlights.length > 0 && (
              <div className={styles.spotlightSplit}>
                {showcase.spotlights.map((post) => (
                  <NewsCard
                    key={post.slug}
                    post={post}
                    variant="spotlight"
                    headingLevel={3}
                  />
                ))}
              </div>
            )}
          </BoundaryBox>
        </section>
      )}

      {/* -------------------------------------------- BAND 3: DIRECTORY + FEED */}
      <section
        id="stories"
        className={styles.directorySection}
        aria-labelledby="stories-heading"
      >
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
            {/* Sticky Left Filter Sidebar */}
            <aside
              className={clsx(
                styles.filterSidebar,
                mobileFiltersOpen && styles.filterSidebarOpen
              )}
              aria-label={translate({
                id: "news.filter.sidebarLabel",
                message: "Filter news stories",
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
                    message: "Search stories...",
                  })}
                  aria-label={translate({
                    id: "news.filter.searchLabel",
                    message: "Filter news by title, topic, or source",
                  })}
                  value={filters.query}
                  onChange={(e) => updateFilters({ query: e.target.value })}
                />
                {filters.query && (
                  <button
                    type="button"
                    className={styles.searchClear}
                    onClick={() => updateFilters({ query: "" })}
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
                  <Translate id="news.filter.categoryTitle">Category</Translate>
                </h2>
                <div
                  className={styles.radioList}
                  role="radiogroup"
                  aria-label={translate({
                    id: "news.filter.categoryGroup",
                    message: "Filter by category",
                  })}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!filters.category}
                    className={clsx(
                      styles.radioRow,
                      !filters.category && styles.radioRowActive
                    )}
                    onClick={() => updateFilters({ category: null })}
                  >
                    <span className={styles.radioDot} aria-hidden="true" />
                    <span className={styles.radioLabel}>
                      <Translate id="news.filter.allCategories">All</Translate>
                    </span>
                    <span className={styles.radioCount}>
                      {categoryLiveCounts.all}
                    </span>
                  </button>

                  {NAV_CATEGORY_ORDER.map((slug) => {
                    const active = filters.category === slug;
                    return (
                      <button
                        key={slug}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={clsx(
                          styles.radioRow,
                          active && styles.radioRowActive
                        )}
                        onClick={() =>
                          updateFilters({ category: active ? null : slug })
                        }
                      >
                        <span className={styles.radioDot} aria-hidden="true" />
                        <span className={styles.radioLabel}>
                          {categoryLabels[slug]}
                        </span>
                        <span className={styles.radioCount}>
                          {categoryLiveCounts[slug]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.accordionGroup}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={openGroups.format}
                  onClick={() => toggleGroup("format")}
                >
                  <span>
                    <Translate id="news.filter.formatTitle">Format</Translate>
                  </span>
                  <ChevronDown open={openGroups.format} />
                </button>
                {openGroups.format && (
                  <div className={styles.accordionBody}>
                    <button
                      type="button"
                      className={clsx(
                        styles.radioRow,
                        filters.format === "all" && styles.radioRowActive
                      )}
                      aria-pressed={filters.format === "all"}
                      onClick={() => updateFilters({ format: "all" })}
                    >
                      <span className={styles.radioDot} aria-hidden="true" />
                      <span className={styles.radioLabel}>
                        <Translate id="news.filter.typeAll">All types</Translate>
                      </span>
                      <span className={styles.radioCount}>
                        {filterOptions.totalCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={clsx(
                        styles.radioRow,
                        filters.format === "video" && styles.radioRowActive
                      )}
                      aria-pressed={filters.format === "video"}
                      onClick={() =>
                        updateFilters({
                          format:
                            filters.format === "video" ? "all" : "video",
                        })
                      }
                    >
                      <span className={styles.radioDot} aria-hidden="true" />
                      <span className={styles.radioLabel}>
                        <Translate id="news.card.video">Video</Translate>
                      </span>
                      <span className={styles.radioCount}>
                        {filterOptions.videoCount}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.accordionGroup}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={openGroups.source}
                  onClick={() => toggleGroup("source")}
                >
                  <span>
                    <Translate id="news.filter.sourceTitle">Source</Translate>
                  </span>
                  <ChevronDown open={openGroups.source} />
                </button>
                {openGroups.source && (
                  <div className={styles.accordionBody}>
                    <select
                      className={styles.select}
                      aria-label={translate({
                        id: "news.filter.sourceLabel",
                        message: "Filter by source",
                      })}
                      value={filters.author || ""}
                      onChange={(e) =>
                        updateFilters({ author: e.target.value || null })
                      }
                    >
                      <option value="">
                        {translate({
                          id: "news.filter.allSources",
                          message: "All sources",
                        })}
                      </option>
                      {filterOptions.authors.map((author) => (
                        <option key={author.key} value={author.key}>
                          {author.name} ({author.count})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className={styles.accordionGroup}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={openGroups.year}
                  onClick={() => toggleGroup("year")}
                >
                  <span>
                    <Translate id="news.filter.yearTitle">Year</Translate>
                  </span>
                  <ChevronDown open={openGroups.year} />
                </button>
                {openGroups.year && (
                  <div className={styles.accordionBody}>
                    <select
                      className={styles.select}
                      aria-label={translate({
                        id: "news.filter.yearLabel",
                        message: "Filter by year",
                      })}
                      value={filters.year || ""}
                      onChange={(e) =>
                        updateFilters({ year: e.target.value || null })
                      }
                    >
                      <option value="">
                        {translate({
                          id: "news.filter.allYears",
                          message: "All years",
                        })}
                      </option>
                      {filterOptions.years.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className={styles.sidebarResetBtn}
                  onClick={resetFilters}
                >
                  <Translate id="news.filter.reset">Clear filters</Translate>
                </button>
              )}
            </aside>

            {/* Right Story Feed Column */}
            <div className={styles.feedCol}>
              <div className={styles.feedHeader}>
                <div className={styles.feedHeadingWrap}>
                  <h2 id="stories-heading" className={styles.sectionHeading}>
                    {hasActiveFilters ? (
                      <Translate id="news.stories.filteredHeading">
                        Matching Stories
                      </Translate>
                    ) : (
                      <Translate id="news.stories.latestHeading">
                        Latest Stories
                      </Translate>
                    )}
                  </h2>
                  <span className={styles.countMeta} aria-live="polite">
                    <Translate
                      id="news.tag.postCount"
                      values={{ count: filteredPosts.length }}
                    >
                      {"{count} stories"}
                    </Translate>
                  </span>
                </div>

                <div className={styles.feedTools}>
                  <div className={styles.quickNavLinks}>
                    <Link to="/news/tags" className={styles.inlineNavLink}>
                      <Translate id="news.article.allCategories">
                        All Categories
                      </Translate>
                    </Link>
                    <Link to="/news/archive" className={styles.inlineNavLink}>
                      <Translate id="news.article.archive">Archive</Translate>
                    </Link>
                  </div>

                  <div
                    className={styles.viewToggle}
                    role="group"
                    aria-label={translate({
                      id: "news.stories.viewToggleLabel",
                      message: "Layout view",
                    })}
                  >
                    <button
                      type="button"
                      className={clsx(
                        styles.viewBtn,
                        viewMode === "grid" && styles.viewBtnActive
                      )}
                      aria-pressed={viewMode === "grid"}
                      aria-label={translate({
                        id: "news.stories.viewGrid",
                        message: "Grid view",
                      })}
                      onClick={() => setViewMode("grid")}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        width="14"
                        height="14"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="1" y="1" width="6" height="6" rx="1" />
                        <rect x="9" y="1" width="6" height="6" rx="1" />
                        <rect x="1" y="9" width="6" height="6" rx="1" />
                        <rect x="9" y="9" width="6" height="6" rx="1" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={clsx(
                        styles.viewBtn,
                        viewMode === "row" && styles.viewBtnActive
                      )}
                      aria-pressed={viewMode === "row"}
                      aria-label={translate({
                        id: "news.stories.viewList",
                        message: "Wire list view",
                      })}
                      onClick={() => setViewMode("row")}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        width="14"
                        height="14"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="1" y="2" width="14" height="2.2" rx="1" />
                        <rect x="1" y="6.9" width="14" height="2.2" rx="1" />
                        <rect x="1" y="11.8" width="14" height="2.2" rx="1" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {hasActiveFilters && activeChips.length > 0 && (
                <div className={styles.activeFiltersRow}>
                  <div className={styles.activeChips}>
                    {activeChips.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        className={styles.activeChip}
                        onClick={chip.onRemove}
                      >
                        <span>{chip.label}</span>
                        <svg
                          viewBox="0 0 14 14"
                          width="11"
                          height="11"
                          aria-hidden="true"
                        >
                          <path
                            d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    ))}
                    <button
                      type="button"
                      className={styles.resetInline}
                      onClick={resetFilters}
                    >
                      <Translate id="news.filter.reset">Clear filters</Translate>
                    </button>
                  </div>

                  {trimmedQuery && (
                    <Link
                      className={styles.globalSearchHandoff}
                      to={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                    >
                      <Translate id="news.nav.searchSiteShort">
                        Search all of cardano.org
                      </Translate>
                    </Link>
                  )}
                </div>
              )}

              {filteredPosts.length > 0 ? (
                <>
                  {viewMode === "row" ? (
                    <div className={styles.wireList}>
                      {visiblePosts.map((post) => (
                        <NewsCard
                          key={post.slug}
                          post={post}
                          variant="row"
                          headingLevel={3}
                        />
                      ))}
                    </div>
                  ) : (
                    <Grid
                      minItemWidth="292px"
                      gap="var(--site-space-md)"
                      className={styles.cardsGrid}
                    >
                      {visiblePosts.map((post) => (
                        <NewsCard
                          key={post.slug}
                          post={post}
                          variant="grid"
                          headingLevel={3}
                        />
                      ))}
                    </Grid>
                  )}

                  <div className={styles.loadMoreBar}>
                    {canLoadMore && (
                      <button
                        type="button"
                        className={clsx(
                          "button button--primary button--lg",
                          styles.loadMoreBtn
                        )}
                        onClick={() =>
                          setVisibleCount((prev) => prev + stepSize)
                        }
                      >
                        <Translate id="news.list.loadMore">
                          Load more articles
                        </Translate>
                      </button>
                    )}
                    <p className={styles.archiveNote}>
                      <Translate
                        id="news.list.progressNote"
                        values={{
                          shown: visiblePosts.length,
                          total: filteredPosts.length,
                          archiveLink: (
                            <Link to="/news/archive">
                              <Translate id="news.list.archiveLink">
                                Browse full archive
                              </Translate>
                            </Link>
                          ),
                        }}
                      >
                        {"Showing {shown} of {total} stories. {archiveLink}"}
                      </Translate>
                    </p>
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  <h3 className={styles.emptyTitle}>
                    <Translate id="news.empty.title">
                      No matching stories found
                    </Translate>
                  </h3>
                  <p className={styles.emptyDesc}>
                    <Translate id="news.empty.description">
                      Try clearing one or more filters, or search across all
                      cardano.org pages.
                    </Translate>
                  </p>
                  <div className={styles.emptyActions}>
                    <button
                      type="button"
                      className="button button--secondary button--lg"
                      onClick={resetFilters}
                    >
                      <Translate id="news.filter.resetAll">
                        Clear all filters
                      </Translate>
                    </button>
                    {trimmedQuery && (
                      <Link
                        className="button button--primary button--lg"
                        to={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                      >
                        <Translate
                          id="news.empty.searchSite"
                          values={{ query: trimmedQuery }}
                        >
                          {'Search all of cardano.org for "{query}"'}
                        </Translate>
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </BoundaryBox>
      </section>

      {/* -------------------------------------------- BAND 4: WEEKLY BRIEFINGS */}
      {!hasActiveFilters && recurringSeries.length > 0 && (
        <section
          className={styles.briefingsSection}
          aria-labelledby="briefings-heading"
        >
          <BoundaryBox>
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="briefings-heading" className={styles.sectionHeading}>
                  <Translate id="news.briefings.heading">
                    Weekly Ecosystem Briefings
                  </Translate>
                </h2>
                <p className={styles.sectionSub}>
                  <Translate id="news.briefings.eyebrow">
                    Recurring Series
                  </Translate>
                </p>
              </div>
              <button
                type="button"
                className={styles.sectionActionLink}
                onClick={() => {
                  updateFilters({ scope: "briefings", format: "all" });
                  scrollToStories();
                }}
              >
                <Translate id="news.briefings.browseAll">
                  Browse all briefings
                </Translate>
              </button>
            </div>

            <Grid
              minItemWidth="280px"
              gap="var(--site-space-md)"
              fit
            >
              {recurringSeries.map((series) => {
                const author = series.latest.authors?.[0];
                return (
                  <div key={series.id} className={styles.briefingCard}>
                    <div className={styles.briefingTop}>
                      <span className={styles.briefingSeries}>
                        {seriesLabels[series.id]}
                      </span>
                      {author && (
                        <img
                          src={withBaseUrl(author.imageUrl)}
                          alt={author.name}
                          className={styles.briefingAvatar}
                          loading="lazy"
                        />
                      )}
                    </div>

                    <div className={styles.briefingLatestWrap}>
                      <Link
                        to={series.latest.permalink}
                        className={styles.briefingLatest}
                      >
                        <time
                          className={styles.briefingDate}
                          dateTime={series.latest.date}
                        >
                          {formatNewsDate(series.latest.date, dateLocale)}
                        </time>
                        <h3 className={styles.briefingTitle}>
                          {series.latest.title}
                        </h3>
                        {(series.latest.description ||
                          series.latest.summary) && (
                          <p className={styles.briefingSummary}>
                            {series.latest.description ||
                              series.latest.summary}
                          </p>
                        )}
                      </Link>
                      {series.latest.externalUrl &&
                        series.latest.externalHost && (
                          <a
                            href={series.latest.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.briefingSourceLink}
                          >
                            <span className={styles.briefingSourceText}>
                              {series.latest.externalHost}
                            </span>
                            <span className={styles.srOnly}>
                              {translate(
                                {
                                  id: "news.card.openSourceSr",
                                  message:
                                    ": open original source for {title} (opens in new tab)",
                                },
                                { title: series.latest.title }
                              )}
                            </span>
                            <svg
                              className={styles.briefingExternalIcon}
                              viewBox="0 0 14 14"
                              width="12"
                              height="12"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M5 3H11V9M11 3L3.5 10.5"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </a>
                        )}
                    </div>

                    {series.previous.length > 0 && (
                      <ul className={styles.briefingPrevList}>
                        {series.previous.map((prevPost) => (
                          <li key={prevPost.slug}>
                            <Link
                              to={prevPost.permalink}
                              className={styles.briefingPrevLink}
                            >
                              <time
                                className={styles.briefingPrevDate}
                                dateTime={prevPost.date}
                              >
                                {formatShortNewsDate(prevPost.date, dateLocale)}
                              </time>
                              <span className={styles.briefingPrevTitle}>
                                {prevPost.title}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </Grid>
          </BoundaryBox>
        </section>
      )}

      {/* -------------------------------------------- BAND 5: WATCH & LISTEN */}
      {!hasActiveFilters && latestVideos.length > 0 && (
        <section
          className={styles.videoSection}
          aria-labelledby="watch-listen-heading"
        >
          <BoundaryBox>
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="watch-listen-heading" className={styles.sectionHeading}>
                  <Translate id="news.video.heading">Watch & Listen</Translate>
                </h2>
                <p className={styles.sectionSub}>
                  <Translate id="news.video.eyebrow">
                    Videos & Roundtables
                  </Translate>
                </p>
              </div>
              <button
                type="button"
                className={styles.sectionActionLink}
                onClick={() => {
                  updateFilters({ format: "video", scope: "all" });
                  scrollToStories();
                }}
              >
                <Translate
                  id="news.video.exploreAll"
                  values={{ count: filterOptions.videoCount }}
                >
                  {"Explore all {count} videos"}
                </Translate>
              </button>
            </div>

            <Grid
              minItemWidth="280px"
              gap="var(--site-space-md)"
              fit
            >
              {latestVideos.map((post) => (
                <NewsCard
                  key={post.slug}
                  post={post}
                  variant="cinema"
                  headingLevel={3}
                />
              ))}
            </Grid>
          </BoundaryBox>
        </section>
      )}

      {/* -------------------------------------------- BAND 6: CLOSING CTA */}
      <NewsCtaBanner />
    </main>
  );
}
