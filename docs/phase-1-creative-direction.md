# Phase 1 — Resume analysis, creative direction & architecture

> Status: **proposal, awaiting approval** · Author: Claude (with Sourabh Shintre) · 22 Nov 2026
> Sources: `Sourabh.pdf` (resume, 2 pages) and the studio portrait (864×741 JPG).
> Rule followed throughout: nothing below adds facts that aren't in the resume. Anything missing is marked **[PLACEHOLDER]**.

---

## 1. Resume extraction (source of truth)

### Identity
| Field | Value from resume |
|---|---|
| Name | Sourabh Shintre |
| Current title | Software Engineer I, Verisk |
| Credential in header | AWS Certified Cloud Practitioner |
| Location | Hyderabad, Telangana, India |
| Email | sourabhshintre7171@gmail.com |
| LinkedIn | linkedin.com/in/sourabhshintre |
| Phone | On the résumé PDF only: **not shown on the website or in this repo** (spam scraping) |
| GitHub | github.com/Sourabhshintre (not on resume; it's the account this repo lives in) |

### Summary claims (used for hero + About)
- 1.5+ years building enterprise applications with **.NET, Angular, SQL, AWS**.
- Full-stack development, cloud-native architectures, REST APIs, serverless computing, Generative AI integration.
- Hands-on AWS: **Lambda, S3, DynamoDB, API Gateway, Amazon Bedrock**.
- Passionate about **AI-powered applications using LLMs, RAG systems and intelligent automation workflows**.
- **Winner, Rajasthan Police Hackathon 2024** · **Author of an IEEE-published research paper**.

### Experience
| Company | Role | Dates | Responsibilities (resume wording, condensed) |
|---|---|---|---|
| Verisk, Hyderabad | Software Engineer I | Jul 2025 – Present | Enterprise apps with .NET, Angular, AWS · scalable REST APIs and microservice backends for business-critical workflows · cloud-native solutions on Lambda, S3, API Gateway, DynamoDB + Amazon Bedrock AI features · improved performance and latency, production monitoring, deployment automation · cross-functional Agile delivery of secure, scalable software |
| Verisk, Hyderabad | Developer Intern | Jan 2025 – Jun 2025 | Full-stack .NET + Angular (backend services, UI enhancements) · serverless apps with AWS Lambda + Serverless Framework, better deployment efficiency and scalability · Agile ceremonies, code reviews, debugging, testing for production-quality releases |

### Projects
| Project | Type | Stack | What the resume says it does | Links |
|---|---|---|---|---|
| AI-Powered Smart Notes Platform | Full-stack AI | Angular, .NET, Amazon Bedrock, Serverless AWS, Textract, Comprehend, Translate, Polly, Transcribe | AI chatbot, semantic search, emotion detection, multilingual translation, speech-to-text, text-to-speech; turns notes into an AI-interactive knowledge system, reducing manual search effort | **[PLACEHOLDER]** GitHub / demo |
| Cloud-Powered Collaborative Code Editor | Full-stack cloud | Spring Boot, AWS (EC2, S3, CodeBuild, CodeDeploy), GitHub Actions | Real-time collaborative code editor with CI/CD automation | **[PLACEHOLDER]**: a `CodeEditor` repo exists on GitHub but is empty |
| NoSQL-Like Database Implementation | Systems / C++ | C++, data structures | Multi-user NoSQL-style DB with CRUD; Caesar + polyalphabetic cipher encryption | github.com/Sourabhshintre/NOSQL-LIKE-DATABASE-IMPLEMENTATION ✔ |

### Skills (resume categories → site categories)
| Site category | Items (only what the resume lists) |
|---|---|
| Languages | C#, Java, Python, C++, SQL, PHP |
| Frontend | Angular, TypeScript, JavaScript, HTML5, CSS3 |
| Backend | ASP.NET Core, .NET Framework, REST APIs, Spring Boot *(from a project)*, Serverless Framework *(from experience)* |
| Cloud | AWS EC2, S3, Lambda, API Gateway, DynamoDB, Bedrock |
| DevOps | Docker, Kubernetes, GitHub Actions, CI/CD |
| Databases | SQL, DynamoDB |
| AI / ML | Amazon Bedrock, Textract, Comprehend, Rekognition |
| GenAI | RAG, AI Agents, Prompt Engineering, LLM Integration |
| Tools | Git, GitHub, Visual Studio, VS Code, Postman |

No proficiency percentages anywhere. Skills are shown as *evidence*: each one links to where it was used (job or project).

### Education
| Institution | Qualification | Years | Result |
|---|---|---|---|
| Vishwakarma Institute of Technology, Pune | B.Tech, Information Technology | 2022 – 2025 | CGPA 8.85 |
| Government Polytechnic Miraj, Sangli | Diploma, Information Technology | 2020 – 2022 | 94.34% |

### Achievements & certifications
| Item | Issuer | Date |
|---|---|---|
| Way To Go Award (Outstanding Contribution) | Verisk | 2026 |
| Pat On The Back Award (Performance Recognition) | Verisk | 2025 |
| 1st Place, Rajasthan Police Hackathon 1.0 (Deep Fake Detection) | Rajasthan Police | Jan 2024 |
| AWS Certified Cloud Practitioner (CLF-C02) | Amazon Web Services | Feb 2026 |
| Oracle Database Explorer Badge | Oracle | Aug 2024 |
| Introduction to Cloud Computing | Coursera | Jul 2024 |
| IEEE-published research paper | IEEE | **[PLACEHOLDER]** title, venue, year, DOI link |

### Gaps to fill (placeholders the site will show until updated)
1. IEEE paper: title, conference/journal, year, DOI.
2. Links for Smart Notes and Collaborative Code Editor (GitHub and/or live demo).
3. Hackathon project link: is `Sourabhshintre/Deepfake-Audio-Detection` the hackathon entry? Not linked until confirmed.
4. Credential URLs (AWS Credly badge, Oracle badge) if you want "Verify" buttons.
5. "Career goals" isn't stated in the resume; the About copy only uses the resume's own "passionate about AI-powered applications…" line.
6. Minor: "1.5+ years" (Jan 2025 → Nov 2026 is now ~1 yr 10 mo). Kept as written until you change it.

---

## 2. Photograph analysis (avatar brief)

| Trait | Observation (what the 3D artist / tool must preserve) |
|---|---|
| Skin tone | Warm medium-brown, even |
| Hair | Black, thick; short tapered sides; voluminous textured top swept up and back (modern quiff). The single most recognisable feature |
| Face | Oval with a defined jaw; slightly rounded chin |
| Eyes & brows | Dark brown almond eyes; thick, dark, gently arched brows |
| Facial hair | Thin moustache plus short trimmed beard along chin and jawline, light stubble on cheeks |
| Expression | Warm, closed-mouth smile; approachable |
| Build | Slim |
| Wardrobe in photo | Black suit, white shirt, black tie |

**Avatar wardrobe proposal:** black blazer + white shirt, **open collar, no tie**. It's instantly recognisable from the photo but natural at a desk. The tie reads as "interview", the open collar as "engineer at work".

**How the photo itself is used on the site**
- Framed portrait in About (converted to AVIF/WebP, ~40 KB).
- **2D hero for phones and non-WebGL browsers**, lit by the same CSS lighting as the 3D scene so the two experiences feel like one brand.
- At 864×741 it's too small for full-bleed backgrounds, so it is always used framed, never stretched.

---

## 3. Professional positioning

- **Designation line (exactly as requested, supported by the resume):**
  `Software Engineer | Full Stack Developer | Cloud & AI Enthusiast`
- **One-line intro:**
  *"I build cloud-native, AI-powered software, from .NET APIs and Angular front ends to serverless AWS backends with Amazon Bedrock."*
- **Proof chips under the name:** Software Engineer I @ Verisk · AWS Certified Cloud Practitioner · 1st Place, Rajasthan Police Hackathon · IEEE-published author
- **Narrative thread for the whole site:** *an engineer who ships to production on AWS and brings GenAI into real workflows.* Every section reinforces one of three pillars, each taken from resume statements:
  1. **Production-grade full stack**: .NET + Angular, REST/microservices, "production-quality releases".
  2. **Cloud-native by default**: Lambda, API Gateway, DynamoDB, S3, serverless, CI/CD.
  3. **AI where it adds value**: Bedrock, RAG, Textract/Comprehend, the Smart Notes platform, the deepfake-detection hackathon win.

"Engineering philosophy" in About is written from these resume statements (scalable, secure, performant, production-quality) and is flagged in the data file so you can reword it in your own voice.

---

## 4. Visual identity

### Concept: **"Lit by the code"**
The whole world is a dark studio at night, and **the monitors are the key light**. The site opens in near-darkness; the screens boot, their glow spills over the desk, the keyboard and you, and the room emerges. That one idea drives the intro, the lighting, the palette (screen-blue against ink-black) and the interaction language (objects "light up" when they're relevant). It's cinematic without neon, because all the light has a physical source.

### Colour tokens
| Token | Hex | Use |
|---|---|---|
| `--ink-950` | `#04060B` | Page background, void |
| `--navy-900` | `#0A1020` | Section backgrounds |
| `--navy-800` | `#111A2E` | Raised surfaces |
| `--charcoal-700` | `#1A2030` | Cards, inputs |
| `--line` | `rgba(148,170,210,.14)` | Hairlines, borders |
| `--text-100` | `#E9EEF7` | Primary text |
| `--text-400` | `#8C98AE` | Secondary text |
| `--electric-500` | `#3D7BFF` | Primary accent: CTAs, active states |
| `--cyan-400` | `#3FD8F2` | Highlights, focus rings, hover, code syntax |
| `--violet-500` | `#8A6CFF` | **Sparingly** (≤5% of any screen): rim light, achievements |
| `--success` / `--danger` | `#34D399` / `#F87171` | Form states only |

Ratio rule: ~80% dark neutrals · ~15% text · ~5% accent. Glow is reserved for emissive 3D surfaces and focus rings, never text shadows.

### Typography
| Role | Typeface | Why |
|---|---|---|
| UI + body | **Geist** (400/500/600) | Precise, engineered, not the default "AI template" Inter look |
| Code, labels, metadata | **Geist Mono** | Matches the monitors; used for dates, tags, section indices |
| Display accent | **Instrument Serif** *italic* | One editorial accent (e.g. the name in the hero). This is what makes it feel agency-designed rather than generated |

Self-hosted WOFF2, latin subset, preloaded, `font-display: swap`. Fluid scale: display `clamp(3.5rem, 8vw, 7rem)` · h2 `clamp(2.25rem, 4vw, 3.5rem)` · h3 `1.375–1.75rem` · body `1rem–1.125rem` · mono labels `0.75rem`, `letter-spacing: .12em`, uppercase.

### Surfaces, spacing, motion
- **Spacing:** 4 px base: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128. Section rhythm 128 px desktop / 80 px mobile.
- **Radius:** 10 (controls) · 16 (cards) · 24 (panels).
- **Glass, only on** the navbar, the 3D information panel and tooltips: `rgba(10,16,32,.55)`, `backdrop-filter: blur(18px) saturate(140%)`, 1 px hairline with a faint top highlight. Content cards are solid, which keeps text crisp and readable.
- **Motion:** 180 ms micro-interactions · 400 ms UI · 900–1400 ms camera moves. Easing `power3.out` (UI), `expo.inOut` (camera). `prefers-reduced-motion` → cross-fades only, no camera flights, no cursor trail, particles static.
- **Icons:** Lucide, 1.5 px stroke, 20/24 px.

---

## 5. The 3D environment

### Set
A single studio corner (~4 × 4 m) framed at a three-quarter angle: a dark walnut-and-matte-black desk, a mesh-back chair, a wall shelf behind, and a floor that fades into fog. Real-world scale (desk 74 cm, seat 46 cm) so any human avatar fits without hacks.

### Interactive objects → sections
| Object (where) | Opens | Hover cue |
|---|---|---|
| **Laptop**, open, left of desk | About Me | Lid glow brightens, screen shows portrait |
| **Monitor array**: curved ultrawide centre + vertical side monitor | Technical Skills | Screens brighten, skill tokens float off the code |
| **Project folders**: three translucent folders in a desk organiser | Featured Projects | Folders fan out slightly |
| **Glass task board** on the wall *(added: Experience had no object)* | Experience | Timeline cards on it light in sequence |
| **Bookshelf**, wall-mounted | Education & Certifications | Two books tilt out |
| **Trophy** on the shelf (hackathon) | Achievements | Slow turn + specular sweep |
| **Résumé sheet** on a clipboard | Downloads the PDF | Page lifts with a download glyph |
| **Phone** on a wireless dock | Contact Me | Screen wakes with a notification |

Every hover shows a glass tooltip (`Projects · Click to open`). Every click: camera glides to that object's preset (≈1.1 s), then the information panel slides in from the right. `Esc`, the close button or clicking empty space returns the camera.

### What's on the monitors
- **Centre:** a live editor (`CanvasTexture`, redrawn ~12 fps) typing a short **illustrative** C# snippet: a Lambda handler that calls Bedrock. It's labelled as demo code, not presented as Verisk production code. Keystrokes are synced to the avatar's typing.
- **Side:** a terminal cycling `dotnet build` → `ng build` → `serverless deploy`, which ties back to the resume's stack.

### Lighting & atmosphere
| Light | Role | Shadows |
|---|---|---|
| Monitor `RectAreaLight`s (cool blue) | Key light, spill on face and keyboard | No (cheap) |
| Desk-lamp `SpotLight` (soft, neutral-warm) | Shape and the *only* real-time shadow (desk, avatar, props) | Yes: PCF soft, 2048 desktop / 1024 tablet |
| Violet rim light, behind and above | Separates the silhouette from the void | No |
| Hemisphere fill (very low) | Keeps blacks from crushing | No |

AgX tone mapping, exponential fog, a baked blurred contact shadow under the desk, dust motes drifting in the monitor light (GPU `Points`: 400 desktop / 150 tablet / 60 phone). Bloom is optional and desktop-only, threshold-limited to emissive screens.

### Camera
1. **Intro (≈3.5 s, skippable on any input):** black → screens flicker on → slow dolly from a wide dark shot into the three-quarter desk view while "Hello, I'm *Sourabh Shintre*" fades up.
2. **Idle:** gentle parallax toward the pointer (±2°), avatar typing.
3. **Explore:** drag to look around inside tight limits (yaw ±25°, pitch ±10°, no zoom or pan, so nobody gets lost). A hint chip reads *Drag to look around · Click anything that glows*.
4. **Focus:** GSAP-driven fly-to presets per object; the scroll page underneath stays available at all times.

---

## 6. Avatar: what's real and what's needed

**Plainly:** a photo is not a 3D model. Turning it into a rigged, animated character takes an image-to-3D or 3D-modelling step that happens outside this codebase. Phase 4 builds the full pipeline (loader, animation mixer, clip blending, head look-at, seat placement) and ships with a **clearly-labelled neutral placeholder figure** (an abstract mannequin, not a stock character). When your GLB arrives, it drops in with a config change and no code change.

### Generation options
| Route | Input | Likeness | Effort / cost | Notes |
|---|---|---|---|---|
| **A. Photo-to-avatar service** (e.g. Avaturn) | 3 selfies: front, left ¾, right ¾ | Good, realistic | ~30 min, free tier available | Exports GLB with a humanoid, Mixamo-compatible rig; check its licence for public web use |
| **B. AI image-to-3D** (e.g. Tripo, Meshy, Hunyuan3D) | Your single portrait | Medium, semi-stylised | ~1 hr including auto-rig | Fastest from *this* photo, but hair and back of head are guessed |
| **C. Blender + KeenTools FaceBuilder + MPFB2 body, or a freelance 3D artist** | Several photos | Best | Days, or paid | Highest quality and full control |

**Recommendation: A**, using three fresh photos in even daylight (no studio shadows), with the wardrobe from §2.

### Common pipeline (any route)
1. **Rig:** humanoid skeleton with Mixamo bone names (`Hips`, `Spine`, `Neck`, `Head`, …).
2. **Animations:** from Mixamo (free with an Adobe ID), downloaded *without skin*: `Sitting Idle`, `Typing`, a look-around or head-turn clip (optional: `Sitting Talking`, `Waving`).
3. **Blender:** merge into one file, fit the seated pose to a 46 cm seat and 74 cm desk, name clips **`idle`**, **`typing`**, **`look`**, export GLB (Y-up, metres, embedded textures).
4. **Optimise:**
   `npx @gltf-transform/cli optimize avatar.glb avatar.opt.glb --compress meshopt --texture-compress webp --texture-size 2048`
   Targets: ≤ 6 MB, ≤ 30k triangles, ≤ 4 materials, one skinned mesh if possible.
5. **Drop in:** `public/assets/models/avatar.glb`, then update `avatar.config.ts` (URL, scale, offset, clip-name map, head-bone name).

Runtime behaviour, which works with any compliant rig:
- `typing` is the base loop, cross-faded to `idle` every 8–15 s.
- Procedural head look-at toward the monitors, and occasionally the cursor, is layered on top.
- Blinks are driven if the model has ARKit blend shapes.

---

## 7. Architecture

### Stack (verified 22 Nov 2026)
| Package | Version | Why |
|---|---|---|
| Angular | **22.3** (latest stable): standalone, zoneless, signals, `@defer` | Required |
| Node | **24.16** (already installed via nvm; Angular 22 needs ≥ 24.15) | `.nvmrc` + `engines` pinned; your global Node 20 is untouched |
| three | 0.187 (incl. `GLTFLoader`, `AnimationMixer`, `RectAreaLight`, `EffectComposer` from `three/examples`) | Rendering, used directly |
| gsap | 3.15 | Camera choreography, intro timeline, scroll reveals |
| @lucide/angular | 1.77 | Icons (the older `lucide-angular` caps at Angular 21) |
| SCSS | built in | Styling and tokens |
| Vitest | Angular default runner | Unit tests |

**No other runtime dependencies.** No UI kit, no state library, no smooth-scroll library (native `scroll-behavior` plus GSAP for the few cinematic moments).

### Folder structure
Refined from your brief: 3D parts that have no template are plain TS classes, not Angular components.
```
src/
  app/
    app.ts · app.config.ts · app.routes.ts
    core/
      config/      site.config.ts (links, resume path, SEO) · interactive-objects.config.ts · avatar.config.ts
      data/        portfolio.data.ts          ← all resume content, typed; placeholders flagged here
      models/      portfolio.model.ts · scene.model.ts
      services/    portfolio-data.service.ts · scene-state.service.ts (signals)
                   device-capability.service.ts · animation.service.ts (GSAP + reduced motion)
                   contact.service.ts
    shared/components/
      navbar/ · section-panel/ · custom-cursor/ · load-progress/ · section-heading/
    features/      hero/ · about/ · skills/ · experience/ · projects/ · achievements/ · education/ · contact/
    pages/home/    home.page.ts               ← composes hero + 3D + sections
    three-d/
      developer-scene/ developer-scene.component.ts   ← the ONLY Angular piece: hosts canvas + hotspot overlay
      engine/      scene-engine.ts · camera-director.ts · interaction-manager.ts · quality.ts · dispose.ts
      world/       workstation.ts · lighting.ts · particles.ts · code-screen.ts · props/*.ts
      avatar/      avatar-loader.ts · avatar-controller.ts · placeholder-avatar.ts
  styles/          _tokens.scss · _typography.scss · _glass.scss · _mixins.scss · styles.scss
public/
  assets/models/ · assets/images/ (portrait.avif/webp, og-image.jpg) · assets/fonts/ · resume/Sourabh-Shintre-Resume.pdf
```

### Key decisions
1. **Framework-free 3D engine.** `SceneEngine` owns the renderer, loop, resize and disposal, with zero Angular imports. Angular only hosts the `<canvas>` and binds signals. Per-frame work never touches change detection, the engine can be unit-tested, and it ships as its own lazy chunk.
2. **Signals as the bridge.** `SceneStateService` exposes `phase` (intro/ready/focused), `hoveredObject`, `focusedObject`, `activePanel`, `loadProgress`, `qualityTier`, `webglStatus`, `reducedMotion`. The engine writes through a tiny typed event API, and UI components only read.
3. **HTML first, 3D deferred.** The hero name, title and CTAs are plain HTML, so the page is readable and indexable instantly. The scene loads via `@defer (on idle)`, so three.js and the scene (~200 KB gz) never block first paint. The only loader is a thin progress line driven by real `GLTFLoader` progress. No full-screen loading screen.
4. **Interactive objects are data.** Each entry in `interactive-objects.config.ts` is `{ id, label, sectionId, action: 'panel' | 'download', cameraPreset }`. Adding an object is a config line plus a prop builder.
5. **Keyboard and screen-reader access to the 3D.** Each object also renders as a real `<button>` in an HTML overlay, positioned by projecting its 3D anchor. Tab and Enter work, focus highlights the 3D object, and screen readers get proper labels.
6. **One component per section, two presentations.** Feature components take a `variant` input (`page` | `panel`), so the 3D panel and the scrolling page show the same data with no duplicated templates.
7. **Device tiers with runtime fallback.**
   | Tier | Who | Settings |
   |---|---|---|
   | High | Desktop, good GPU | DPR up to 2, 2048 shadows, optional bloom, 400 particles |
   | Medium | Tablets, integrated GPUs | DPR 1.5, 1024 shadows, no bloom, 150 particles, touch hotspots |
   | Low | Phones | DPR 1, no real-time shadows, 60 particles, simplified props |
   | Static | No WebGL, scene error, Save-Data, or user toggle | 2D photo hero; everything else identical |

   An FPS monitor drops one tier if the average stays below 45 fps for 3 s.
8. **The loop only runs when it matters.** `renderer.setAnimationLoop` is paused when the canvas is off-screen (IntersectionObserver) or the tab is hidden. The code screen redraws at ~12 fps, not 60.
9. **Leak-proof teardown.** `dispose.ts` walks the scene: geometries, materials, every texture slot, render targets, `mixer.uncacheRoot`, all listeners and observers, then `renderer.dispose()` and `forceContextLoss()`. It's wired to `DestroyRef`.
10. **Routing.** `''` → lazily loaded `HomePage`, `**` → redirect. Sections are deep-linkable as `/#projects` (anchor scrolling on) and panels as `/?panel=projects`. It's a one-page experience, so extra routes would only add weight.
11. **Honest contact form.** Typed reactive form with validation and idle/sending/success/error states. `ContactService` sits behind a provider interface. The default provider is **"not configured"**, which says so plainly and offers a pre-filled `mailto:`. It never fakes a send. Later options: a no-backend form service, or AWS API Gateway + Lambda + SES, which also shows off your AWS skills.
12. **Deployment.** GitHub Pages via GitHub Actions → `https://sourabhshintre.github.io/Sourabh-Portfolio/` (`--base-href /Sourabh-Portfolio/`). S3 + CloudFront is an easy later move. Nothing is pushed or published without your go-ahead.

### Quality budgets (checked in Phase 6/7)
| Metric | Target |
|---|---|
| Initial JS (without 3D) | ≤ 200 KB gzipped |
| 3D chunk | ≤ 250 KB gzipped |
| Avatar GLB | ≤ 6 MB |
| HTML hero LCP on 4G | < 2.5 s |
| Frame rate | 60 fps on desktop; no long tasks over 50 ms after load |
| Lighthouse accessibility / SEO | ≥ 95 |

---

## 8. What happens next
| Phase | Output |
|---|---|
| 2 · UI/UX | Section wireframes (desktop and mobile), hero choreography timing sheet, final design tokens in SCSS |
| 3 · Foundation | `ng new` on Angular 22, folder structure, routing, tokens, navbar, panel, cursor, typed data file. Runnable |
| 4 · 3D | Engine, workstation, lighting, particles, code screens, placeholder avatar plus GLB pipeline, camera director, interactions. Runnable |
| 5 · Content | All sections from real resume data, résumé download, links, contact form |
| 6 · Polish | Motion pass, lighting pass, tiers, accessibility, performance profiling |
| 7 · Production | Build, tests, link checks, mobile checks, deployment workflow and instructions |

**In parallel, from you:** the avatar GLB (route A recommended), plus the placeholder items in §1.
