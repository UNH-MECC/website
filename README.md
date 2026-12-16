# UNH MECC Website

The official website for the **University of New Hampshire Marine Energy Collegiate Competition (UNH MECC)** team — showcasing the current year's team, project gallery, sponsors, contact form, and an interactive archive of past competition years.

Built as a static site with **Astro**, **React**, and the **Astryx** design system, and deployed on **Cloudflare Pages**.

## Updating Content

### Team Members (`details/MEMBERS.md`)

Edit the YAML frontmatter in `details/MEMBERS.md` to add, reorder, or update team cards (ordered as faculty advisors, team leads, then remaining members). Each member requires `name` and `title`, and supports optional profile fields:

```yaml
members:
  - name: "Jane Doe"
    title: "Ocean Team Lead"
    photo: "/archive/2027/media/jane-doe.webp" # optional
    bio: "Short member biography."             # optional
    major: "Mechanical Engineering"            # optional
    graduationYear: "2027"                     # optional
    linkedin: "https://www.linkedin.com/in/..." # optional
    github: "https://github.com/..."           # optional
```

### Competition Archive (`details/archive/<YEAR>/index.md`)

Copy `details/archive/TEMPLATE.md` to `details/archive/<YEAR>/index.md` and store that year's photos in `public/archive/<YEAR>/media/`. When adding entries to `images` or `members`, **replace `[]`** with standard YAML `- ` list items (only keep `[]` when a list is empty). Archive `members` use the exact same fields as `details/MEMBERS.md`:

```yaml
---
year: "2026"
projectTitle: "Project Name"
projectDescription: "Brief summary of the project."
coverImage: "" # optional single-image fallback
images:
  - "/archive/2026/media/hero.webp"
  - "/archive/2026/media/testing.webp"
members:
  - name: "Jane Doe"
    title: "Ocean Team Lead"
    photo: "/archive/2026/media/jane-doe.webp"
    major: "Mechanical Engineering"
    graduationYear: "2026"
---

Optional Markdown write-up shown on the year's detail page.
```

> Normalized sponsor logos live in `public/sponsors/`, while original logo files stay in `public/branding/logos/` and source materials live in `branding/`.

## Running Locally

Requires **Node.js 22.19** or newer.

```sh
npm install
npm run dev
```

Build the static site and preview it locally:

```sh
npm run build
npm run preview
```
