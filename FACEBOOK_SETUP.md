# Connecting the AOCMI Facebook page

Once this is set up, two things start working:

1. **Messenger auto-reply.** Anyone who messages the AOCMI - ZION City Facebook page gets an instant
   reply with the latest messages from the Telegram channel. Each message has a
   **Download on Telegram** button. If they type "live", "watch" or "youtube", the reply
   links to the YouTube live stream or the latest service instead.
2. **Live Facebook photos.** Photos posted on the page appear on the homepage and gallery.
   (Until this is set up, those sections use photos from the Telegram channel.)

## Steps (about 15 minutes, done by a page admin)

1. Go to <https://developers.facebook.com/apps> → **Create app** → use case
   **"Engage with customers on Messenger from Meta"** (type *Business*).
2. In the app, open **Messenger → Messenger API Settings**:
   - Under **Generate access tokens**, connect the *AOCMI - ZION City* page and click
     **Generate token**. Copy it into `FACEBOOK_PAGE_ACCESS_TOKEN`.
   - Under **Configure webhooks**, set:
     - Callback URL: `https://YOUR-DOMAIN/api/facebook/webhook`
     - Verify token: the same random string you put in `FACEBOOK_VERIFY_TOKEN`
     - Click **Verify and save**, then subscribe the page to **messages** and **messaging_postbacks**.
3. **App settings → Basic** → copy **App secret** into `FACEBOOK_APP_SECRET`.
4. Find the page ID (Page → About → Page transparency, or <https://findmyfbid.in>) and set `FACEBOOK_PAGE_ID`.
5. Add all four variables in Vercel (Project → Settings → Environment Variables) and redeploy.
6. While the app is in *Development* mode, only page admins and testers get replies.
   To let everyone get replies, submit the app for **App Review** with the
   `pages_messaging` permission (and `pages_read_engagement` for photos), then switch it to *Live*.

## Testing
- Send a message to the page from an admin account. You should get the welcome text and a carousel of the latest messages.
- `/api/social?source=telegram` shows exactly what the bot will send.
- `/api/social?source=photos` shows which photos the site is using (`source: facebook | telegram | local`).
