# Phase 2: UI/UX design

> Status: **approved direction → implemented from Phase 3 onward** · 22 Nov 2026
> Builds on [phase-1-creative-direction.md](phase-1-creative-direction.md). This doc wins where the two differ.

---

## 0. Style reference (screenshots from another portfolio)

You shared two screenshots of another person's portfolio as a style reference. We borrow **patterns**, not the site: no copied layout, copy, imagery or branding.

| Pattern seen | Decision | How it shows up here |
|---|---|---|
| Heavy, uppercase grotesk headlines ("ABOUT …." with a trailing full stop) | **Adopt** | Display type becomes **Geist 800, uppercase, tight tracking**. Section titles end with an accent-coloured full stop. *Replaces the Instrument Serif accent from Phase 1, which also removes one font dependency.* |
| Small spaced-out eyebrow above every title, plus a short accent bar under it | **Adopt** | Geist Mono 12 px, `letter-spacing .18em`, cyan, with a 48×3 px accent bar under each H2 |
| Floating pill-shaped glass navbar: logo left, links centre, accent CTA right | **Adopt** | Same structure, CTA reads **"Let's talk"** |
| Pill buttons, outline style with an arrow chip | **Adopt** | Primary = solid electric blue; secondary = hairline outline with an arrow in a circle |
| Soft, out-of-focus glowing particles across the background | **Adapt** | Our dust motes become **blue/cyan bokeh** with varied sizes and depth, more restrained than the red original |
| Hanging photo frame you can drag or swipe (About section) | **Adapt** | A **developer pass** (a personal ID-style badge with his own "SS" mark, *not* Verisk-branded) hanging on a lanyard in About, with pendulum physics you can drag, fling and let settle |
| Person's photo behind a faceted, bevelled glass frame (hero) | **Adapt, 2D hero only** | Phones and non-WebGL browsers get Sourabh's portrait behind faceted glass panels in blue light. Desktop keeps the 3D workstation |
| Glass card holding the bio and skill chips | **Adopt** | About text card, skill chips |
| Mouse-shaped scroll indicator | **Adopt** | Bottom of the hero |
| Red smoke, heavy red glow | **Avoid** | Brief asks for blue/cyan/purple and "no excessive neon". *Switching the accent to red later is a two-token change in `_tokens.scss` if you ever want it.* |

---

## 1. Page structure (single page, top to bottom)

| # | Section (`id`) | 3D object | Eyebrow → title | Content |
|---|---|---|---|---|
| — | Navbar | — | — | Pill glass bar: `SS.` logo · About · Skills · Experience · Work · Contact · **Let's talk** CTA · résumé icon button. Mobile: logo + menu button → full-height sheet |
| 0 | `top`: Hero / workspace | whole scene | `SOFTWARE ENGINEER I · VERISK` → **HELLO, I'M SOURABH SHINTRE.** | Designation line, one-liner, CTAs **Explore My Work** + **Download Resume**, socials (GitHub, LinkedIn, Email), hint chip, scroll indicator |
| 1 | `about` | Laptop | `THE ENGINEER BEHIND THE CODE` → **ABOUT SOURABH.** | Glass bio card (2 paras), three pillars, expertise chips · developer-pass badge with physics |
| 2 | `skills` | Monitors | `THE TOOLKIT` → **SKILLS & STACK.** | Bento grid of 9 categories; each chip shows *where it was used* (Work · Project · Certified) instead of percentages |
| 3 | `experience` | Wall task board | `WHERE I'VE SHIPPED` → **EXPERIENCE.** | Vertical timeline whose line fills as you scroll; Intern → Software Engineer I continuity |
| 4 | `projects` | Project folders | `THINGS I'VE BUILT` → **FEATURED WORK.** | 3 large alternating cards with illustrated previews (CSS/SVG, no fake screenshots), tilt-on-hover, links or "link coming soon" |
| 5 | `achievements` | Trophy | `RECOGNITION` → **ACHIEVEMENTS.** | Feature card: hackathon 1st place · Verisk awards · IEEE publication (placeholder until details arrive) |
| 6 | `education` | Bookshelf | `FOUNDATIONS` → **EDUCATION & CERTIFICATIONS.** | B.Tech + Diploma cards · AWS / Oracle / Coursera credentials |
| 7 | `contact` | Phone | `LET'S BUILD SOMETHING` → **GET IN TOUCH.** | Direct links (copy-email button) + validated form with honest "not connected yet" state |
| — | Footer | — | — | © 2026 Sourabh Shintre · "Built with Angular & Three.js" · back to top · **Lite mode** toggle |
| — | *Résumé download* | Clipboard | — | `/resume/Sourabh-Shintre-Resume.pdf` |

**"Explore My Work"** focuses the project folders and opens the Projects panel, which teaches the "objects open sections" idea in one click. With no 3D, it scrolls to `#projects`.

---

## 2. Hero choreography

The HTML text **never waits for 3D**. It animates on first paint, and the 3D boots independently when its chunk has loaded. On a warm cache the two overlap into one sequence.

| t (s) | HTML layer | 3D layer (when ready) |
|---|---|---|
| 0.00 | Ink-black page, navbar hidden | Canvas transparent |
| 0.10 | Eyebrow fades up (8 px, 400 ms) | Bokeh fades in |
| 0.25 | "HELLO, I'M" reveals | Centre monitor flickers twice, then holds; its light ramps 0 → 1 |
| 0.40 | Name reveals line by line (mask slide, 700 ms, `power3.out`) | Side monitor and laptop wake (150 ms stagger) |
| 0.90 | Designation line | Camera dolly: wide/low → ¾ desk framing (1.8 s, `expo.inOut`) |
| 1.10 | One-liner | Desk lamp fades on; shadows appear |
| 1.30 | CTAs + socials | Avatar settles into `typing` |
| 1.60 | Navbar drops in | Hotspot dots pulse twice |
| 2.20 | Hint chip *"Drag to look around · Click anything that glows"* | — |

- **Skip:** any click, key or wheel input fast-forwards to the end in 300 ms.
- **Return visit** (session flag): 0.6 s fade, no dolly.
- **Reduced motion:** everything cross-fades in 400 ms, the camera starts at its final framing, and particles are static.

---

## 3. The workstation (layout spec, metres, Y-up)

```
            wall z = -0.60
   ┌──────────────────────────────────────────────┐
   │  [bookshelf + trophy]        [glass board]   │  y 1.35–1.95
   │                                              │
   │   lamp   [ultrawide monitor]  [vertical mon] │  y 0.95–1.25
   │  laptop       keyboard  mouse     folders    │  desk top y = 0.74
   │  clipboard     (avatar hands)      phone     │  desk 1.60 × 0.70
   └──────────────────────────────────────────────┘
                     chair z = +0.65 (seat 0.46)
```

| Item | Approx. position (x, y, z) | Notes |
|---|---|---|
| Desk | (0, 0.74, 0) | Matte black frame, dark walnut top, 1.6 × 0.7 |
| Ultrawide monitor | (0, 1.06, −0.22) | 0.86 × 0.36, slight curve, live code texture |
| Vertical monitor | (0.66, 1.10, −0.12), yaw −28° | Terminal texture |
| Laptop | (−0.60, 0.755, 0.00), yaw +25° | Lid glow; About |
| Keyboard / mouse | (0, 0.755, 0.12) / (0.34, 0.755, 0.14) | Keycaps lit faintly from the monitor |
| Project folders | (0.68, 0.755, 0.16) | Three translucent folders in an organiser |
| Clipboard (résumé) | (−0.34, 0.756, 0.22), yaw +12° | Paper with a faint text texture |
| Phone dock | (0.40, 0.755, −0.16) | Screen wakes on hover |
| Lamp | (−0.74, 0.74, −0.26) | The only shadow-casting light |
| Bookshelf | (−0.85, 1.45 & 1.75, −0.55) | Two floating shelves, books + framed certs |
| Trophy | (−0.55, 1.75, −0.52) | On the top shelf; Achievements |
| Glass board | (0.80, 1.60, −0.58) | Cards = jobs; Experience |
| Chair + avatar | (0, 0, 0.65), facing −z | Seat 0.46 so Mixamo seated clips fit |

**Hero framing:** camera ≈ (2.1, 1.5, 2.3) looking at (−0.05, 1.0, −0.1), fov 34. A `setViewOffset` shift places the desk in the **right 60%** of the screen on desktop, leaving the left 40% for text. Each object has a camera preset (position + target) used by the fly-to.

---

## 4. Navigation and interaction

| Input | Behaviour |
|---|---|
| Hover (pointer) | Raycast against invisible hit boxes (≤ 1 per frame). Object gets an emissive lift and its micro-animation (≤ 250 ms). A glass tooltip near the cursor shows `PROJECTS` in mono plus *Click to open*. The custom cursor ring grows and shows "Open" |
| Click / tap | Camera flies to the preset (1.1 s, `expo.inOut`), then the **information panel** opens: right side sheet on desktop (480 px), 60% on tablet landscape, bottom sheet (85 svh) on portrait and phone |
| Panel | Same section component in `panel` variant. Footer has prev/next object arrows and **"Open full section ↓"** (closes, then scrolls to it) |
| Close | `Esc`, ✕, or a click on empty scene → panel out, camera back |
| Keyboard | `Tab` reaches an overlay of real `<button>` hotspots in reading order; focus highlights the 3D object; `Enter` opens; ←/→ cycles hotspots; focus is trapped in the open panel and restored on close |
| Drag | Look around: yaw ±25°, pitch ±10°, damped. No zoom, no pan |
| Touch | Tap opens directly; hotspot dots are always visible (there's no hover); horizontal drag looks around; `touch-action: pan-y` so vertical swipes still scroll |
| Navbar | Smooth-scroll to sections; active link follows scroll position |
| Deep links | `/#projects` scrolls; `/?panel=projects` opens the panel once the scene is ready (scrolls on static tier) |

---

## 5. Device experiences

| Breakpoint | Hero | Scene | Extras |
|---|---|---|---|
| ≥ 1280 desktop | Text left 40%, workstation right 60% | High tier | Custom cursor, bloom optional, drag-to-look |
| 1024–1279 laptop | Same, tighter text column | High/Medium | Custom cursor |
| 768–1023 tablet | Text top-left, scene fills below | Medium | Always-on hotspot dots, side or bottom panel |
| < 768 phone | **2D faceted-glass portrait hero** by default; "View 3D workspace" button opts in when the device is capable (≥ 4 GB memory, not Save-Data) | Low (opt-in) | Standard nav sheet, bottom panels |
| No WebGL / scene error | 2D hero, identical content below | Static | A small note offers to retry |

---

## 6. Design system (implemented as SCSS tokens in Phase 3)

**Colour:** as in Phase 1 §4 (ink/navy/charcoal neutrals; electric-blue primary; cyan highlight; violet ≤ 5%).

**Type scale**
| Token | Font | Size | Weight / case | Use |
|---|---|---|---|---|
| `display` | Geist | `clamp(3rem, 7.5vw, 6.5rem)`, lh .92 | 800, uppercase, −0.025em | Hero name |
| `h2` | Geist | `clamp(2.25rem, 5vw, 4rem)`, lh .95 | 800, uppercase, −0.02em | Section titles (+ accent full stop) |
| `h3` | Geist | `1.25–1.5rem` | 650 | Card titles |
| `lead` | Geist | `1.125–1.25rem`, lh 1.55 | 400 | Intros |
| `body` | Geist | `1rem`, lh 1.65 | 400 | Paragraphs |
| `eyebrow` | Geist Mono | `.75rem` | 500, uppercase, .18em | Section eyebrows, dates, tags |
| `code` | Geist Mono | `.8125rem` | 400 | Monitor UI, chips |

**Layout:** 12-column grid, 1200 px max content, gutters 24 px (16 px on mobile). Section padding `clamp(80px, 12vw, 160px)`. Breakpoints 480 · 768 · 1024 · 1280.

**Components**
| Component | Spec |
|---|---|
| Button primary | Pill (999 px), 48 px tall, electric-500 fill, white text, mono uppercase 13 px, arrow chip; hover lifts 2 px and brightens 8% |
| Button secondary | Pill, hairline `--line-strong`, transparent; hover fills with 6% white |
| Icon button | 44 × 44 (touch target), round, hairline |
| Chip / tag | Mono 12 px, 28 px tall, hairline, 6% fill; "evidence" dot colour per source |
| Card | Solid `--charcoal-700`, radius 16, hairline, inner top highlight; hover: border shifts toward cyan |
| Glass | Navbar, panel, tooltip only (`rgba(10,16,32,.55)`, blur 18 px, saturate 140%) |
| Focus ring | 2 px cyan, 3 px offset, on every interactive element |
| Section heading | Eyebrow → H2 with accent full stop → 48×3 accent bar → optional lead |

**Elevation:** `--shadow-1: 0 1px 0 rgba(255,255,255,.04) inset, 0 20px 40px -24px rgba(0,0,0,.6)` · `--shadow-2` (panel) `0 40px 80px -30px rgba(0,0,0,.75)`.
**Z-index:** canvas 0 · content 1 · hotspots 5 · navbar 50 · panel 60 · cursor 100 · skip-link 1000.
**Motion tokens:** `--dur-1 180ms` · `--dur-2 400ms` · `--dur-3 900ms` · `--ease-out cubic-bezier(.22,1,.36,1)` · `--ease-in-out cubic-bezier(.65,0,.35,1)`.

---

## 7. Accessibility checklist (designed in, verified in Phase 6)
- Skip link to main content; semantic landmarks (`header`, `nav`, `main`, `section[aria-labelledby]`, `footer`).
- Text contrast ≥ 4.5:1 (`--text-400` on `--navy-900` is 6.9:1).
- All motion respects `prefers-reduced-motion`, and the **Lite mode** toggle turns off 3D, the cursor and parallax for anyone.
- 3D scene is `aria-hidden`; the hotspot overlay buttons carry its meaning.
- Panel is a proper dialog (`role="dialog"`, labelled, focus-trapped, `Esc` closes).
- Form: visible labels, inline errors linked with `aria-describedby`, status in an `aria-live` region.
