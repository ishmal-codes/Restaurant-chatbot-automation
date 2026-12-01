# Restaurant website with a live AI chatbot

A complete project: a restaurant website plus a chatbot that talks like a real staff member
(Roman Urdu, English or a mix, whatever the customer types), takes orders, and answers about
the menu, timings and delivery. All data is dummy ("Karachi Karahi House").

You can run it on your laptop, put it live on the internet with a link anyone can open,
and add the chatbot to any other website with one line.

---

## 1. How it works (read this first, it is what you will explain to clients)

```
Customer types in the chat widget
        |
        v
 Browser  --POST /api/chat-->  Server function (hidden, holds the API key)
                                   |
                                   |  1. checks the message (length, spam limit)
                                   |  2. adds the restaurant's menu + rules (the "system prompt")
                                   |  3. sends everything to an AI model (Gemini / Groq / Claude)
                                   v
                              AI writes the reply
        ^                          |
        +--------- reply ----------+
```

Three ideas to remember:

1. **The chat window is just a web page.** It cannot talk to the AI directly, because that would
   expose your secret API key to everyone. So it talks to *your* server function, and only that
   function knows the key.
2. **The "personality" is a prompt.** The AI is not trained on the restaurant. We hand it the
   menu, hours, delivery rules and a few behaviour rules on every request (see `buildSystemPrompt`
   in `lib/chat-core.js`). Change the data, and the bot changes instantly.
3. **One restaurant = one JSON file.** `public/data/restaurant.json` feeds both the website and
   the bot, so they can never disagree about a price.

---

## 2. What is in the folder

| Path | What it does |
|---|---|
| `public/index.html`, `css/site.css`, `js/site.js` | The restaurant website. `site.js` builds the menu, deals, hours and the "Open now" badge from the JSON. |
| `public/data/restaurant.json` | **All restaurant data (dummy).** Edit this to change the business. |
| `public/widget/chatbot-widget.js` | The chat window. Self-contained, so it can be dropped on any site. |
| `lib/chat-core.js` | **The brain.** Prompt builder, input checks, rate limit, AI providers with automatic fallback, order checking and saving. |
| `google-apps-script/Code.gs` | Paste into Google Sheets to receive orders (see `docs/GOOGLE_SHEET_SETUP.md`). |
| `api/chat.js` | Thin adapter so Vercel can run the brain. |
| `netlify/functions/chat.js` | Thin adapter so Netlify can run the brain. |
| `dev-server.js` | Runs everything on your laptop (`npm start`). |
| `vercel.json`, `netlify.toml` | Hosting settings. You do not need to edit these. |
| `.env.example` | Template for your secret keys. |

---

## 3. Install the tools (one time)

1. **Node.js** (version 18 or newer): https://nodejs.org (choose LTS). Check in a terminal: `node -v`
2. **VS Code**: https://code.visualstudio.com
3. **Git**: https://git-scm.com (check: `git --version`)
4. A **GitHub** account.

---

## 4. Run it on your laptop

1. Unzip the project. In VS Code: **File > Open Folder** and choose `restaurant-chatbot`.
2. Open the terminal inside VS Code: **Terminal > New Terminal**.
3. **Get a free AI key** (no credit card): go to https://aistudio.google.com/apikey, sign in with
   Google, click **Create API key**, copy it.
4. In the VS Code file list, **copy `.env.example` and rename the copy to `.env`**.
   Open `.env` and paste your key after `GEMINI_API_KEY=`. Save.
   (Optional but wise: also make a free key at https://console.groq.com/keys and paste it after
   `GROQ_API_KEY=`. It is the backup if Gemini is busy.)
5. In the terminal run:

   ```
   npm start
   ```
6. Open **http://localhost:3000** in your browser. Do not double-click `index.html`; the site
   needs the little server to load the menu.
7. Click the chat bubble and test:
   - `menu dikhao` (Roman Urdu in, Roman Urdu out)
   - `What do you recommend for 3 people?` (English in, English out)
   - `bhai 2 chicken karahi full aur 6 naan, delivery chahiye` (a full order with a total)
   - `are you a bot?` (it should honestly say it is the restaurant's AI assistant)
   - `tell me a joke` (it should steer back to the restaurant)

If the chat shows "Abhi reply nahi aa saka", open the browser console (F12 > Console) and
the VS Code terminal. The exact reason is printed there while you develop.

---

## 5. Put the code on GitHub

In the VS Code terminal:

```
git init
git add .
git commit -m "Restaurant chatbot"
```

Check that `.env` is **not** listed by `git status` (it is ignored on purpose, your key must
never go to GitHub). Then on github.com click **New repository**, name it
`restaurant-chatbot`, create it, and run the two commands GitHub shows you:

```
git remote add origin https://github.com/YOUR-USERNAME/restaurant-chatbot.git
git push -u origin main
```

(VS Code alternative: **Source Control** icon > **Publish to GitHub**.)

---

## 6. Make it live (a link you can send to anyone)

### Which host? (important, please read)

| Host | Free? | Fine for a company demo? |
|---|---|---|
| **Netlify** | Free plan | Yes. Its free plan allows commercial use. **Recommended for your startup demo.** |
| **Vercel** | Free "Hobby" plan | Vercel's rules limit Hobby to **personal, non-commercial use**, and promoting a product or doing client work counts as commercial. For a company demo link use their Pro plan (about $20 per month), or use Netlify. Great for practice and portfolio. |

The code works on both. Pick one.

### Option A: Netlify (recommended)

1. Go to https://app.netlify.com and sign up with GitHub.
2. **Add new site > Import an existing project > GitHub**, choose `restaurant-chatbot`.
3. Settings are read from `netlify.toml`, leave everything as it is, click **Deploy**.
4. **Site configuration > Environment variables > Add a variable**:
   `GEMINI_API_KEY` = your key (and `GROQ_API_KEY` if you made one).
5. **Deploys > Trigger deploy > Deploy site** (so the new variables are picked up).
6. Open the link Netlify gives you (like `https://something.netlify.app`) and test the chat.
   You can rename it under **Site configuration > Change site name**.

### Option B: Vercel

1. Go to https://vercel.com and sign up with GitHub.
2. **Add New > Project**, import `restaurant-chatbot`.
3. **Framework Preset: Other.** Leave Build Command empty. Output Directory is read from `vercel.json`.
4. Open **Environment Variables** and add `GEMINI_API_KEY` (and `GROQ_API_KEY`).
5. Click **Deploy**. Your link looks like `https://restaurant-chatbot-xxxx.vercel.app`.
6. Changed a variable later? Go to **Deployments > Redeploy**.

### After either option

Every time you `git push`, the site updates itself in a minute. That is how real teams ship.

---

## 7. Add the chatbot to ANY website (this is the client demo)

Once your site is live, any other website can show the same chatbot with one line placed
just before `</body>`:

```html
<script src="https://YOUR-LIVE-SITE/widget/chatbot-widget.js" defer></script>
```

The widget draws itself in a sealed box (Shadow DOM), so the other site's styles cannot break
it. It sends chats back to your live site automatically.

To lock it down so only the real website can use your key, set this variable on your host
(Netlify or Vercel) and redeploy:

```
ALLOWED_ORIGINS=https://www.the-clients-website.com
```
(Several sites: separate them with commas. Leave it as `*` for open demos.)

---

## 7b. Save orders to Google Sheets (optional)

The bot can record every confirmed order as a row in a Google Sheet, with the total calculated by the
server. It is **off** until you set `SHEET_WEBHOOK_URL`. Follow `docs/GOOGLE_SHEET_SETUP.md`.

---

## 8. Reuse it for another business

1. Copy `public/data/restaurant.json` and replace the name, menu, hours, deals, FAQs and the
   `chatbot` greeting and quick replies. The website and the bot update together.
2. For a different industry (clinic, hotel, travel agency) the **structure** of the data changes
   (doctors and appointments instead of menu items). Edit `buildSystemPrompt` in `lib/chat-core.js`
   and `public/js/site.js` to match. The rest (widget, providers, hosting) stays the same.

---

## 9. The free AI keys: what to expect

- **Gemini (Google AI Studio)** is the default. Free plans have per-minute and per-day limits,
  and Google changes model names and limits without notice. If you see "model not found",
  open AI Studio, check the current model names, and update `GEMINI_MODELS` in your environment.
- **Groq** is the automatic backup (also free, no card). The app tries Gemini first, and if it
  is busy or fails, it silently tries the next provider.
- Free tiers are perfect for a demo but not for a client's real business with hundreds of chats a
  day. For paying clients, add `ANTHROPIC_API_KEY` (Claude, paid, best quality) and the same code
  just uses it. If you ever use a paid key, set a monthly spending limit in that provider's console.
- A public demo link can be spammed. The app limits each visitor (12 messages per minute by
  default, `RATE_LIMIT_PER_MIN`) and caps message length and history. Free keys cannot create a
  bill, but they can run out of quota for the day, which would make the demo say "busy".

---

## 10. Troubleshooting

| Problem | What to do |
|---|---|
| Menu says "could not load" | You opened the file directly. Run `npm start` and use `http://localhost:3000`. |
| Chat says "No API key found" | `.env` is missing, misnamed, or has no key. Locally: restart `npm start` after editing. Live: add the variable on the host and redeploy. |
| `model not found` or HTTP 404 in the console | Model names changed. Update `GEMINI_MODELS` (or `GROQ_MODEL`). |
| HTTP 429 or "busy" | Free quota used up for now. Wait a minute, add a Groq key as backup, or add a paid key. |
| Works locally but not live | You forgot the environment variables on the host, or did not redeploy after adding them. |
| Chat works on your site but not on another site | Check `ALLOWED_ORIGINS`, and make sure the other site uses `https://`. |
| Replies feel too long | Edit the "HOW YOU TALK" rules in `buildSystemPrompt`. |

---

## 11. How to explain this to a client

- "The chat is on your website and WhatsApp-style, in the language your customer uses."
- "It only knows what you give it: your menu, prices, timings and rules. If it does not know
  something, it says staff will confirm."
- "Orders are noted and your team confirms them. In the full version, we send each order to your
  phone or WhatsApp, and connect your real WhatsApp number."
- "We can update prices in minutes, and it works 24 hours."

What this demo does **not** do yet (be honest about it with clients): it does not save orders to a
database or notify staff, it has no payments, and it is not connected to a real WhatsApp number.
Those are the paid project steps.
