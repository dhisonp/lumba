# Ardent Design — Agent Directives

The working contract for applying Ardent to any project. `tokens.json` holds the values,
`ARDENT_DESIGN.md` holds the reasons, this file holds the rules. When they disagree, `tokens.json`
wins on values and `ARDENT_DESIGN.md` wins on intent; report the disagreement.

## Applying Ardent to a New Project

1. Copy `tokens.json`, `ARDENT_DESIGN.md` and this file into the project root.
2. Install the four faces: Inter, Luxi Sans, Old Standard TT, Go Mono. Load only weights 400 and 700
   for Luxi Sans and Go Mono, 400/500/700 for Inter. Disable font synthesis on mono.
3. Generate the platform's theme from `tokens.json` (CSS custom properties, a Tailwind theme, a
   terminal palette). Read values from the file; do not retype them.
4. Reset the platform defaults that fight the system: border radius to `0`, shadows to none,
   transitions to `0ms`, focus ring to 2px solid black with a 2px offset.
5. Build from semantic tokens first, primitives only when no semantic fits.

## Do

- Use the document container unless the product genuinely needs an application shell.
- Give every data region a Panel: hairline frame, `gray.50` head strip, label title, caption meta.
- Set labels, captions, figures, identifiers, timestamps and code in mono. Set sentences in text.
  Set headings and buttons in sans.
- Right-align numbers, use tabular numerals, and print the unit.
- Express state as glyph + word + tone, using the five tones in `semantic.status`.
- Keep healthy states gray and spend color on exceptions.
- Derive every total, percentage and count from the data being shown.
- Put filters directly above the data they filter and show the resulting count.
- Let wide content scroll inside its own frame; keep the page from scrolling sideways.
- State what the reader should notice in one annotation line when a figure needs it.

## Don't

- No border radius. No box shadows. No gradients. No animation or transition.
- No color for decoration, branding, or series identity. Color means state.
- No size off the type scale; no weight other than 400 or 700 on mono and text.
- No serif for UI or tables; no mono for paragraphs.
- No `gray.900` borders. Borders are black or `gray.200`.
- No information available only on hover, and no state shown by color alone.
- No zero where a value is unknown; use an em dash and sort it last.
- No dual-axis charts, pie charts, or legends that the reader must decode to find the exception.
- No friendly filler: no exclamation marks, emoji, "Oops", or confirmation dialogs for reversible
  actions.

## Judgment Calls

- **Sparse or dense?** Ask what the reader needs here. Orientation gets space; scanning, comparing
  and finding get density. Decide per screen and be able to say why.
- **Card or Panel?** If the content has a name, Panel. Card is for free-form content only.
- **Status or Badge?** Status answers "what state is it in". Badge classifies. Don't use both for
  one fact.
- **Chart or table?** Default to the table. Chart only when the shape of the data is the message.
- **Reading or spec width?** 678px for prose, 760px when tables or grids need the room.
- **A tenet conflict?** Apply `philosophy.tenetOrder` from `tokens.json`, top first.

## Before You Finish

- [ ] No radius, shadow, gradient, or transition anywhere in the output.
- [ ] Every color in use maps to a status tone, a link, or the monochrome base.
- [ ] Every interactive element shows the shared focus ring and has an accessible name.
- [ ] Figures align, carry units, and agree with the totals shown.
- [ ] The layout holds at 375px wide with no page-level horizontal scroll.
- [ ] You can state the reason for each element on the screen.
