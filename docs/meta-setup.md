# Facebook & Instagram: Meta app setup

For the owner. This turns on auto-posting to a Facebook Page and its linked
Instagram professional account. Until both secrets below are set, nothing
changes: Facebook and Instagram stay hand-posted and the Settings card stays hidden.

Checked against Meta's docs on **2026-10-01**. Graph API **v26.0** (released
2026-07-29) is the latest; the code pins it in `META_GRAPH_VERSION`
(`src/publish/channels/meta.ts`). Each version lives about two years; move it up
once a year and re-run the test plan.

Doc pages used:

- Versions: https://developers.facebook.com/docs/graph-api/changelog/
- Facebook Login for Business: https://developers.facebook.com/docs/facebook-login/facebook-login-for-business/
- Manual login flow: https://developers.facebook.com/docs/facebook-login/guides/advanced/manual-flow/
- Long-lived tokens: https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/
- Page posts: https://developers.facebook.com/docs/pages-api/posts/
- Instagram publishing: https://developers.facebook.com/docs/instagram-platform/content-publishing/
- Page insights: https://developers.facebook.com/docs/graph-api/reference/insights/
- Instagram insights: https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/
- App Review: https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review/submission-guide/
- Permissions: https://developers.facebook.com/docs/permissions/

## How it works

1. An admin presses **Connect Facebook & Instagram** in Settings > Channels.
2. Facebook asks them to sign in and to pick the Pages mrkd may use.
3. mrkd swaps the code for a long-lived user token (about 60 days), then reads
   `/me/accounts`. Page tokens made from a long-lived user token **do not expire**
   (Meta's long-lived token doc). mrkd keeps only the chosen Page's token,
   encrypted with `CREDENTIALS_KEY`, as two connections: `facebook` and
   `instagram` (the second only if the Page has an Instagram professional account linked).
4. Posts then go out on schedule. Instagram fetches the image itself, from a
   one-hour signed link (`/ml/...`) that opens only that one file.
5. A page token still ends if the person removes the app, changes their
   password, or loses their Page role. Then Meta answers with an auth error;
   mrkd marks both channels "needs reconnecting", tells owners and admins, and
   the posts go back to being posted by hand.

## 1. Create the app

1. Go to https://developers.facebook.com/apps and press **Create app**.
2. Use case: **Other**, then app type **Business**. Name it `mrkd` (no "Facebook"
   or "Instagram" in the name; Meta refuses its trademarks).
3. Link it to the PUSH Holding business portfolio.
4. **App settings > Basic**:
   - App icon: 1024 x 1024, the mrkd mark. No Meta logos.
   - Privacy policy URL: `https://mrkd.pushholding.com/privacy`
   - Terms URL: `https://mrkd.pushholding.com/terms`
   - User data deletion: the privacy page's deletion section (or an email instructions URL).
   - Category: Business and pages. App purpose: **Clients**.
   - Copy the **App ID** and **App secret**.
5. Add the product **Facebook Login for Business**. In its **Settings**:
   - Valid OAuth redirect URI: `https://mrkd.pushholding.com/api/connections/meta/callback`
   - Client OAuth login: on. Web OAuth login: on. Enforce HTTPS: on.
     Strict mode for redirect URIs: on.
6. Optional but recommended: **Facebook Login for Business > Configurations >
   Create configuration**. Token type: **User access token**. Assets: Pages and
   Instagram accounts. Permissions: the list in step 3 below. Copy the
   **Configuration ID** into `META_CONFIG_ID`. Without it, mrkd asks with the
   plain `scope=` list, which also works.
7. Leave **Require app secret** (Advanced settings) **off**: mrkd does not send
   `appsecret_proof`.

## 2. Business verification

App Review asks for it when you request advanced access.

1. Business settings > Security center > **Start verification**.
2. Use the legal name, address and phone exactly as on the UAE trade licence.
3. Upload the trade licence (or other document Meta lists), and verify by email
   or phone on the company domain.
4. It usually takes a few days. You cannot finish App Review without it.

## 3. App Review: one request per permission

mrkd asks for these and nothing more:

| Permission | What mrkd does with it | Screen recording must show |
| --- | --- | --- |
| `pages_show_list` | Lists the Pages the person manages so they can pick one | The Facebook login, then the "Which Page should mrkd post to?" list in Settings |
| `business_management` | Finds Pages that sit in a business portfolio | Signing in as someone whose Page is in a business portfolio, and that Page in the list |
| `pages_manage_posts` | Posts the approved post to the Page, text or photo | Schedule a post for Facebook, then the post on the Page (open the Page and show it) |
| `pages_read_engagement` | Reads the post's reactions, comments and shares; needed for the Page token | The post's numbers appearing on mrkd's ROI page |
| `pages_read_user_content` | Counts the comments people leave on the post (also required by `instagram_basic`) | The comment count for the Facebook post on the ROI page |
| `read_insights` | Reads the post's views (`post_media_view`) | The views number for that post on the ROI page |
| `instagram_basic` | Reads the linked Instagram account's id and @handle | The handle shown next to Instagram in Settings > Channels |
| `instagram_content_publish` | Publishes one image + caption to Instagram | Schedule an Instagram post with a JPEG, then the post on the Instagram profile |
| `instagram_manage_insights` | Reads the Instagram post's views, likes, comments, shares | Those numbers for the Instagram post on the ROI page |

Before you can press **Request advanced access**, make at least one successful
call with each permission (in the last 30 days). Do it with the test plan
below: a real connect, a real post, and one metrics sync.

For each permission, write its own description (Meta rejects copy-paste):
what the user gains, why mrkd needs it, what data it reads, and what breaks
without it. Example for `instagram_content_publish`:

> mrkd is a social media planner for businesses. A business writes and approves
> a post in mrkd and picks a time. At that time mrkd publishes that one image
> and caption to the business's own Instagram professional account, which the
> business connected by signing in with Facebook. mrkd posts only what the
> business approved, only to the account they chose. Without this permission the
> business has to copy the caption and download the image to post by hand.

Screen recordings: 1080p or better, English UI, no audio, mouse not keyboard,
captions on any step that is not obvious. Show the Facebook login dialog with
the permissions being granted, then every use from the table above.

App verification step: say reviewers can sign up at
`https://mrkd.pushholding.com/#start` (free plan), and list the clicks:
Settings > Channels > Connect Facebook & Instagram > pick the Page >
Studio > write a post > add a JPEG image > Schedule. Do not give your own
Facebook password; Meta tests with its own accounts.

Expect a decision in about a week. Switch the app to **Live** only after
approval. In Development mode only people with a role on the app can connect.

## 4. Secrets

```sh
npx wrangler secret put META_APP_ID
npx wrangler secret put META_APP_SECRET
npx wrangler secret put META_CONFIG_ID   # optional
```

`CREDENTIALS_KEY` and `APP_ORIGIN` must already be set (they are for LinkedIn).
Both `META_APP_ID` and `META_APP_SECRET` set = on. Either missing = off, and any
stored Facebook/Instagram rows are treated as not connected.

## 5. Test plan (Development mode, before review)

Use a test Page and a test Instagram professional account, with your own
Facebook account added as an app **Admin** or **Tester** (App roles).

1. Make a Page called "mrkd test". In Instagram, switch a spare account to
   Professional and link it to that Page (Page settings > Linked accounts).
2. Set the secrets on the live Worker (or locally in `.dev.vars` with
   `APP_ORIGIN` on a public tunnel; Instagram must be able to fetch `/ml/...`).
3. Settings > Channels shows **Connect Facebook & Instagram**. Connect it.
   - With one Page: back in Settings, "Facebook is connected".
   - With several: pick "mrkd test". Both rows show: the Page name and `@handle`.
4. Press **Check** on both rows: "posting to the Page ..." and "posting to @...".
5. Facebook text: a post with a link. Schedule it 5 minutes out. It appears on
   the Page with a link preview; mrkd shows it Live with **View post**.
6. Facebook photo: a post with an image. It appears as a photo with the caption.
7. Instagram: a post with a JPEG image. It appears on the profile.
8. Refusals at schedule time (none of these should reach Meta):
   - Instagram post with no image: "Instagram needs an image".
   - Instagram post with a PNG: "Instagram takes JPEG images only".
   - Facebook or Instagram post with a video: "mrkd does not post video ...".
   - Instagram post with 31 hashtags: "Instagram allows 30 hashtags ...".
   - A PNG or video post scheduled for Instagram *before* connecting: when due,
     it comes as a hand-post reminder, not a failure.
9. Insights: after an hour, the Facebook and Instagram posts show views, likes,
   comments and shares on the ROI page. Run it again later; numbers replace, never add.
10. Revoke: in Facebook, Settings > Business integrations, remove the app. Press
    **Check**: it asks to reconnect. Schedule a Facebook post: when due, it is
    not abandoned; owners get "Facebook & Instagram need reconnecting" and the
    post comes as a hand-post reminder. **Reconnect** fixes it.
11. Turn off: delete `META_APP_SECRET`. The card and the two rows disappear;
    Facebook and Instagram are hand-posted again.

## Limits to know

- Instagram: 100 API posts per account per rolling 24 hours; JPEG only, 8 MB,
  aspect 4:5 to 1.91:1; caption 2,200 characters, 30 hashtags.
- Facebook photos: JPEG, PNG or GIF, up to 10 MB. WebP goes as text with a note.
- Not built yet: video, Reels, Stories, carousels, Instagram Login (without a
  Page), and a LinkedIn-style warning before expiry (Page tokens have none).
- Views replace impressions: Meta removed `post_impressions*` above v25 and
  Instagram `impressions` for media after 2024-07-02.
