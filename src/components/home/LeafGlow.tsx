import type { WorldSide } from "./worldConfig";

export function LeafGlow({ side }: { side: WorldSide }) {
  return (
    <span className={`leaf-glow leaf-glow--${side}`} aria-hidden="true">
      <i className="leaf-glow__line" />
      <i className="leaf-glow__spark leaf-glow__spark--one" />
      <i className="leaf-glow__spark leaf-glow__spark--two" />
      <i className="leaf-glow__spark leaf-glow__spark--three" />
    </span>
  );
}
