import React from "react";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";
import BoundaryBox from "@site/src/components/Layout/BoundaryBox";
import styles from "./styles.module.css";

/**
 * Closing dark navy CTA card shared across Cardano News pages, matching the
 * rounded #000629 contribution banner pattern on developers.cardano.org.
 */
export default function NewsCtaBanner() {
  return (
    <section className={styles.section} aria-labelledby="news-cta-heading">
      <BoundaryBox>
        <div className={styles.banner}>
          <div className={styles.iconWrap} aria-hidden="true">
            <svg
              viewBox="0 0 36 36"
              width="34"
              height="34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11 6.5H20.5L27.5 13.5V28.5C27.5 29.6 26.6 30.5 25.5 30.5H11C9.9 30.5 9 29.6 9 28.5V8.5C9 7.4 9.9 6.5 11 6.5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M20.5 6.5V13.5H27.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M13.5 19H23M13.5 23.5H20"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className={styles.content}>
            <h2 id="news-cta-heading" className={styles.heading}>
              <Translate id="news.cta.title">
                Have a Cardano story to share?
              </Translate>
            </h2>
            <p className={styles.description}>
              <Translate id="news.cta.description">
                Cardano News is curated by the community. Submit a concise
                article summary or subscribe to the bi-weekly Community Digest.
              </Translate>
            </p>
            <div className={styles.actions}>
              <Link
                className={styles.primaryBtn}
                to="/docs/get-involved/create-a-news-article"
              >
                <Translate id="news.cta.submitButton">
                  Submit a News Article
                </Translate>
              </Link>
              <Link className={styles.secondaryBtn} to="/newsletter">
                <Translate id="news.cta.newsletterButton">
                  Subscribe to Newsletter
                </Translate>
              </Link>
            </div>
          </div>
        </div>
      </BoundaryBox>
    </section>
  );
}
