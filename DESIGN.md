# SpainAntennas — Design System

This document describes the visual theme of **SpainAntennas**, a React web app that shows radio, TV and DAB antennas in Spain on an interactive Mapbox map. It is the single source of truth for the app's look. Any agent or developer building UI for this app should follow it exactly. Where this document is silent, choose the most minimal option consistent with the principles below.

---

## 1. Design principles

1. **Plain and minimalist.** Few colors, low contrast between surfaces, no decoration. The map is the content; the UI frames it quietly.
2. **80s radio-dial lettering.** Wide, squared sans-serif display type (Michroma) and uppercase, widely tracked labels (Saira) evoke the printing on an 80s tuner faceplate. This is the _only_ retro nod: no skeuomorphism, no dial graphics, no frequency ticks, no textures.
3. **One accent color: blue.** A darker blue in light mode, a lighter blue in dark mode, so it always contrasts with its background. Blue is used sparingly: logo, checked checkboxes, active language, links, the dark-mode switch track, focus rings.
4. **Soft depth.** Floating elements (navbar, filter card, map controls) are separated by soft shadows, never by hard borders. Borders are used only for hairline dividers and outlined controls.
5. **Slightly rounded.** Corners are 3–4 px. Never sharp, never pill-shaped (except the theme switch and round markers).
6. **Two themes, same structure.** Light and dark differ only in token values. Never write theme-specific layout.

---

## 2. Typography

### 2.1 Typefaces

| Role                                                               | Family       | Weights                                   | Source       |
| ------------------------------------------------------------------ | ------------ | ----------------------------------------- | ------------ |
| Display: logo wordmark, page titles, section headings, card titles | **Michroma** | 400 only (the family has a single weight) | Google Fonts |
| UI and body: nav links, labels, buttons, body copy                 | **Saira**    | 300, 400, 500, 600, 700                   | Google Fonts |

Fallback stack:

```css
--font-display: 'Michroma', 'Saira', system-ui, sans-serif;
--font-body: 'Saira', system-ui, -apple-system, 'Segoe UI', sans-serif;
```

Loading (in `index.html`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Michroma&family=Saira:wght@300;400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

**Important:** Michroma has no bold. Never set `font-weight` other than 400 on Michroma text, and never rely on weight to express state in Michroma. Use Saira when a weight change is needed (e.g. active nav link).

### 2.2 The "dial label" style

The signature text treatment of the app. Use it for nav links, filter options, the language selector and small eyebrows.

```css
font-family: var(--font-body); /* Saira */
text-transform: uppercase;
letter-spacing: 0.16em–0.18em;
font-size: 12–13px;
font-weight: 400 (inactive) | 500 (labels) | 600 (active);
```

Small Michroma captions (e.g. the filter card title) use `font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase;`.

### 2.3 Type scale

| Token             | Family   | Size / line-height | Weight           | Tracking | Case                        | Usage                                         |
| ----------------- | -------- | ------------------ | ---------------- | -------- | --------------------------- | --------------------------------------------- |
| `display-lg`      | Michroma | 32px / 1.3         | 400              | 0.01em   | Sentence                    | Page title (About)                            |
| `display-md`      | Michroma | 16px / 1.4         | 400              | 0.04em   | Sentence                    | Section heading in content pages              |
| `wordmark`        | Michroma | 15px / 1           | 400              | 0.02em   | As written: `SpainAntennas` | Navbar logo text                              |
| `caption-display` | Michroma | 10px / 1.4         | 400              | 0.22em   | UPPERCASE                   | Floating card titles ("ANTENNAS")             |
| `nav`             | Saira    | 13px / 1           | 400 / 600 active | 0.18em   | UPPERCASE                   | Navbar links                                  |
| `label`           | Saira    | 13px / 1.2         | 500              | 0.16em   | UPPERCASE                   | Filter checkbox labels                        |
| `control`         | Saira    | 12px / 1           | 400 / 600 active | 0.16em   | UPPERCASE                   | Language selector                             |
| `eyebrow`         | Saira    | 12px / 1.4         | 500              | 0.22em   | UPPERCASE                   | Small kicker above page titles (accent color) |
| `body-lg`         | Saira    | 18px / 1.7         | 400              | normal   | Sentence                    | Lead paragraph                                |
| `body`            | Saira    | 16px / 1.75        | 400              | normal   | Sentence                    | Body paragraphs (muted color)                 |
| `body-sm`         | Saira    | 14px / 1.6         | 400              | normal   | Sentence                    | Small print: About credits (muted color)      |
| `fine`            | Saira    | 11px / 1.3         | 400              | normal   | Sentence                    | Map attribution, legal                        |

---

## 3. Color

### 3.1 Tokens

All colors are defined as CSS custom properties on `:root` (light) and `[data-theme="dark"]` (dark). Components must only reference tokens, never hex values.

| Token                  | Light     | Dark      | Usage                                                                                                                     |
| ---------------------- | --------- | --------- | ------------------------------------------------------------------------------------------------------------------------- |
| `--color-bg`           | `#FFFFFF` | `#1E2A3A` | App/page background. Dark is a **grayish slate blue**, never pure black or near-black.                                    |
| `--color-surface`      | `#FFFFFF` | `#253346` | Navbar, floating cards, map controls. In dark mode it is one step lighter than the background.                            |
| `--color-surface-2`    | `#F2F4F7` | `#2D3C51` | Subtle fills: selected segment in the language selector, hover fills.                                                     |
| `--color-text`         | `#1B2330` | `#E6EBF2` | Primary text, active nav link, icons in controls.                                                                         |
| `--color-text-muted`   | `#5E6978` | `#9DABBD` | Secondary text, inactive nav links, body paragraphs, captions, attribution.                                               |
| `--color-border`       | `#DCE1E8` | `#3A4A60` | Hairline dividers, outlined controls (language selector).                                                                 |
| `--color-check-border` | `#9AA4B2` | `#6E7E94` | Border of unchecked checkboxes.                                                                                           |
| `--color-accent`       | `#1D4ED8` | `#7AA7FF` | **Primary blue.** Logo, checked checkbox fill, active language text, links, eyebrows, focus ring, dark-mode switch track. |
| `--color-on-accent`    | `#FFFFFF` | `#0F1E38` | Content drawn on top of the accent (checkbox tick).                                                                       |
| `--color-switch-track` | `#DCE1E8` | `#7AA7FF` | Theme switch track (off = light theme, on = dark theme).                                                                  |
| `--color-switch-knob`  | `#FFFFFF` | `#1E2A3A` | Theme switch knob.                                                                                                        |
| `--color-marker-ring`  | `#FFFFFF` | `#1E2A3A` | 2px ring around map markers so they separate from the map.                                                                |

The accent is a **pure blue** (hue ≈ 220–225°), neither cyan-leaning nor violet-leaning. Do not introduce additional accent colors.

### 3.2 Antenna type colors

Antenna types are color-coded. These colors appear **only** in map markers and in the small dot next to each filter option, never in general UI chrome. The filter offers one option per technology; FM and AM-MW share the radio color.

| Type              | Token           | Light              | Dark      |
| ----------------- | --------------- | ------------------ | --------- |
| Radio (FM, AM-MW) | `--color-radio` | `#D4A106` (yellow) | `#F2C94C` |
| TV (TDT)          | `--color-tv`    | `#1E9E5A` (green)  | `#4CC38A` |
| DAB (DAB+)        | `--color-dab`   | `#3B6FF0` (blue)   | `#7AA7FF` |

### 3.2.1 Placement status colors

Used only by the status badge in antenna details (§6.11): text in the color, on a fill of the same color at 14% alpha. Every pair is ≥ 4.5:1 against its tint on `--color-surface`. The active green leans yellow so it never reads as the TV green.

| Status   | Token                     | Light             | Dark      |
| -------- | ------------------------- | ----------------- | --------- |
| Active   | `--color-status-active`   | `#2A6E1B` (green) | `#9BD66A` |
| Inactive | `--color-status-inactive` | `#B42318` (red)   | `#FF9A91` |
| Unknown  | `--color-status-unknown`  | `#566170` (gray)  | `#AFBCCC` |

### 3.3 Map placeholder / map palette

The real map uses Mapbox's built-in styles, matched to the theme:

- Light theme → `mapbox://styles/mapbox/light-v11`
- Dark theme → `mapbox://styles/mapbox/dark-v11`

Switch the map style together with the app theme. If customizing those styles (optional), aim for these muted values so the map stays quieter than the markers:

| Element      | Light                                     | Dark      |
| ------------ | ----------------------------------------- | --------- |
| Water        | `#D9E3EE`                                 | `#16202D` |
| Land         | `#F2F4F6`                                 | `#212E3E` |
| Major roads  | `#FFFFFF`                                 | `#2E3D52` |
| Minor roads  | `#E3E7EC`                                 | `#283647` |
| Place labels | `#7A8494`, Saira-like, uppercase, tracked | `#7E8CA0` |

### 3.4 CSS

```css
:root {
  --color-bg: #ffffff;
  --color-surface: #ffffff;
  --color-surface-2: #f2f4f7;
  --color-text: #1b2330;
  --color-text-muted: #5e6978;
  --color-border: #dce1e8;
  --color-check-border: #9aa4b2;
  --color-accent: #1d4ed8;
  --color-on-accent: #ffffff;
  --color-switch-track: #dce1e8;
  --color-switch-knob: #ffffff;
  --color-marker-ring: #ffffff;
  --color-radio: #d4a106;
  --color-tv: #1e9e5a;
  --color-dab: #3b6ff0;
  --color-status-active: #2a6e1b;
  --color-status-inactive: #b42318;
  --color-status-unknown: #566170;
  --shadow-float: 0 1px 2px rgba(16, 24, 40, 0.06), 0 4px 14px rgba(16, 24, 40, 0.07);
  color-scheme: light;
}

[data-theme='dark'] {
  --color-bg: #1e2a3a;
  --color-surface: #253346;
  --color-surface-2: #2d3c51;
  --color-text: #e6ebf2;
  --color-text-muted: #9dabbd;
  --color-border: #3a4a60;
  --color-check-border: #6e7e94;
  --color-accent: #7aa7ff;
  --color-on-accent: #0f1e38;
  --color-switch-track: #7aa7ff;
  --color-switch-knob: #1e2a3a;
  --color-marker-ring: #1e2a3a;
  --color-radio: #f2c94c;
  --color-tv: #4cc38a;
  --color-dab: #7aa7ff;
  --color-status-active: #9bd66a;
  --color-status-inactive: #ff9a91;
  --color-status-unknown: #afbccc;
  --shadow-float: 0 1px 2px rgba(5, 10, 20, 0.3), 0 6px 18px rgba(5, 10, 20, 0.28);
  color-scheme: dark;
}
```

Set `data-theme` on `<html>`. Default to the user's `prefers-color-scheme`, then persist their manual choice in `localStorage`.

---

## 4. Spacing, radius, elevation, motion

### 4.1 Spacing

4px base grid. Allowed values: `2, 4, 8, 12, 16, 20, 24, 28, 32, 44, 48, 64, 80, 96` px.

Key spacings used:

- Navbar horizontal padding: **24px**
- Gap between logo block and nav links: **44px**
- Gap between nav links: **28px**
- Gap between right-side controls (switch, language): **20px**
- Floating elements' offset from map edges: **16px**
- Card padding: **16px** (bottom 10px in the filter card, because rows already have vertical air)

### 4.2 Radius

| Token           | Value        | Usage                                                     |
| --------------- | ------------ | --------------------------------------------------------- |
| `--radius-sm`   | 3px          | Checkboxes, selected segment inside the language selector |
| `--radius-md`   | 4px          | Cards, map controls, language selector container, buttons |
| `--radius-full` | 9999px / 50% | Theme switch track & knob, map markers, color dots        |

### 4.3 Elevation

There is **one** shadow token, `--shadow-float` (values in §3.4). It is used by every element that sits above the map or content: navbar, filter card, zoom controls. Do not create stronger shadows, and do not combine shadows with borders on the same element.

Z-order: map (0) → markers and the loading overlay (1) → floating cards/controls (2) → navbar (3) → popovers/menus (10+).

### 4.4 Motion

Subtle and fast. Use `150ms` for color changes (hover, checkbox) and `200ms` for the theme cross-fade (`background`, `color`) and the switch knob slide. Easing: `ease` / `ease-out`. No bouncing, no scaling effects. Respect `prefers-reduced-motion: reduce` by removing transitions.

---

## 5. Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ [logo] SpainAntennas    MAP   ABOUT              (◐ switch)  [ES|EN] │  navbar, 64px
├──────────────────────────────────────────────────────────────────────┤
│ ┌──────────────┐                                                     │
│ │ ANTENNAS     │                                                     │
│ │ ☑ TV       ● │                                                     │
│ │ ☑ DAB+     ● │            full-bleed Mapbox map                    │
│ │ ☑ AM-MW    ● │                                                     │
│ │ ☑ FM       ● │                                                     │
│ └──────────────┘                                              ┌───┐  │
│                                                               │ + │  │
│                                                               │ − │  │
│ © Mapbox © OpenStreetMap                                      └───┘  │
└──────────────────────────────────────────────────────────────────────┘
```

- The app is `height: 100vh` (prefer `100dvh`), a flex column: navbar (fixed 64px, `flex: none`) + main (`flex: 1`).
- **Map page** (route `/`, default): the map fills all space below the navbar edge to edge. No page padding, no footer.
- **About page** (route `/about`): `--color-bg` background, scrollable, content in a centered column `max-width: 720px`, padding `80px 24px 96px`.

### 5.1 Responsive

- Below ~640px the navbar wraps: logo + links on one row, controls on the next, or move nav links into a compact menu; keep all controls ≥ 44px touch height.
- Below `md` (900px, the same breakpoint as the navbar menu) the filter card collapses into the filter button (§6.12), which opens the card below itself.
- About column keeps 24px side padding.

---

## 6. Components

### 6.1 Navbar

- Height **64px**, background `--color-surface`, `box-shadow: var(--shadow-float)`, no bottom border.
- Left: logo mark + wordmark, then nav links. Right: theme switch, language selector.
- `display: flex; align-items: center; justify-content: space-between;`

### 6.2 Logo

An outline antenna mast emitting two pairs of radio-wave arcs, drawn in `--color-accent`, 28×28, stroke 1.75, round caps/joins. Followed by the wordmark **SpainAntennas** in Michroma 15px, `--color-text`, gap 12px.

```html
<svg
  width="28"
  height="28"
  viewBox="0 0 28 28"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <circle cx="14" cy="10" r="1.75" />
  <path d="M14 12 L9 25 M14 12 L19 25 M10.6 21 H17.4" />
  <path d="M9.5 5.5 a6.5 6.5 0 0 0 0 9" />
  <path d="M18.5 5.5 a6.5 6.5 0 0 1 0 9" />
  <path d="M6.3 2.8 a10.5 10.5 0 0 0 0 14.4" />
  <path d="M21.7 2.8 a10.5 10.5 0 0 1 0 14.4" />
</svg>
```

(Set `color: var(--color-accent)` on the svg.) The logo block links to `/`.

### 6.3 Nav links

- Dial-label style: Saira 13px, uppercase, `letter-spacing: 0.18em`, height 44px (touch target), no underline, no background.
- **Inactive:** weight 400, `--color-text-muted`.
- **Hover:** color → `--color-text` (150ms).
- **Active (current route):** weight **600**, `--color-text`. Set `aria-current="page"`.
- State is expressed by weight + color only. No underlines, pills or accent color on nav links.
- Labels: EN `Map`, `About` · ES `Mapa`, `Acerca de` (rendered uppercase via CSS).

### 6.4 Theme switch

- A `<button role="switch" aria-checked aria-label="Dark mode">`, 44px tall hit area.
- Track: 48×26px, radius full, `--color-switch-track` (gray in light, accent blue in dark).
- Knob: 20×20px circle, 3px inset, `--color-switch-knob`, `box-shadow: 0 1px 3px rgba(0,0,0,.25)`. Left at 3px (light) → 25px (dark), 200ms slide.
- Inside the knob, a 12px outline icon, stroke 2.25: **sun** in `--color-text-muted` when light; **moon** in `--color-accent` when dark.

### 6.5 Language selector

- Segmented control with two options: **ES** and **EN** (`role="group" aria-label="Language"`, each a `<button aria-pressed>`).
- Container: `1px solid --color-border`, radius 4px, padding 2px.
- Segment: min-width 40px, height 32px, padding 0 10px, radius 3px, Saira 12px uppercase, `letter-spacing: 0.16em`.
- **Inactive:** weight 400, `--color-text-muted`, transparent background.
- **Active:** weight 600, `--color-accent`, background `--color-surface-2`.
- Order: ES first, then EN. Default language: the browser language if it is Spanish or English, otherwise ES. Persist the user's choice in `localStorage`.

### 6.6 Filter card

- Absolutely positioned over the map: `top: 16px; left: 16px;`, width **200px**.
- Background `--color-surface`, radius 4px, `--shadow-float`, padding `16px 16px 10px`. No border.
- Title: `caption-display` style (Michroma 10px, uppercase, 0.22em, `--color-text-muted`), margin-bottom 8px. Text: EN `Antennas` · ES `Antenas`.
- Rows in this order: **TV, DAB+, AM-MW, FM**. Each row is a `<label>`: flex, `gap: 12px`, `min-height: 36px` (44px below `md`, as a touch target), cursor pointer, containing:
  1. the checkbox (§6.7),
  2. the label text (`label` style, `--color-text`, `flex: 1`),
  3. an 8px color dot in the antenna type color (§3.2), aligned right. The dot fades to `opacity: 0.35` when the option is unchecked.
- Below the FM row: a 1px `--color-border` divider (4px margin above and below), then one more row, **Active only**, built the same way but without a color dot. It is checked by default and hides inactive and unknown placements. EN `Active only` · ES `Solo activas`.
- No antenna counts are shown.

### 6.7 Checkbox

Classic square checkbox, custom-drawn on a native `<input type="checkbox">`:

```css
.checkbox {
  appearance: none;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 1.5px solid var(--color-check-border);
  border-radius: 3px;
  background: transparent;
  display: grid;
  place-content: center;
  cursor: pointer;
  transition:
    background 150ms,
    border-color 150ms;
}
.checkbox:checked {
  background: var(--color-accent);
  border-color: var(--color-accent);
}
.checkbox:checked::after {
  content: '';
  width: 8px;
  height: 4px;
  border-left: 2px solid var(--color-on-accent);
  border-bottom: 2px solid var(--color-on-accent);
  transform: translateY(-1px) rotate(-45deg);
}
.checkbox:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
```

Checkboxes are always accent blue when checked, regardless of antenna type.

### 6.8 Map markers

- 14×14px circle (`border-radius: 50%`), centered on the coordinate (offset −7px).
- Fill: antenna type color (`--color-radio`, `--color-tv`, `--color-dab`).
- `border: 2px solid var(--color-marker-ring)`; `box-shadow: 0 1px 4px rgba(0,0,0,.25)`.
- Hidden when their type is unchecked in the filter.
- Implement with a Mapbox `circle` layer (preferred for performance: `circle-radius: 5`, `circle-stroke-width: 2`, colors from tokens) or HTML markers with the same look. Clusters, if used, should be neutral circles in `--color-surface` with `--color-text` counts in Saira 600.

### 6.9 Map controls

- Zoom control: bottom-right, `right: 16px; bottom: 32px`. A vertical stack of two 40×40px buttons (+ / −) in one card: `--color-surface`, radius 4px, `--shadow-float`, 1px `--color-border` divider between buttons. Icons: 14px outline, stroke 1.75, `--color-text`.
- Restyle Mapbox's default `NavigationControl` to match, or build custom controls.
- Attribution: bottom-left, `fine` style (Saira 11px), `--color-text-muted`, no background box. Keep Mapbox's required attribution and logo.

### 6.10 About page

- Eyebrow `SpainAntennas` (`eyebrow` style, `--color-accent`), margin-bottom 16px.
- Title (`display-lg`, Michroma 32px, `--color-text`), margin-bottom 32px. EN `About` · ES `Acerca de`.
- 1px divider in `--color-border`, margin-bottom 32px.
- Lead paragraph `body-lg` in `--color-text`; further paragraphs `body` in `--color-text-muted`; paragraph spacing 20px.
- Section headings `display-md` (Michroma 16px), margin `48px 0 16px`.
- Links: `--color-accent`, underlined, `text-underline-offset: 3px`, open in a new tab.
- The title is the page's h1 (no visually hidden h1 on this page); section headings are h2.
- Credits footer: a 1px divider in `--color-border` 48px below the last paragraph, then 24px below it a `body-sm` line in `--color-text-muted`: "Made by [author] · [Source code]". The author name links to the author's site, "Source code" to the frontend repo.

### 6.11 Antenna details

Clicking or tapping an unclustered marker (within 12px of it) opens the details of every placement on that exact spot.

- **Container.** From `md` up: a popup anchored to the marker with Mapbox's tip, recolored to `--color-surface`, offset 14px, 420px wide. It opens on the side of the marker with more room (below or above, shifted sideways near the left and right edges) and is no taller than that room minus a 16px margin, between 160px and 520px; the map never moves to make room. Below `md`: a bottom sheet over the map, full width, max height 60dvh, top corners radius 4px, safe-area insets respected. Both follow the card recipe: `--color-surface`, radius 4px, `--shadow-float`, padding 16px, no border. The content scrolls; the close button stays put.
- **Close button.** Top-right, Lucide `x` 16px in `--color-text-muted` (`--color-text` on hover), 36px (44px on phones), `aria-label` "Close details".
- **Selected marker.** A 2px `--color-accent` ring at radius 9px around the marker (a 2px gap outside its own ring). It goes away on close.
- **Sections.** One per placement, separated by a 1px `--color-border` line with 16px above and below. Order: active, unknown, inactive. In each, from top to bottom (12px apart):
  1. Title: the site operator, Saira 600 14px, `--color-text`. "Unknown operator" when unknown.
  2. Status badge: dial-label text (Saira 600 11px, uppercase, tracking 0.16em) in the status color (§3.2.1), on the same color at 14% alpha, padding 3px 8px, radius 4px.
  3. Location: Lucide `map-pin` 14px, then `40.41678, -3.70379 · 667 m` in Saira 13px `--color-text-muted`, tabular figures. Coordinates always use 5 decimals and a dot.
  4. Transmitters: a table in Saira 13px `--color-text`. Headers in dial-label style (Saira 500 11px, uppercase, tracking 0.12em, `--color-text-muted`), short words (`TECH · FREQ · STATION · BROADCASTER` / `TEC. · FREC. · EMISORA · RADIODIFUSOR`). Technology is an 8px color dot (§3.2) plus the label in the same dial-label style. 1px `--color-border` lines between rows. Technology and frequency never wrap; names wrap. Unknown names show "Unknown" in `--color-text-muted`; a missing frequency shows `—`.
  5. Source: a `SOURCE` dial label, then the text in `fine` (Saira 11px) `--color-text-muted`, clamped to 3 lines with a "Show more" / "Show less" toggle in `--color-accent`. URLs are `--color-accent` links.
- **States.** While loading, a 24px accent spinner centered in the card. On failure, a 13px message and an outlined Retry button (as in the map error card).

### 6.12 Filter button (mobile)

- Shown below `md` only, in the filter card's place: `top: 16px; left: 16px` (plus the left safe-area inset).
- A 44×44px icon button, radius 4px, `--shadow-float`, icon 20px in `--color-text`: Lucide `sliders-horizontal` when closed, `x` when open. `aria-label` "Show filters" / "Hide filters", with `aria-expanded`.
- **Frosted:** `--color-surface` at 75% opacity with `backdrop-filter: blur(8px)`, so the map shows through faintly. Hover: `--color-surface-2` at 85%.
- When open, the filter card (§6.6, solid as always) appears 8px below the button. Toggling options keeps it open. It closes on the button, Escape (focus returns to the button) or a click/tap outside. Mobile always starts closed.

### 6.13 Loading overlay

- Covers the whole map while the map or its data loads: `inset: 0`, z-order 1 (above the map, below floating cards), `backdrop-filter: blur(2px)`, no tint.
- A centered MUI circular spinner in `--color-accent`, with an `aria-label`.
- It catches pointer events and the map is `inert`, so the map cannot be used while loading. The filter card and button stay above it, sharp and usable.
- It appears instantly, with no delay.

### 6.14 404 page

- Shown for any URL other than the map and About. Content centered horizontally and vertically in the main area, `--color-bg`, text centered, padding 48px 24px. No illustration.
- Title (`display-lg`, `--color-text`), margin-bottom 16px. EN `Page not found` · ES `Página no encontrada`. The title is the page's h1 (no visually hidden h1 on this page).
- Paragraph `body-lg` in `--color-text-muted`, margin-bottom 32px. EN "Seems like the page you requested does not exist" · ES "Parece que la página que buscas no existe".
- Button styled as the map error card's Retry (outlined, `label` type, `--color-accent` text, 1px `--color-border` border, radius 4px), a link to the map. EN `Return to map` · ES `Volver al mapa`.

---

## 7. Iconography

- Outline icons only (e.g. Lucide), stroke 1.75–2.25, round caps and joins.
- Sizes: 12px (inside switch knob), 14px (map controls), 16–20px (general UI), 28px (logo).
- Color inherits from text (`currentColor`): `--color-text` or `--color-text-muted`; accent only for the logo and active states.
- No emoji, no filled or duotone icons.

---

## 8. Internationalization

Supported languages: **ES** and **EN**. All UI strings come from translation files; no hard-coded copy. Keep labels short, as they render uppercase with wide tracking. Set `<html lang>` to the active language.

| Key                 | EN           | ES              |
| ------------------- | ------------ | --------------- |
| nav.map             | Map          | Mapa            |
| nav.about           | About        | Acerca de       |
| filter.title        | Antennas     | Antenas         |
| filter.tv           | TV           | TV              |
| filter.dab          | DAB+         | DAB+            |
| filter.amMw         | AM-MW        | AM-MW           |
| filter.fm           | FM           | FM              |
| filter.activeOnly   | Active only  | Solo activas    |
| filter.open (aria)  | Show filters | Mostrar filtros |
| filter.close (aria) | Hide filters | Ocultar filtros |
| theme.toggle (aria) | Dark mode    | Modo oscuro     |
| language (aria)     | Language     | Idioma          |

Antenna details (`details.*`):

| Key                           | EN               | ES                    |
| ----------------------------- | ---------------- | --------------------- |
| details.title (aria)          | Antenna details  | Detalles de la antena |
| details.close (aria)          | Close details    | Cerrar detalles       |
| details.unknownOperator       | Unknown operator | Operador desconocido  |
| details.unknown               | Unknown          | Desconocido           |
| details.status.active         | Active           | Activo                |
| details.status.inactive       | Inactive         | Inactivo              |
| details.status.unknown        | Unknown          | Desconocido           |
| details.location (hidden)     | Location         | Ubicación             |
| details.transmitters (hidden) | Transmitters     | Transmisores          |
| details.columns.tech          | Tech             | Tec.                  |
| details.columns.freq          | Freq             | Frec.                 |
| details.columns.station       | Station          | Emisora               |
| details.columns.broadcaster   | Broadcaster      | Radiodifusor          |
| details.tvChannel             | Ch {{channel}}   | Canal {{channel}}     |
| details.source                | Source           | Fuente                |
| details.showMore              | Show more        | Mostrar más           |
| details.showLess              | Show less        | Mostrar menos         |

`details.columnsFull.*` holds the full header words for screen readers (Technology / Tecnología, Frequency / Frecuencia, …).

About page (`about.*`):

| Key                   | EN                 | ES                  |
| --------------------- | ------------------ | ------------------- |
| about.title           | About              | Acerca de           |
| about.project.heading | About this project | Sobre este proyecto |
| about.project.body    | Project paragraph  | Párrafo del proyecto |
| about.credits         | Made by … · Source code | Hecho por … · Código fuente |

`about.project.body` and `about.credits` contain `<issueLink>`, `<authorLink>` and `<sourceLink>` tags, rendered as links with `Trans`. The eyebrow reuses `common.appName`.

---

## 9. Accessibility

- Text contrast ≥ 4.5:1 against its background in both themes (the token pairs above satisfy this; check any new pair).
- All interactive elements are real `<button>`, `<a>`, `<input>`/`<label>` elements with a ≥ 44px hit area (visual size can be smaller).
- Visible focus: `outline: 2px solid var(--color-accent); outline-offset: 2px` on `:focus-visible`.
- Icon-only buttons carry `aria-label`; decorative SVGs carry `aria-hidden="true"`.
- Antenna types are distinguished by label text in the filter, not by color alone.

---

## 10. Do / Don't

**Do**

- Keep the UI quiet: white or slate surfaces, gray text, one blue accent.
- Use Michroma for the wordmark and headings; Saira uppercase + wide tracking for labels.
- Use soft shadows to float elements over the map.
- Use tokens for every color, so both themes work automatically.

**Don't**

- Don't use pure black or near-black in dark mode; the background is slate blue `#1E2A3A`.
- Don't bold Michroma or use it for body text.
- Don't add gradients, glows, textures, glassmorphism, skeuomorphic dials, or decorative radio graphics. The only blur allowed is on the mobile filter button (§6.12) and the loading overlay (§6.13).
- Don't add colors beyond the tokens; antenna type colors stay on markers and filter dots.
- Don't use hard borders around floating cards, sharp corners, or pill-shaped buttons.
- Don't use underlines or pills to mark the active nav link; use weight and color.
