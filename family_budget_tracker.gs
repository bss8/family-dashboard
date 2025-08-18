/***** CONFIG *****/
const SHEET_ID   = '';
const SHEET_NAME = 'Sheet1';
const ALERT_LABEL = 'bank-alert';       // EXACT Gmail label name
const DONE_LABEL  = 'bank-processed';
const TZ = 'America/Chicago';

/***** REGEX *****/
const RE_AMOUNT   = /\$([\d,]+\.\d{2})/i;
const RE_MERCHANT = /at\s+([^.]+)\./i;
const RE_CHASE    = /Merchant\s+(.+?)\s+Amount\s+\$([\d,]+\.\d{2})/i;

function ingestFidelityAlerts() {
  const labelAlert = getOrCreateLabel_(ALERT_LABEL);
  const labelDone  = getOrCreateLabel_(DONE_LABEL);

  const threads = labelAlert.getThreads(0, 50);
  if (threads.length === 0) {
    Logger.log(`No threads with label: ${ALERT_LABEL}`);
    return;
  }

  const sheet = getOrCreateSheet_();

  for (const thread of threads) {
    const messages = thread.getMessages();
    for (const msg of messages) {
      const from = (msg.getFrom() || '').toLowerCase();
      const subj = msg.getSubject() || '';
      const body = (msg.getPlainBody() || '').replace(/\s+/g, ' ').trim();

      // Fidelity
      if (from.includes('fidelityealerts@alert.fidelityrewards.com')) {
        if (!subj.toLowerCase().includes('authorized')) continue;
        const mAmt = body.match(RE_AMOUNT);
        const mMer = body.match(RE_MERCHANT);
        if (!mAmt || !mMer) continue;

        const amount = parseFloat(mAmt[1].replace(/,/g, ''));
        const merchant = mMer[1].trim();
        const dateStr = Utilities.formatDate(msg.getDate(), TZ, 'yyyy-MM-dd');
        sheet.appendRow([dateStr, merchant, amount]);
        continue;
      }

      // Chase
      if (from.includes('melody.liu1991@gmail.com')) {
        // Prefer body (structured); fallback to subject if needed
        let m = body.match(RE_CHASE);
        let merchant, amount;
        if (m) {
          merchant = m[1].trim();
          amount   = parseFloat(m[2].replace(/,/g, ''));
        } else {
          // Fallbacks: amount from subject; merchant after "with "
          const mAmt = subj.match(RE_AMOUNT);
          const mMerSubj = subj.match(/with\s+(.+)$/i);
          if (!mAmt || !mMerSubj) continue;
          amount = parseFloat(mAmt[1].replace(/,/g, ''));
          merchant = mMerSubj[1].trim();
        }
        const dateStr = Utilities.formatDate(msg.getDate(), TZ, 'yyyy-MM-dd');
        sheet.appendRow([dateStr, merchant, amount]);
        continue;
      }
    }
    thread.removeLabel(labelAlert);
    thread.addLabel(labelDone);
  }
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Date','Description','Amount']);
  }
  return sh;
}

function getOrCreateLabel_(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}
