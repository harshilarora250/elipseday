# Portfolio design system

## Direction

Centered, minimal, dark, and developer focused. Every section is centered on a near-black canvas with a quiet interactive grid behind it. Developer details come from styling, not extra content: monospace labels, `//` section markers, a `$` prompt with a blinking caret, `<name />` wordmark brackets, and code-style tag chips. The floating navigation is a dark glass pill. Stay strictly monochrome: no chromatic accents.

## Colors

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0A0A0A` | Page background |
| `--bg-raised` | `#111111` | Raised surfaces |
| `--fg` | `#EDEDED` | Body text |
| `--fg-strong` | `#FFFFFF` | Headings, primary button, highlights |
| `--gray-400` | `#A1A1A1` | Secondary copy |
| `--gray-500` | `#7D7D7D` | Labels, metadata |
| `--gray-600` | `#5C5C5C` | Decorative marks (`//`, `$`, brackets) |
| `--line` | `rgba(255,255,255,0.08)` | Borders, rules, grid |
| `--line-strong` | `rgba(255,255,255,0.16)` | Hover borders |

## Typography

- **Geist** for headings, navigation, and body copy.
- **Geist Mono** for eyebrows, metadata, tags, the wordmark, email, and footer details.
- **Instrument Serif** italic only for the single emphasized word in the contact heading.
- Headlines are large with tight negative tracking; section headings fade from white to translucent white.

## Layout

- Content max width `1120px`; project list `960px`; milestones `560px`. Gutters are `clamp(1.25rem, 5vw, 4rem)`.
- Hero fills the viewport. Projects are rounded glass cards; milestones are a vertical timeline.

## Motion

All motion uses `cubic-bezier(0.22, 1, 0.36, 1)` (exported as `ease` from `src/components/motion.tsx`) and Framer Motion.

- **Background grid** (`GridBackground.tsx`): canvas grid whose lines brighten around the cursor and whose cells glow briefly along the cursor's path. Idles when nothing moves; static on touch devices and with reduced motion.
- **Entrances**: `Reveal` (fade, lift, un-blur), `Stagger`/`StaggerItem`, and `SplitText` (letters rise from a mask) for the hero name and contact heading.
- **Scroll**: top progress bar, the intro paragraph lights up word by word (`ScrollWords`), the timeline line draws itself (`ScrollLine`).
- **Hover**: sliding nav highlight, magnetic buttons, cursor spotlight on project cards, sliding arrows and underline draws on links.
- `MotionConfig reducedMotion="user"` plus a CSS `prefers-reduced-motion` block turn motion off for users who ask for it. Keep visible keyboard focus.
