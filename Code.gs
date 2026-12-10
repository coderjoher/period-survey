/**
 * استقبال ردود استبيان "تجربتج واحتياجاتج بوقت الدورة الشهرية" وحفظها في Google Sheet.
 * الصق هذا الكود في: الشيت ← Extensions (الإضافات) ← Apps Script
 * ثم Deploy ← New deployment ← Web app
 *   Execute as: Me      |      Who has access: Anyone
 */

const SHEET_NAME = 'الردود';
const FIXED = ['وقت الإرسال', 'رقم الرد', 'المدة (دقيقة)', 'الجهاز'];
const RID_COL = 'معرف المتصفح';   // يمنع نفس الشخص من الإرسال مرتين

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return json({ ok: false, error: 'busy' });   // الصفحة تعيد المحاولة تلقائياً
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.hp) return json({ ok: true });                 // حماية بسيطة من البوتات
    if (!data.id || !Array.isArray(data.answers)) return json({ ok: false, error: 'bad payload' });

    const sh = getSheet();

    // منع تكرار نفس الرد
    const last = sh.getLastRow();
    if (last > 1) {
      const found = sh.getRange(2, 2, last - 1, 1)
        .createTextFinder(String(data.id)).matchEntireCell(true).findNext();
      if (found) return json({ ok: true, duplicate: true });
    }

    // عمود لكل سؤال حسب نص السؤال، ويُضاف تلقائياً إذا كان جديداً
    let header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];

    // منع الشخص نفسه من الإرسال مرة ثانية (حسب معرف المتصفح)
    const rid = String(data.rid || '');
    if (rid) {
      if (header.indexOf(RID_COL) === -1) {
        sh.getRange(1, header.length + 1).setValue(RID_COL);
        header.push(RID_COL);
      }
      const ridCol = header.indexOf(RID_COL) + 1;
      const lastRow = sh.getLastRow();
      if (lastRow > 1) {
        const dup = sh.getRange(2, ridCol, lastRow - 1, 1)
          .createTextFinder(rid).matchEntireCell(true).findNext();
        if (dup) return json({ ok: true, duplicate: true });
      }
    }
    data.answers.forEach(function (x) {
      if (header.indexOf(x.q) === -1) {
        sh.getRange(1, header.length + 1).setValue(x.q);
        header.push(x.q);
      }
    });
    sh.getRange(1, 1, 1, header.length).setFontWeight('bold').setBackground('#fce9ed').setWrap(true);

    const row = new Array(header.length).fill('');
    row[0] = new Date();
    row[1] = String(data.id);
    row[2] = data.durationMin;
    row[3] = clean(data.device);
    if (rid) row[header.indexOf(RID_COL)] = rid;
    data.answers.forEach(function (x) {
      row[header.indexOf(x.q)] = clean(x.a);
    });

    sh.appendRow(row);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// افتح رابط الـ Web App بالمتصفح للتأكد أنه يشتغل
function doGet() {
  return ContentService.createTextOutput('✅ رابط الاستبيان يشتغل. عدد الردود: ' + Math.max(0, getSheet().getLastRow() - 1));
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(FIXED);
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
    sh.getRange(1, 1, 1, FIXED.length).setFontWeight('bold').setBackground('#fce9ed');
  }
  return sh;
}

// يمنع تنفيذ معادلات مكتوبة داخل الإجابات (= + - @) ويحدد الطول
function clean(v) {
  let s = (v === undefined || v === null) ? '' : String(v).slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
