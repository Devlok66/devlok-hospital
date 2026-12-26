/**
 * Devlok Hospital — Appointment booking -> Google Sheet
 *
 * Kaise lagayein:
 * 1. Google Drive mein "Devlok Hospital" sheet kholein (hospitaldevlok@gmail.com se).
 * 2. Extensions > Apps Script kholein, wahan jo bhi code ho use hata kar ye poora code paste karein, phir Save karein.
 * 3. Project Settings (⚙) mein Time zone "(GMT+05:30) India Standard Time" chunein.
 * 4. Deploy > New deployment > type "Web app" chunein:
 *      Execute as: Me (hospitaldevlok@gmail.com)
 *      Who has access: Anyone
 *    Deploy dabayein aur jo permission maange, Allow karein.
 * 5. Jo "Web app URL" mile (https://script.google.com/macros/s/.../exec), use firebase-config.js mein BOOKING_SCRIPT_URL mein daalein.
 * Code badalne ke baad: Deploy > Manage deployments > Edit > Version: New version > Deploy.
 */

const SHEET_NAME = 'Appointments';
const DOCTORS = ['Dr. Rajeev Gupta (Ortho)', 'Dr. Reena Gupta (Gynae)', 'Dr. Sankalp Pasricha (Physio)'];
const HEADERS = ['Booked at', 'Booking ID', 'Patient name', 'Phone', 'Age', 'Gender', 'Doctor', 'Date', 'Time', 'Problem / note', 'Status'];
const MAX_DAYS_AHEAD = 30;

function slots_() {               // 10:00 se 18:30 tak, har 30 minute (aakhri slot 7 baje khatam)
  const out = [];
  for (let m = 10 * 60; m <= 18 * 60 + 30; m += 30) out.push(pad_(Math.floor(m / 60)) + ':' + pad_(m % 60));
  return out;
}
function pad_(n) { return String(n).padStart(2, '0'); }

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A:K').setNumberFormat('@');   // date/time text hi rahe, Google apne aap na badle
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function bookedTimes_(sh, doctor, date) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 7, last - 1, 5).getValues()      // Doctor, Date, Time, Note, Status
    .filter(r => String(r[0]) === doctor && String(r[1]) === date && String(r[4]).toLowerCase() !== 'cancelled')
    .map(r => String(r[2]));
}

function today_() { return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd'); }
function nowHM_() { return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'HH:mm'); }
function dateOk_(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = today_();
  const max = Utilities.formatDate(new Date(Date.now() + MAX_DAYS_AHEAD * 864e5), 'Asia/Kolkata', 'yyyy-MM-dd');
  return d >= t && d <= max;
}

// Website yahan se pooch-ti hai ki kaunse time pehle se book hain (koi patient detail nahi bheji jaati)
function doGet(e) {
  const p = e.parameter || {};
  if (p.action !== 'booked') return json_({ ok: true });
  if (DOCTORS.indexOf(p.doctor) < 0 || !dateOk_(p.date)) return json_({ ok: false, error: 'bad_request' });
  return json_({ ok: true, booked: bookedTimes_(sheet_(), p.doctor, p.date) });
}

// Nayi booking
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'bad_request' }); }
  const clean = (v, n) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/^[=+\-@]+/, '').trim().slice(0, n);
  const name = clean(b.name, 60), phone = String(b.phone || '').replace(/\D/g, '').slice(-10);
  const age = clean(b.age, 3), gender = clean(b.gender, 10), doctor = String(b.doctor || ''), date = String(b.date || ''), time = String(b.time || ''), note = clean(b.note, 300);

  if (b.website) return json_({ ok: true, id: 'X' });                       // spam bot jaal
  if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) return json_({ ok: false, error: 'bad_details' });
  if (DOCTORS.indexOf(doctor) < 0 || !dateOk_(date) || slots_().indexOf(time) < 0) return json_({ ok: false, error: 'bad_slot' });
  if (date === today_() && time <= nowHM_()) return json_({ ok: false, error: 'past_slot' });
  if (b.consent !== true) return json_({ ok: false, error: 'no_consent' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false, error: 'busy' });
  try {
    const sh = sheet_();
    if (bookedTimes_(sh, doctor, date).indexOf(time) >= 0) return json_({ ok: false, error: 'slot_taken' });
    const id = 'DV' + date.replace(/-/g, '').slice(2) + '-' + time.replace(':', '') + '-' + Math.floor(100 + Math.random() * 900);
    const at = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm');
    sh.appendRow([at, id, name, phone, age, gender, doctor, date, time, note, 'Booked']);
    return json_({ ok: true, id: id });
  } finally {
    lock.releaseLock();
  }
}
