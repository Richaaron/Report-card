# ClassLedger — Nigerian school results

Vite + React + TypeScript frontend and Convex backend foundation for managing Nigerian school results against the supplied revised NERDC 2025/2026 curriculum rules.

## Run locally

```sh
npm install
npm run dev
```

The interface includes the school overview, student import template, score-entry grid, class broadsheet, printable A4 report card, setup panels, and student portal.

## Connect Convex and sign in

The GitHub Actions workflow deploys Convex when the required repository secrets are present. Add these in **Settings → Secrets and variables → Actions**:

- `CONVEX_DEPLOY_KEY`
- `INITIAL_ADMIN_EMAIL`
- `INITIAL_ADMIN_SETUP_SECRET` (at least 32 characters; generate a unique random value)

The workflow copies the administrator bootstrap values into the Convex deployment before deploying. For local development, set `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_SETUP_SECRET` with `npx convex env set`, and set `VITE_CONVEX_URL` in `.env.local`.

On the sign-in screen, use **First-time administrator setup** with the configured email and bootstrap secret to choose an administrator password. Setup succeeds only once; later administrator access uses email and password. Public password sign-up is disabled.

Convex schema, indexes, seed mutation, enrollment validation, grading, student setup, score/report workflows, promotion, secure portal-ID hashing, and published-report lookup are in `convex/`. Storage IDs are used for school logos, signatures, and student portraits.

## Checks

```sh
npm test
npm run build
npm audit
```

Administrators sign in with email and password; teachers use generated IDs and initial passwords provisioned from **School setup → Staff**. Public password sign-up is disabled. A teacher's initial password is displayed only when the administrator creates the account, so it should be copied and delivered securely. Staff can be assigned Form Teacher, Subject Teacher, or both roles. Nursery and primary all-subject teaching is available to a dual-role teacher assigned as the class form teacher; JSS/SSS assignments require a subject.

Only administrators can enter or submit scores, manage school settings, and print reports. Form and subject teachers can view their assigned class broadsheets without editing or printing. Students sign in at `/portal` with the random 256-bit portal ID issued when their account is created (or rotated from **School setup → Staff → Student portal access**). The raw ID is shown only at issuance and only its SHA-256 hash is stored. Student portal queries return published reports only.

School profile settings, logo, and principal signature uploads are saved through Convex. The overview and sample report-card preview still use sample data; the connected class broadsheet, score entry, and student portal use Convex records. Spreadsheet import/export uses the maintained SheetJS-compatible `@e965/xlsx` package.