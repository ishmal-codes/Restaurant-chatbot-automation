/**
 * Receives orders from the chatbot server and saves ONE ROW per order in this Google Sheet.
 *
 * Setup (details in docs/GOOGLE_SHEET_SETUP.md):
 *  1. Create a Google Sheet, then Extensions > Apps Script, paste this whole file.
 *  2. Project Settings > Script properties > add  SECRET = (any long random text).
 *  3. Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 *  4. Copy the Web app URL into SHEET_WEBHOOK_URL, and the same secret into SHEET_SECRET.
 */
var SHEET_NAME = 'Orders';
var HEADERS = ['Order #', 'Time', 'Status', 'Name', 'Phone', 'Type', 'Address', 'Items',
               'Subtotal', 'Delivery fee', 'Total', 'Source', 'Key'];
var DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // same order within 10 minutes = same order

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var data = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || data.secret !== secret) return reply_({ ok: false, error: 'unauthorized' });

    // NEW: cancel an existing order by its Order # (added for cancellation; saving orders is unchanged)
    if (data.action === 'cancel') return reply_(cancelOrder_(getSheet_(), data.cancel || {}));

    var o = data.order || {};
    if (!o.name || !o.phone || !o.items) return reply_({ ok: false, error: 'incomplete order' });

    var sh = getSheet_();
    var last = sh.getLastRow();

    // If the same order arrives twice (customer pressed retry), do not add a second row.
    if (last > 1 && o.key) {
      var start = Math.max(2, last - 29);
      var recent = sh.getRange(start, 1, last - start + 1, HEADERS.length).getValues();
      for (var i = recent.length - 1; i >= 0; i--) {
        var when = recent[i][1] instanceof Date ? recent[i][1].getTime() : 0;
        if (String(recent[i][12]) === String(o.key) && Date.now() - when < DUPLICATE_WINDOW_MS &&
            String(recent[i][2]).toLowerCase() !== 'cancelled') {   // a cancelled order is not a duplicate
          return reply_({ ok: true, id: recent[i][0], duplicate: true });
        }
      }
    }

    var row = last + 1;
    var id = 1000 + (row - 1); // first order = 1001
    var values = [id, new Date(), 'New', o.name, o.phone, o.type || '', o.address || '', o.items,
                  Number(o.subtotal) || 0, Number(o.fee) || 0, Number(o.total) || 0, o.source || '', o.key || ''];

    sh.getRange(row, 5).setNumberFormat('@');            // keep the leading 0 of the phone number
    sh.getRange(row, 2).setNumberFormat('dd mmm yyyy, hh:mm AM/PM');
    sh.getRange(row, 1, 1, values.length).setValues([values]);
    sh.getRange(row, 8).setWrap(true);
    return reply_({ ok: true, id: id });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* ignore */ }
  }
}

// Open the Web app URL in a browser: you should see this text (it proves the deployment works).
function doGet() {
  return ContentService.createTextOutput('Order sheet is live.');
}

// NEW: find the row by Order # and set Status to Cancelled.
// The phone number must match the order, so nobody can cancel someone else's order by guessing a number.
// Only orders that are still "New" can be cancelled (once the kitchen changes the status, the customer must call).
function cancelOrder_(sh, c) {
  var id = String(c.id == null ? '' : c.id).replace(/\D/g, '');
  var phone = String(c.phone || '').replace(/\D/g, '').slice(-10);
  if (!id || phone.length < 10) return { ok: false, result: 'not_found' };

  var last = sh.getLastRow();
  if (last < 2) return { ok: false, result: 'not_found' };
  var rows = sh.getRange(2, 1, last - 1, 5).getValues(); // Order #, Time, Status, Name, Phone
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0]) !== id) continue;
    if (String(rows[i][4]).replace(/\D/g, '').slice(-10) !== phone) return { ok: false, result: 'not_found' };
    var status = String(rows[i][2]).trim().toLowerCase();
    if (status === 'cancelled') return { ok: true, result: 'already_cancelled', id: rows[i][0] };
    if (status !== 'new') return { ok: false, result: 'too_late', id: rows[i][0], status: rows[i][2] };
    sh.getRange(i + 2, 3).setValue('Cancelled');
    return { ok: true, result: 'cancelled', id: rows[i][0] };
  }
  return { ok: false, result: 'not_found' };
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(8, 280);
  }
  return sh;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
