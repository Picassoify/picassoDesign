# Deploy

Users do not deploy Picasso. They use the public Design CDN:

https://picasso-design.nic-58f.workers.dev

The Worker lives on the Picasso Cloudflare account. Only a maintainer signed into that account runs Wrangler.

## Maintainer deploy

Run from the parent of the Design checkout. Keep a sibling projectPicasso or Taste checkout for the platform data. Verify the public search and Explore manifest after deployment.

```powershell
node picassoDesign/scripts/build-catalog.mjs
node picassoDesign/scripts/design.mjs verify
node picassoDesign/scripts/stage-cdn.mjs
node picassoDesign/scripts/verify-cdn.mjs --staged
wrangler deploy --cwd picassoDesign/cdn --keep-vars
node picassoDesign/scripts/verify-cdn.mjs --live
```

Do not commit `picassoDesign/cdn/public`, `.wrangler`, tokens, or `.env` files. Wrangler stores the maintainer login outside this repo.

Files over 25 MiB stay in the local Design library. The CDN is read-only: GET and HEAD only.
