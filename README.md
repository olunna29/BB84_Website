# Polarized Secrets — Interactive BB84 field guide

An educational, client-side website about encryption, polarization, and the BB84 quantum key distribution protocol. The simulator is a teaching model: it does **not** create secure keys or protect real messages.

## Run locally

Install Node.js 20.9 or later, then run:

```bash
npm install
npm run dev
```

Open the local address printed by Next.js. To create the production build, run `npm run build`; use `npm start` to serve that build locally. The simulation runs in the browser; there is no application server, database, account system, or Python runtime.

## Project map

- `src/lib/bb84.ts` — deterministic BB84 simulation, channel model, and message XOR logic.
- `src/lib/bb84.test.ts` — seeded tests for reproducibility and expected idealized QBER behavior.
- `src/components/Lab.tsx` — interactive free-play lab.
- src/app/page.tsx and src/components/LessonApp.tsx — module-based lesson, explanations, and interactive visuals.
- src/components/SiteNavigation.tsx — page navigation, including the compact-screen menu.
- `src/app/about/` and `src/app/references/` — project context and source list.
- `src/content/references.ts` — editable bibliography.

## Edit the content

Lesson content and interactives live in src/components/LessonApp.tsx. Each module is self-contained and selected from the lesson map or the “Jump to a module” control. Shared navigation is in src/components/SiteNavigation.tsx. Update citations in src/content/references.ts and link claims to the matching reference IDs.

The simulation code is deliberately separate from UI components. The model uses a seeded random number generator to make a run reproducible. Channel attenuation uses a typical ITU-T G.652 link value of 0.275 dB/km in the 1530–1565 nm band. This simple estimate omits connector, equipment, detector-efficiency, and background-count effects. The 11% sample-abort line is an idealized teaching reference, not a universal operational security threshold.

## Tests

Run `npm test` to execute the seeded simulation tests.

## Deploy to Vercel

1. Push the project to a GitHub repository you control.
2. In Vercel, import that repository. If the Next.js project is at the repository root, keep the root directory as `./`.
3. Vercel detects Next.js automatically; use `npm run build` as the build command and no environment variables are required.
4. Deploy. Later pushes to the connected branch trigger new deployments.

Tailwind CSS is configured through the PostCSS plugin, with the visual system layered on top in `src/app/styles.css`. The app uses no secrets or server-side Python.
