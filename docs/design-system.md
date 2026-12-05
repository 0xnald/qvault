# QVault design system

Original nested elongated hexagons, uniform cyan strokes, lowercase qvault. wordmark with cyan period. SVG variants live in apps/web/public/brand: horizontal, icon, monochrome, light and favicon. The symbol has no gradient, shadow, padlock or shield.

| Token             | Value   |
| ----------------- | ------- |
| Background        | #04181C |
| Primary surface   | #0F2A30 |
| Secondary surface | #051D22 |
| Border            | #163B44 |
| Accent            | #34B7DD |
| Secondary accent  | #2D7388 |
| Text              | #F8F7F4 |
| Muted accent      | #93D9EE |

DM Sans is locally bundled for interface copy; Geist Mono for balances and fingerprints. Flat surfaces, quiet borders, 6–12px radii and generous space preserve hierarchy. Cyan marks actions and active state. Light mode uses darker teal text/accent for contrast. No fake charts or financial totals decorate the product.

Marketing layout: editorial hero with an original geometric lattice, three-step education, security boundaries, FAQ. App: desktop navigation rail, restrained header, primary balance area, security panel and activity. Below 760px navigation becomes horizontal, panels stack and dialogs fit the viewport. At 1100px dashboard columns collapse.

Components follow shadcn composition on Radix Slot/Dialog. Visible keyboard focus, labeled forms, semantic headings, dialog focus handling, skip navigation and reduced-motion CSS are required. No prior dashboard reference was supplied with the specification; this implementation interprets the described style rather than claiming a match to an unseen approved design.
