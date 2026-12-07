import { WorldPanel } from "./WorldPanel";
import { lifeWorldEntries } from "./worldConfig";

export function LifeWorldPanel() {
  return <WorldPanel side="life" title="生活世界" entries={lifeWorldEntries} />;
}
