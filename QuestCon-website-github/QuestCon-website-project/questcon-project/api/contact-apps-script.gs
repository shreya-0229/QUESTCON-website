// QuestCon CTF 2027 — Contact form backend (Google Apps Script)
// Setup: see QuestCon_Contact_Form_Setup.md
// Receives {name, email, category, message} from the website,
// saves it to the bound Google Sheet, and emails the coordinators.

var COORDINATOR_EMAILS = [
  'suyog.jadhav24@pccoepune.org',
  'sarthak.warale24@pccoepune.org'
];

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var name = String(data.name || '').trim();
    var email = String(data.email || '').trim();
    var category = String(data.category || 'General Inquiry').trim();
    var message = String(data.message || '').trim();

    if (!name || !email || !message) {
      return jsonOut({ ok: false, error: 'Missing required fields' });
    }

    // 1) Save to sheet (creates "Messages" tab with headers if needed)
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Messages') || ss.insertSheet('Messages');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Email', 'Category', 'Message']);
    }
    sheet.appendRow([new Date(), name, email, category, message]);

    // 2) Email coordinators (reply-to = sender, so they can reply directly)
    MailApp.sendEmail({
      to: COORDINATOR_EMAILS.join(','),
      replyTo: email,
      subject: '[QuestCon Contact] ' + category + ' — ' + name,
      body:
        'New message from the QuestCon website contact form\n\n' +
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Category: ' + category + '\n\n' +
        'Message:\n' + message
    });

    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
