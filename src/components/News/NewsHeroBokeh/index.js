import React from "react";
import styles from "./styles.module.css";

/**
 * Decorative overlapping translucent blue bokeh circles for dark navy News heroes,
 * matching the architectural hero backdrop on developers.cardano.org.
 */
export default function NewsHeroBokeh() {
  return (
    <div className={styles.bokehLayer} aria-hidden="true">
      <span className={styles.orbOne} />
      <span className={styles.orbTwo} />
      <span className={styles.orbThree} />
      <span className={styles.orbFour} />
      <span className={styles.orbFive} />
      <span className={styles.orbSix} />
    </div>
  );
}
