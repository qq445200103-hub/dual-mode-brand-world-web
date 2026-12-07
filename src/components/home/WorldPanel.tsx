"use client";

import { ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { WorldEntry, WorldSide } from "./worldConfig";

interface WorldPanelProps {
  side: WorldSide;
  title: string;
  entries: WorldEntry[];
}

function EntryCard({ entry, side }: { entry: WorldEntry; side: WorldSide }) {
  const Icon = entry.icon;
  const content = (
    <>
      <span className="world-entry__icon"><Icon size={20} strokeWidth={1.8} /></span>
      <span className="world-entry__copy">
        <strong>{entry.title}</strong>
        <small>{entry.description}</small>
      </span>
      <span className="world-entry__arrow" aria-hidden="true">
        {entry.external ? <ArrowUpRight size={16} /> : <ChevronRight size={17} />}
      </span>
    </>
  );

  const className = `world-entry world-entry--${side}`;
  const label = `进入${entry.title}`;

  if (entry.external) {
    return (
      <a className={className} href={entry.href} target="_blank" rel="noreferrer" aria-label={`${label}（新窗口）`}>
        {content}
      </a>
    );
  }

  return <Link className={className} href={entry.href} aria-label={label}>{content}</Link>;
}

export function WorldPanel({ side, title, entries }: WorldPanelProps) {
  return (
    <section
      className={`world-panel world-panel--${side}`}
      aria-labelledby={`${side}-world-title`}
      data-world-control
      onClick={(event) => event.stopPropagation()}
    >
      <header className="world-panel__header">
        <span aria-hidden="true">◆</span>
        <h1 id={`${side}-world-title`}>{title}</h1>
        <span aria-hidden="true">◆</span>
      </header>
      <div className="world-panel__entries">
        {entries.map((entry) => <EntryCard key={entry.title} entry={entry} side={side} />)}
      </div>
    </section>
  );
}
