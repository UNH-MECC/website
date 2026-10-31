# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Competition judges and partners, who need to understand the current project and the team's work across past competition years.
- Current and prospective team members, who need to learn about the current project, team, and the team's history.

## Product Purpose

Present the UNH Marine Energy Collegiate Competition team's current project and members, and preserve past years' work in a browsable archive.

## Positioning

No distinct approach or strength that differentiates the team's work has been confirmed. Do not invent competitive claims or positioning.

## Operating Context

The site is a public-facing companion to the team's participation in the Marine Energy Collegiate Competition. Current team and archive content is maintained in Markdown files in the repository.

## Capabilities and Constraints

- The static Astro site presents the current project, current roster, sponsor area, and project archive organized by year.
- `details/MEMBERS.md` is the canonical current roster. A tenth Business roster slot is pending confirmation.
- Each archive year is defined in `details/archive/YEAR/index.md`, following `details/archive/TEMPLATE.md`; its project and member details may be incomplete.
- The current project, sponsor media, and member biographies contain placeholders. Do not present placeholder text as factual content or invent missing details.
- The project uses Astro and requires Node.js 22.19 or newer, as documented in `README.md`.

## Brand Commitments

- Preserve the UNH identity and the Marine Energy Collegiate Competition context.
- Browser-ready UNH logos are in `public/branding/logos/`. Brand source material and the saved Etched reference are in `branding/`.
- The public site links to the team's GitHub (`https://github.com/UNH-MECC`) and Instagram (`https://www.instagram.com/unhmecc`) accounts.

## Evidence on Hand

- Current team names and roles are recorded in `details/MEMBERS.md`; biographies and photos are not yet supplied.
- Archive entries for 2023–2026 exist under `details/archive/`, but project descriptions, images, and member data may be empty.
- The repository contains UNH logo assets and official social links. No sponsor media is currently supplied.

## Product Principles

- Represent the team's current competition work accurately.
- Keep the current roster and historical project records easy to find.
- Preserve UNH identity and the competition context.
- Treat placeholders and missing evidence as unknowns; do not fabricate project claims, biographies, or sponsor information.
