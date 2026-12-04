import React, { useMemo } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useBaseUrlUtils } from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
  translateTagsPageTitle,
} from "@docusaurus/theme-common";
import Layout from "@theme/Layout";
import SearchMetadata from "@theme/SearchMetadata";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import Grid from "@site/src/components/Layout/Grid";
import OpenGraphInfo from "@site/src/components/Layout/OpenGraphInfo";
import NewsCtaBanner from "@site/src/components/News/NewsCtaBanner";
import NewsHeroBokeh from "@site/src/components/News/NewsHeroBokeh";
import newsIndex from "@site/src/data/newsIndex.json";
import {
  CATEGORY_IMAGES,
  DEFAULT_IMAGE,
  getCategoryDescriptions,
  getCategoryLabels,
} from "@site/src/utils/news/categories";
import { formatShortNewsDate } from "@site/src/utils/news/newsModel";
import styles from "./styles.module.css";

const NAV_CATEGORY_ORDER = [
  "ecosystem",
  "development",
  "governance",
  "community",
  "research",
  "education",
  "events",
];

function ChevronIcon() {
  return (
    <svg
      className={styles.exploreIcon}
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

export default function BlogTagsListPage({ tags = [] }) {
  const title = translateTagsPageTitle();
  const { withBaseUrl } = useBaseUrlUtils();
  const { i18n } = useDocusaurusContext();
  const dateLocale =
    i18n.localeConfigs[i18n.currentLocale]?.htmlLang || i18n.currentLocale;

  const categoryLabels = getCategoryLabels();
  const categoryDescriptions = getCategoryDescriptions();

  const { topics, extraTags } = useMemo(() => {
    const tagList = Array.isArray(tags) ? tags : Object.values(tags || {});
    const tagBySlug = new Map();
    for (const item of tagList) {
      const slug = (item.permalink || "").replace(/\/$/, "").split("/").pop();
      if (slug) tagBySlug.set(slug, item);
    }

    const postsByCategory = new Map();
    for (const post of newsIndex) {
      for (const slug of post.tags || []) {
        const arr = postsByCategory.get(slug);
        if (arr) arr.push(post);
        else postsByCategory.set(slug, [post]);
      }
    }

    const primarySet = new Set(NAV_CATEGORY_ORDER);
    const orderedTopics = NAV_CATEGORY_ORDER.map((slug) => {
      const tagMeta = tagBySlug.get(slug);
      const posts = postsByCategory.get(slug) || [];
      return {
        slug,
        label: categoryLabels[slug] || tagMeta?.label || slug,
        description:
          categoryDescriptions[slug] || tagMeta?.description || "",
        permalink: tagMeta?.permalink || `/news/tags/${slug}`,
        count: tagMeta?.count ?? posts.length,
        latestPost: posts[0] || null,
        imageSrc: CATEGORY_IMAGES[slug] || DEFAULT_IMAGE,
      };
    });

    const extras = tagList.filter((item) => {
      const slug = (item.permalink || "").replace(/\/$/, "").split("/").pop();
      return slug && !primarySet.has(slug);
    });

    return { topics: orderedTopics, extraTags: extras };
  }, [tags, categoryLabels, categoryDescriptions]);

  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogTagsListPage
      )}
    >
      <PageMetadata title={title} />
      <SearchMetadata tag="blog_tags_list" />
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
                <Translate id="news.tagsList.heading">
                  Topics & Categories
                </Translate>
              </h1>

              <p className={styles.heroDesc}>
                <Translate id="news.tagsList.deck">
                  Explore Cardano coverage by beat, from protocol engineering
                  and peer-reviewed research to governance and community
                  initiatives.
                </Translate>
              </p>

              <div className={styles.statsPill}>
                <span>
                  <Translate
                    id="news.masthead.countArticles"
                    values={{ count: newsIndex.length }}
                  >
                    {"{count} Articles"}
                  </Translate>
                </span>
                <span className={styles.statsSep} aria-hidden="true">
                  ·
                </span>
                <span>
                  <Translate
                    id="news.tagsList.topicCount"
                    values={{ count: topics.length }}
                  >
                    {"{count} Topics"}
                  </Translate>
                </span>
              </div>
            </BoundaryBox>
          </header>

          <section
            className={styles.topicsSection}
            aria-label={translate({
              id: "news.tagsList.gridAriaLabel",
              message: "Newsroom topic directory",
            })}
          >
            <BoundaryBox>
              <Grid minItemWidth="320px" gap="var(--site-space-md)" stackOnMobile>
                {topics.map((topic) => (
                  <article key={topic.slug} className={styles.topicCard}>
                    <div className={styles.topicMedia}>
                      <img
                        src={withBaseUrl(topic.imageSrc)}
                        alt=""
                        className={styles.topicImg}
                        loading="lazy"
                      />
                    </div>

                    <div className={styles.topicBody}>
                      <div className={styles.topicHeadRow}>
                        <h2 className={styles.topicTitle}>
                          <Link
                            to={topic.permalink}
                            className={styles.cardLink}
                          >
                            {topic.label}
                          </Link>
                        </h2>
                        <span className={styles.topicCountPill}>
                          <Translate
                            id="news.tag.postCount"
                            values={{ count: topic.count }}
                          >
                            {"{count} stories"}
                          </Translate>
                        </span>
                      </div>

                      {topic.description && (
                        <p className={styles.topicDesc}>{topic.description}</p>
                      )}

                      {topic.latestPost && (
                        <Link
                          to={topic.latestPost.permalink}
                          className={styles.latestBox}
                        >
                          <span className={styles.latestEyebrow}>
                            <span>
                              <Translate id="news.tagsList.latestLabel">
                                Latest story
                              </Translate>
                            </span>
                            <time dateTime={topic.latestPost.date}>
                              {formatShortNewsDate(
                                topic.latestPost.date,
                                dateLocale
                              )}
                            </time>
                          </span>
                          <span className={styles.latestTitle}>
                            {topic.latestPost.title}
                          </span>
                        </Link>
                      )}

                      <div className={styles.topicFooter}>
                        <span className={styles.exploreCta} aria-hidden="true">
                          <span>
                            <Translate
                              id="news.tagsList.explore"
                              values={{ topic: topic.label }}
                            >
                              {"Explore {topic}"}
                            </Translate>
                          </span>
                          <ChevronIcon />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </Grid>

              {extraTags.length > 0 && (
                <div className={styles.extraTags}>
                  <h2 className={styles.extraHeading}>
                    <Translate id="news.tagsList.moreTags">
                      Additional tags
                    </Translate>
                  </h2>
                  <div className={styles.extraList}>
                    {extraTags.map((tag) => (
                      <Link
                        key={tag.permalink}
                        to={tag.permalink}
                        className={styles.extraPill}
                      >
                        <span>{tag.label}</span>
                        <span className={styles.extraCount}>({tag.count})</span>
                      </Link>
                    ))}
                  </div>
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
