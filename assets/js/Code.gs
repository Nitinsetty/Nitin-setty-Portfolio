const SHEET_NAME = 'Sheet1';
// IMPORTANT: Put your Gmail address here
const MY_EMAIL = 'settynitin003@gmail.com';

function doPost(e) {
  try {
    // 1. Parse incoming JSON data forwarded from the Cloudflare Worker
    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return createJsonResponse({ success: false, error: 'Invalid JSON payload.' });
    }

    // Trim values to avoid whitespace issues
    const name = (data.name || '').trim();
    const email = (data.email || '').trim();
    const role = (data.role || 'N/A').trim();
    const message = (data.message || '').trim();
    const location = (data.location || 'Unknown').trim();
    const ipAddress = (data.ip || 'Unknown').trim();

    // 2. Server-side Validation
    if (!name || !email || !message) {
      return createJsonResponse({ success: false, error: 'Name, email, and message are required fields.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return createJsonResponse({ success: false, error: 'Please provide a valid email address.' });
    }

    // 3. Prepare Timestamp
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd MMM yyyy hh:mm a');

    // 4. Save to Google Sheets (Fast row append)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (sheet) {
      sheet.appendRow([name, email, role, message, location, ipAddress, timestamp]);
    }

    // 5. Send Email directly (~200ms without trigger overhead)
    try {
      MailApp.sendEmail({
        to: MY_EMAIL,
        subject: `📩 New Portfolio Message from ${name}`,
        body: buildEmailBody({ name, email, role, message, location, ipAddress, timestamp }),
        replyTo: email
      });
    } catch (emailErr) {
      console.error('Email send error:', emailErr);
    }

    // 6. Return success immediately
    return createJsonResponse({ success: true, message: 'Message sent successfully.' });

  } catch (error) {
    return createJsonResponse({ success: false, error: 'Internal Server Error: ' + error.toString() });
  }
}

function buildEmailBody(data) {
  return [
    'Message sent successfully from Portfolio Website',
    '',
    '---',
    '',
    'Name: ' + data.name,
    'Email: ' + data.email,
    'Role: ' + data.role,
    'Location: ' + data.location,
    'IP Address: ' + data.ipAddress,
    '',
    'Message:',
    data.message,
    '',
    'Submitted At: ' + data.timestamp
  ].join('\n');
}

/**
 * Helper function to return properly formatted JSON to the client.
 */
function createJsonResponse(responseObject) {
  return ContentService
    .createTextOutput(JSON.stringify(responseObject))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Handle GET requests
 */
function doGet(e) {
  return ContentService.createTextOutput('This Web App only accepts POST requests from the Cloudflare Worker proxy.');
}
