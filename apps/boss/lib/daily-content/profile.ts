import { readFile } from "node:fs/promises";
import path from "node:path";

import type { EnterpriseProfile } from "./types.ts";

function nonEmptyString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`企业资料字段无效：${field}`);
  return value.trim();
}

function stringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== "string" || !item.trim())) {
    throw new Error(`企业资料字段无效：${field}`);
  }
  return value.map((item) => item.trim());
}

export function validateEnterpriseProfile(value: unknown): EnterpriseProfile {
  if (!value || typeof value !== "object") throw new Error("企业资料不是有效对象");
  const profile = value as Partial<EnterpriseProfile>;
  nonEmptyString(profile.id, "id");
  nonEmptyString(profile.companyName, "companyName");
  nonEmptyString(profile.brandName, "brandName");
  nonEmptyString(profile.location, "location");
  nonEmptyString(profile.positioning, "positioning");
  stringArray(profile.shortNames, "shortNames");
  stringArray(profile.verifiedFacts, "verifiedFacts");
  stringArray(profile.tone, "tone");
  stringArray(profile.prohibitedClaims, "prohibitedClaims");
  stringArray(profile.contentPrinciples, "contentPrinciples");
  if (!Number.isInteger(profile.foundedYear) || Number(profile.foundedYear) < 1900) {
    throw new Error("企业资料字段无效：foundedYear");
  }
  if (!Array.isArray(profile.products) || profile.products.length < 1) throw new Error("企业资料缺少产品配置");
  for (const [index, product] of profile.products.entries()) {
    nonEmptyString(product?.id, `products[${index}].id`);
    nonEmptyString(product?.name, `products[${index}].name`);
    stringArray(product?.safeSellingPoints, `products[${index}].safeSellingPoints`);
    stringArray(product?.visualKeywords, `products[${index}].visualKeywords`);
  }
  if (!profile.assets?.logo || !profile.assets.posterBackground) throw new Error("企业资料缺少海报素材配置");
  return profile as EnterpriseProfile;
}

export function enterpriseProfilePath(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.XCL_ENTERPRISE_PROFILE_PATH?.trim();
  return configured ? path.resolve(configured) : path.join(process.cwd(), "config", "clients", "yishui-sibao.json");
}

export async function loadEnterpriseProfile(env: NodeJS.ProcessEnv = process.env): Promise<EnterpriseProfile> {
  const raw = await readFile(enterpriseProfilePath(env), "utf8");
  return validateEnterpriseProfile(JSON.parse(raw));
}
