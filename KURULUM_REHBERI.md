# Kurulum ve Kullanım Rehberi

Bu proje **10. Sınıf Coğrafya — 3.1. Tektonik Süreçler (s. 46–70)** için geliştirilmiş tamamen statik (HTML/CSS/JS) bir etkileşimli çalışma kılavuzudur.

---

## 1. Google E-Tablolar (Google Sheets) Bağlantısı

Öğrencilerin "Çalışmayı Öğretmene Gönder" butonuna bastıklarında tüm yanıtlarının otomatik olarak tek bir Google E-Tabloya düşmesi için:

1. Google Drive üzerinde yeni bir **Google E-Tablolar** belgesi oluşturun.
2. Üst menüden **Uzantılar → Apps Script** seçeneğini açın.
3. Açılan editördeki `Code.gs` içeriğini silip bu projedeki [`google-apps-script/Code.gs`](google-apps-script/Code.gs) dosyasının tüm içeriğini yapıştırın ve **Kaydet** (`Ctrl+S`) simgesine tıklayın.
4. Sağ üstten **Dağıt → Yeni dağıtım** butonuna tıklayın:
   - **Tür seçin:** Web Uygulaması
   - **Yürütme kimliği:** Ben (kendi Google hesabınız)
   - **Erişimi olan kişiler:** Herkes
5. **Dağıt** butonuna basın, Google yetkilendirme onayını verin ve oluşan `https://script.google.com/macros/s/.../exec` adresini kopyalayın.
6. Projedeki [`js/config.js`](js/config.js) dosyasını açın ve `APPS_SCRIPT_URL` değerini kopyaladığınız URL ile değiştirin:
   ```js
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";
   ```

> **Not:** İlk öğrenci gönderiminde `OgrenciYanitlari` sekmesi ve 36 sütunluk başlık satırı (Tarih/Saat, Kimlik, Sayfa 61 Puanı ve 22 açık uçlu sorunun tamamı) otomatik olarak oluşturulur.

---

## 2. GitHub Pages ile Yayınlama

1. Bu klasörün tüm içeriğini (`index.html`, `css/`, `js/`, `assets/`) bir GitHub deposuna (repository) yükleyin.
2. Depoda **Settings → Pages → Build and deployment** bölümünden:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` seçip kaydedin.
3. Kısa süre içinde `https://kullaniciadiniz.github.io/depo-adi/` adresinden öğrencilerle ve akıllı tahtayla paylaşabilirsiniz.

---

## 3. Öğretmen Koordinat Kalibrasyon Modu (`Ctrl+Shift+K`)

Harita veya diyagramlar üzerine yeni etkileşimli noktalar eklemek ya da mevcut koordinatları güncellemek için:

1. Uygulama açıkken klavyeden **`Ctrl + Shift + K`** tuşlarına basın (sağ altta kırmızı çerçeveli kalibrasyon paneli açılır).
2. Sayfa 61 Türkiye Haritası veya herhangi bir görsel üzerinde istediğiniz noktaya tıklayın.
3. Tıklanan noktanın normalize yüzdelik koordinatı (`left: XX.XX%, top: YY.YY%`) ekranda gösterilir ve **otomatik olarak panoya kopyalanır**.
4. İşiniz bittiğinde tekrar **`Ctrl + Shift + K`** ile kalibrasyon modundan çıkabilirsiniz.
