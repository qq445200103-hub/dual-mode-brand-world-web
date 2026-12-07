import { readFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import type { ContentDraft, EnterpriseProfile } from "./types.ts";

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function splitTitle(title: string): [string, string?] {
  const punctuation = Math.max(title.indexOf("，"), title.indexOf(" "));
  if (punctuation > 2 && punctuation < title.length - 2) return [title.slice(0, punctuation), title.slice(punctuation + 1)];
  if (title.length > 10) return [title.slice(0, Math.ceil(title.length / 2)), title.slice(Math.ceil(title.length / 2))];
  return [title];
}

export async function renderPosterPng(draft: ContentDraft, profile: EnterpriseProfile, date: string): Promise<Buffer> {
  const backgroundPath = path.resolve(process.cwd(), profile.assets.posterBackground);
  const logoPath = path.resolve(process.cwd(), profile.assets.logo);
  const [background, logo] = await Promise.all([readFile(backgroundPath), readFile(logoPath)]);
  const logoPng = await sharp(logo).resize({ width: 430, withoutEnlargement: true }).png().toBuffer();
  const [lineOne, lineTwo] = splitTitle(draft.poster.title);
  const titleLines = lineTwo
    ? `<text x="92" y="980" class="title">${escapeXml(lineOne)}</text><text x="92" y="1094" class="title">${escapeXml(lineTwo)}</text>`
    : `<text x="92" y="1040" class="title">${escapeXml(lineOne)}</text>`;
  const overlay = Buffer.from(`
    <svg width="1080" height="1440" viewBox="0 0 1080 1440" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0d2f28" stop-opacity="0.08"/>
          <stop offset="0.5" stop-color="#0b251f" stop-opacity="0.16"/>
          <stop offset="1" stop-color="#071914" stop-opacity="0.94"/>
        </linearGradient>
        <filter id="shadow"><feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000" flood-opacity="0.35"/></filter>
      </defs>
      <style>
        .copy { font-family: 'Noto Sans CJK SC','Source Han Sans SC','Microsoft YaHei',sans-serif; }
        .title { font-family: 'Noto Serif CJK SC','Source Han Serif SC','STSong','Microsoft YaHei',serif; font-size: 94px; font-weight: 700; fill: #fffaf0; letter-spacing: 5px; filter: url(#shadow); }
      </style>
      <rect width="1080" height="1440" fill="url(#shade)"/>
      <rect x="36" y="36" width="1008" height="1368" rx="8" fill="none" stroke="#ead69a" stroke-opacity="0.7" stroke-width="2"/>
      <rect x="72" y="72" width="12" height="180" fill="#c7a65a"/>
      <text x="96" y="870" class="copy" font-size="30" font-weight="600" fill="#ead69a" letter-spacing="5">${escapeXml(draft.poster.eyebrow)}</text>
      ${titleLines}
      <line x1="94" y1="1168" x2="330" y2="1168" stroke="#c7a65a" stroke-width="5"/>
      <text x="94" y="1236" class="copy" font-size="36" fill="#f5ebd7" letter-spacing="2">${escapeXml(draft.poster.subtitle)}</text>
      <text x="94" y="1340" class="copy" font-size="26" fill="#ead69a" letter-spacing="4">DAILY CONTENT · ${escapeXml(date)}</text>
      <text x="984" y="1340" class="copy" font-size="28" text-anchor="end" fill="#fffaf0" letter-spacing="3">${escapeXml(draft.poster.footer)}</text>
    </svg>
  `);
  return sharp(background)
    .resize(1080, 1440, { fit: "cover", position: "centre" })
    .modulate({ saturation: 0.88, brightness: 0.86 })
    .composite([{ input: overlay, left: 0, top: 0 }, { input: logoPng, left: 92, top: 96 }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}
