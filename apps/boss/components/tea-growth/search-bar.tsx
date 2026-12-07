import { Mic, Search } from "lucide-react";
import styles from "@/app/tea-growth/tea-growth.module.css";

export function SearchBar() {
  return (
    <form className={styles.searchForm} role="search" action="#today-tasks">
      <Search className={styles.searchIcon} size={17} strokeWidth={1.8} aria-hidden="true" />
      <input
        className={styles.searchInput}
        aria-label="搜索习惯、任务或茶知识"
        name="q"
        placeholder="搜索习惯、任务或茶知识"
      />
      <button className={styles.voiceButton} type="button" aria-label="语音搜索">
        <Mic size={15} strokeWidth={1.8} />
      </button>
    </form>
  );
}
