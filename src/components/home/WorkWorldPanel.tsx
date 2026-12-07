import { WorldPanel } from "./WorldPanel";
import { workWorldEntries } from "./worldConfig";

export function WorkWorldPanel() {
  return <WorldPanel side="work" title="工作世界" entries={workWorldEntries} />;
}
