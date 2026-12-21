@~/.claude/standards-typescript.md

# blog.codehive.org

Personal blog built with Astro 7, TypeScript and Tailwind CSS 4. Static output deployed to GitHub Pages.

Goals: content first, minimal JavaScript, fast pages, accessible markup. Not goals: accounts, databases, heavy client-side features.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server. Shows draft posts; search is disabled. |
| `pnpm build` | `pnpm typecheck` + build + Pagefind index (`postbuild`). Use `pnpm preview` to test search. |
| `pnpm typecheck` | `astro sync` + `tsc` (TypeScript 7) with the Astro content mapper, which checks `.astro` files. |
| `pnpm test` | Vitest unit tests (`src/**/*.test.ts`). |
| `pnpm lint` / `pnpm format` | Biome check / fix. |
| `prek install` | Once per clone: pre-commit (file checks, zizmor, biome) and pre-push (typecheck, tests). |

Node 26 and pnpm 12 (pinned in `package.json`). CI (`.github/workflows/ci.yml`) runs lint, tests, build, a draft-leak check and an offline link check on every PR; `main` also deploys.

## Layout

- `src/content/posts/` — posts (`.md` or `.mdx`), images next to them. Schema in `src/content.config.ts`.
- `src/utils/` — `posts.ts` (cached `getPosts` and queries), `post-queries.ts` (pure, tested), `repodates.ts` (git dates), `urls.ts`, `slugify.ts`, `toc.ts`, `without-drafts.ts`. Import through `@utils`.
- `src/components/`, `src/layouts/`, `src/pages/` — Astro components; icons in `components/icons/` end in `Icon`.
- `src/components/mdx/` — components for MDX posts, registered in `src/pages/posts/[...slug].astro`.
- `src/scripts/` — client scripts, imported from a component's `<script>`.
- `src/data/site-config.ts` — all site settings (`@site-config`), including categories, social links and Disqus.
- `src/styles/global.css` — Tailwind, the typography plugin, global styles and keyframes.
- `src/assets/fonts/` — Manrope, registered with Astro's Fonts API in `astro.config.ts` and set as Tailwind's `--font-sans`.

## How things work

- **Drafts**: `draft: true` posts are dropped by the content loader (`withoutDrafts`) in production builds, which also keeps their images out of `dist`. In dev they show everywhere. Do not add draft filters elsewhere.
- **Dates**: `pubDate`/`updatedDate` default to the git history of the post file (`repoDates`). Builds and tests need full history (`fetch-depth: 0`); a git failure throws.
- **Read time** comes from the post body in `withReadTime`, not a remark plugin.
- **URLs**: build links with `postUrl`, `tagUrl`, `categoryUrl` (trailing slash). Tags and categories are matched by slug.
- **`getStaticPaths`** runs on its own and cannot see constants from the page frontmatter; put shared values in `siteConfig`.
- **View transitions** (`ClientRouter`): scripts that touch page DOM run on `astro:page-load` and remove old listeners or observers. The header's right-hand cluster is `transition:persist`.
- **Theme**: `ProviderTheme.astro` follows the OS setting until the visitor toggles; only a toggle writes `localStorage.theme`.
- **Title intro** plays on the first visit only (`localStorage.animations`); remove that key to see it again.
- **Copy buttons** are added to every `.prose pre` by `src/scripts/copy-code.ts` from the template in `CopyCodeButton.astro`.
- **MDX components** (`Blockquote`, `SButton`) are for future posts. Keep them; `src/content/posts/mdx-components-test.mdx` (draft) exercises them in dev.

## Gotchas

- pnpm 12 writes `pnpm-lock.yaml` as several YAML documents; it is excluded from prek's `check-yaml`.
- Type checking uses `tsc` with `@astrojs/ts-content-mapper` (registered in `tsconfig.json` `contentMappers`), not `astro check`, which does not support TypeScript 7. `--runExternalCode` is required. `tsc` also checks `.astro` files inside `node_modules`, so a component library with type errors breaks the check.
- The Astro VS Code extension does not use the content mapper yet (withastro/astro#17852), so editor diagnostics in `.astro` files may differ from `pnpm typecheck`.
- Search only works on a production build (`pnpm build && pnpm preview`).
