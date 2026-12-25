import styles from "../../components/anyderm/anyderm.module.css";

/** The paper's own section titles, for the bar that stays at the top. */
const SECTIONS = [
  ["overview", "Overview"],
  ["problem", "Problem"],
  ["system", "System Overview"],
  ["performance", "Estimated Performance"],
  ["roadmap", "Roadmap"],
  ["risks", "Risks"],
  ["conclusion", "Conclusion"],
];

/** Adds the section bar and full-width figures. The styles sit under one class, so other posts are untouched. */
export default function AnyDermLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <article
      // Text keeps the shared look from mdx-components.tsx, as in every other post.
      className={styles.article}
    >
      <nav className={styles.bar} aria-label="Sections">
        <div>
          <a href="#">AnyDerm</a>
          <ul>
            {SECTIONS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      {children}
      {/* Required by the license of the scan her fine skin detail comes from. */}
      <footer className={`${styles.note} ${styles.credit}`}>
        <p>
          Skin detail from{" "}
          <a href="https://www.triplegangers.com/">Infinite, by Lee Perry-Smith</a>, used
          under{" "}
          <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Modified.
        </p>
      </footer>
    </article>
  );
}
