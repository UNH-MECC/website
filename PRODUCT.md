# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Competition judges and partners, who need to understand the current project and the team's work across past competition years.
- Current and prospective team members, who need to learn about the current project, team, and the team's history.
- Sponsors, collaborators, and prospective members reaching out via the contact page.

## Product Purpose

Present the UNH Marine Energy Collegiate Competition team's current project, team roster, and sponsors, provide a contact channel, and preserve past years' work in a browsable archive.

## Positioning

No distinct approach or strength that differentiates the team's work has been confirmed. Do not invent competitive claims or positioning.

## Operating Context

The site is a public-facing companion to the team's participation in the Marine Energy Collegiate Competition. Current team and archive content is maintained in Markdown files in the repository, rendered as a static Astro site using the custom `mecc-dark` Astryx theme (extending `@astryxdesign/theme-neutral`).

## Capabilities and Constraints

- **Home (`/`)**: Displays the `2027 UNH MECC` Instrument Serif hero title, a full-width 16:9 media carousel (`public/placeholders/slide-1.webp`–`slide-4.webp`), the 2027 team roster, and sponsor logos (`public/sponsors/doe.webp`, `nh-sea-grant.webp`, `unh.webp`).
- **Archive (`/archive` and `/archive/[year]`)**: Provides a Miller-column archive file explorer at `/archive` and dedicated per-year detail pages at `/archive/[year]` with a 16:9 carousel, team grid (when present), and project description/Markdown content.
- **Contact (`/contact`)**: Provides a validated contact form (`Full Name`, `Email`, `Company / Organization`, `Phone`, `Inquiry Type`, `Message`) wired for `PUBLIC_CONTACT_ENDPOINT` with a `mailto:mecc@mastcomputing.com` fallback.
- `details/MEMBERS.md` is the canonical 2027 current team roster (ordered: faculty advisors, team leads, remaining members). A tenth `TBD` Business roster slot is pending confirmation.
- Each archive year is defined in `details/archive/YEAR/index.md`, following `details/archive/TEMPLATE.md`; its project and member details may be incomplete.
- Current project media/copy and member biographies contain placeholders or remain unconfirmed. Do not present placeholder content as factual claims or invent missing details.
- The project uses Astro and requires Node.js 22.19 or newer, as documented in `README.md`.

## Identity & Links

- Communicate the Marine Energy Collegiate Competition context clearly using the `mecc-dark` dark-mode design system.
- Official contact and social links:
  - Address: Kingsbury Hall, 33 Academic Way, Durham, NH 03824
  - Email: `mecc@mastcomputing.com`
  - GitHub: `https://github.com/UNH-MECC`
  - Instagram: `https://www.instagram.com/unhmecc`

## Evidence on Hand

- 2027 current team names and roles are recorded in `details/MEMBERS.md`; biographies and photos are not yet supplied.
- Normalized borderless `800×240` WebP sponsor logos exist in `public/sponsors/` (`doe.webp`, `nh-sea-grant.webp`, `unh.webp`).
- Archive entries for 2023–2026 exist under `details/archive/` as placeholders awaiting historical project descriptions, images, and member data.
- Official contact details and social links are confirmed.

## Product Principles

- Represent the team's current competition work accurately.
- Keep the current roster, sponsor recognition, contact form, and historical project records easy to find.
- Maintain a clean dark-mode presentation using Astryx components, tokens, and the `mecc-dark` theme.
- Treat placeholders and missing evidence as unknowns; do not fabricate project claims, biographies, or sponsor information.
