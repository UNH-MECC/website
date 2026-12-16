# UNH MECC Website Design Guidelines

## Design System & Theme

- Built with **Astryx** (`@astryxdesign/core`) using the custom **`mecc-dark`** theme (`src/themes/mecc-dark/meccDarkTheme.ts`, registered in `src/astryx-themes.ts` as `defaultThemeSlug`), extending `@astryxdesign/theme-neutral` with light and dark modes (`data-theme="dark"` / `data-theme="light"`), defaulting to system preference and switchable via the footer theme toggle.
- `mecc-dark` defines dark surface tokens (`--color-background-body: #1F1F22`, `--color-background-surface: #1F1F22`, `--color-background-card: #161618`, `--color-background-popover: #141416`) as well as a warm off-white light mode (`#F4F4F0` page/surface background), and registers custom `social:github` and `social:instagram` SVG icons in `src/themes/mecc-dark/socialIcons.tsx`.
- Follow `AGENTS.md` strictly: no raw `<div>`/`<span>`, no hardcoded `#hex` or `px` values in React components, and no custom component stylesheets. Layout, spacing, typography, surfaces, and borders come from Astryx components and theme tokens.

## Layout & Shell

- **Content Frame (`SiteShell.tsx`)**: `1040px` centered `<Section maxWidth={1040}>` frame with architectural vertical (`start`/`end`) and horizontal (`bottom`) gridlines extending from the full-width navbar bottom divider through every page section and the footer (`© 2026 Miles Zelasko`, including the light/dark theme toggle).
- **Top Navigation (`SiteShell.tsx`, `BaseLayout.astro`)**: `1400px` centered `<TopNav>` (preserving a symmetric `180px` outside offset for `UNH MECC` and `Contact`). The navbar scrolls away with the page while `UNH MECC` stays pinned top-left (`position: fixed`).
  - Left (`heading`): `UNH MECC` linking to `/`.
  - Center (`centerContent`): `Overview` (`/`), `Archive` mega-menu (2-column year links to `/archive/[year]` + `240px` `Archive Explorer` featured panel linking to `/archive`), and `Social` mega-menu (`GitHub` + `Instagram` with `social:github` and `social:instagram` SVG icons). Both mega-menus use `808px` two-layer cards (`#2B2B30` outer frame + `#1F1F22` foreground card) with zero-fade `110ms` scale swapping between `Archive` and `Social`, and normal fade-out when leaving both.
  - Right (`endContent`): `Contact` primary button linking to `/contact`.
- Short pages stretch to `minHeight="100vh"` (`vAlign="between"`) so the footer stays anchored at the bottom.

## Typography & Scrollbar

- Self-hosted **Geist Sans** (`/fonts/Geist-Variable.woff2`) is the default UI, body, and heading font across the site (including `404.astro`).
- Hero titles on Home (`/`) and Archive Year Pages (`/archive/[year]`) use self-hosted **Geist Serif** (`/fonts/GeistSerifVF.woff2`) at `display-1`. Explorer (`/archive`) and Contact (`/contact`) headings use `display-2`; body copy uses `body`/`large`, and metadata uses `label`/`supporting`.
- Custom thin scrollbar matching the active theme background (`#1F1F22` dark / `#F4F4F0` light), with `scrollbar-gutter: stable` and `scroll-behavior: smooth`, defined in `src/layouts/BaseLayout.astro` so it persists across Astro `<ClientRouter />` navigations while keeping React `.tsx` files pure for `astryx doctor`.

## Pages

- **Home (`/`, `HomePage.tsx`)**:
  1. **Hero & Media Carousel**: Geist Serif `display-1` hero title (`2027 UNH MECC`) and a full-width (`gap={0}`, `100%` slide width) 16:9 Astryx `<Carousel>` with `useSnapPaging({ pages: 'item' })` mobile touch/trackpad swipe paging and prev/next loop controls.
  2. **Team**: 2027 roster from `details/MEMBERS.md` (no count badge) in a responsive `<Grid>` of member `<Card>`s.
  3. **Sponsors**: Borderless normalized `800×240` WebP sponsor logos (`public/sponsors/doe.webp`, `public/sponsors/nh-sea-grant.webp`, `public/sponsors/unh.webp`).
- **Archive Explorer (`/archive`, `ArchivePage.tsx`)**:
  - Miller-column Astryx file explorer framed inside the same `1040px` vertical gridlines (`176px` columns, back/forward history controls, breadcrumbs, `Open Page` action, and live preview pane) built with `Card`, `Layout`, `Toolbar`, `IconButton`, `List`/`ListItem`, `Section`, `MetadataList`, and `AspectRatio`.
  - Columns browse years (`2026`, `2025`, `2024`, `2023`, …) → year sections (`Overview`, `Team`, `Media`) → individual items, linking to `/archive/[year]`.
- **Archive Year Pages (`/archive/[year]`, `ArchiveDetailPage.tsx`)**:
  - Framed in the same `1040px` vertical gridlines with a Geist Serif `display-1` hero title, full-width (`gap={0}`) 16:9 Astryx `<Carousel>` with `useSnapPaging({ pages: 'item' })` mobile swipe paging, Team section (no count badge, when present), and optional project description/Markdown content.
- **Contact (`/contact`, `ContactPage.tsx`)**:
  - Astryx `contact-form` page (`Full Name`, `Email`, `Company / Organization`, `Phone`, `Inquiry Type`, `Message`) framed in the `1040px` vertical gridlines, wired for `PUBLIC_CONTACT_ENDPOINT` (`POST` JSON) with `mailto:mecc@mastcomputing.com` fallback.

## Content and Editing Rules

- **Canonical roster (`details/MEMBERS.md`)**: 2027 current team roster (`title` and `members` YAML frontmatter loaded by the Astro `team` content collection). Order current team cards as faculty advisors, team leads, then remaining members.
- Each team record uses `name`, `title` (complete reader-facing role, e.g., `Mechanical Engineer` or `Ocean Team Lead`), and an optional `description` (leave unset until an approved bio is available).
- The tenth roster entry remains the pending `TBD` Business slot until a member is confirmed.
- Team and archive member records may include an optional `photo` path pointing into `public/`. Photos render in a 4:5 `<AspectRatio fit="cover">` with descriptive `alt` text, `loading="lazy"`, and `decoding="async"`; when omitted, an Astryx `<Avatar>` renders.
- **Archive schema (`details/archive/TEMPLATE.md`)**: Copy to `details/archive/YEAR/index.md` and populate project/member data (`details/archive/2023`–`2026` entries are currently placeholders awaiting historical data). Store media under `public/archive/YEAR/media/` and list root-relative paths under `images`; `coverImage` remains an optional fallback.
- **Official contact & social links**:
  - Address: Kingsbury Hall, 33 Academic Way, Durham, NH 03824
  - Email: `mecc@mastcomputing.com`
  - GitHub: `https://github.com/UNH-MECC`
  - Instagram: `https://www.instagram.com/unhmecc`
- Keep copy concise and factual. Do not fabricate project claims, biographies, or sponsor information.

## Navigation & Verification

- Astro's `<ClientRouter fallback="animate" />` handles same-site navigation without full reloads.
- After layout or component changes, verify with `npm run build` and `npx @astryxdesign/cli doctor --built src` (confirming `built-astryx-purity` passes with 0 failures).
