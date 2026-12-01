<div align="center">

# 🍽️ Restaurant AI Ordering Assistant

### A 24/7 AI chat assistant that answers your customers, takes their orders and keeps your order sheet up to date.

**Built by [Trevolk](<TREVOLK-WEBSITE-URL>)**

<br/>

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-Fallback%20AI-F55036?style=for-the-badge)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-Order%20Store-34A853?style=for-the-badge&logo=googlesheets&logoColor=white)
![Google Apps Script](https://img.shields.io/badge/Apps%20Script-Automation-4285F4?style=for-the-badge&logo=googleappsscript&logoColor=white)

**[🚀 Live Demo](<YOUR-LIVE-DEMO-URL>)** · **[✨ Features](#-what-it-does-for-your-restaurant)** · **[💬 See a Conversation](#-see-it-in-action)** · **[🛠️ Developer Setup](#%EF%B8%8F-developer-setup)**

</div>

---

## 👋 What is this?

Most restaurants lose orders when the phone line is busy, the restaurant is closed, or nobody has time to answer messages. This assistant lives on your website and talks to customers like a friendly member of staff, at any hour.

It knows your **menu, prices, deals, opening hours and delivery rules**. It **takes complete orders**, gives each one a **unique order number**, and records it instantly in a **Google Sheet** your team already knows how to use. If a customer changes their mind, they can **cancel in the chat**, and the sheet updates by itself.

No new software for your staff to learn. Orders simply appear in a spreadsheet.

> 🧪 This demo uses a fictional restaurant, *Karachi Karahi House*, with sample menu and contact data.

---

## ✨ What it does for your restaurant

| | Feature | What it means for you |
|---|---|---|
| 🕐 | **Always on** | Answers questions and takes orders 24/7, even when the phone line is busy. |
| 🗣️ | **Speaks like your customers** | Replies in English, Roman Urdu, or a mix, matching how each customer writes. |
| 📋 | **Knows your menu** | Answers about dishes, sizes, prices, deals, timings, delivery and payment, using only your information. |
| 🛒 | **Takes full orders** | Confirms items, sizes and quantities, then collects name, phone number, and delivery address or pickup. |
| 🧮 | **Correct totals, every time** | The system checks every item against your menu and calculates totals and delivery fees itself, so the AI never does the arithmetic. |
| 🔢 | **Unique order numbers** | Every confirmed order gets its own number (for example **#1001**) that the customer and your staff can refer to. |
| 📊 | **Orders in Google Sheets** | Each order lands as a new row, with time, customer details, items, totals and status. |
| ❌ | **Cancel by order number** | Customers cancel in the chat, and the sheet status changes from **New** to **Cancelled** automatically. |
| 🛡️ | **Safe cancellations** | The phone number must match, so nobody can cancel someone else's order. Orders your kitchen has already started can't be cancelled from the chat. |
| 🔁 | **No double orders** | If a customer presses "retry", the same order is not recorded twice. |
| 🤝 | **Honest when unsure** | If something isn't in your information, it says your staff will confirm. It never makes up prices or offers. |
| ⚡ | **Reliable AI** | Runs on Google Gemini, and switches to a backup AI (Groq) automatically if Gemini is busy. |
| 🔌 | **Add to any website** | One line of code adds the chat bubble to an existing restaurant website. |

---

## 💬 See it in action

*An example conversation. The AI's wording varies from chat to chat. Lines marked ✅ are written by the system from the real order sheet, so they are exact.*

> **👤 Customer:** Hi, I'd like 1 chicken karahi full and 4 naan for delivery
>
> **🤖 Assistant:** Great choice! That's:
> 1 x Chicken Karahi (Full) - Rs. 2,200
> 4 x Naan - Rs. 160
> Total Rs. 2,360, and delivery is free above Rs. 2,000. Can I have your name, phone number and address?
>
> **👤 Customer:** Ali Raza, 03001234567, House 5, Tariq Road
>
> **🤖 Assistant:** Thanks Ali! Shall I confirm this order?
>
> **👤 Customer:** Yes, confirm
>
> **🤖 Assistant:** ✅ **Order #1001 note ho gaya.**
> 1 x Chicken Karahi (Full) - Rs. 2,200
> 4 x Naan - Rs. 160
> Total: Rs. 2,360

📊 **Google Sheet:** a new row `#1001 · Ali Raza · 03001234567 · … · Rs. 2,360 · Status: New`

> **👤 Customer:** Sorry, please cancel order 1001
>
> **🤖 Assistant:** ✅ **Order #1001 cancel ho gaya hai. Aur kuch chahiye to bata dein.**

📊 **Google Sheet:** row #1001 → **Status: Cancelled**

### How every situation is handled

| When the customer… | The assistant… |
|---|---|
| Cancels a new order with the right number and phone | Cancels it and confirms ✅ |
| Asks to cancel an order that's already cancelled | Says it was already cancelled |
| Gives a wrong order number or phone | Asks them to check the details, and changes nothing |
| Cancels after the kitchen has started (status changed by staff) | Asks them to call the restaurant |
| Tries to order while the sheet can't be reached | Says honestly that the order wasn't saved and shares the restaurant's phone number |

---

## 🧭 How it works

```mermaid
flowchart LR
    A["👤 Customer<br/>on your website"] -->|chats| B["💬 Chat widget"]
    B --> C["🖥️ Secure server<br/>(Node.js)"]
    C -->|asks| D["🧠 Google Gemini"]
    D -.->|if busy| E["⚡ Groq backup"]
    C -->|checks menu & totals| C
    C -->|save / cancel order| F["📜 Google Apps Script"]
    F --> G["📊 Google Sheet<br/>Orders"]
    C -->|verified reply| B
```

1. **The customer chats** on the restaurant's website.
2. **The secure server** adds the restaurant's menu and rules, then asks the AI for a reply. API keys never leave the server.
3. **When an order is confirmed or cancelled**, the server checks it, then tells Google Apps Script to add the row or update its status.
4. **The customer gets a confirmation** based on what actually happened in the sheet, never on a guess.

---

## 🧰 Built with

| Layer | Technology |
|---|---|
| 💻 Website & chat widget | HTML, CSS, vanilla JavaScript (Shadow DOM widget) |
| 🖥️ Backend | Node.js 18+, with no frameworks and no npm dependencies |
| 🧠 AI | Google Gemini (primary) · Groq (automatic fallback) · Anthropic Claude (optional) |
| 📊 Order store | Google Sheets via a Google Apps Script web app |
| ☁️ Hosting | Netlify Functions · Vercel Serverless Functions · or any machine with Node.js |

---

## 🛠️ Developer Setup

<details open>
<summary><b>1. Run it locally</b></summary>

<br/>

**You'll need:** [Node.js 18+](https://nodejs.org) and a free [Gemini API key](https://aistudio.google.com/apikey). A free [Groq key](https://console.groq.com/keys) is recommended as a backup.

```bash
git clone https://github.com/ishmal-codes/Restaurant-chatbot-automation
cd restaurant-chatbot
cp .env.example .env        # Windows: copy .env.example .env
# Open .env and add GEMINI_API_KEY (and GROQ_API_KEY)
npm start
```

Open **http://localhost:3000** and click the chat bubble. There's no `npm install` step, because the project has no dependencies.

</details>

<details>
<summary><b>2. Environment variables</b></summary>

<br/>

Set these in `.env` locally, or in your host's settings. **Never commit `.env`.** It's already in `.gitignore`.

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | ✅ (or another provider) | Google Gemini API key |
| `GEMINI_MODELS` | | Comma-separated Gemini models to try in order |
| `GROQ_API_KEY` | Recommended | Groq key, used as the automatic fallback |
| `GROQ_MODEL` | | Groq model name |
| `ANTHROPIC_API_KEY` | | Optional paid provider (Claude) |
| `CLAUDE_MODEL` | | Claude model name |
| `PROVIDERS` | | Provider order (default `gemini,groq,anthropic`) |
| `SHEET_WEBHOOK_URL` | For orders | Apps Script web app URL (ends in `/exec`) |
| `SHEET_SECRET` | For orders | Must match the Apps Script `SECRET` property |
| `ORDER_LABEL` | | Tag saved with each order (for example `DEMO`). Leave empty for real clients. |
| `ALLOWED_ORIGINS` | | Sites allowed to call the API (default `*`) |
| `RATE_LIMIT_PER_MIN` | | Messages per visitor per minute (default `12`) |

</details>

<details>
<summary><b>3. Connect Google Sheets</b></summary>

<br/>

1. Create a Google Sheet. Under **File › Settings**, set the restaurant's time zone.
2. Open **Extensions › Apps Script**, replace the contents with [`google-apps-script/Code.gs`](google-apps-script/Code.gs), and save.
3. Go to **Project Settings › Script properties** and add `SECRET` with a long random value.
4. Go to **Deploy › New deployment › Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then authorize.
5. Put the web app URL in `SHEET_WEBHOOK_URL` and the same secret in `SHEET_SECRET`, then restart.
6. Open the URL in a browser. You should see **"Order sheet is live."**

The script creates an **Orders** tab:
`Order # · Time · Status · Name · Phone · Type · Address · Items · Subtotal · Delivery fee · Total · Source · Key`

> ⚠️ **After any change to `Code.gs`:** go to **Deploy › Manage deployments › ✏️ › Version: New version › Deploy**. If you skip this, Google keeps running the old code.

Full walkthrough: [`docs/GOOGLE_SHEET_SETUP.md`](docs/GOOGLE_SHEET_SETUP.md)

</details>

<details>
<summary><b>4. Deploy & embed</b></summary>

<br/>

The same code runs on **Netlify** (configured in `netlify.toml`) and **Vercel** (configured in `vercel.json`, framework preset "Other"). Connect the repo, add the environment variables, and deploy. Check your host's plan terms for commercial use.

Add the chatbot to any website with one line before `</body>`:

```html
<script src="https://<YOUR-LIVE-DEMO-URL>/widget/chatbot-widget.js" defer></script>
```

In production, set `ALLOWED_ORIGINS` to the client's domain.

</details>

<details>
<summary><b>5. Project structure</b></summary>

<br/>

```
restaurant-chatbot/
├── public/
│   ├── index.html                 Restaurant website
│   ├── css/site.css
│   ├── js/site.js                 Menu, deals, hours and "Open now" badge
│   ├── data/restaurant.json       All restaurant data (website + bot)
│   └── widget/chatbot-widget.js   Embeddable chat widget
├── lib/chat-core.js               AI prompt, providers, order & cancel logic
├── google-apps-script/Code.gs     Google Sheets web app (save & cancel)
├── api/chat.js                    Vercel adapter
├── netlify/functions/chat.js      Netlify adapter
├── dev-server.js                  Local server (npm start)
├── docs/GOOGLE_SHEET_SETUP.md
├── netlify.toml · vercel.json
└── .env.example
```

To adapt it for another restaurant, edit `public/data/restaurant.json`. The website and the assistant update together.

</details>

<details>
<summary><b>6. Troubleshooting</b></summary>

<br/>

| Problem | Fix |
|---|---|
| "No API key found" | `.env` is missing or empty. Restart `npm start`. On a host, add the variables and redeploy. |
| `model not found` / 404 | Model names have changed. Update `GEMINI_MODELS` or `GROQ_MODEL`. |
| 429 / "assistant is busy" | Free quota reached. Wait a moment, or add a Groq key as a fallback. |
| Order "could not be saved" | Look for `[order]` in the logs. "Did not return JSON" means web app access isn't *Anyone*. "Unauthorized" means the secrets don't match. |
| Cancel "could not be done" | Look for `[cancel]` in the logs. Usually `Code.gs` changed without deploying a **new version**. |
| Script edits have no effect | Deploy a new version under **Manage deployments**. |
| Works locally, not live | Environment variables are missing on the host, or the site wasn't redeployed. |

</details>

---

## 🔒 Privacy & security

- 🔑 **API keys stay on the server** and never reach the customer's browser.
- 🔐 **The sheet only accepts requests carrying a private secret.**
- 📱 **Cancelling requires the phone number on the order**, so a guessed order number isn't enough.
- 🚦 **Spam protection** limits how many messages each visitor can send per minute.
- 🏢 **Customer data stays with the restaurant.** For real clients, the sheet is created under the restaurant's own Google account.

---

<div align="center">

## 🚀 Want this for your restaurant?

**Trevolk** builds AI assistants that fit the way your business already works.

**[🌐 Website](<TREVOLK-WEBSITE-URL>)** · **[✉️ Contact](<TREVOLK-CONTACT-EMAIL-OR-PAGE>)**

<sub>© Trevolk. <ADD-LICENSE: for example "All rights reserved."></sub>

</div>
