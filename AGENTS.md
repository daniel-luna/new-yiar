## Commands

- `npm install` / `npm run dev` (README uses npm; `bun.lock` + `bunfig.toml` also exist). `bunfig.toml` enforces a 24h minimum release age; confirm before adding entries to `minimumReleaseAgeExcludes`.
- Tests: `npm test`; single file: `npm test -- src/test/new-year.test.ts`; watch: `npm run test:watch`.
- Verify: `npm run lint` then `npx tsc --noEmit` (no typecheck script exists).
- Format: `npm run format`. `npm run lint` includes `eslint-plugin-prettier` and currently fails on formatting; formatting fixes most.
- Build: `npm run build` works. Keep `tailwindcss()` enabled in `vite.config.ts`; Tailwind v4 CSS (`@import "tailwindcss" source(none)`) needs the `@tailwindcss/vite` plugin or styles fail to compile. `npm run build:dev` also exists.

## Architecture

- Routes are TanStack Start file-based routes in `src/routes/` (`/` and `/mapa`); see `src/routes/README.md`. `src/routeTree.gen.ts` is generated — never edit it.
- Use Leaflet with the MapLibre GL binding and OpenFreeMap dark styles for the world map; this preserves the requested Leaflet stack without an API key. `src/components/world-map.tsx` is lazy-loaded client-side.
- Keep country and city geography in bundled JSON (`src/data/world-countries.json`, `src/data/cities.json`) and calculate each New Year instant with IANA zones through `Intl`; the map needs no backend or live geocoding.
- Store visitor timezone and language preferences in separate client-side cookies (`medianoche_timezone`, `medianoche_language`); these preferences need no account or database.
- Keep UI translations in a typed dictionary with a shared language provider; use `es-419` and `en-GB` formatters without altering the timezone calculations. Spanish source strings are the keys (`t("...")`); add English translations to the `english` map in `src/lib/translations.ts`, or typecheck fails. City/country names are localized in `src/lib/language.ts`.
- Calculate the visual sweep meridian directly from displayed time, with unwrapped longitude. Map markers, the "Próxima medianoche" panel and the "A continuación" list follow line crossings while the line is active (falling back to IANA midnight outside the sweep window); country fill and the selected-city card stay based on IANA zones. `src/test/new-year.test.ts` pins exact instants and sweep math.
- `src/server.ts` and `src/start.ts` wrap SSR/errors and CSRF. Never add response compression in `server.ts` (hosting compresses at the edge; double encoding garbles output). Append to `requestMiddleware`/`functionMiddleware` arrays instead of replacing them.

## Repository gotchas

- `gitignore`, `prettierrc`, and `prettierignore` have no leading dot, so Git and Prettier ignore them. `git status` shows `node_modules/` as untracked — never commit it. Prettier falls back to defaults (width 80), not the intended 100-column config.
- Current test baseline: `npm test` fails only `src/test/city-data.test.ts` because `src/data/cities.json` has 246 entries while the test asserts 245 (map copy also says 245). Keep data, test count, and copy in sync.
- Vitest uses jsdom (`vitest.config.ts`); `src/test/setup.ts` polyfills `scrollTo`/`matchMedia`. Route tests use `router.matchRoutes` rather than rendering, since jsdom cannot load the map/stylesheets — follow that pattern.
