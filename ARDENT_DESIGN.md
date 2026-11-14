# Ardent Design

A personal design system by Dhison Padma.

**Version 0.3.0**

---

## Overview

Ardent Design is a design philosophy and token system for building digital interfaces that are
precise, intentional, and timeless. It prioritizes clarity over decoration, density over sparsity
(when appropriate), and transparency over abstraction.

The name "Ardent" reflects the system's character: intense, passionate, and burning—but controlled.
Every decision is deliberate. Every element earns its place.

This document is the philosophical foundation. The token specification lives in `tokens.json`
(source of truth). Operational directives for AI agents live in `AGENTS.md`. To apply Ardent to a
new project, copy those three files; nothing else is required.

Ardent targets three surfaces: web, TUI, and GUI. The same vocabulary applies on each — see the
_Cross-Surface Notes_ section below.

---

## Core Principle

**Intentionality over style.**

Ardent Design is neither minimalist nor maximalist. It is _intentional_. Sparse when focus is
required. Dense when information rewards exploration. The context determines the approach; the sin
is arbitrariness.

A portfolio landing page may be quiet and restrained—a doorway. A dashboard or technical
documentation may be dense and layered—a workbench. Both are correct if the decision is conscious.

---

## Philosophy Tenets

There are eight tenets, in a defined order. When forces conflict, apply them in order:
**intentionality** trumps everything; **respect-for-users** is the floor.

The same ordering is machine-readable as `philosophy.tenetOrder` in `tokens.json`.

### 1. Intentionality Over Style

Every design decision requires a reason. Aesthetic choices are not arbitrary preferences but
functional responses to context. If you cannot articulate why an element exists or why it looks the
way it does, reconsider it.

### 2. Transparency

Expose state. Show the system. Don't hide the machine.

Users benefit from understanding what is happening, why, and how. Interfaces should reveal their
inner workings rather than obscuring them behind abstraction. This builds trust and enables mastery.

### 3. Timelessness

Ignore trends. Design for permanence.

If a design would look wrong printed in 1978 or displayed in 2045, reconsider it. Avoid transient
stylistic markers: excessive gradients, shadows-as-decoration, rounded corners as personality
substitute, animations without purpose.

### 4. Precision

Engineered, not decorated.

Every element should feel _built_—considered, calibrated, placed with intention. This is the
aesthetic of control panels, technical documentation, and datasheets. Functional beauty derived from
rigor.

### 5. Functional Density

As complex as it needs to be. No more, no less.

Information is not the enemy. A screen can hold more than one idea. Whitespace is structural—it
creates rhythm and hierarchy—but emptiness for its own sake is waste. Diametrically opposite of
minimalism when the content demands it.

### 6. Warmth Through Craft

The human is visible in the details.

Precision does not mean cold. The care invested in typography, spacing, alignment, and
micro-interactions communicates that a person made this and gave a damn. Warmth emerges from craft,
not from whimsy or decoration.

### 7. Performance Is Design

Fast, lightweight, no bloat.

The experience of speed is part of the aesthetic. A slow interface cannot be beautiful. Performance
is not an implementation detail—it is a design decision.

### 8. Respect for Users

Don't infantilize.

Assume users are capable adults. Be direct, clear, and explicit. Avoid condescending "friendly"
language, unnecessary confirmation dialogs, and hiding functionality behind progressive disclosure
when upfront presentation would serve better.

---

## Influences

Three sources, in descending weight. None is copied; each contributes one thing.

- **U.S. Graphics Company — the aesthetic.** Control panels, terminals, technical documentation.
  Monospace for labels and system text, hairline rules, high contrast, dense display, flat surfaces,
  semantic color. Explicit over implicit; verbosity over opacity.
- **IBM Carbon — the architecture.** A consistent spacing scale, composable components,
  accessibility patterns, and a primitives → semantics → components token structure.
- **Recursive / light brutalism — the temperament.** Systematic design can still breathe: structural
  but approachable. Philosophical only; Recursive is not in the type stack.

---

## Rejections

Ardent Design explicitly rejects:

### Material Design and Its Descendants

Rounded corners as personality substitute. Animation as distraction. Bouncy, infantilizing UI that
assumes user fragility. Soulless and generic.

Examples: Venmo, Yelp, Discord, stock Android.

### Shadows for Depth Simulation

Flat surfaces. No fake elevation. If hierarchy is needed, achieve it through spacing, scale, weight,
or border treatment—not drop shadows pretending to be z-index.

### Decorative Color

Color is semantic. It means something: action, state, error, accent. It is never wallpaper.

### Animation Without Purpose

Motion must communicate—a state change, a transition, feedback. Never decoration, never delay, never
spectacle. The token system canonicalizes this: `motion.duration.* = 0ms`,
`motion.easing.* = linear`. "No animation" is a value, not an implication.

### Hiding Complexity

Don't abstract away the system to "protect" users. Expose controls. Show options. Trust capability.

---

## Typography

Ardent Design uses four installed faces and three semantic jobs. Inter structures. Luxi Sans reads.
Old Standard TT essays. Go Mono signals. They do not trade places.

### Sans-Serif (Inter): Display, Headings, Buttons

**Stack:** Inter → Helvetica Neue → Arial → sans-serif

Headings (H1–H4), display type, buttons, and structural hierarchy. Bold weight on all heading levels.

### Text (Luxi Sans): Body and UI Copy

**Stack:** Luxi Sans → Helvetica Neue → Arial → sans-serif

Default body copy, section ledes, form fields, tables, cards, and operator-facing sentences. Line-height
1.4 for dense reading rhythm.

### Serif (Old Standard TT): Prose and Quotation

**Stack:** Old Standard TT → Source Serif → Domine → Times New Roman → serif

Reserved for the manifesto essay, colophon, sidenotes, short quotations, and the cover ampersand — not
the default body surface.

### Monospace (Go Mono): Labels, Metadata, Code

**Stack:** Go Mono → Geist Mono → IBM Plex Mono → monospace

Labels (weight 700), captions, metadata, timestamps, and code. Go Mono ships only 400 and 700 — do not
simulate bold with `font-medium` on mono (`font-synthesis: none` on `.font-mono`).

### Type Scale

Eight sizes exist (`fontSize.xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `4xl`, `6xl`). There are no
others; a size that is not on the scale is a bug.

### Typography Tokens

| Role       | Family | Size          | Weight | Line Height | Letter Spacing |
| ---------- | ------ | ------------- | ------ | ----------- | -------------- |
| display    | Sans   | 6xl · 3.75rem | 700    | 1.1         | −0.025em       |
| heading1   | Sans   | 4xl · 2.25rem | 700    | 1.1         | −0.025em       |
| heading2   | Sans   | 2xl · 1.5rem  | 700    | 1.25        | 0              |
| heading3   | Sans   | xl · 1.25rem  | 700    | 1.25        | 0              |
| heading4   | Sans   | lg · 1.125rem | 700    | 1.4         | 0              |
| body       | Text   | base · 1rem   | 400    | 1.4         | 0              |
| bodyLarge  | Text   | lg · 1.125rem | 400    | 1.4         | 0              |
| bodySmall  | Text   | sm · 0.875rem | 400    | 1.4         | 0              |
| prose      | Serif  | base · 1rem   | 400    | 1.4         | 0              |
| proseLarge | Serif  | lg · 1.125rem | 400    | 1.4         | 0              |
| label      | Mono   | xs · 0.75rem  | 700    | 1.4         | 0.05em (UC)    |
| code       | Mono   | sm · 0.875rem | 400    | 1.4         | 0              |
| caption    | Mono   | xs · 0.75rem  | 400    | 1.4         | 0              |
| data       | Mono   | xs · 0.75rem  | 400    | 1.4         | 0 · tabular    |
| metric     | Mono   | xl · 1.25rem  | 700    | 1.25        | 0 · tabular    |

Dense UI defaults to `bodySmall`; `body` is for ledes and standalone reading. Every figure a reader
may compare with another is `data`: tabular numerals, right-aligned in tables.

### Glyph Coverage

Luxi Sans has no arrows; Go Mono has arrows, box-drawing, and block elements. Set `→ ↑ ↓ ● ▲ ■ ◊ ○`
and all box-drawing in mono, even inside a sentence set in text.

---

## Color

### Philosophy

Harsh, punchy, high-contrast monochrome foundation with semantic accent colors. Color is never
decorative—it always signifies something. Maximum contrast for maximum impact.

### Palette

**Base:** Harsh white and harsh black for primary surfaces.

- Light mode primary background: `#FFFFFF` (white)
- Light mode secondary background: `#FAFAFA` (gray.50)
- Light mode text: `#000000` (black)
- Dark mode primary background: `#000000` (black)
- Dark mode secondary background: `#050505` (gray.950)
- Dark mode text: `#FFFFFF` (white)

**Accent Colors** (four; no others):

| Color     | Primary | Hex       | Usage                                          |
| --------- | ------- | --------- | ---------------------------------------------- |
| Emerald   | 400     | `#26AB62` | Success, confirmation, positive actions        |
| Goldenrod | 500     | `#FDB515` | Warnings, cautions, attention-required states  |
| Ocean     | 500     | `#0060BF` | Links, informational states, secondary actions |
| Red       | 500     | `#DC2626` | Errors, destructive actions, critical alerts   |

Each accent (and gray) carries a full **50–900 scale** for subtle backgrounds, hover states, and
text variations. The "primary" step is the canonical signal — emerald is 400 (the buttons use it
directly), the rest are 500.

### Status

Five tones carry all state. Each binds a glyph, so state never rests on color alone, and each is
always accompanied by a word.

| Tone    | Glyph | Text          | Border        | Surface      | Fill          | Means                      |
| ------- | ----- | ------------- | ------------- | ------------ | ------------- | -------------------------- |
| neutral | ○     | gray.600      | black         | gray.50      | black         | Idle, stopped, no verdict  |
| success | ●     | emerald.600   | emerald.500   | emerald.50   | emerald.500   | Healthy, done, confirmed   |
| warning | ▲     | goldenrod.700 | goldenrod.500 | goldenrod.50 | goldenrod.500 | Degraded, needs attention  |
| info    | ◊     | ocean.600     | ocean.500     | ocean.50     | ocean.500     | In progress, informational |
| error   | ■     | red.600       | red.500       | red.50       | red.500       | Failed, blocking           |

Direction and judgment are separate: an arrow says which way a number moved, the tone says whether
that is good. A falling delay count is `↓` and success.

### Color Tokens — Light Mode

| Token          | Resolves to         | Usage                          |
| -------------- | ------------------- | ------------------------------ |
| bg.primary     | white               | Page background (harsh)        |
| bg.secondary   | gray.50             | Card / panel background        |
| bg.tertiary    | gray.100            | Hover, subtle fills, surround  |
| bg.inverse     | black               | Inverted surfaces, terminals   |
| bg.accent      | emerald.500         | Success states                 |
| bg.warning     | goldenrod.50        | Warning containers             |
| bg.info        | ocean.50            | Informational callouts         |
| bg.error       | red.50              | Error containers               |
| text.primary   | black               | Body, headings, primary ink    |
| text.secondary | gray.600            | Labels, metadata, captions     |
| text.muted     | gray.400            | Disabled, placeholder, hint    |
| text.accent    | emerald.600         | Success text on light bg       |
| text.warning   | goldenrod.700       | Warning text on light bg       |
| text.info      | ocean.600           | Informational text             |
| text.link      | ocean.600           | Link text                      |
| text.error     | red.600             | Error text on light bg         |
| border.default | black · 1px         | Standard borders (composite)   |
| border.strong  | black · 2px         | Emphasized borders (composite) |
| border.muted   | gray.200 · 1px      | Subtle dividers (composite)    |
| border.accent  | emerald.500 · 1px   | Accent borders                 |
| border.warning | goldenrod.500 · 1px | Warning borders                |
| border.info    | ocean.500 · 1px     | Info borders                   |
| border.error   | red.500 · 1px       | Error borders                  |
| border.focus   | black · 2px         | Focus ring                     |

**Border tokens are composite** — each binds `color` AND `width`. Consumers pick one token, not two.
Dark mode inverts appropriately; see `tokens.json` for the full mapping.

---

## Spacing

### Philosophy

Tight, consistent rhythm creates density without chaos. Ardent uses a 4px base unit with a monotonic
scale — **step number tracks size; there are no synonyms**.

### Scale

```
space.0    →  0
space.px   →  1px
space.0.5  →  0.125rem  (2px)
space.1    →  0.25rem   (4px)
space.1.5  →  0.375rem  (6px)
space.2    →  0.5rem    (8px)
space.2.5  →  0.625rem  (10px)
space.3    →  0.75rem   (12px)
space.3.5  →  0.875rem  (14px)
space.4    →  1rem      (16px)
space.5    →  1.25rem   (20px)
space.6    →  1.5rem    (24px)
space.7    →  1.75rem   (28px)
space.8    →  2rem      (32px)
space.9    →  2.25rem   (36px)
space.10   →  2.5rem    (40px)
space.11   →  2.75rem   (44px)
space.12   →  3rem      (48px)
space.14   →  3.5rem    (56px)
space.16   →  4rem      (64px)
space.20   →  5rem      (80px)
space.24   →  6rem      (96px)
space.28   →  7rem      (112px)
space.32   →  8rem      (128px)
```

### Semantic Spacing

| Context               | Token                    | Value          |
| --------------------- | ------------------------ | -------------- |
| Page margin (mobile)  | spacing.page.margin      | 0.75rem        |
| Page margin (desktop) | spacing.page.marginLg    | 1.25rem        |
| Page max-width        | spacing.page.maxWidth    | 42.375rem      |
| Page max-width (doc)  | spacing.page.maxWidthDoc | 47.5rem        |
| Section gap           | spacing.section.gap      | 2.5rem         |
| Section gap (small)   | spacing.section.gapSm    | 1.25rem        |
| Section head to body  | spacing.section.headGap  | 1rem           |
| Paragraph stack       | spacing.stack.paragraph  | 0.75rem        |
| Group stack           | spacing.stack.group      | 1.25rem        |
| Tight stack           | spacing.stack.tight      | 0.5rem         |
| Card padding          | spacing.card.padding     | 0.75rem        |
| Card padding (large)  | spacing.card.paddingLg   | 1.25rem        |
| Card internal gap     | spacing.card.gap         | 0.75rem        |
| Panel padding         | spacing.panel.padding    | 0.5rem         |
| Panel head padding    | spacing.panel.head\*     | 0.25rem 0.5rem |
| Table cell padding    | spacing.cell.padding\*   | 0.25rem 0.5rem |
| Inline gap            | spacing.inline.gap       | 0.375rem       |
| Inline gap (medium)   | spacing.inline.gapMd     | 0.5rem         |
| Inline gap (large)    | spacing.inline.gapLg     | 0.75rem        |
| Control padding (X)   | spacing.control.paddingX | 0.75rem        |
| Control padding (Y)   | spacing.control.paddingY | 0.375rem       |

---

## Borders, Surfaces, Radius, Motion

### Borders

Flat surfaces. No shadows. Borders are structural — they delineate, they don't decorate.

| Token                | Value |
| -------------------- | ----- |
| borderWidth.0        | 0     |
| borderWidth.hairline | 1px   |
| borderWidth.default  | 2px   |
| borderWidth.thick    | 4px   |

### Border Radius

Ardent rejects rounded corners. Only `borderRadius.none` (`0`) exists as a primitive. Components
reference it explicitly so the rejection is enforced at the token level, not merely conventional.

### Motion

Ardent rejects animation-without-purpose. The token system canonicalizes the absence:

| Token                   | Value  |
| ----------------------- | ------ |
| motion.duration.instant | 0ms    |
| motion.duration.fast    | 0ms    |
| motion.duration.normal  | 0ms    |
| motion.easing.\*        | linear |

"No animation" is a token value, not an implication.

### Focus

Every interactive element resolves the same focus ring, shown on keyboard focus. Controls do not
signal focus any other way.

| Token        | Value    |
| ------------ | -------- |
| focus.color  | black    |
| focus.width  | 2px      |
| focus.offset | 0.125rem |
| focus.style  | solid    |

### Component Border Defaults

- **Cards:** Hairline border, no radius, no shadow
- **Buttons:** Hairline border, no radius
- **Inputs:** Hairline border, no radius
- **Panels and tables:** Hairline frame, hairline rule under the head, muted rules between rows
- **Dividers:** Hairline (default) or 2px (strong), full-width rules
- **Totals:** 3px double rule above, as in a paper ledger

Borders are pure black (`#000000`), never `gray.900`. Adjacent cells share one hairline; they never
double up.

---

## Layout Patterns

### Default Page Container (Document Style)

Unless otherwise specified, a page is a single centered document on a gray desk.

**From the `sm` breakpoint up:**

- Content in a centered container, `max-width: 42.375rem` (`678px`)
- `gray.100` desk behind it; white document
- Hairline black frame on all four sides
- Body vertical padding grows with the viewport (`1.5rem`, `2.25rem`, `3rem`)

**Below `sm`:**

- Full-width, no desk, no vertical padding
- Hairline rules top and bottom only

### Spec-Grade Document Container

Reference and data-heavy material — spec sheets, dashboards-in-a-document, this file — widens to
`spacing.page.maxWidthDoc` (`47.5rem` / `760px`). This is a documented exception, not free rein.

```tsx
<body className="min-h-screen bg-gray-100 sm:py-6 md:py-9 lg:py-12">
  <div className="mx-auto w-full max-w-[760px] border-y border-black bg-white sm:border-x">
    <main className="px-3 md:px-5">{children}</main>
  </div>
</body>
```

### Sections

A section opens with a two-digit number in muted mono, its title as a `label` in black, optional
right-aligned `caption` metadata, then a hairline rule. Where the viewport has room beside the
document, the same numbered list sits fixed in the margin as navigation.

### Wide Content

Tables, terminals and grids that cannot shrink scroll horizontally inside their own frame. The page
itself never scrolls sideways. A scrolling frame is keyboard-focusable and named.

---

## Components

### Cards

A free-form container: hairline black border on `gray.50`, no shadow, no radius, `0.75rem` padding
and internal gap.

### Panels

The default frame for data. A hairline box with a `gray.50` head strip (label title left, caption
metadata right, `0.25rem 0.5rem`) over a white body. Tables sit flush inside; other content gets
`0.5rem` padding. Prefer a Panel to a Card whenever the content has a name.

### Buttons

Four variants. All share: no radius, Inter medium, uppercase, `0.05em` tracking, padding
`0.375rem 0.75rem`, no animation.

- **Primary:** `emerald.400` background, black text, black border. Hover: `emerald.500` background
  and border, white text.
- **Secondary:** Transparent, `goldenrod.500` border, black text. Hover: `goldenrod.500` background;
  text stays black (white on goldenrod fails contrast).
- **Ghost:** Transparent, no border, black text. Hover: `gray.100` background.
- **Danger:** Transparent, `red.500` border, `red.700` text. Hover: `red.500` background, white
  text. Destructive confirmation only.
- **Disabled (any variant):** `gray.100` background, `gray.300` border, `gray.400` text.

### Links

Ocean blue (`text.link`), underlined. Hover: `gray.600`, still underlined. A trailing mono arrow
marks direction (`→` onward, `↑` back).

### Form Controls

Hairline black border, no radius, white background, padding `0.375rem 0.625rem`. Label above in
`label` style; value in `bodySmall`. A hint or error sits below in `caption` and is programmatically
tied to the control. Invalid: `red.500` border and `red.600` message — the two are one state and
cannot disagree. Checkboxes are a `0.875rem` square, black when checked. Selects use a solid black
caret.

### Status, Badges, Callouts

- **Status:** glyph + uppercase mono word in the tone's text color. The inline answer to "what state
  is this in?"
- **Badge:** uppercase mono in a hairline tone-colored box, never filled. For classification (a
  version, a tier, a finding).
- **Callout:** tone border on tone surface. A bold mono code first (`AUTH-401`), then one sentence
  in `bodySmall`.

### Tables

Mono `label` head on `gray.50` over a black rule; `data` cells with `0.25rem 0.5rem` padding; muted
rules between rows. Numbers right-aligned with tabular numerals and their unit. The identifying
column is bold. Missing values are an em dash, never zero. Sortable heads show `▲`/`▼` and put
unmeasured rows last in both directions.

### Metrics

Uppercase caption label, `metric` value with a caption unit, change at the right as arrow + amount
in a tone, optional bar sparkline beneath. Metrics tile in a grid that shares hairlines.

### Tabs

Uppercase mono tabs in a `gray.50` strip. The selected tab inverts: white on black, bold.

### Meters

A `0.5rem` hairline box filled from the left. Fill is black until a threshold is crossed, then the
warning or error fill. The percentage is printed beside it.

### Terminal

Black surface, white mono `data` text at line-height 1.2 so box-drawing glyphs join. Dim text is
`gray.400`; tones use the 300–400 steps for legibility on black.

### Dividers

Hairline rules: default (black, 1px), strong (black, 2px), muted (`gray.200`, 1px).

### Labels

Uppercase mono, `xs`, weight 700, `0.05em` tracking, `gray.600`. Labels mark boundaries and
categories; they are metadata, not content headings.

### Annotations

A specimen or figure may carry one caption line beneath it, opened by a mono `↑`, stating what the
reader should notice. One line, facts only.

---

## Data Display

Data is where the system earns its keep. These rules are not stylistic.

- **Ink carries the measurement.** Series are black, then `gray.400`. Accent color is spent only on
  the threshold that was crossed and the marks that crossed it.
- **Healthy recedes.** The normal state is gray; exceptions carry color and a glyph. A wall of green
  is decoration.
- **One axis.** Never two y-scales on one chart. Draw the threshold as a dashed line; do not imply
  it.
- **Show the number.** Nothing a reader needs waits behind a hover. Charts get a legend and a
  text summary; a table is always an acceptable chart.
- **Compute, don't assert.** Totals, percentages, "balanced", and "3 of 8" are derived from the
  data on screen so they cannot disagree with it.
- **Empty states instruct.** Say what is empty and what to do about it, in one line.
- **Flat marks.** Square bar ends, 1.5px lines, hairline axes, no gradients, no animation.

---

## Density and Whitespace

### When to Be Sparse

- Landing pages, portfolios, marketing sites
- Onboarding flows
- Single-focus tasks
- When the goal is orientation, not exploration

### When to Be Dense

- Dashboards and data displays
- Technical documentation
- Reference materials
- Admin interfaces
- When users need to scan, compare, or find

### The Rule

Ask: "What does the user need here?" If they need focus, create space. If they need information,
provide density. Never sparse for aesthetic purity. Never dense for visual impressiveness.

---

## Cross-Surface Notes

Ardent targets web, TUI, and GUI. The same vocabulary applies on each. See the `surfaces` block in
`tokens.json` for the full mapping.

### Web

CSS custom properties generated from `tokens.json`. Hairlines render as 1px solid borders; flat
surfaces, no shadow.

### TUI

ANSI escape codes. Terminal font (monospace) for everything by default — no family swap needed.
Accent colors map to standard ANSI palette:

| Semantic  | ANSI       | Notes                            |
| --------- | ---------- | -------------------------------- |
| primary   | 0 / 15     | Default fg/bg (terminal palette) |
| secondary | 8          | Bright black for muted labels    |
| accent    | 2 (green)  | Emerald                          |
| warning   | 3 (yellow) | Goldenrod                        |
| info      | 4 (blue)   | Ocean                            |
| error     | 1 (red)    | Red                              |

Hairlines render via box-drawing glyphs (`─ │ ┌ ┐ └ ┘`); strong borders use double glyphs
(`═ ║ ╔ ╗ ╚ ╝`). Captions use the ANSI dim attribute (`\u001b[2m`). Status keeps its glyph and
uppercase word; meters render as `█` over a `░` track. Pad every row to the same cell count.

### GUI

Platform-native rendering (Qt / Cocoa / Win32 / GTK). Use the same hex values; respect the
platform's dark-mode toggle. Same four faces (Inter, Luxi Sans, Old Standard TT, Go Mono); fall back
to the platform system mono if Go Mono is not installed. 1px hairline at logical pixels. No
platform-native rounded corners or drop shadows.

---

## For AI Agents and Models

Operational directives for AI agents working in an Ardent project live in **`AGENTS.md`** at the
project root. That file is the working contract — Do / Don't / Judgment Calls — and references this
document and `tokens.json`.

This separation is intentional: `ARDENT_DESIGN.md` is philosophical, `AGENTS.md` is operational.

### File Reference

- `tokens.json` — token source of truth (color, type, spacing, borders, motion, focus, surfaces).
- `ARDENT_DESIGN.md` — this file; philosophical foundation.
- `AGENTS.md` — operational directives for AI agents.

The reference implementation is this repository's `src/` (Next.js + Tailwind). It reads its palette
and version from `tokens.json`; treat its components as worked examples, not as a dependency.

---

## Summary

Ardent Design is:

- **Intentional** — every decision has a reason
- **Transparent** — the system is visible
- **Timeless** — immune to trends
- **Precise** — engineered, not decorated
- **Dense when needed** — information is not the enemy
- **Warm through craft** — care is visible in details
- **Fast** — performance is design
- **Respectful** — users are capable adults

Build with these principles and the system will cohere.

---

_Simple complexity. Ridding the spaces between aesthetics and function._
