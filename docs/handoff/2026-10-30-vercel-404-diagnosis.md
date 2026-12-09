# Vercel 404 diagnosis — October 30, 2026

Owner requested CLI access and inspection of `miggy-rivera` after changing the public domain. Inspection only: no application edits, hosting settings changes, DNS writes, or deployments were performed.

- CLI authenticated as `hyakkimaru0123-7781`; project `prj_YNJ34PLXgg3kyQvoZR8RrdVXWHjR`, team `hyakkimaru0123-7781s-projects`.
- Both `miggyrivera.tech` and `www.miggyrivera.tech` are verified and assigned to this project. Vercel's domain configuration API reports `misconfigured: false` and no conflicts for both.
- Apex correctly returns HTTP 308 to `https://www.miggyrivera.tech/`; the destination returns HTTP 404 with `x-vercel-error: NOT_FOUND`. `/assets/tech/vercel.svg` returns HTTP 200.
- Current production deployment: `dpl_BJyGRxZp7g3Nb1RM5LSpErvJnqZD`, `miggy-rivera-kdt7191lc-hyakkimaru0123-7781s-projects.vercel.app`, from GitHub `master` commit `3c389ac0d42780965c81e1f459c6cf57944ff0fa`.
- Build logs show successful `npm run build`, generating seven pages. The exact production commit's `scripts/build.mjs` was fetched and confirms pages are written to `dist/`, including `dist/index.html`.
- Deployment project settings have `outputDirectory: null`; `vercel project inspect` reports the default output as `public` when it exists. This publishes the source assets folder instead of the generated HTML in `dist`, explaining the working asset and missing homepage.

Proposed production repair: explicitly set the Git build output directory to `dist` and redeploy. Obtain hosted-change authorization first; existing handoffs preserve local-only work unless a hosted update is authorized. Also account for the existing publishing contract: plain `npm run build` generates seed content, whereas `scripts/deploy-vercel.mjs` ships the locally active published release. Confirm which content should be hosted before choosing a deployment path. Do not upload private local originals or the owner backend.
