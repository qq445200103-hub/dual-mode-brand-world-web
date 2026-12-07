import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("tea seedling uses a replaceable crop artwork contract", async () => {
  const types = await read("src/components/tea-seedling/teaSeedling.types.ts");
  const config = await read("src/components/tea-seedling/teaSeedling.config.ts");
  const pet = await read("src/components/tea-seedling/TeaSeedlingPet.tsx");

  assert.match(types, /interface CropVisualDefinition/);
  assert.match(types, /Artwork: ComponentType<CropArtworkProps>/);
  assert.match(config, /TEA_SEEDLING_CROP/);
  assert.match(pet, /crop = TEA_SEEDLING_CROP/);
});

test("state machine contains every required state and clears its timers", async () => {
  const types = await read("src/components/tea-seedling/teaSeedling.types.ts");
  const stateHook = await read("src/components/tea-seedling/useTeaSeedlingState.ts");
  const requiredStates = [
    "idle",
    "noticed",
    "touched",
    "thirsty",
    "watering",
    "wet",
    "shaking",
    "happy",
    "growing",
    "sleeping",
  ];

  for (const state of requiredStates) assert.match(types, new RegExp(`\"${state}\"`));
  assert.match(stateHook, /busyRef/);
  assert.match(stateHook, /clearSequenceTimers/);
  assert.match(stateHook, /visibilitychange/);
});

test("tea artwork is SVG-only and contains no facial feature implementation", async () => {
  const artwork = await read("src/components/tea-seedling/TeaSeedlingSvg.tsx");
  const bannedImplementationTerms = [
    "<img",
    "next/image",
    "eye",
    "mouth",
    "eyebrow",
    "blush",
    "cheek",
  ];

  for (const term of bannedImplementationTerms) {
    assert.equal(artwork.toLowerCase().includes(term), false, `${term} must not appear in the crop artwork`);
  }
  assert.match(artwork, /left-wind/);
  assert.match(artwork, /right-wind/);
  assert.match(artwork, /soilGradient/);
});

test("supplied leaf photograph is mapped into two independently animated SVG layers", async () => {
  const artwork = await read("src/components/tea-seedling/TeaSeedlingSvg.tsx");
  const textureUrl = new URL("../public/tea-seedling/tea-leaf-texture.png", import.meta.url);

  await access(textureUrl);
  assert.match(artwork, /tea-leaf-texture\.png/);
  assert.match(artwork, /leftLeafClip/);
  assert.match(artwork, /rightLeafClip/);
  assert.match(artwork, /left-wind/);
  assert.match(artwork, /right-wind/);
});

test("watering consumes persisted dew and records care data", async () => {
  const store = await read("src/store/useDemoStore.tsx");
  const garden = await read("src/components/day/TeaGarden.tsx");
  const pet = await read("src/components/tea-seedling/TeaSeedlingPet.tsx");

  for (const field of ["hydration", "lastWateredAt", "seedlingMuted"]) {
    assert.match(store, new RegExp(field));
  }
  assert.match(store, /kind === "dew" \? 5 : 3/);
  assert.match(garden, /onWaterRequest=\{\(\) => consumeResource\("dew"\)\}/);
  assert.match(pet, /navigator\.vibrate\?\.\(20\)/);
});

test("mobile and reduced-motion safeguards stay present", async () => {
  const styles = await read("src/components/tea-seedling/teaSeedling.module.css");
  const stateHook = await read("src/components/tea-seedling/useTeaSeedlingState.ts");

  assert.match(styles, /@media \(max-width: 390px\)/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
  assert.match(styles, /env\(safe-area-inset-bottom\)/);
  assert.match(stateHook, /hardwareConcurrency/);
  assert.match(stateHook, /deviceMemory/);
});
