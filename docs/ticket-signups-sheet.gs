/**
 * Full Volume: collect website signups in this Google Sheet.
 *
 * Setup (once):
 *   1. Create a blank Google Sheet in the account that should own the data.
 *   2. In the Sheet: Extensions > Apps Script. Delete what's there, paste this file, Save.
 *   3. Deploy > New deployment > type "Web app".
 *        Execute as: Me
 *        Who has access: Anyone
 *      Deploy, approve the permission prompt, and copy the Web app URL.
 *   4. Put that URL in the event's data file as form.sheetUrl
 *      (content/events/<event>.json), run `npm run build:events`, commit.
 *
 * Every signup becomes one row. The header row is written automatically.
 * If you edit this script later, use Deploy > Manage deployments > Edit >
 * New version so the same URL keeps working.
 */

var COLUMNS = ['Received', 'Event', 'Form', 'First name', 'Last name', 'Email', 'Phone', 'City', 'Organisation', 'Message', 'Page'];
var FIELDS = [null, 'event', 'form', 'first_name', 'last_name', 'email', 'phone', 'city', 'organisation', 'message', 'page'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = (e && e.parameter) || {};
    if (!p.email) return reply({ ok: false, error: 'missing_email' });

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
    }
    var row = FIELDS.map(function (key) {
      if (key === null) return new Date();
      var value = String(p[key] || '').slice(0, 2000);
      // Stop a value that starts like a formula from being run by Sheets.
      return /^[=+\-@]/.test(value) ? "'" + value : value;
    });
    sheet.appendRow(row);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
