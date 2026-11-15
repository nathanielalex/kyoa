# Kyoa Design System & UI Specification

> **Single Source of Truth** for visual styling, component anatomy, color tokens, typography, and interaction patterns across the Kyoa desktop application.
> 
> **Primary Visual Reference**: All UI components, styling, cards, layout, badges, and illustrations MUST reference and follow [`references/ui_reference.jpg`](references/ui_reference.jpg).

---

## 1. Visual Identity & Aesthetic Philosophy

The visual language of Kyoa is **Playful Neo-Brutalism** (also known as *Neo-Pop* or *Chunky Cartoon Retro-Modern*), directly referenced from [`references/ui_reference.jpg`](references/ui_reference.jpg). It combines bold geometric structure and high-contrast lines with warm, friendly colors, playful typography, and whimsical character accents.

```
┌─────────────────────────────────────────────────────────────┐
│                    CORE AESTHETIC PILLARS                   │
├─────────────────────────────────────────────────────────────┤
│  1. Solid 2px–2.5px Deep Black Inking & Outlines            │
│  2. Hard Offset Drop Shadows (No Blur: 3px/4px offset)      │
│  3. Warm Cream / Ivory Parchment Background                 │
│  4. High-Contrast Pop & Pastel Accent Palette               │
│  5. Softly Rounded Corners (16px–24px / rounded-2xl/3xl)    │
│  6. Expressive Typography (Chunky Retro Display + Clean UI) │
│  7. Tactile Physicality (Pressable, Bouncy Micro-feel)      │
│  8. Whimsical Mascot & Sticker-like Delight Elements        │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Color Palette & Design Tokens

### 2.1 Base & Surface Colors

| Token Name | Hex Code | Tailwind Representation | Purpose |
| :--- | :--- | :--- | :--- |
| `canvas-bg` | `#F8F5EC` | `bg-[#F8F5EC]` | Main window & app canvas background (warm cream) |
| `card-bg` | `#FFFFFF` | `bg-white` | Default content card background |
| `card-bg-subtle` | `#F2EDE0` | `bg-[#F2EDE0]` | Secondary surfaces, inset wells, table headers |
| `ink-primary` | `#121212` | `text-[#121212]` | Headings, card titles, primary text, solid borders |
| `ink-secondary` | `#5C5C66` | `text-[#5C5C66]` | Subtitles, metadata, dates, secondary labels |
| `ink-muted` | `#8F8F99` | `text-[#8F8F99]` | Inactive items, placeholder text, hints |
| `border-ink` | `#121212` | `border-2 border-[#121212]` | Standard solid container border |
| `shadow-ink` | `#121212` | `shadow-[3px_3px_0px_#121212]` | Standard hard drop shadow |

### 2.2 Vibrant & Pastel Accent Palette

| Accent Token | Hex Code | Tone | Usage in Kyoa |
| :--- | :--- | :--- | :--- |
| **Sky Blue** (`accent-sky`) | `#8DB5F5` | Primary Cool Accent | Focus metrics, "Total Habits", Active category cards |
| **Coral Orange** (`accent-coral`) | `#F36B4F` | High-Energy Pop | Streak flame count, Urgency badges, Heatmap peak |
| **Lilac Lavender** (`accent-lilac`) | `#C7B8F5` | Muted Soft Accent | Review tags, Mindfulness habits, Routine filters |
| **Butter Yellow** (`accent-yellow`) | `#FFD15C` | Warm Highlight | Milestone rewards, Trophy cards, Star badges |
| **Mint Sage** (`accent-mint`) | `#65C18C` | Success & Growth | Completed habits, Grid active cells, Positive trends |
| **Salmon Peach** (`accent-peach`) | `#FDBA9B` | Warm Neutral Pop | Secondary badges, Pending actions, Tag accents |

---

## 3. Typography Hierarchy

The typographic system pairs a **characterful, chunky retro display serif** for titles and numbers with a **crisp, modern geometric sans-serif** for UI controls, body text, and habit descriptions.

```
       Display Face: Recraft / Fraunces / Cooper-style Serif
             "David 😊"  •  "Applied"  •  "20K"  •  "18K"
                                    │
       UI / Body Face: Plus Jakarta Sans / Outfit / Inter
     "Industry Manager"  •  "Google"  •  "Applied on 4 June"
```

### 3.1 Type Scale & Rules

| Role | Family / Style | Size | Weight | Example / Context |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Title** | Display Serif | `28px - 32px` (`text-3xl`) | Bold / Black (900) | Greeting ("Hello, Alex 😊"), Page Titles |
| **Stat Numbers** | Display Serif | `32px - 40px` (`text-4xl`) | Black (900) | Streak counts ("24 Days", "88%") |
| **Section Header** | Sans-Serif | `18px - 20px` (`text-xl`) | Bold (700) | "Today's Habits", "Streak Overview" |
| **Card Title** | Sans-Serif | `15px - 16px` (`text-base`)| Bold (700) | "Read 30 mins", "Morning Meditation" |
| **Body & Labels** | Sans-Serif | `13px - 14px` (`text-sm`) | Medium (500) | Habit description, Form field labels |
| **Meta & Captions** | Sans-Serif | `11px - 12px` (`text-xs`) | Medium / Regular | "Everyday • Morning", "Last completed yesterday" |
| **Button / Badge** | Sans-Serif | `12px - 13px` (`text-xs`) | Semi-Bold (600) | "Completed", "Review", "Health" |

---

## 4. Layout Architecture & Geometry

### 4.1 Window & Container Styling
- **Desktop Window Background**: `#F8F5EC` (Warm Cream).
- **Corner Radii System**:
  - Main Cards & Stat Panels: `rounded-2xl` (16px) or `rounded-3xl` (24px).
  - Badges & Action Buttons: `rounded-full` (Pill shape) or `rounded-xl` (12px).
  - Action Icon Buttons: `rounded-full` (Circle `w-10 h-10`).
  - Input Fields: `rounded-xl` (12px) or `rounded-2xl` (16px).
- **Border Standards**:
  - Card & Container Border: `border-2 border-[#121212]`.
  - Inner Dividers: `border-t-2 border-[#121212]/10` or `border-[#121212]`.
- **Hard Shadow Specification**:
  - `card-shadow`: `box-shadow: 3px 3px 0px #121212;`
  - `card-shadow-lg`: `box-shadow: 4px 4px 0px #121212;`
  - `button-shadow`: `box-shadow: 2px 2px 0px #121212;`
  - `active-press`: `box-shadow: 0px 0px 0px #121212; transform: translate(2px, 2px);`

---

## 5. Key Component Anatomy

### 5.1 Stat & Highlight Hero Cards (e.g. 20K / 18K in Reference)
```
┌──────────────────────────────┐
│ 24 DAYS 🔥                  │  <- Chunky Display Font (4xl)
│ Current Streak →             │  <- Sans-serif Subtitle + Arrow
│                              │
│         [ ✿ Mascot ✿ ]       │  <- Playful sticker / illustration
└──────────────────────────────┘
```
- **Sky Blue Variant**: `bg-[#8DB5F5] border-2 border-black shadow-[3px_3px_0px_#000] rounded-2xl p-4 text-black`
- **Coral Variant**: `bg-[#F36B4F] border-2 border-black shadow-[3px_3px_0px_#000] rounded-2xl p-4 text-black`

### 5.2 Habit & Task Cards
```
┌─────────────────────────────────────────────────────────────┐
│  [Icon]  Read 30 Pages                      (···) [Bookmark]│
│          Personal Growth                                    │
│                                                             │
│  📅 Daily • Morning               [ 7 Day Streak 🔥 ] [ ✔ ] │
└─────────────────────────────────────────────────────────────┘
```
- **Card Base**: `bg-white border-2 border-black rounded-2xl p-4 shadow-[3px_3px_0px_#000] transition-all`
- **Icon Container**: `w-10 h-10 rounded-xl bg-[#F8F5EC] border-2 border-black flex items-center justify-center`
- **Check-in Button**: Circular or pill toggle with satisfying bouncy check animation and bold border.

### 5.3 Search & Input Bars
```
┌─────────────────────────────────────────────────────────────┐
│ [ 🔍 ]  Search habits, routines, or tags...                 │
└─────────────────────────────────────────────────────────────┘
```
- **Input Container**: `bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] flex items-center overflow-hidden`
- **Left Icon Box**: `w-11 h-11 border-r-2 border-black bg-[#C7B8F5]/30 flex items-center justify-center text-black`
- **Input Field**: `bg-transparent px-3 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none`

### 5.4 Pill Badges & Action Tags
- **Review / Pending Badge**: `bg-[#C7B8F5] text-black font-semibold text-xs px-3 py-1 rounded-full border border-black`
- **Success / Completed Badge**: `bg-[#65C18C] text-black font-semibold text-xs px-3 py-1 rounded-full border border-black`
- **Streak / Alert Badge**: `bg-[#F36B4F] text-white font-semibold text-xs px-3 py-1 rounded-full border border-black`

### 5.5 Interactive Buttons & Micro-Interactions
- **Standard Button**:
  ```html
  <button class="bg-[#FFD15C] text-black font-bold text-sm px-4 py-2 rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] hover:shadow-[4px_4px_0px_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] transition-all">
    + New Habit
  </button>
  ```
- **Circle Icon Button**:
  ```html
  <button class="w-10 h-10 rounded-full bg-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center text-black hover:bg-[#F8F5EC] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all">
    <Icon />
  </button>
  ```

### 5.6 Kyoa Contribution Grid (Heatmap)
- **Cell Styling**: Rounded square cells (`rounded-md` or `rounded-sm`) with crisp 1px borders.
- **Color Progression**:
  - `Level 0 (Empty)`: `#EFE8DC` (Warm light neutral)
  - `Level 1`: `#C6E7D1` (Soft mint)
  - `Level 2`: `#8CD5A6` (Medium mint)
  - `Level 3`: `#50B47A` (Vibrant green)
  - `Level 4 (Max)`: `#2A7E4F` (Deep solid forest green)

---

## 6. Illustration & Sticker Aesthetic (Whimsical Touches)

Following the playful character illustration in the reference (cartoon character on stool, flower with face, stars/sparkles, smiley badge):
- **Stickers & Emojis**: Intersperse smiley faces (`😊`, `🔥`, `✦`, `⭐`) in headers and status tags.
- **Empty States**: Feature friendly retro cartoon characters with thick linework (`2px`), flat bold color fills, and encouraging copy.
- **Milestone Celebrations**: Pop-up banners with cartoon confetti, bold outlined ribbons, and high-contrast CTA buttons.

---

## 7. Tailwind Configuration Reference

To apply these design tokens consistently across Kyoa, extend `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/renderer/index.html",
    "./src/renderer/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8F5EC",
        card: "#FFFFFF",
        ink: {
          DEFAULT: "#121212",
          secondary: "#5C5C66",
          muted: "#8F8F99"
        },
        neo: {
          sky: "#8DB5F5",
          coral: "#F36B4F",
          lilac: "#C7B8F5",
          yellow: "#FFD15C",
          mint: "#65C18C",
          peach: "#FDBA9B"
        }
      },
      boxShadow: {
        'neo-sm': '2px 2px 0px #121212',
        'neo': '3px 3px 0px #121212',
        'neo-lg': '4px 4px 0px #121212',
        'neo-xl': '6px 6px 0px #121212',
      },
      borderRadius: {
        'neo': '16px',
        'neo-lg': '24px'
      }
    },
  },
  plugins: [],
}
```

---

## 8. Summary Checklist for UI Implementation

- [ ] **Visual Reference Compliance**: Regularly cross-check UI implementations against [`references/ui_reference.jpg`](references/ui_reference.jpg).
- [ ] **Warm Background**: Always render desktop pages on `#F8F5EC`.
- [ ] **Thick Black Linework**: All interactive elements, cards, and inputs use `border-2 border-black`.
- [ ] **Hard Shadows**: Use unblurred `3px 3px 0px #121212` shadows for depth.
- [ ] **Tactile Clicks**: Provide direct physical feedback via `active:translate-x active:translate-y active:shadow-none`.
- [ ] **Delight & Personality**: Use expressive display typefaces, friendly emojis, and colorful sticker accents.
