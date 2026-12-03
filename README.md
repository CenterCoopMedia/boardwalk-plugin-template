# Boardwalk plugin test: New Jersey electricity

This repository is a test fixture. NJ PBS uses it to test plugin install, dataset connection and first-feed approval in Boardwalk, the NJ PBS content management system, on its development site. It is not a product, and nobody should depend on it.

It follows the plugin author guide in [CenterCoopMedia/njpbs](https://github.com/CenterCoopMedia/njpbs/blob/main/docs/plugins/author-guide.md). It has one dataset and no screens or embeds, so it asks only for `datasets:connect`.

## Data

The sample feed holds real figures from the U.S. Energy Information Administration, [Electric Power Monthly, table 5.6.A](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a), released Nov. 24, 2026. The average residential price was 24.64 cents per kilowatt-hour in New Jersey and 18.17 cents in the United States in September 2026. A year earlier the prices were 23.32 and 18.05 cents. EIA marks the 2026 values as preliminary. EIA publications are in the public domain.

The data workflow republishes these figures with a new `generatedAt` time. It does not fetch new figures.

## Files

- `boardwalk-plugin.json`: the manifest.
- `schemas/electricity-price.schema.json`: the schema from the author guide, unchanged.
- `samples/electricity-price.json`: one valid feed.
- `scripts/build-plugin.mjs`: `npm run build:plugin` writes `dist/plugin/`.
- `scripts/validate-feed.mjs`: checks a feed's fields and its `data` against the schema, with Ajv in strict mode.
- `scripts/make-feed.mjs`: writes the feed that the workflow publishes.
- `.github/workflows/data.yml`: makes, validates and commits the feed to the `boardwalk-data` branch, then sends the nudge.

## Run

```sh
npm ci --ignore-scripts
npm test
npm run build:plugin
```

Run the data workflow by hand from the Actions tab. It sends the nudge only when the repository variables `NUDGE_URL` and `NUDGE_AUDIENCE` are set. Without them, Boardwalk reads the `boardwalk-data` branch in its twice-daily sweep.
