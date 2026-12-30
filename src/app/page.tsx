import CoffeeQuiz from "./components/CoffeeQuiz";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <header>
        <strong>
          <svg
            width="35"
            height="32"
            viewBox="0 0 40 36"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
          >
            <path d="M4 13h25v6a12 12 0 01-24 0ZM29 15c12-4 12 10-2 9M2 32h32M12 9c5-3-4-4 1-8m7 8c5-3-4-4 1-8" />
          </svg>
          Coffee Buddy
        </strong>
        <Link href="/learn">Coffee guide ↗</Link>
      </header>
      <main>
        <div className={styles.photo} aria-hidden="true">
          <div>
            <span>Find your<br/><i>perfect</i><br/>cup</span>
          </div>
        </div>
        <CoffeeQuiz />
      </main>
    </div>
  );
}
