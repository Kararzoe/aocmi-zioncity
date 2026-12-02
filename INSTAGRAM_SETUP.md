# Connecting the Instagram accounts

The website reads photos and captions from these Instagram accounts and files them
under the matching series:

| Account | Shown in | Env variable prefix |
|---|---|---|
| [@HOSA_AocmiZc](https://www.instagram.com/HOSA_AocmiZc/) | HOSA series, home photos, gallery | `INSTAGRAM_HOSA_` |
| [@Apokalupsisdev](https://www.instagram.com/Apokalupsisdev/) | Apokalupsis series, Devotionals page | `INSTAGRAM_APOKALUPSIS_` |
| [@aocmizioncity](https://www.instagram.com/aocmizioncity/) | home photos, gallery | `INSTAGRAM_MAIN_` |

Until an account is connected, the site shows a "Follow @account" card in its place,
so nothing looks broken. It uses Meta's official Instagram Graph API, so each account
owner has to give permission once.

## Requirements
Each account must be a **Professional** account (Business or Creator).
In the Instagram app: Settings → Account type and tools → Switch to professional account.

## Option A (recommended): Instagram Login, about 10 minutes per account
1. Use the same Meta app as in `FACEBOOK_SETUP.md` (or create one at
   <https://developers.facebook.com/apps>), and add the product **Instagram → API setup with Instagram login**.
2. Under **Generate access tokens**, click **Add account**, log in as the Instagram account
   (e.g. HOSA_AocmiZc) and approve. Copy the token it shows.
3. In Vercel → Project → Settings → Environment Variables add:
   - `INSTAGRAM_HOSA_TOKEN` = the token (for @HOSA_AocmiZc)
   - `INSTAGRAM_APOKALUPSIS_TOKEN` = the token (for @Apokalupsisdev)
   - `INSTAGRAM_MAIN_TOKEN` = the token (for @aocmizioncity), optional
4. Redeploy. These tokens last 60 days; repeat step 2 to renew, or use Option B.

## Option B: Facebook Login (tokens that don't expire)
If the Instagram account is linked to a Facebook Page you manage:
1. Get a long-lived **Page access token** for that Page (see `FACEBOOK_SETUP.md`).
2. Find the Instagram user id: open
   `https://graph.facebook.com/v21.0/{PAGE_ID}?fields=instagram_business_account&access_token={PAGE_TOKEN}`
3. Set `INSTAGRAM_HOSA_TOKEN` = the Page token and `INSTAGRAM_HOSA_USER_ID` = that id
   (same pattern for `APOKALUPSIS` and `MAIN`).

## Check it works
Open `/api/social?source=instagram-accounts`: each account shows `"connected": true`.
`/api/social?source=instagram&account=hosa` returns the latest HOSA posts.
New posts appear on the site within about 30 minutes.
