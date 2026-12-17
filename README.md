# ClassLedger — Nigerian school results

Vite + React + TypeScript frontend and Convex backend foundation for managing Nigerian school results against the supplied revised NERDC 2025/2026 curriculum rules.

## Run locally

```sh
npm install
npm run dev
```

The interface includes the school overview, student import template, score-entry grid, class broadsheet, printable A4 report card, setup panels, and parent portal preview. Spreadsheet import/export uses the maintained SheetJS-compatible `@e965/xlsx` package.

## Connect Convex and Google sign-in

The GitHub Actions workflow deploys Convex when all required repository secrets are present. Add these in **Settings → Secrets and variables → Actions**:

- `CONVEX_DEPLOY_KEY`
- `AUTH_GOOGLE_CLIENT_ID`
- `AUTH_GOOGLE_CLIENT_SECRET`
- `INITIAL_ADMIN_EMAIL`

Create a Google OAuth web client and add `https://<deployment-name>.convex.site/oauth/google/callback` as an authorized redirect URI. Add `http://localhost:5173` as an authorized JavaScript origin for local development. Set the three Google/admin environment values in the workflow secrets; the workflow copies them into the Convex deployment before deploying.

Set `VITE_CONVEX_URL` in `.env.local` for local development. The first verified Google sign-in for `INITIAL_ADMIN_EMAIL` creates the administrator account; other staff must first be provisioned by that administrator. The initial administrator email is stored as a GitHub secret rather than in source.

Convex schema, indexes, seed mutation, enrollment validation, grading, student setup, score/report workflows, promotion, secure PIN hashing, and published-report lookup are in `convex/`. Storage IDs are used for school logos, signatures, and student portraits.

## Checks

```sh
npm test
npm run build
npm audit
```

Staff sign-in and the NERDC seed action use Convex. Other screens still display sample/in-memory records and are not a live source of student data.