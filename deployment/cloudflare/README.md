# Private Cloudflare development

The app runs on the developer's computer. Wrangler connects two [remote bindings](https://developers.cloudflare.com/workers/local-development/bindings-per-env/) to the owner's account. The application is available only on loopback. The cloud setup has no public site, custom domain, public R2 URL or automatic deployment.

## Start the configured preview

Run `npm run dev` for a fresh build or `npm run preview` to reuse the existing build. Open [the cloud status page](http://127.0.0.1:8788/status). Check for a Cloudflare D1 read, a Better Auth lookup and an R2 response. GitHub and email indicators describe configuration only. The status check sends no email and writes no user or object data.

The launcher checks the specific remote D1 and private R2 bindings and rejects extra Wrangler flags. Keep the legacy CI emulator, offline test email tools and root `.dev.vars` separate from this workflow.

## GitHub sign-in

1. Select the owner's app in [GitHub OAuth apps](https://github.com/settings/developers) or [register one](https://github.com/settings/applications/new). Follow [GitHub's OAuth app guide](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) and [Better Auth's GitHub setup](https://better-auth.com/docs/authentication/github).
2. Set the homepage to `http://127.0.0.1:8788` and **Authorization callback URL** to `http://127.0.0.1:8788/api/auth/callback/github`. Keep the hostname and port consistent.
3. In the ignored `.cloudflare/.dev.vars`, set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` from this OAuth app, and `GITHUB_USERNAME` to the owner's GitHub login without the @ sign. Preserve the existing Better Auth secret and `EMAIL_DELIVERY=off`. Never use a personal access token or send any secret in chat.
4. Restart the preview, open [Log in](http://127.0.0.1:8788/login) and choose **Continue with GitHub**. Authorize the app with the allowed account and a verified email. Confirm that the browser returns to the private library. Check the profile and log out when done.

Missing settings keep GitHub login unavailable. The OAuth flow requests profile and email access. Git repository access, GitHub sign-in to other tools and Workers Builds are separate connections. Changing the allowed login does not revoke existing sessions. Use a dedicated trusted workstation, keep the same Better Auth secret for access to encrypted tokens and review session revocation before changing the owner.

## Reconnect an authorized workstation

1. Install the locked dependencies with `npm ci`. Use `npm run cloud:login` to approve Wrangler in your browser. If you have multiple accounts, select the intended one with `CLOUDFLARE_ACCOUNT_ID` in your shell. Keep all tokens private.
2. Run `npm run cloud:connect -- media-library-dev media-library-dev-files`. The script reads resource metadata and checks the account table count, R2 public access setting and custom domain list. It refuses to switch an existing configuration to different resources. It never creates cloud resources, applies migrations or publishes a website.
3. The script writes `.cloudflare/wrangler.json` with the verified D1 UUID, private R2 binding and explicit remote flags. It creates `.cloudflare/.dev.vars` only if absent, with a fresh Better Auth secret and delivery off. Both files are Git-ignored. Independent secrets make sessions specific to the workstation. Keep the offline `.dev.vars` separate.
4. Start the configured preview. Error 10063 means Workers onboarding is incomplete. Visit [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) to finish the [workers.dev setup](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/). Allow new TLS certificates to propagate and retry. Never disable TLS verification.

## Account and storage boundaries

- D1 binding `DB` uses [the account baseline](../../migrations/cloud/0000_accounts.sql) and [the library migration](../../migrations/cloud/20261217120729_private_library.sql). Keep the offline mailbox out of the cloud. Review migrations and verify the target before each owner-approved remote application.
- R2 binding `FILES` supports a read-only metadata check. Keep the bucket private. No S3 access keys are necessary for the [Workers binding](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/). Uploads, CORS and signed URLs remain out of scope. [R2 charges](https://developers.cloudflare.com/r2/pricing/) may apply beyond the allowance.
- The owner chose `EMAIL_DELIVERY=off`. Email and password forms remain closed. The optional Resend path requires an explicit change to `resend`, a sending key, sender and a single configured development recipient. [Resend's default sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) can only deliver to the Resend account owner. Keep verification required. No test inbox fallback is allowed for cloud accounts.

## Before any future deployment

Create an approved production configuration, review the target plan and authentication CPU measurements, verify HTTPS and cookie settings, review privacy and retention, implement abuse controls and test backup and restore. Keep production credentials and data separate. Never run a real deploy from either development configuration. The GitHub workflow remains checks-only. Workers Builds and scheduled or queue handlers are future work.
