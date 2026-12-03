// Checks one feed file the way Boardwalk does before its own rules: the envelope fields, then
// `data` against the dataset's schema, compiled in strict mode with formats (author guide, section 7).
// Usage: node scripts/validate-feed.mjs <feed.json>
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ENVELOPE = ["feedVersion", "plugin", "dataset", "generatedAt", "data"];
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|\+00:00)$/;

export function feedProblems(feed, manifest, readSchema) {
  if (!feed || typeof feed !== "object" || Array.isArray(feed)) return ["The feed is not a JSON object."];
  const keys = Object.keys(feed);
  const extra = keys.filter(key => !ENVELOPE.includes(key));
  const missing = ENVELOPE.filter(key => !keys.includes(key));
  if (extra.length || missing.length) return [`Feed fields: missing ${missing.join(", ") || "none"}; extra ${extra.join(", ") || "none"}.`];
  if (feed.feedVersion !== 1) return ["feedVersion must be 1."];
  if (feed.plugin !== manifest.id) return [`plugin must be ${manifest.id}.`];
  const dataset = manifest.datasets.find(item => item.key === feed.dataset);
  if (!dataset) return ["dataset is not a key in the manifest."];
  if (typeof feed.generatedAt !== "string" || !UTC.test(feed.generatedAt) || Number.isNaN(Date.parse(feed.generatedAt))) {
    return ["generatedAt must be a UTC time such as 2026-11-25T15:00:00Z."];
  }
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  const validate = ajv.compile(readSchema(dataset.schema));
  if (validate(feed.data)) return [];
  return validate.errors.map(error => `data${error.instancePath}: ${error.message}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const path = process.argv[2];
  if (!path) { console.error("Usage: node scripts/validate-feed.mjs <feed.json>"); process.exit(2); }
  const manifest = JSON.parse(readFileSync("boardwalk-plugin.json", "utf8"));
  const problems = feedProblems(JSON.parse(readFileSync(path, "utf8")), manifest, file => JSON.parse(readFileSync(file, "utf8")));
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
  console.log(`${path} passes its schema.`);
}
