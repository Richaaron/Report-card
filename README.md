# ClassLedger — Nigerian school results

Vite + React + TypeScript frontend and Convex backend foundation for managing Nigerian school results against the supplied revised NERDC 2025/2026 curriculum rules.

## Run locally

```sh
npm install
npm run dev
```

The interface includes the school overview, student import template, score-entry grid, class broadsheet, printable A4 report card, setup panels, and parent portal preview. Spreadsheet import/export uses the maintained SheetJS-compatible `@e965/xlsx` package.

## Connect Convex

1. Configure a Convex deployment with `npx convex dev` and select your deployment.
2. Set `VITE_CONVEX_URL` in `.env.local` to the deployment URL; `.env.example` shows the format.
3. Run `npx convex codegen` after selecting the deployment, then deploy functions with `npx convex dev`.
4. Configure an identity provider for Convex Auth and create the initial active administrator account before using role-protected mutations. Functions authorize staff through the email in the Convex identity and the `users` role table.

Convex schema, indexes, seed mutation, enrollment validation, grading, student setup, score/report workflows, promotion, secure PIN hashing, and published-report lookup are in `convex/`. Storage IDs are used for school logos, signatures, and student portraits.

## Checks

```sh
npm test
npm run build
npm audit
```

The frontend currently displays sample records until it is connected to a configured deployment. Authentication-provider setup and the production integration of each screen with its Convex query/mutation are deployment work; do not use the sample UI state as a live student record source.