/**
 * 10. Sınıf Coğrafya — 3.1. Tektonik Süreçler İnteraktif Çalışma Kılavuzu
 * Google E-Tablolar (Google Sheets) Web Uygulaması Alıcı Betiği
 *
 * Kurulum:
 * 1. Yeni bir Google E-Tablo açın ve Uzantılar -> Apps Script menüsüne girin.
 * 2. Bu dosyanın tamamını Code.gs içine yapıştırıp kaydedin.
 * 3. Dağıt -> Yeni dağıtım -> Tür: Web Uygulaması
 *    - Yürütme kimliği: Ben
 *    - Erişimi olan kişiler: Herkes
 * 4. Verilen Web Uygulaması URL'sini kopyalayıp projedeki js/config.js dosyasındaki
 *    APPS_SCRIPT_URL değişkenine yapıştırın.
 */

const SHEET_NAME = "OgrenciYanitlari";

const COLUMNS = [
  { key: "tarihSaat", header: "Tarih / Saat" },
  { key: "adSoyad", header: "Ad Soyad" },
  { key: "sinif", header: "Sınıf / Şube" },
  { key: "okulNo", header: "Okul No" },
  { key: "tamamlamaYuzdesi", header: "Tamamlama (%)" },
  { key: "s61Dogru", header: "s.61 Doğru" },
  { key: "s61Yanlis", header: "s.61 Yanlış" },
  { key: "s61Bos", header: "s.61 Boş" },
  { key: "s61Puan", header: "s.61 Puan (/100)" },
  { key: "s61Ozet", header: "s.61 Harita Eşleştirme Detayı" },
  { key: "modul3PukistirmeSkor", header: "Modül 3 Pekiştirme" },
  { key: "modul5EslestirmeSkor", header: "Modül 5 Eşleştirme" },
  { key: "modul9KronolojiSkor", header: "Modül 9 Kronoloji" },
  { key: "canvasCizimYapildi", header: "s.56 Canvas Çizimi" },
  { key: "s48_soru1", header: "s.48 Soru 1 (Bulgular)" },
  { key: "s48_soru2", header: "s.48 Soru 2 (Katman Özellikleri)" },
  { key: "s48_soru3", header: "s.48 Soru 3 (Kıtaların Yer Değiştirmesi)" },
  { key: "s49_soru1", header: "s.49 Soru 1 (Kıtaların Uyumu)" },
  { key: "s49_soru2", header: "s.49 Soru 2 (Ayrılma/Birleşme)" },
  { key: "s54_adim1_soru1", header: "s.54 Adım 1 Soru 1 (Konveksiyon-Tektonizma)" },
  { key: "s54_adim1_soru2", header: "s.54 Adım 1 Soru 2 (Levha Hareketleri)" },
  { key: "s55_adim2_soru1", header: "s.55 Adım 2 Soru 1 (Ayrılan Kıtalar)" },
  { key: "s55_adim3_soru1", header: "s.55 Adım 3 Soru 1 (Kabuk Hareketleri)" },
  { key: "s55_adim3_soru2", header: "s.55 Adım 3 Soru 2 (Görseldeki Yer Şekilleri)" },
  { key: "s55_adim3_soru3", header: "s.55 Adım 3 Soru 3 (Yakın Çevre Şekilleri)" },
  { key: "s56_degerlendirme_soru1", header: "s.56 Değerlendirme 1 (Levha Tektoniği Olmasaydı)" },
  { key: "s56_degerlendirme_soru2", header: "s.56 Değerlendirme 2 (Gelecekteki Değişim)" },
  { key: "s65_uygulama_soru1", header: "s.65 Uygulama 1 (Jeolojik Süreç)" },
  { key: "s65_uygulama_soru2", header: "s.65 Uygulama 2 (Orta Atlantik & Rift)" },
  { key: "s65_uygulama_soru3", header: "s.65 Uygulama 3 (Himalaya, Alp, And)" },
  { key: "s67_uygulama_soru1", header: "s.67 Uygulama 1 (Tektonik-Deprem-Volkan-Jeotermal)" },
  { key: "s67_uygulama_soru2", header: "s.67 Uygulama 2 (Gelecek Deprem Olasılığı)" },
  { key: "s67_uygulama_soru3", header: "s.67 Uygulama 3 (Yatırımlarda Yer Seçimi)" },
  { key: "s68_uygulama_soru1", header: "s.68 Uygulama (Fosilleşme Ortam Değişimi)" },
  { key: "s69_degerlendirme_soru1", header: "s.69 Değerlendirme 1 (Gelecek Zaman İsmi)" },
  { key: "s69_degerlendirme_soru2", header: "s.69 Değerlendirme 2 (Gelecek Zaman Olayları)" }
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    const headers = COLUMNS.map(function (c) { return c.header; });
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#132033");
    headerRange.setFontColor("#FFFFFF");
    headerRange.setFontWeight("bold");
    headerRange.setWrap(true);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Boş istek gövdesi.");
    }
    const data = JSON.parse(e.postData.contents);
    const sheet = getOrCreateSheet_();

    const row = COLUMNS.map(function (c) {
      const val = data[c.key];
      return val === undefined || val === null ? "" : val;
    });

    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "Yanıtlar kaydedildi." }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "ok",
      service: "10. Sınıf Coğrafya 3.1. Tektonik Süreçler Veri Alıcı"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
