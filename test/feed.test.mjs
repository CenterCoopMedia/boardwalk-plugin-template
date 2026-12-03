// Author guide, section 10: each sample feed passes its schema, and a feed with an extra field fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { feedProblems } from "../scripts/validate-feed.mjs";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const manifest = read("boardwalk-plugin.json");

test("each sample feed passes its schema", () => {
  for (const dataset of manifest.datasets) {
    assert.deepEqual(feedProblems(read(`samples/${dataset.key}.json`), manifest, read), []);
  }
});

test("an extra field fails, in the envelope and in data", () => {
  const sample = read("samples/electricity-price.json");
  assert.notDeepEqual(feedProblems({ ...sample, note: "x" }, manifest, read), []);
  assert.notDeepEqual(feedProblems({ ...sample, data: { ...sample.data, note: "x" } }, manifest, read), []);
});

test("an impossible date fails", () => {
  const sample = read("samples/electricity-price.json");
  assert.notDeepEqual(feedProblems({ ...sample, data: { ...sample.data, releasedOn: "2026-02-30" } }, manifest, read), []);
});
