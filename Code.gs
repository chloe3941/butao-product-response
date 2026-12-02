const SHEET_NAME = '部桃產品需求回覆';
const HEADERS = [
  '送出時間', '醫院名稱', '科別／單位', '填寫人', '聯絡電話',
  'Email', '公司', '產品', '適用科別', '院方回覆',
  '補充意見', '簡報頁碼', '廠商網址'
];

/**
 * 第一次設定時由公會管理者手動執行。
 * 試算表會建立在執行此函式的 Google 帳號雲端硬碟中。
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('RESPONSE_SHEET_ID');
  let ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('部桃國產醫材產品需求回覆');
  props.setProperty('RESPONSE_SHEET_ID', ss.getId());

  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);

  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  } else {
    const existing = sh.getRange(1, 1, 1, HEADERS.length).getDisplayValues()[0];
    if (HEADERS.some((h, i) => existing[i] !== h)) {
      throw new Error('既有工作表標題與新版欄位不一致。為避免覆蓋既有資料，請先備份並確認工作表欄位。');
    }
  }

  Logger.log('回覆試算表：' + ss.getUrl());
  return ss.getUrl();
}

function jsonOutput(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function cleanCell(value) {
  const s = String(value == null ? '' : value).trim().slice(0, 2000);
  // 防止試算表將使用者輸入解讀為公式。
  return /^[=+@-]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw) return jsonOutput({ ok: false, error: 'Missing payload' });

    const p = JSON.parse(raw);
    const required = ['hospital', 'unit', 'respondent', 'phone', 'email'];
    const missing = required.filter(k => !String(p[k] || '').trim());
    if (missing.length) return jsonOutput({ ok: false, error: 'Required fields missing', fields: missing });

    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(p.email))) {
      return jsonOutput({ ok: false, error: 'Invalid email' });
    }
    if (!Array.isArray(p.responses) || p.responses.length < 1 || p.responses.length > 200) {
      return jsonOutput({ ok: false, error: 'Invalid response count' });
    }

    const id = PropertiesService.getScriptProperties().getProperty('RESPONSE_SHEET_ID');
    if (!id) throw new Error('請先由管理者執行 setup()');

    const ss = SpreadsheetApp.openById(id);
    const sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) throw new Error('找不到回覆工作表，請重新執行 setup()');

    const timestamp = new Date();
    const rows = p.responses.map(x => [
      timestamp,
      cleanCell(p.hospital),
      cleanCell(p.unit),
      cleanCell(p.respondent),
      cleanCell(p.phone),
      cleanCell(p.email),
      cleanCell(x.company),
      cleanCell(x.product),
      cleanCell(x.department),
      cleanCell(x.choice),
      cleanCell(x.remark),
      cleanCell(x.slide),
      cleanCell(x.website)
    ]);

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    } finally {
      lock.releaseLock();
    }

    return jsonOutput({ ok: true, count: rows.length });
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/** 用於部署後的基本連線檢查，不會回傳任何院方資料。 */
function doGet() {
  return jsonOutput({ ok: true, service: 'Butao product response endpoint' });
}
