# Save every chatbot order as a row in Google Sheets

Time needed: about 15 minutes. Cost: free.

## What you get

When a customer confirms an order in the chat, the **server** (not the AI):
1. checks every item against the menu and the sizes,
2. calculates the total and delivery fee itself,
3. saves ONE ROW in your Google Sheet (order number, time, name, phone, address, items, total),
4. replaces the AI's confirmation with a verified summary: "Order #1042 note ho gaya ... Total Rs. 4,640".

If the sheet is down or the order is incomplete, the customer is told honestly that it was not saved
and is given the restaurant's phone number. The bot never pretends an order was saved.

## Step 1: Create the sheet and the script

1. Go to sheets.google.com, create a **Blank** sheet, name it "Restaurant Orders (Demo)".
2. **File > Settings > Time zone**: choose Karachi (so times are correct).
3. **Extensions > Apps Script**. Delete everything in the editor.
4. Open `google-apps-script/Code.gs` from this project, copy ALL of it, paste it into the editor, click the save icon.

## Step 2: Add the secret password

1. In the Apps Script left bar click the gear icon (**Project Settings**).
2. Scroll to **Script properties > Add script property**.
3. Property: `SECRET`   Value: a long random text, for example `kh-9f3a7c21-demo-bd8e`. Save.

## Step 3: Publish it as a web app

1. Top right: **Deploy > New deployment**.
2. Click the gear next to "Select type", choose **Web app**.
3. **Execute as: Me**   **Who has access: Anyone**. Click **Deploy**.
4. Google asks for permission: **Authorize access**, pick your account, if you see
   "Google hasn't verified this app" click **Advanced > Go to (project name) (unsafe)** and Allow.
   (It is your own script, this warning is normal.)
5. Copy the **Web app URL** (it ends with `/exec`).
6. Test it: paste that URL in a browser. You should see `Order sheet is live.`

If you later edit `Code.gs`, you must do **Deploy > Manage deployments > pencil icon > Version: New version > Deploy**,
otherwise the old code keeps running.

## Step 4: Give the URL and secret to the chatbot

Locally, in `.env`:

```
SHEET_WEBHOOK_URL=https://script.google.com/macros/s/XXXXXXXX/exec
SHEET_SECRET=kh-9f3a7c21-demo-bd8e
ORDER_LABEL=DEMO
```

Restart `npm start`. On Netlify/Vercel add the same three variables in the environment variables
page, then redeploy.

## Step 5: Test it

In the chat, order something and confirm, for example:

1. `2 chicken karahi full aur 6 naan, delivery chahiye`
2. give a name, a phone number (03001234567) and an address when asked
3. say `haan confirm`

Expected: a bubble "Order #1001 note ho gaya." with the items and total, and a new row in the **Orders** tab.

Also test the failures: order without giving a phone number, order an item that is not on the menu,
and press Try again after an order (it must NOT create a second row).

## Who sees the data

The sheet belongs to the Google account that created it. Share it with teammates using the Share button.
For a real client, create it under THE CLIENT'S Google account (their customers' names, phones and
addresses are their data). Keep the Web app URL and `SECRET` private, because anyone who has both can add rows.
Never make the sheet public.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Bot says "order save nahi ho saka" every time | Check the terminal for `[order]` lines. "Sheet did not return JSON" means the web app access is not "Anyone". "unauthorized" means SECRET differs between Apps Script and `.env`. |
| Browser shows a Google sign-in page for the URL | Re-deploy with Who has access: Anyone. |
| Phone numbers lose the leading 0 | Use the provided Code.gs (it formats that cell as text). |
| Edited the script but nothing changed | Create a New version in Manage deployments. |
| Row appears but the bot said it was not saved | The sheet answered too slowly. Retry; the duplicate guard prevents a second row. |
