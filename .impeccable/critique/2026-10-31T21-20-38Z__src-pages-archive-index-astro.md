---
target: archive card navigation
total_score: 24
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 1
target_identity: "file:C:\\Users\\Miles\\Documents\\MECC\\Projects\\website\\src\\pages\\archive\\index.astro"
target_fingerprint: "sha256:5124868107c66202161bf3981db6b9a3da196e7d824ece648f041d2bc5f64101"
target_path: "C:\\Users\\Miles\\Documents\\MECC\\Projects\\website\\src\\pages\\archive\\index.astro"
timestamp: 2026-10-31T21-20-38Z
slug: src-pages-archive-index-astro
---
Method: dual-agent (A: /root/archive_design_review · B: /root/archive_detector_evidence)

## Design health

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 2 | The selected year is marked, but the card itself has no visible year or title. |
| 2 | Match between system and real world | 3 | A year-based project archive is a familiar model. |
| 3 | User control and freedom | 3 | Direct year buttons complement scroll and swipe; no interaction cue is provided. |
| 4 | Consistency and standards | 3 | Selection states and native buttons are clear; navigation differs by screen size. |
| 5 | Error prevention | 2 | Blank gray cards give little preview before opening a project. |
| 6 | Recognition rather than recall | 2 | Visitors must connect the selected year button with the unlabeled card. |
| 7 | Flexibility and efficiency | 3 | Visitors can jump by year or browse sequentially. |
| 8 | Aesthetic and minimalist design | 3 | The stage is clean and focused, but missing archive content makes the cards feel unfinished. |
| 9 | Error recovery | 2 | There is no visible fallback for missing project media or content. |
| 10 | Help and documentation | 1 | Scroll and swipe behavior has no discoverability cue. |
| **Total** |  | **24/40** | **Acceptable** |

## Design specificity

**LLM assessment:** The interaction is unusually specific to this archive: the desktop carousel advances through years at a paced interval, while mobile uses horizontal drag and retains direct year selection. But the cards currently render without images or project metadata, so the visual navigation itself feels generic and incomplete.

**Deterministic scan:** One broken-image warning at src/pages/archive/index.astro:44. This is a false positive for a broken asset: it flags the second crossfade image, whose src is assigned later by the image-cycle script. The archive's actual entries also lack media, which explains the visible gray placeholders.

**Visual overlay:** Not available; this session has no browser automation tool. The review is based on source and archive data, not a rendered page.

## Overall impression

The navigation model is thoughtful, but the card needs to identify the year and project before asking visitors to click through. At present, the year controls carry most of that meaning while the prominent card is blank.

## What's working

- The selected year is reflected by both the active card and aria-pressed year button.
- Mobile logic distinguishes horizontal drags from vertical page scrolling and suppresses accidental card clicks after a swipe.
- Direct year selection complements the carousel, and inactive cards are removed from the tab order and accessibility tree.

## Priority issues

1. **[P1] The card has no visible identity.** The card anchor has an accessible label, but no visible year or title; all four current archive records have empty media and project fields. Visitors must infer which project the gray card represents from the separate timeline. Add a visible year and project title when known, with a year-labeled fallback state when details or images are missing. **Suggested command:** $impeccable polish.

2. **[P2] Scroll and swipe discovery is weak.** The desktop card invites a click, but the page does not explain that scrolling advances years; mobile's horizontal drag is also uncued. Add a restrained, device-appropriate hint that can disappear after interaction. **Suggested command:** $impeccable clarify.

3. **[P2] Selection can hide the focused card.** If keyboard focus is on the active card and scrolling changes the selected year, setSelectedIndex marks the previous card aria-hidden and removes it from the tab order without moving focus. Keep focus in an exposed element or move it deliberately, and announce selection changes where needed. **Suggested command:** $impeccable audit.

4. **[P3] The year selector may become crowded as the archive grows.** Four current years fit the visible-choice guideline, but every added year becomes another button in the same row. Plan a responsive overflow or grouping treatment before the timeline grows beyond four or starts squeezing on narrow screens. **Suggested command:** $impeccable adapt.

## Persona red flags

- **Jordan, first-time visitor:** sees a blank gray card and years, but has no visible project title to connect the card with the selected year.
- **Sam, keyboard and screen-reader user:** can reach the year buttons and active card, but scrolling can hide the focused card from assistive technology.
- **Casey, mobile visitor:** vertical scrolling is preserved during vertical swipes, but the horizontal drag behavior is not signposted.

## Minor observations

- The detector's missing src finding is expected for the deferred crossfade image, not evidence of a failed media URL.
- The present four year buttons do not create an excessive choice set; overflow is a future growth risk.

## Questions to consider

Can each card communicate its year and project before the click? Would a quiet swipe or scroll cue fit the editorial tone, or should the timeline alone carry navigation?
