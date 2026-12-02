const SHEET_NAME = '部桃產品需求回覆';
function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('RESPONSE_SHEET_ID');
  let ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('部桃國產醫材產品需求回覆');
  props.setProperty('RESPONSE_SHEET_ID', ss.getId());
  let sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(['送出時間','填寫單位','填寫人','聯絡方式','公司','產品','適用科別','院方回覆','補充意見','簡報頁碼','廠商網址']);
  Logger.log('回覆試算表：' + ss.getUrl());
  return ss.getUrl();
}
function doPost(e) {
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw) return ContentService.createTextOutput('Missing payload');
    const p = JSON.parse(raw);
    if (!p.unit || !Array.isArray(p.responses) || !p.responses.length) return ContentService.createTextOutput('Invalid payload');
    const id = PropertiesService.getScriptProperties().getProperty('RESPONSE_SHEET_ID');
    if (!id) throw new Error('請先執行 setup()');
    const sh = SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
    const rows = p.responses.map(x => [new Date(), p.unit, p.respondent || '', p.contact || '', x.company || '', x.product || '', x.department || '', x.choice || '', x.remark || '', x.slide || '', x.website || '']);
    sh.getRange(sh.getLastRow()+1,1,rows.length,rows[0].length).setValues(rows);
    return ContentService.createTextOutput(JSON.stringify({ok:true,count:rows.length})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
}