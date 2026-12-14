// ============================================================================
// ANA UYGULAMA MOTORU — 10. SINIF COĞRAFYA 3.1. TEKTONİK SÜREÇLER
// ============================================================================

(function () {
  const DEFAULT_STATE = () => ({
    activeModule: "m1",
    student: { adSoyad: "", sinif: "", okulNo: "" },
    learnedConcepts: {},
    answers: {},
    canvasDrawing: "",
    s61Answers: { orojenik: {}, volkanik: {}, ova: {} },
    s61Score: null,
    miniScores: {
      m3: null,
      m5: null,
      m9: null
    },
    m3Quiz: {},
    m5Quiz: {},
    m9Events: {},
    m9Order: ["mezozoyik", "prekambriyen", "senozoyik", "paleozoyik"]
  });

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE();
      const parsed = JSON.parse(raw);
      return Object.assign(DEFAULT_STATE(), parsed, {
        student: Object.assign({ adSoyad: "", sinif: "", okulNo: "" }, parsed.student || {}),
        miniScores: Object.assign({ m3: null, m5: null, m9: null }, parsed.miniScores || {})
      });
    } catch (_) {
      return DEFAULT_STATE();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const ind = document.getElementById("save-indicator");
      if (ind) {
        ind.textContent = "● Kaydedildi";
        setTimeout(() => {
          if (ind) ind.textContent = "● Otomatik Kayıt Aktif";
        }, 1200);
      }
    } catch (_) {}
    updateProgressUI();
    updateSidebarStudent();
  }

  function showToast(msg, variant = "default") {
    const box = document.getElementById("toast-container");
    if (!box) return;
    const el = document.createElement("div");
    el.className = `toast ${variant}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // ---------- Helpers ----------
  function figureHTML(src, alt, caption, extraClass = "") {
    return `
      <div class="figure-card ${extraClass}">
        <div class="calibratable-wrap">
          <img src="${src}" alt="${alt}" class="zoomable-img" data-caption="${caption.replace(/"/g, "&quot;")}" loading="lazy" />
        </div>
        <div class="figure-caption">
          <span><strong>${caption}</strong></span>
          <button type="button" class="zoom-chip" data-zoom-src="${src}" data-zoom-caption="${caption.replace(/"/g, "&quot;")}">🔍 Tam Ekran İncele</button>
        </div>
      </div>
    `;
  }

  function questionsHTML(questionIds) {
    return `<div class="questions-stack">
      ${questionIds
        .map((qid) => {
          const q = OPEN_QUESTIONS.find((item) => item.id === qid);
          if (!q) return "";
          const val = state.answers[q.id] || "";
          const answered = val.trim().length > 0;
          return `
            <div class="question-box ${answered ? "is-answered" : ""}" data-qbox="${q.id}">
              <div class="question-head">
                <label class="question-label" for="ta_${q.id}">${q.label}</label>
                <span class="q-status">${answered ? "✅ Yanıtlandı" : "Boş"}</span>
              </div>
              <textarea class="textarea-input" id="ta_${q.id}" data-qid="${q.id}" placeholder="Cevabınızı buraya yazınız...">${escapeHTML(val)}</textarea>
            </div>
          `;
        })
        .join("")}
    </div>`;
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Progress & Sidebar ----------
  function calcCompletion() {
    // 1 identity + 22 open questions + 1 s61 check/progress + 1 canvas + 3 mini exercises = 28 checkpoints
    const idDone = state.student.adSoyad.trim() && state.student.sinif.trim() && state.student.okulNo.trim() ? 1 : 0;
    const qDone = OPEN_QUESTIONS.filter((q) => (state.answers[q.id] || "").trim().length > 0).length;
    const s61Filled =
      Object.values(state.s61Answers.orojenik || {}).filter(Boolean).length +
      Object.values(state.s61Answers.volkanik || {}).filter(Boolean).length +
      Object.values(state.s61Answers.ova || {}).filter(Boolean).length;
    const s61Done = s61Filled >= 18 || (state.s61Score && state.s61Score.checked) ? 1 : s61Filled > 0 ? 0.5 : 0;
    const canvasDone = state.canvasDrawing ? 1 : 0;
    const miniDone =
      (state.miniScores.m3 !== null ? 1 : 0) +
      (state.miniScores.m5 !== null ? 1 : 0) +
      (state.miniScores.m9 !== null ? 1 : 0);

    const totalPoints = 1 + OPEN_QUESTIONS.length + 1 + 1 + 3; // 28
    const earned = idDone + qDone + s61Done + canvasDone + miniDone;
    const pct = Math.min(100, Math.round((earned / totalPoints) * 100));
    return { pct, idDone: !!idDone, qDone, qTotal: OPEN_QUESTIONS.length, s61Filled, miniDone };
  }

  function isModuleDone(modId) {
    if (modId === "m1") {
      return Boolean(state.student.adSoyad.trim() && state.student.sinif.trim() && state.student.okulNo.trim());
    }
    if (modId === "m6") {
      return Boolean(state.s61Score && state.s61Score.checked);
    }
    const qs = OPEN_QUESTIONS.filter((q) => q.module === modId);
    if (qs.length > 0) {
      return qs.every((q) => (state.answers[q.id] || "").trim().length > 0);
    }
    if (modId === "m5") return state.miniScores.m5 !== null;
    return false;
  }

  function updateProgressUI() {
    const { pct } = calcCompletion();
    const fill = document.getElementById("progress-fill");
    const txt = document.getElementById("progress-text");
    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.textContent = `%${pct}`;
    renderSidebarNav();
  }

  function updateSidebarStudent() {
    const nameEl = document.getElementById("sidebar-student-name");
    const detailEl = document.getElementById("sidebar-student-detail");
    const avatarEl = document.getElementById("student-avatar");
    const ad = state.student.adSoyad.trim();
    const sinif = state.student.sinif.trim();
    const no = state.student.okulNo.trim();
    if (nameEl) nameEl.textContent = ad || "Öğrenci Girişi Yapılmadı";
    if (detailEl) detailEl.textContent = ad ? `${sinif || "Sınıf —"} · No: ${no || "—"}` : "Kimlik kartını doldurunuz";
    if (avatarEl) avatarEl.textContent = ad ? ad.charAt(0).toUpperCase() : "Ö";
  }

  function renderSidebarNav() {
    const nav = document.getElementById("module-nav");
    if (!nav) return;
    nav.innerHTML = MODULES.map((m) => {
      const active = state.activeModule === m.id;
      const done = isModuleDone(m.id);
      return `
        <button type="button" class="nav-item ${active ? "active" : ""} ${done ? "is-done" : ""}" data-mod="${m.id}">
          <span class="nav-num">${done ? "✓" : m.num}</span>
          <span class="nav-text">
            <span class="nav-title">${m.shortTitle}</span>
            <span class="nav-pages">${m.pages}</span>
          </span>
        </button>
      `;
    }).join("");

    nav.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.dataset.mod);
        closeMobileSidebar();
      });
    });
  }

  // ---------- Module Renderers ----------
  function renderModule(modId) {
    const mod = MODULES.find((m) => m.id === modId) || MODULES[0];
    state.activeModule = mod.id;
    const topTitle = document.getElementById("topbar-module-title");
    if (topTitle) topTitle.textContent = `${mod.num}. ${mod.title}`;

    const stage = document.getElementById("module-stage");
    if (!stage) return;

    const idx = MODULES.findIndex((m) => m.id === mod.id);
    const prevMod = idx > 0 ? MODULES[idx - 1] : null;
    const nextMod = idx < MODULES.length - 1 ? MODULES[idx + 1] : null;

    let bodyHTML = "";
    if (mod.id === "m1") bodyHTML = buildModule1();
    else if (mod.id === "m2") bodyHTML = buildModule2();
    else if (mod.id === "m3") bodyHTML = buildModule3();
    else if (mod.id === "m4") bodyHTML = buildModule4();
    else if (mod.id === "m5") bodyHTML = buildModule5();
    else if (mod.id === "m6") bodyHTML = buildModule6();
    else if (mod.id === "m7") bodyHTML = buildModule7();
    else if (mod.id === "m8") bodyHTML = buildModule8();
    else if (mod.id === "m9") bodyHTML = buildModule9();

    const footerNav = `
      <div class="module-footer-nav">
        ${
          prevMod
            ? `<button type="button" class="btn btn-outline" data-nav-mod="${prevMod.id}">← Önceki: ${prevMod.shortTitle}</button>`
            : `<span></span>`
        }
        ${
          nextMod
            ? `<button type="button" class="btn btn-primary" data-nav-mod="${nextMod.id}">Sonraki: ${nextMod.shortTitle} →</button>`
            : `<button type="button" class="btn btn-accent" id="btn-bottom-submit">📤 Çalışmayı Öğretmene Gönder</button>`
        }
      </div>
    `;

    stage.innerHTML = bodyHTML + footerNav;
    bindCommonInteractions(stage);
    mountModuleSpecifics(mod.id, stage);
    renderSidebarNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateTo(modId) {
    renderModule(modId);
    saveState();
  }

  // ---------- Modül 1: Giriş, Kimlik Kartı & 17 Anahtar Kavram ----------
  function buildModule1() {
    const learnedCount = Object.values(state.learnedConcepts).filter(Boolean).length;
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 10. Sınıf Coğrafya</span>
          <span class="pill pill-magma">3. Ünite · s. 46–47</span>
        </div>
        <h2>3. Ünite: Doğal Sistemler ve Süreçler — 3.1. Tektonik Süreçler</h2>
        <p>Yerkürenin iç yapısını, levha tektoniğini, yer şekillerini, volkanizma ve depremleri, Türkiye'nin tektonik yapısını ve jeolojik zamanları ders kitabınızla birebir uyumlu bu etkileşimli kılavuz üzerinden adım adım tamamlayabilirsiniz.</p>
      </section>

      <section class="card" id="identity-card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">1. Adım</span> Öğrenci Kimlik Kartı</h3>
          <span class="pill pill-sage">Çalışma sonunda öğretmene gönderilecek</span>
        </div>
        <div class="identity-grid">
          <div class="field-group">
            <label for="st-name">Ad Soyad *</label>
            <input type="text" class="text-input" id="st-name" value="${escapeHTML(state.student.adSoyad)}" placeholder="Örn: Zeynep Yılmaz" />
          </div>
          <div class="field-group">
            <label for="st-class">Sınıf / Şube *</label>
            <input type="text" class="text-input" id="st-class" value="${escapeHTML(state.student.sinif)}" placeholder="Örn: 10-A" />
          </div>
          <div class="field-group">
            <label for="st-no">Okul No *</label>
            <input type="text" class="text-input" id="st-no" value="${escapeHTML(state.student.okulNo)}" placeholder="Örn: 412" />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 46</span> Ünite Kazanımları ve Kapak</h3>
        </div>
        <div class="grid-2" style="align-items:center;">
          <div class="prose">
            <p><strong>Bu ünitede sizlerden;</strong></p>
            <ul style="padding-left:20px;margin:0 0 12px;">
              <li>levha tektoniğinin sistemsel süreci ve bu süreci oluşturan bileşenleri çözümleyebilmeniz,</li>
              <li>yeryüzünü şekillendiren süreçler ile yeryüzü şekillerinin oluşumunda etkili olan aşınma ve çözünme süreçlerinin iklim ve kayaç özellikleriyle ilişkisini anlamlandırabilmeniz,</li>
              <li>yeryüzü şekillerinin oluşumunda aşınma, taşınma ve biriktirme süreçlerinin etkisini belirleyebilmeniz,</li>
              <li>yeryüzünü şekillendiren süreçleri saha/sanal saha çalışmalarıyla araştırabilmeniz,</li>
              <li>yeryüzü şekilleri ile beşerî faaliyetler arasındaki etkileşimi sorgulayabilmeniz</li>
            </ul>
            <p>beklenmektedir.</p>
            <div class="callout">
              Ünitede sizden açık uçlu soruları cevaplamanız; harita uygulamalarını, etkileşimli çizim ve eşleştirme etkinliklerini tamamlamanız istenmektedir.
            </div>
          </div>
          ${figureHTML("assets/images/s47_unite_kapak_kolaj.jpg", "3. Ünite Doğal Sistemler ve Süreçler kapak görselleri", "Sayfa 47: Doğal Sistemler ve Süreçler Ünite Görselleri")}
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 47</span> Anahtar Kavramlar (17 Etkileşimli Kart)</h3>
          <span class="pill pill-teal" id="fc-counter">${learnedCount} / 17 Öğrenildi</span>
        </div>
        <div class="flashcards-toolbar">
          <span style="font-size:0.88rem;color:var(--text-muted);">Kartın üzerine tıklayarak tanımını inceleyin ve öğrendiklerinizi işaretleyin.</span>
          <button type="button" class="btn btn-sm btn-outline" id="fc-flip-all">🔄 Tümünü Çevir / Kapat</button>
        </div>
        <div class="flashcards-grid" id="flashcards-grid">
          ${KEY_CONCEPTS.map((c) => {
            const learned = !!state.learnedConcepts[c.id];
            return `
              <div class="flashcard ${learned ? "learned" : ""}" data-fc="${c.id}" tabindex="0" role="button" aria-label="${c.term}">
                <div class="flashcard-inner">
                  <div class="flashcard-face flashcard-front">
                    <span class="pill pill-amber" style="align-self:flex-start;font-size:0.7rem;">Anahtar Kavram</span>
                    <div class="fc-term">${c.term}</div>
                    <span class="fc-hint">${learned ? "✅ Öğrenildi · Çevirmek için tıkla" : "Tanımı görmek için tıkla ↻"}</span>
                  </div>
                  <div class="flashcard-face flashcard-back">
                    <div class="fc-def"><strong>${c.term}:</strong> ${c.def}</div>
                    <button type="button" class="fc-learn-btn" data-learn="${c.id}">${learned ? "✅ Öğrendim" : "Öğrendim İşaretle"}</button>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  // ---------- Modül 2: Başlarken (s. 48) ----------
  function buildModule2() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 48</span>
          <span class="pill pill-magma">Dünya'nın İç Yapısı</span>
        </div>
        <h2>Başlarken: Yerkürenin Katmanları</h2>
        <p>Aşağıdaki metni ve yerkürenin iç yapısını gösteren görseli inceleyerek soruları cevaplayınız.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 48</span> Dünya'nın İç Yapısı</h3>
          <span class="pill pill-teal">Katmanları Tıklayarak İnceleyin</span>
        </div>
        <div class="prose" style="margin-bottom:16px;">
          <p>Dünya’nın kendine has bir yapısı vardır. Dış kısmında katılaşmış kayaçlardan oluşan bir kabuk bulunan Dünya'nın, iç kısmının yüksek sıcaklıkta ve farklı özelliklerdeki katmanlardan oluştuğu bilinmektedir. Günümüz teknolojisinin imkânlarıyla Dünya'nın iç kısmıyla ilgili doğrudan gözlem yapmak mümkün değildir. Ancak bilim insanları dolaylı yollarla Dünya'nın iç yapısına ilişkin bulgulara erişebilmektedir. Bilim insanları elde ettikleri bulgulara dayanarak Dünya’nın farklı özelliklere sahip çekirdek, manto ve yer kabuğu adı verilen üç ana katmandan oluştuğunu; bu ana katmanların da kendi içinde farklılık ortaya koyan katmanlara ayrıldıklarını tespit etmişlerdir. Dünya’nın merkezini oluşturan iç çekirdek ile en dış kısmını oluşturan yer kabuğu katı iken arada kalan diğer katmanların eriyik hâlde olduğu belirlenmiştir.</p>
        </div>

        <div class="figure-card">
          <div class="calibratable-wrap">
            <img src="assets/images/s48_dunyanin_ic_yapisi.jpg" alt="Dünya'nın iç yapısı: Yer kabuğu, manto ve çekirdek katmanları" class="zoomable-img" data-caption="Sayfa 48: Dünya'nın İç Yapısı ve Katmanların Yoğunlukları" />
            ${EARTH_HOTSPOTS.map(
              (h) => `
              <button type="button" class="hotspot-pin" data-hotspot="${h.id}" style="left:${h.x}%;top:${h.y}%;" title="${h.title}">${h.num}</button>
            `
            ).join("")}
          </div>
          <div class="figure-caption">
            <span><strong>Dünya'nın İç Yapısı Kesiti</strong> (1–6 numaralı katman noktalarına tıklayarak özet bilgileri okuyabilirsiniz)</span>
            <button type="button" class="zoom-chip" data-zoom-src="assets/images/s48_dunyanin_ic_yapisi.jpg" data-zoom-caption="Sayfa 48: Dünya'nın İç Yapısı">🔍 Tam Ekran İncele</button>
          </div>
          <div class="hotspot-detail-bar" id="earth-hotspot-detail">
            👆 Görsel üzerindeki <strong>1–6</strong> numaralı katman noktalarına tıklayarak katmanların yoğunluk ve durum özelliklerini inceleyebilirsiniz.
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Sorular</span> Aşağıdaki soruları metin ve görselden yararlanarak cevaplayınız.</h3>
        </div>
        ${questionsHTML(["s48_soru1", "s48_soru2", "s48_soru3"])}
      </section>
    `;
  }

  // ---------- Modül 3: Konuya Başlarken & 3.1. Tektonik Süreçler (s. 49-53) ----------
  function buildModule3() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 49–53</span>
          <span class="pill pill-magma">3.1. Tektonik Süreçler</span>
        </div>
        <h2>Konuya Başlarken &amp; Levha Tektoniği</h2>
        <p>Kıtaların kayması kuramından levha tektoniğine geçişi, ayrılma, yanal kayma ve yaklaşma hareketlerini görsellerle inceleyiniz.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 49</span> Konuya Başlarken</h3>
        </div>
        <p style="margin-top:0;">Aşağıdaki soruları kıtaların bugünkü konumlarını gösteren dünya haritasından yararlanarak cevaplayınız ve cevaplarınızı arkadaşlarınızla paylaşınız.</p>
        ${figureHTML("assets/images/s49_kitalar_haritasi.jpg", "Kıtaların bugünkü konumlarını gösteren dünya haritası", "Sayfa 49: Kıtaların Bugünkü Konumları")}
        ${questionsHTML(["s49_soru1", "s49_soru2"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 49–50</span> Levha Tektoniği Kuramı</h3>
        </div>
        <div class="prose">
          <p>Dünya var olduğundan bu yana geçen yaklaşık 4,6 milyar yıllık süreçte çeşitli oluşum ve değişim süreçleri yaşamıştır. Süreç içinde kıtaların ve okyanusların alanları ile dağılımında sürekli bir değişim yaşandığı bilinmektedir. Bilim insanları yeryüzündeki bu değişimin neden ve nasıl gerçekleştiğini anlamak, açıklamak için uzun zamandır çalışmaktadır. Bu konuda ilk önemli kuramı Alman meteorolog ve jeofizikçi <strong>Alfred Wegener</strong> (Alfired Vegener) 1915’te ortaya koymuştur. Wegener, <strong>kıtaların kayması</strong> adını verdiği kuramında yer kabuğunun çeşitli büyüklükteki kıtalardan oluştuğunu ve bu kıtaların hareket ettiğini ileri sürmüştür. Wegener, bu kuramını ortaya atarken birbirinden çok uzakta bulunan kıtaların sınırlarının bir yapbozun parçaları gibi benzemesini temel kanıt olarak göstermiştir. Ancak kıtaların kayması kuramı, ilk büyük kıtanın nasıl parçalandığını ve neden hareket ettiğini açıklayamamıştır. Bu konuda çalışan bilim insanları, özellikle 1960’dan sonra okyanus tabanlarındaki yayılmadan yola çıkarak yaptıkları araştırmalarda kıtaların neden ve nasıl hareket ettiğini açıklayan <strong>levha tektoniği</strong> kuramını geliştirmiştir.</p>
          <p>Levha tektoniği kuramına göre yer kabuğu, <strong>levha (plaka)</strong> adı verilen farklı büyüklüklerdeki parçalardan oluşmaktadır. Levhalar, birbirinden levha sınırları boyunca ayrılmaktadır. Levhalardaki kırık hatlarına da <strong>fay</strong> adı verilmektedir. Ergimiş hâldeki mantonun üzerinde âdeta yüzer vaziyette bulunan levhalar, manto katmanındaki güçlü konveksiyonel akıntıların etkisiyle yatay ve dikey yönde hareketlerde bulunmaktadır. Levhaların yatay, dikey ve yanal hareketleri ile bu hareketlere bağlı meydana gelen süreçlerin tamamına genel olarak <strong>tektonizma</strong> adı verilmektedir. Kurama göre yer kabuğunun üst kısmındaki kıtasal kabuk çok önceleri <strong>Pangea</strong> adı verilen tek bir süper kıtayı oluşturmaktaydı. Zaman içinde bu süper kıta önce parçalara ayrılmış ve parçaların birbirinden uzaklaşmasıyla ayrı kıtalar oluşmuştur.</p>
          <p>Yer kabuğunu oluşturan levhaların bir kısmı okyanus tabanını oluşturan Pasifik Levhası ve Nazka Levhası gibi <strong>okyanusal levhalardır</strong>, bir kısmı ise üzerinde kıtaların yer aldığı Avrasya Levhası ve Afrika Levhası gibi <strong>kıtasal levhalardır</strong>. Levhaları birbirinden ayıran sınırlar; Dünya’nın tektonik olarak en aktif, levha hareketlerine bağlı olarak meydana gelen olay ve oluşumların en fazla gerçekleştiği bölgelerdir. Tektonik hareketler; volkanizma, orojenez (dağ oluşumu) ve deprem meydana gelmesine neden olur. Levha tektoniği kuramına göre levhalar; <strong>ayrılma (uzaklaşma)</strong>, <strong>yanal kayma (transform)</strong> ve <strong>yaklaşma (çarpışma)</strong> şeklinde hareketler gerçekleştirmektedir.</p>
        </div>
        <div style="margin-top:14px;">
          ${figureHTML("assets/images/s50_harita_3_1_levhalar.jpg", "Harita 3.1: Levhalar ve hareket yönleri", "Harita 3.1: Levhalar ve Hareket Yönleri (s. 50)")}
        </div>
      </section>

      <section class="card" data-tabs-scope="m3-plates">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 50–53</span> Levha Hareketleri</h3>
        </div>
        <div class="tabs-bar">
          <button type="button" class="tab-pill active" data-tab="ayrilma">1. Ayrılma (Uzaklaşma)</button>
          <button type="button" class="tab-pill" data-tab="yanal">2. Yanal Kayma (Transform)</button>
          <button type="button" class="tab-pill" data-tab="yaklasma">3. Yaklaşma (Çarpışma)</button>
        </div>

        <div class="tab-panel active" data-panel="ayrilma">
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="prose">
              <p><strong>A.</strong> Levhaların ayrılma süreci, önce bir yer kabuğu levhasının mantodaki konveksiyonel akıntıların etkisi sonucunda kırılmasıyla başlar (Görsel 3.1). Kırılan parçaların ters yönde uzaklaşmaya başlamasıyla devam eder. Afrika'nın doğusundaki rift hattı bunun bir örneğidir (Harita 3.2).</p>
              ${figureHTML("assets/images/s50_gorsel_3_1_levha_kirilma.jpg", "Görsel 3.1: Levhanın kırılması", "Görsel 3.1: Levhanın kırılması ve ters yönde uzaklaşması (s. 50)")}
            </div>
            <div>
              ${figureHTML("assets/images/s50_harita_3_2_dogu_afrika_rift.jpg", "Harita 3.2: Doğu Afrika Rift Hattı", "Harita 3.2: Doğu Afrika Rift Hattı (s. 50)")}
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="prose">
              <p><strong>B.</strong> Levhaların ayrılmaya başladığı alanda çökmeler yaşanır ve <strong>rift hattı</strong> adı verilen çukur alanlar oluşur. Bu aşamada zayıf hatlardan magmanın çıkmasıyla volkanik faaliyetler başlar (Görsel 3.2).</p>
              ${figureHTML("assets/images/s51_gorsel_3_2_rift_vadisi.jpg", "Görsel 3.2: Rift vadisi", "Görsel 3.2: Rift vadisinin oluşması ve volkanizmanın başlaması (s. 51)")}
            </div>
            <div class="prose">
              <p><strong>C.</strong> Süreç devam ettikçe vadi genişlemeyi sürdürür ve Kızıldeniz'e benzer dar bir deniz oluşumuna yol açar. Bu olaya <strong>deniz tabanı yayılması</strong> adı verilir (Görsel 3.3).</p>
              ${figureHTML("assets/images/s51_gorsel_3_3_deniz_tabani_yayilmasi.jpg", "Görsel 3.3: Deniz tabanı yayılması", "Görsel 3.3: Levhaların uzaklaşmasıyla yeni bir deniz tabanı oluşması (s. 51)")}
            </div>
          </div>

          <div class="prose">
            <p><strong>Ç.</strong> Ayrılma ilerledikçe deniz tabanı genişleyip yeni bir okyanus tabanına dönüşür. Levha sınırlarına magma eklenir. Sınırın iki yanı boyunca gerçekleşen bu ayrılma hareketi ve volkanizma sonucunda <strong>okyanus ortası sırtları</strong> adı verilen yükseltiler oluşur. Okyanus ortası sırtları büyük depremlerin sık yaşandığı alanlardır (Görsel 3.4).</p>
            ${figureHTML("assets/images/s51_gorsel_3_4_okyanus_ortasi_sirtlari.jpg", "Görsel 3.4: Okyanus ortası sırtları", "Görsel 3.4: Yeni bir okyanus tabanı ve okyanus ortası sırtlarının meydana gelmesi (s. 51)")}
          </div>
        </div>

        <div class="tab-panel" data-panel="yanal">
          <div class="prose" style="margin-bottom:14px;">
            <p>Levhaların birbirine sürtünerek ters yönde kaydığı <strong>transform faylar</strong> boyunca oluşan gerilmeler şiddetli depremlere neden olur (Görsel 3.5). Bu bölgelerde yer yer volkanizma ve jeotermal alanlar da meydana gelir (Harita 3.3).</p>
          </div>
          <div class="grid-2">
            ${figureHTML("assets/images/s52_gorsel_3_5_yanal_kayma.jpg", "Görsel 3.5: Levhaların ters yönde kayması", "Görsel 3.5: Levhaların ters yönde kayması (s. 52)")}
            ${figureHTML("assets/images/s52_harita_3_3_transform_fay.jpg", "Harita 3.3: Kuzey Amerika batısı transform faylar", "Harita 3.3: Kuzey Amerika'nın batısındaki transform faylar (s. 52)")}
          </div>
        </div>

        <div class="tab-panel" data-panel="yaklasma">
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="prose">
              <p>Dünya’nın tektonik sisteminde levhaların yaklaşması; Pasifik Levhası ve Filipinler Levhası gibi iki okyanusal levhanın, Hint Levhası ve Avrasya Levhası gibi iki kıtasal levhanın veya Güney Amerika Levhası ve Nazka Levhası gibi bir kıtasal levha ile bir okyanusal levhanın birbirine yaklaşmasıyla gerçekleşmektedir. Hint Levhası'nın kuzeye doğru hareket edip Avrasya Levhası'yla çarpışması süreci bu tür levha hareketlerine bir örnektir (Harita 3.4).</p>
              <p><strong>A.</strong> Levhaların yaklaşma süreci, birbirine yaklaşan iki levhadan daha yoğun ve ağır kayaçlardan oluşan okyanusal kabuğun daha hafif olan kıtasal kabuğun altına doğru bükülmesi ve astenosfere doğru dalmasıyla başlar. Dalma-batma zonu boyunca derin <strong>okyanus çukuru (hendek)</strong> oluşur (Görsel 3.6).</p>
            </div>
            <div>
              ${figureHTML("assets/images/s52_harita_3_4_hint_avrasya.jpg", "Harita 3.4: Hint ve Avrasya levhaları", "Harita 3.4: Hint Levhası ile Avrasya Levhası sınırı (s. 52)")}
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            ${figureHTML("assets/images/s53_gorsel_3_6_dalma_batma.jpg", "Görsel 3.6: Dalma-batma zonu", "Görsel 3.6: Hint Levhası'nın Avrasya Levhası'na doğru yaklaşması (s. 53)")}
            <div class="prose">
              <p><strong>B.</strong> Astenosfere dalan okyanusal kabuk ergimeye uğrarken oluşan yeni magma kırık hatları boyunca yer kabuğunun içine doğru sokulur veya yeryüzüne çıkarak volkanizma oluşmasını sağlar (Görsel 3.7).</p>
              ${figureHTML("assets/images/s53_gorsel_3_7_deniz_daralmasi.jpg", "Görsel 3.7: Deniz tabanının daralması", "Görsel 3.7: Yaklaşan iki levha arasındaki deniz tabanının daralması (s. 53)")}
            </div>
          </div>

          <div class="grid-2">
            <div class="prose">
              <p><strong>C.</strong> Yaklaşma sürecinde aradaki deniz tabanı veya çukur havzalar ortadan kalkar. Tortul tabakaların kıvrılıp yükselmesiyle <strong>orojenez</strong> adı verilen dağ oluşumu gerçekleşir (Görsel 3.8).</p>
              <div class="callout">
                Astenosfere dalan kaya tabakaları eriyip magmaya dönüşürken diğer taraftan volkanizma sayesinde yeni kayaçlar oluşur. Böylece doğada bir <strong>kayaç döngüsü (kayaç çevrimi)</strong> gerçekleşir. Levhaların yaklaştığı bölgelerde volkan konileri, kıyının açığında <strong>ada yayları</strong> (volkanik adalar dizisi) veya <strong>kıta içi volkanik yaylar</strong> meydana gelir. Dalma-batma zonunda depremler meydana gelir. Çarpışan levha sınırları boyunca magmanın yer kabuğuna sokulduğu bölgelerde yer altı suları ısınır ve <strong>jeotermal sıcak su kaynakları</strong> oluşur.
              </div>
            </div>
            ${figureHTML("assets/images/s53_gorsel_3_8_orojenez_himalaya.jpg", "Görsel 3.8: Kıvrılarak yükselme (Orojenez)", "Görsel 3.8: Denizin ortadan kalkması ve tortulların kıvrılarak yükselmesi (s. 53)")}
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Pekiştirme</span> Levha Hareketleri Mini Alıştırması</h3>
          <span class="pill pill-amber" id="m3-quiz-score">${state.miniScores.m3 !== null ? `Son Puan: ${state.miniScores.m3} / 6` : "6 Soru"}</span>
        </div>
        <div class="grid-2" id="m3-quiz-list">
          ${PLATE_QUIZ.map((q) => {
            const val = state.m3Quiz[q.id] || "";
            return `
              <div class="quiz-item" data-pq="${q.id}">
                <strong style="font-size:0.9rem;">${q.prompt}</strong>
                <select class="select-input" data-pq-sel="${q.id}">
                  <option value="">Hareket türünü seçiniz...</option>
                  <option value="ayrilma" ${val === "ayrilma" ? "selected" : ""}>Ayrılma (Uzaklaşma)</option>
                  <option value="yanal" ${val === "yanal" ? "selected" : ""}>Yanal Kayma (Transform)</option>
                  <option value="yaklasma" ${val === "yaklasma" ? "selected" : ""}>Yaklaşma (Çarpışma)</option>
                </select>
                <div class="pq-fb" style="font-size:0.8rem;"></div>
              </div>
            `;
          }).join("")}
        </div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-teal" id="m3-quiz-check">✅ Cevapları Kontrol Et</button>
        </div>
      </section>
    `;
  }

  // ---------- Modül 4: Etkinlik: Tektonik Sistemin İşleyişi (s. 54-56) ----------
  function buildModule4() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 54–56</span>
          <span class="pill pill-magma">⏱️ 40 dk. · Bireysel Etkinlik</span>
        </div>
        <h2>Etkinlik: Tektonik Sistemin İşleyişi</h2>
        <p><strong>Amaç:</strong> Levha tektoniğine neden olan süreçlerin yer kabuğuna olan etkilerini çözümleyebilme. <strong>Yönerge:</strong> Aşağıdaki işlem adımlarını uygulayınız.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">1. Adım</span> Konveksiyonel Akıntılar ve Levha Hareketleri (s. 54)</h3>
        </div>
        <p style="margin-top:0;">Konveksiyonel akıntıları gösteren 1. görsel ile levha sınırlarını ve hareket yönlerini gösteren haritayı inceleyerek aşağıdaki soruları cevaplayınız.</p>
        <div class="grid-2">
          ${figureHTML("assets/images/s54_konveksiyonel_akintilar.jpg", "Konveksiyonel akıntılar görseli", "1. Görsel: Mantoda Konveksiyonel Akıntılar (s. 54)")}
          ${figureHTML("assets/images/s54_tektonik_levhalar_haritasi.jpg", "Tektonik Levhalar ve Hareket Yönleri Haritası", "Harita: Tektonik Levhalar ve Hareket Yönleri (s. 54)")}
        </div>
        ${questionsHTML(["s54_adim1_soru1", "s54_adim1_soru2"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">2. Adım</span> Dilsiz Dünya Fiziki Haritası (s. 55)</h3>
        </div>
        <p style="margin-top:0;">Dünya fiziki haritasını inceleyiniz ve aşağıdaki soruyu cevaplayıp cevaplarınızı arkadaşlarınızla paylaşınız.</p>
        ${figureHTML("assets/images/s55_dilsiz_dunya_fiziki.jpg", "Dilsiz Dünya Fiziki Haritası", "Sayfa 55: Dilsiz Dünya Fiziki Haritası")}
        ${questionsHTML(["s55_adim2_soru1"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">3. Adım</span> Tektonik Süreçler ve Yer Şekilleri Kesiti (s. 55)</h3>
        </div>
        <p style="margin-top:0;">Yer kabuğunda meydana gelen tektonik süreçleri ve bu süreçlere bağlı oluşan yeryüzü şekillerini gösteren görseli inceledikten sonra aşağıdaki soruları cevaplayıp cevaplarınızı arkadaşlarınızla tartışınız.</p>
        ${figureHTML("assets/images/s55_tektonik_yer_sekilleri_kesit.jpg", "Tektonik süreçler ve yer şekilleri kesiti", "Sayfa 55: Tektonik Süreçler ve Oluşan Yeryüzü Şekilleri")}
        ${questionsHTML(["s55_adim3_soru1", "s55_adim3_soru2", "s55_adim3_soru3"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">4. Adım</span> Geçmişten Günümüze Kıtalar ve 10 Milyon Yıl Sonra Dünya (s. 56)</h3>
        </div>
        <p style="margin-top:0;">Levha tektoniğine bağlı olarak kıta ve okyanusların konumunda ve görünümünde geçmişten bugüne yaşanan değişimi gösteren haritaları inceleyiniz. 10 milyon yıl sonra Dünya'nın görünümünde nasıl bir değişim yaşanabileceğini levhaların yılda yaklaşık 10 cm hareket ettiğini dikkate alarak aşağıda verilen boş alana çiziniz.</p>
        ${figureHTML("assets/images/s56_kita_haritalari_gecmis_gunumuz.jpg", "200, 150, 90 milyon yıl önce ve günümüz kıta haritaları", "Sayfa 56: 200 Milyon Yıl Önceden Günümüze Kıtaların Konumu")}
        <div style="margin-top:16px;" id="canvas-board-host"></div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Değerlendirme</span> Süreç Sonu Soruları (s. 56)</h3>
        </div>
        <p style="margin-top:0;">Süreç sonunda aşağıdaki soruları cevaplayıp cevaplarınızı arkadaşlarınızla paylaşınız.</p>
        ${questionsHTML(["s56_degerlendirme_soru1", "s56_degerlendirme_soru2"])}
      </section>
    `;
  }

  // ---------- Modül 5: Levha Hareketleri, Yer Şekilleri ve Volkanizma (s. 56-60) ----------
  function buildModule5() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 56–60</span>
          <span class="pill pill-magma">Orojenez &amp; Volkanizma</span>
        </div>
        <h2>Levha Hareketleri, Yer Şekilleri ve Volkanizma</h2>
        <p>Kalkanları, genç ve yaşlı dağ kuşaklarını, antiklinal–senklinal ve horst–graben yapılarını, yüzey ve derinlik volkanizması türlerini inceleyiniz.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 56–57</span> Levha Hareketleri ve Yer Şekilleri</h3>
        </div>
        <div class="prose" style="margin-bottom:14px;">
          <p>Tektonik süreçler yeryüzünün şekillenmesinde büyük rol oynamaktadır. Tektonik süreçlerin etkisiyle <strong>okyanus havzaları</strong> ve <strong>kıtalar</strong> üzerinde çeşitli yeryüzü şekilleri oluşmaktadır.</p>
          <p>Okyanus havzaları levhaların kırılması ve birbirinden ayrılmasıyla oluşmuştur. Okyanus havzaları; okyanus ortası sırtları, hendek adı da verilen derin deniz çukurları ve abisal düzlükler gibi farklı yapıların bulunduğu geniş alanları; kıtalar ise dağlar, platolar, vadiler ve düzlükler gibi çeşitli kara şekillerini içerir. Kıtaların büyük kısmı levha hareketlerine bağlı olarak oluşmuş iki ana yapıdan oluşmaktadır. Bunlardan ilki; oluşumu çok eskiye dayanan, kıtaların çekirdek kısmını oluşturan ve <strong>kalkan</strong> adı verilen kısımlardır (600 milyon yıl öncesine kadar dayanan sertleşmiş araziler).</p>
          <p>Kıtaların diğer belirgin yeryüzü şekillerini <strong>dağ kuşakları</strong> oluşturur. Bu dağ kuşaklarının büyük kısmı <strong>orojenez</strong> sonucu oluşmuştur. Genç dağ kuşaklarının büyük kısmını <strong>Alp-Himalaya Dağ Kuşağı</strong> ile <strong>Kayalık</strong> ve <strong>And Dağları</strong>, diğer bir kısmını ise Büyük Okyanus'un batı kıyılarındaki <strong>volkanik ada yayları</strong> oluşturur. 250–400 milyon yıl önce oluşmuş <strong>Appalaş, İskandinav ve Ural Dağları</strong> ise başlıca yaşlı dağ kuşaklarıdır.</p>
        </div>
        ${figureHTML("assets/images/s57_harita_3_5_dag_kusaklari_kalkanlar.jpg", "Harita 3.5: Dağ kuşakları ve kalkanların dağılışı", "Harita 3.5: Dağ Kuşakları ve Kalkanların Dağılışı (s. 57)")}

        <div class="grid-2" style="margin-top:16px;">
          <div>
            <div class="callout">
              <strong>a) Kıvrım Dağları (Antiklinal – Senklinal):</strong> Levhaların birbirine yaklaştığı alanlardaki tortul kaya tabakaları sıkışmaya uğrar. Kıvrılan arazilerin yüksekte kalan kesimlerine <strong>antiklinal</strong>, alçakta kalan kesimlerine <strong>senklinal</strong> adı verilir.
            </div>
            ${figureHTML("assets/images/s57_gorsel_3_9_kivrim_daglari.jpg", "Görsel 3.9: Kıvrım dağlarının oluşumu", "Görsel 3.9: Kıvrım Dağlarının Oluşumu (s. 57)")}
          </div>
          <div>
            <div class="callout callout-magma">
              <strong>b) Kırık Dağları (Horst – Graben):</strong> Kıvrılamayan sert kaya tabakaları sıkışma veya gerilmelere maruz kaldığında kırılmaya uğrar. Yükselen kesimler <strong>horst</strong> (kırık dağları), alçalan kesimler <strong>graben</strong> (çöküntü alanları) olur.
            </div>
            ${figureHTML("assets/images/s57_gorsel_3_10_kirik_daglari.jpg", "Görsel 3.10: Kırık dağları", "Görsel 3.10: Kırık Dağlarının ve Çöküntü Alanlarının Oluşumu (s. 57)")}
          </div>
        </div>
      </section>

      <section class="card" data-tabs-scope="m5-volkan">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 58–60</span> Levha Hareketleri ve Volkanizma</h3>
        </div>
        <div class="prose" style="margin-bottom:14px;">
          <p><strong>Volkanizma;</strong> yer kabuğunun derinliklerinde bulunan magmanın (erimiş kayaçlar), gazların ve diğer malzemelerin yüzeye veya yüzeye yakın bir noktaya ulaşma sürecidir. Volkanik faaliyetler, oluşum yerine göre <strong>yüzey volkanizması</strong> (merkezî ve çizgisel püskürme) ve <strong>derinlik volkanizması</strong> olmak üzere ikiye ayrılır.</p>
        </div>

        <div class="tabs-bar">
          <button type="button" class="tab-pill active" data-tab="tabakali">Tabakalı Volkan</button>
          <button type="button" class="tab-pill" data-tab="kalkan">Kalkan Volkan</button>
          <button type="button" class="tab-pill" data-tab="tuf">Tüf Konisi</button>
          <button type="button" class="tab-pill" data-tab="fisur">Çizgisel (Fisür)</button>
          <button type="button" class="tab-pill" data-tab="derinlik">Derinlik Volkanizması</button>
        </div>

        <div class="tab-panel active" data-panel="tabakali">
          <p><strong>Tabakalı Volkan (Stratovolkan):</strong> Akışkanlığı daha az lavlar ve piroklastik malzemenin tabakalar hâlinde üst üste yığılmasıyla oluşan, tabanı dar, dik yamaçlı ve binlerce metre yüksekliğe ulaşabilen volkan konileridir. Japonya'daki <strong>Fuji Dağı</strong>, İtalya'daki <strong>Etna</strong> ve <strong>Vezüv Dağları</strong> bu tür volkanların örneklerindendir.</p>
          ${figureHTML("assets/images/s58_gorsel_3_11_tabakali_volkan.jpg", "Görsel 3.11: Tabakalı volkan", "Görsel 3.11: Tabakalı Volkan / Stratovolkan (s. 58)")}
        </div>

        <div class="tab-panel" data-panel="kalkan">
          <p><strong>Kalkan Volkan:</strong> Akışkan bazaltik lavların yayılıp birikmesiyle oluşan, kalkana benzer yayvan şekilli volkan konileridir. Kraterlerin magma ocağının boşalmasıyla çökmesi sonucu <strong>kaldera</strong> adı verilen geniş çukurlar oluşur. Hawai Adaları'ndaki <strong>Mauna Loa</strong> ve <strong>Kilauea</strong> volkanları örnektir.</p>
          ${figureHTML("assets/images/s59_gorsel_3_12_kalkan_volkan.jpg", "Görsel 3.12: Kalkan volkan", "Görsel 3.12: Kalkan Volkan (s. 59)")}
        </div>

        <div class="tab-panel" data-panel="tuf">
          <p><strong>Tüf Konisi:</strong> Dar bir volkan bacasından çıkan piroklastik malzemenin ve katılaşmış lav parçalarının baca çevresinde dairesel yığılmasıyla oluşan, yükseltisi birkaç yüz metreye ulaşabilen konilerdir. Meksika'daki <strong>Parikutin Konisi</strong> ve <strong>Kula'daki Divlit Konileri</strong> bu türe örnektir.</p>
          ${figureHTML("assets/images/s59_gorsel_3_13_tuf_konisi.jpg", "Görsel 3.13: Tüf konisi", "Görsel 3.13: Tüf Konisi (s. 59)")}
        </div>

        <div class="tab-panel" data-panel="fisur">
          <p><strong>Çizgisel Püskürme (Fisür Püskürmesi):</strong> Magmanın yer kabuğundaki <strong>fisür</strong> adı verilen çatlaklar boyunca yüzeye çıkmasıyla gerçekleşir. Uzun ve dar çatlaklardan çıkan akışkan bazaltik lavlar kilometrelerce genişlikte <strong>lav platoları</strong> oluşturabilir.</p>
          ${figureHTML("assets/images/s60_gorsel_3_14_cizgisel_puskurme.jpg", "Görsel 3.14: Çizgisel püskürme", "Görsel 3.14: Çizgisel Püskürme / Fisür (s. 60)")}
        </div>

        <div class="tab-panel" data-panel="derinlik">
          <p><strong>Derinlik Volkanizması:</strong> Magmanın yeryüzüne çıkamadan yer kabuğu içinde katılaşmasıdır. Geniş tabanlı büyük kütlelere <strong>batolit</strong>, mantar görünümlü sokulumlara <strong>lakolit</strong>, tabakalar arasında yatay katılaşmaya <strong>sill</strong>, tabakaları dikey kesen damar sokulumlarına <strong>dayk</strong> adı verilir.</p>
          ${figureHTML("assets/images/s60_gorsel_3_15_derinlik_volkanizmasi.jpg", "Görsel 3.15: Derinlik volkanizması", "Görsel 3.15: Derinlik Volkanizması — Batolit, Lakolit, Sill, Dayk (s. 60)")}
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Eşleştirme</span> Yer Şekilleri ve Volkanizma Mini Alıştırması</h3>
          <span class="pill pill-amber" id="m5-quiz-score">${state.miniScores.m5 !== null ? `Son Puan: ${state.miniScores.m5} / 8` : "8 Soru"}</span>
        </div>
        <div class="grid-2" id="m5-quiz-list">
          ${VOLCANO_LANDFORM_QUIZ.map((q) => {
            const val = state.m5Quiz[q.id] || "";
            return `
              <div class="quiz-item" data-vq="${q.id}">
                <strong style="font-size:0.88rem;">${q.prompt}</strong>
                <select class="select-input" data-vq-sel="${q.id}">
                  <option value="">Kavram seçiniz...</option>
                  ${VOLCANO_LANDFORM_OPTIONS.map((opt) => `<option value="${opt}" ${val === opt ? "selected" : ""}>${opt}</option>`).join("")}
                </select>
                <div class="vq-fb" style="font-size:0.78rem;"></div>
              </div>
            `;
          }).join("")}
        </div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-teal" id="m5-quiz-check">✅ Eşleştirmeleri Kontrol Et</button>
        </div>
      </section>
    `;
  }

  // ---------- Modül 6: Sayfa 61 Türkiye Haritası Uygulaması ----------
  function buildModule6() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 61</span>
          <span class="pill pill-magma">Uygulama · 37 İnteraktif Konum</span>
        </div>
        <h2>Uygulama: Türkiye'nin Dağları ve Tektonik Ovaları</h2>
        <p>Haritada konumları numaralandırılarak gösterilen, tektonizma etkisiyle oluşmuş başlıca dağların ve ovaların isimlerini harita üzerine sürükleyip bırakarak veya listeden seçerek belirleyiniz.</p>
      </section>

      <section class="card">
        <div id="turkey-map-host"></div>
      </section>
    `;
  }

  // ---------- Modül 7: Volkanların Dağılışı (s. 62-63) & Depremler (s. 64-65) ----------
  function buildModule7() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 62–65</span>
          <span class="pill pill-magma">Volkanizma Dağılışı &amp; Depremler</span>
        </div>
        <h2>Volkanların Dağılışı ve Levha Hareketleri – Depremler</h2>
        <p>Ateş Çemberi, sıcak nokta volkanizması, fay türleri, depremin iç/dış merkezi ve s. 65 uygulamasını inceleyiniz.</p>
      </section>

      <section class="card" data-tabs-scope="m7-volkan-dist">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 62–63</span> Volkanların Dağılışı ve Oluşum Türleri</h3>
        </div>
        <div class="prose" style="margin-bottom:14px;">
          <p>Volkanik faaliyetlerin büyük kısmı <strong>ateş çemberi</strong> olarak adlandırılan Pasifik Levhası sınırlarında gerçekleşmektedir. Derin okyanus tabanlarındaki ayrılma fayları ile Hawai Adaları’nda olduğu gibi fay bulunmayan ama yer kabuğu altında magmanın çok sıcak ve etkin olduğu <strong>sıcak nokta</strong> olarak adlandırılan yerlerde de volkanizma meydana gelmektedir. Kıtalar üzerinde fay hatlarının bulunduğu <strong>Akdeniz çevresi</strong> ve <strong>Doğu Afrika Rift Hattı</strong> volkanizma meydana gelen başlıca alanlardır.</p>
        </div>

        <div class="grid-2" style="margin-bottom:16px;">
          ${figureHTML("assets/images/s62_harita_ates_cemberi.jpg", "Pasifik Ateş Çemberi volkanizm dağılış haritası", "Sayfa 62: Pasifik Ateş Çemberi ve A–B–C Oluşum Alanları")}
          ${figureHTML("assets/images/s63_harita_atlantik_afrika_volkan.jpg", "İzlanda, Akdeniz ve Doğu Afrika Rift Vadisi volkanizma haritası", "Sayfa 63: İzlanda, Akdeniz ve Doğu Afrika Rift Vadisi")}
        </div>

        <div class="tabs-bar">
          <button type="button" class="tab-pill active" data-tab="va">A: Ada Yayı</button>
          <button type="button" class="tab-pill" data-tab="vb">B: Okyanusal Sıcak Nokta</button>
          <button type="button" class="tab-pill" data-tab="vc">C: Volkanik Dağ Sıraları</button>
          <button type="button" class="tab-pill" data-tab="vch">Ç: Okyanus Sırtları (İzlanda)</button>
          <button type="button" class="tab-pill" data-tab="vd">D: Kıtasal Sıcak Nokta</button>
          <button type="button" class="tab-pill" data-tab="ve">E: Kıtasal Rift Vadisi</button>
        </div>

        <div class="tab-panel active" data-panel="va">
          <p><strong>A- Levhaların çarpıştığı fay kuşaklarında volkanizma ve volkanik ada yayı oluşumu</strong> (Örnek: Agustina Dağı, Alaska-ABD).</p>
          ${figureHTML("assets/images/s62_diyagram_a_ada_yayi.jpg", "Volkanik ada yayı oluşumu ve Agustina Dağı", "A: Volkanik Ada Yayı Oluşumu (s. 62)")}
        </div>
        <div class="tab-panel" data-panel="vb">
          <p><strong>B- Okyanusal kabukta sıcak nokta volkanizması</strong> (Yükselen manto sorgucu, örn. Hawai Adaları).</p>
          ${figureHTML("assets/images/s62_diyagram_b_sicak_nokta.jpg", "Okyanusal kabukta sıcak nokta volkanizması", "B: Okyanusal Kabukta Sıcak Nokta Volkanizması (s. 62)")}
        </div>
        <div class="tab-panel" data-panel="vc">
          <p><strong>C- Levhaların çarpıştığı fay kuşaklarında volkanizma ve volkanik dağ sıraları oluşumu</strong> (Kıtasal volkanik yay, örn. And Dağları).</p>
          ${figureHTML("assets/images/s62_diyagram_c_volkanik_dag.jpg", "Kıtasal volkanik yay oluşumu", "C: Kıtasal Volkanik Yay ve Volkanik Dağ Sıraları (s. 62)")}
        </div>
        <div class="tab-panel" data-panel="vch">
          <p><strong>Ç- Okyanus tabanında levhaların ayrıldığı fay kuşaklarında volkanizma ve okyanus sırtları oluşumu</strong> (Örnek: İzlanda).</p>
          ${figureHTML("assets/images/s63_diyagram_c_okyanus_sirti.jpg", "Okyanus sırtı volkanizması ve İzlanda", "Ç: Okyanus Tabanında Ayrılma Volkanizması (s. 63)")}
        </div>
        <div class="tab-panel" data-panel="vd">
          <p><strong>D- Kıtasal kabukta sıcak nokta volkanizması</strong> (Yükselen manto sorgucu ve akışkan bazalt).</p>
          ${figureHTML("assets/images/s63_diyagram_d_kitasal_sicak_nokta.jpg", "Kıtasal kabukta sıcak nokta volkanizması", "D: Kıtasal Kabukta Sıcak Nokta Volkanizması (s. 63)")}
        </div>
        <div class="tab-panel" data-panel="ve">
          <p><strong>E- Kıtasal levhaların ayrıldığı fay kuşaklarında volkanizma ve rift vadileri oluşumu</strong> (Örnek: Klimanjero Dağı, Tanzanya).</p>
          ${figureHTML("assets/images/s63_diyagram_e_rift_vadisi.jpg", "Rift vadisi volkanizması ve Klimanjero Dağı", "E: Kıtasal Rift Vadisi Volkanizması (s. 63)")}
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 64–65</span> Levha Hareketleri ve Depremler</h3>
        </div>
        <div class="grid-2" style="margin-bottom:14px;">
          <div class="prose">
            <p>Tektonik hareketlerin yeryüzündeki önemli etkilerinden biri depremlerdir. Magmadaki konveksiyonel akıntılar, yer kabuğunu oluşturan levhaları hareket etmeye zorlar. Hareket eden levhaların temas ettiği fay hatları boyunca oluşan sürtünme kuvveti levhaların hareketine engel olur.</p>
            <p>Levhalar arasındaki hareketi engelleyen sürtünme kuvveti aşılırsa enerji boşalması meydana gelir ve ani bir hareket gerçekleşir. Gerçekleşen hareket sonucunda ortaya çıkan enerji, deprem dalgası olarak yayılırken yer kabuğunda sarsıntılara ve kırılmalara neden olur. Yeryüzünde meydana gelen doğal nedenli bu sarsıntılara <strong>deprem</strong> adı verilir. Depremler; <strong>normal, ters ve doğrultu atımlı fayların</strong> bulunduğu yer kabuğunun zayıf arazilerinde meydana gelir (Görsel 3.16).</p>
            <p>Yer kabuğunda depreme neden olan ilk hareketin başladığı odak noktasına depremin <strong>iç merkezi</strong> adı verilir. Yeryüzünde depremin odak noktasının üzerine denk gelen yere de <strong>dış merkez</strong> adı verilir. Dış merkez, depremin en fazla hissedildiği ve etkilerinin en çok görüldüğü yerdir (Görsel 3.17).</p>
            <p>Depremler şartları olgunlaşmış alanlarda kütle hareketlerine, yer altı sularının ve akarsuların yatak değiştirmesine neden olabilir. Okyanus, deniz ve göl tabanlarında meydana gelen depremler ise <strong>tsunami</strong> adı verilen dev dalgalar oluşturabilir.</p>
          </div>
          <div>
            ${figureHTML("assets/images/s64_gorsel_3_16_fay_turleri.jpg", "Görsel 3.16: Normal, Ters ve Doğrultu Atımlı Fay", "Görsel 3.16: Depreme Neden Olan Fay Türleri (s. 64)")}
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          ${figureHTML("assets/images/s64_gorsel_3_17_deprem_olusumu.jpg", "Görsel 3.17: Depremin oluşumu", "Görsel 3.17: Depremin Oluşumu, İç Merkez ve Dış Merkez (s. 64)")}
          <div class="callout callout-amber" style="margin:0;">
            <strong style="display:block;font-size:1rem;margin-bottom:8px;">📌 Bilgi Notu (s. 65)</strong>
            <p style="margin:0 0 10px;">Depremler, <strong>sismograf</strong> adı verilen aletle ölçülür. Deprem büyüklüğünü tespit etmek için daha çok <strong>Richter (Rihter) ölçeği</strong> kullanılır.</p>
            ${figureHTML("assets/images/s65_sismograf.jpg", "Sismograf ölçüm cihazı", "Sismograf (s. 65)")}
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 65 Uygulama</span> Levha Tektoniğine Bağlı Oluşumlar</h3>
        </div>
        <p style="margin-top:0;">Aşağıdaki soruları yer kabuğunda levha tektoniğine bağlı gerçekleşen bazı oluşumların gösterildiği haritadan yararlanarak cevaplayınız.</p>
        ${figureHTML("assets/images/s65_uygulama_levha_olusumlar.jpg", "Levha tektoniğine bağlı oluşumlar haritası", "Sayfa 65 Uygulama Haritası: Levha Sınırları ve Oluşumlar")}
        ${questionsHTML(["s65_uygulama_soru1", "s65_uygulama_soru2", "s65_uygulama_soru3"])}
      </section>
    `;
  }

  // ---------- Modül 8: Türkiye'nin Tektonik Yapısı (s. 66) & Uygulama (s. 67) ----------
  function buildModule8() {
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 66–67</span>
          <span class="pill pill-magma">KAF · DAF · BAFZ &amp; Çakıştırma</span>
        </div>
        <h2>Türkiye'nin Tektonik Yapısı ve Deprem Riski</h2>
        <p>Türkiye'nin üç ana fay sistemini öğrenin; Deprem Riski Haritası ile Diri Faylar/Volkanik/Jeotermal Alanlar Haritasını yan yana veya üst üste çakıştırarak inceleyin.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 66</span> Türkiye’nin Tektonik Yapısı</h3>
        </div>
        <div class="prose">
          <p><strong>Anadolu Levhası;</strong> Avrasya, Afrika ve Arabistan levhaları arasında yer almaktadır. Türkiye arazisi; Afrika Levhası'nın kuzeye, Avrasya Levhası’nın da güneye doğru hareket etmesi nedeniyle sıkışmaya uğramaktadır. Bu tektonik hareketlerin etkisiyle milyonlarca yıllık bir süreçte orojenez meydana gelmiş; Türkiye’nin kuzeyinde <strong>Kuzey Anadolu Dağları</strong>, güneyinde ise <strong>Toros Dağları</strong> yükselmiştir. Arabistan Levhası’nın da kuzeye doğru hareket etmesiyle Türkiye’nin doğusunda sıkışma ve yükselmeler olmuştur. Anadolu Levhası, bu sıkışmanın etkisiyle her yıl yaklaşık <strong>2-3 cm batıya doğru kaymaktadır</strong>. Bu süreçte Türkiye’de üç ana fay sistemi oluşmuştur (Harita 3.6).</p>
        </div>

        <div class="fault-grid">
          <div class="fault-card kaf">
            <h4>Kuzey Anadolu Fay Sistemi (KAF)</h4>
            <p style="margin:0;font-size:0.88rem;">Anadolu ve Avrasya levhalarını birbirinden ayırır ve iki levha bu fay sistemi boyunca ters yönlerde kayar. Bu fay sistemi boyunca graben özelliğinde çok sayıda çöküntü alanı bulunmaktadır: <strong>Adapazarı, Bolu, Düzce, Tosya, Suluova, Niksar, Erzincan, Iğdır ovaları.</strong></p>
          </div>
          <div class="fault-card daf">
            <h4>Doğu Anadolu Fay Sistemi (DAF)</h4>
            <p style="margin:0;font-size:0.88rem;">Anadolu Levhası’nı Arabistan ve Afrika levhalarından ayırır. Afrika’nın güneyine kadar uzanan ayrılma fayının bir parçasıdır. Levhalar ters yönde kayar. Başlıca çöküntü ovaları: <strong>Amik, Kahramanmaraş, Elâzığ ve Muş ovaları.</strong></p>
          </div>
          <div class="fault-card bafz">
            <h4>Batı Anadolu Fay Zonları (BAFZ)</h4>
            <p style="margin:0;font-size:0.88rem;">Kırıklı arazide horst özelliğindeki <strong>Bozdağlar, Aydın Dağları ve Menteşe Dağları</strong> ile aralarındaki graben ovaları olan <strong>Bakırçay, Gediz, Küçük Menderes ve Büyük Menderes ovaları</strong> oluşmuştur.</p>
          </div>
        </div>

        <div class="callout">
          Türkiye’de bu üç ana fay sisteminin bulunduğu bölgelerde tarihsel süreçte volkanik faaliyetler gerçekleşmiştir. <strong>Büyük ve Küçük Ağrı, Tendürek, Süphan, Nemrut, Erciyes, Karadağ, Hasan Dağı ve Melendiz Dağı ile Kula volkanları</strong> başlıca volkan konileridir. Başta <strong>Kars, Ardahan, Nevşehir platoları</strong> olmak üzere geniş lav ve tüf platoları ile yaygın <strong>jeotermal sıcak su kaynakları</strong> da bu alanlardadır.
        </div>

        <div style="margin-top:14px;">
          ${figureHTML("assets/images/s66_harita_3_6_turkiye_tektonik.jpg", "Harita 3.6: Türkiye'nin tektonik yapısı", "Harita 3.6: Türkiye'nin Tektonik Yapısı ve Levhaların Hareket Yönleri (s. 66)")}
        </div>
      </section>

      <section class="card" id="s67-app-card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 67 Uygulama</span> Deprem Riski ve Diri Fay / Volkan / Jeotermal Haritaları</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="btn-s67-side">🖼️ Yan Yana İncele</button>
            <button type="button" class="btn btn-sm btn-teal" id="btn-s67-overlay">🧬 Üst Üste Çakıştır (Opacity Slider)</button>
          </div>
        </div>
        <p style="margin-top:0;">Aşağıdaki soruları Türkiye deprem riski haritası ile Türkiye'deki diri fayların, volkanik ve jeotermal alanların dağılışını gösteren haritadan yararlanarak cevaplayınız.</p>

        <div id="s67-side-view">
          <div class="grid-2">
            ${figureHTML("assets/images/s67_turkiye_deprem_riski.jpg", "Türkiye Deprem Riski Haritası", "Türkiye Deprem Riski Haritası (s. 67)")}
            ${figureHTML("assets/images/s67_turkiye_diri_fay_volkan_jeotermal.jpg", "Türkiye Diri Faylar, Volkanik ve Jeotermal Alanlar Haritası", "Türkiye Diri Faylar, Volkanik ve Jeotermal Alanlar Haritası (s. 67)")}
          </div>
        </div>

        <div id="s67-overlay-view" style="display:none;">
          <div class="slider-toolbar">
            <div class="slider-control">
              <strong style="font-size:0.86rem;white-space:nowrap;">Şeffaflık Oranı:</strong>
              <input type="range" id="s67-opacity-slider" min="0" max="100" value="50" />
              <span class="pill pill-magma" id="s67-opacity-label">%50</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-ghost-light" data-op="0">Deprem Riski (%0)</button>
              <button type="button" class="btn btn-sm btn-ghost-light" data-op="50">Çakıştır (%50)</button>
              <button type="button" class="btn btn-sm btn-ghost-light" data-op="100">Diri Fay &amp; Volkan (%100)</button>
            </div>
          </div>
          <div class="overlay-stage calibratable-wrap">
            <img src="assets/images/s67_overlay_deprem.jpg" alt="Deprem Riski Katmanı" class="overlay-base" />
            <img src="assets/images/s67_overlay_dirifay.jpg" alt="Diri Faylar Katmanı" class="overlay-top" id="s67-overlay-top" style="opacity:0.50;" />
          </div>
          <p style="font-size:0.82rem;color:var(--text-muted);margin:8px 0 0;">💡 Sürgüyü sağa-sola kaydırarak yüksek deprem tehlikesi (koyu kırmızı/mor) alanlarının diri fay hatlarıyla nasıl birebir örtüştüğünü gözlemleyin.</p>
        </div>

        ${questionsHTML(["s67_uygulama_soru1", "s67_uygulama_soru2", "s67_uygulama_soru3"])}
      </section>
    `;
  }

  // ---------- Modül 9: Jeolojik Zamanlar (s. 68-70) ----------
  function buildModule9() {
    const { pct, idDone, qDone, qTotal, s61Filled } = calcCompletion();
    return `
      <section class="module-hero">
        <div class="hero-pills">
          <span class="pill pill-light">📘 Ders Kitabı s. 68–70</span>
          <span class="pill pill-magma">Jeolojik Zamanlar &amp; Kapanış</span>
        </div>
        <h2>Jeolojik Zamanlar ve Ünite Kapanışı</h2>
        <p>Fosilleşme sürecini ve Jeolojik Zaman Çizelgesi'ni inceleyin, soruları cevaplayın ve ünite sonu kronoloji kontrolünü tamamlayın.</p>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 68</span> Jeolojik Zaman Çizelgesi ve Bilgilerin Elde Edilmesi</h3>
        </div>
        <div class="grid-2">
          <div class="prose">
            <p>Bilim insanları, Dünya var olduğundan bu yana farklı doğal süreçlerin yaşandığı evrelerin bulunduğunu belirlemişler ve bu evreler için <strong>jeolojik zamanlar</strong> ifadesini kullanmışlardır.</p>
            <p>Dünya’nın milyonlarca yıldır yaşadığı oluşum süreçleri, jeolog ve paleontologların yaptıkları çalışmalardan elde edilen bulgu ve bilgiler sayesinde açıklanabilmektedir. Genel olarak arazideki yaşlı oluşumlar altta, genç yapılar ve oluşumlar üsttedir. Jeolojik zaman çizelgesi iki üst zamana ayrılmıştır: yaklaşık ilk 4 milyar yıllık süreci kapsayan <strong>Prekambriyen</strong> ve son 542 milyon yıllık üst zaman olan <strong>Fanerozoyik</strong>.</p>
          </div>
          <div class="prose">
            <p><strong>Milyonlarca Yıl Öncesiyle İlgili Bilgiler Nasıl Elde Edilir?</strong></p>
            <p>Yeryüzünün geçmişi ile ilgili en önemli bulguların başında tortul kaya tabakalarının yaşı, istiflenmesi, tabakaların uzanışındaki uyumlar ve uyumsuzluklar gelmektedir. Günümüzde kullanılan çeşitli <strong>radyometrik tarihleme yöntemleri</strong> sayesinde kayaçların yaşı hesaplanabilmektedir. Geçmiş dönemlerle ilgili önemli bulgulardan biri de tortul kaya tabakalarının içinde bulunan <strong>fosillerdir</strong>. Paleontologlar bitki ve hayvan fosillerini inceleyerek dönemin canlı yaşamı ve doğal ortamı hakkında çıkarımlar yapabilmektedir.</p>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 68 Uygulama</span> Fosilleşme Süreci</h3>
        </div>
        <p style="margin-top:0;">Aşağıdaki soruyu bir canlı türünün geçmişten günümüze fosilleşme sürecini gösteren görselden yararlanarak cevaplayınız.</p>
        ${figureHTML("assets/images/s68_fosillesme_sureci.jpg", "Fosilleşme süreci görseli", "Sayfa 68 Uygulama: Canlı Türünün Fosilleşme Süreci")}
        ${questionsHTML(["s68_uygulama_soru1"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">s. 69 Etkinlik</span> Jeolojik Zamanlar (40 dk. · Bireysel)</h3>
        </div>
        <p style="margin-top:0;"><strong>Amaç:</strong> Geçmişten günümüze meydana gelen jeolojik olayları zaman çizelgesi üzerinden yorumlayabilme. <strong>Yönerge:</strong> Aşağıda verilen jeolojik zaman çizelgesini inceleyiniz.</p>
        ${figureHTML("assets/images/s69_jeolojik_zaman_cizelgesi.jpg", "Jeolojik Zaman Çizelgesi", "Sayfa 69: Jeolojik Zaman Çizelgesi (Tam Ekran İnceleyebilirsiniz)")}

        <div class="card-title-row" style="margin-top:18px;">
          <h4 class="card-title" style="font-size:1.02rem;"><span class="badge-step">Değerlendirme</span> Süreç Sonu Soruları (s. 69)</h4>
        </div>
        <p style="margin-top:0;">Süreç sonunda aşağıdaki soruları cevaplayıp cevaplarınızı arkadaşlarınızla paylaşınız.</p>
        ${questionsHTML(["s69_degerlendirme_soru1", "s69_degerlendirme_soru2"])}
      </section>

      <section class="card">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Kontrol</span> Ünite Sonu Mini Kronoloji ve Eşleştirme</h3>
          <span class="pill pill-amber" id="m9-quiz-score">${state.miniScores.m9 !== null ? `Son Puan: ${state.miniScores.m9} / 9` : "Eşleştirme + Sıralama"}</span>
        </div>

        <h4 style="margin:0 0 10px;">A) Önemli Jeolojik Olayları Dönemleriyle Eşleştiriniz</h4>
        <div class="questions-stack" style="margin-top:0;margin-bottom:18px;">
          ${GEO_EVENT_MATCH.map((item) => {
            const val = state.m9Events[item.id] || "";
            return `
              <div class="quiz-item" data-ge="${item.id}">
                <strong style="font-size:0.9rem;">${item.event}</strong>
                <select class="select-input" data-ge-sel="${item.id}">
                  <option value="">Zaman / Dönem seçiniz...</option>
                  ${GEO_TIME_OPTIONS.map((o) => `<option value="${o}" ${val === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
                <div class="ge-fb" style="font-size:0.78rem;"></div>
              </div>
            `;
          }).join("")}
        </div>

        <h4 style="margin:0 0 10px;">B) Jeolojik Zamanları Eskiden (En Üstte) Yeniye (En Altta) Sıralayınız</h4>
        <div class="chrono-list" id="m9-chrono-list"></div>

        <div style="margin-top:14px;">
          <button type="button" class="btn btn-teal" id="m9-check-btn">✅ Kronoloji ve Eşleştirmeyi Kontrol Et</button>
        </div>
      </section>

      <section class="card" style="background:linear-gradient(135deg, #f9f6ef 0%, #eef5f6 100%);border-color:var(--accent-teal);">
        <div class="card-title-row">
          <h3 class="card-title"><span class="badge-step">Teslim</span> Çalışmayı Öğretmene Gönder</h3>
          <span class="pill pill-teal">Tamamlanma: %${pct}</span>
        </div>
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="callout" style="margin:0;background:#fff;">
            <strong>Kimlik Kartı:</strong><br>${idDone ? `✅ ${escapeHTML(state.student.adSoyad)} (${escapeHTML(state.student.sinif)})` : "⚠️ Eksik (Modül 1)"}
          </div>
          <div class="callout" style="margin:0;background:#fff;">
            <strong>Açık Uçlu Sorular:</strong><br>${qDone} / ${qTotal} soru yanıtlandı
          </div>
          <div class="callout" style="margin:0;background:#fff;">
            <strong>Sayfa 61 Haritası:</strong><br>${s61Filled} / 37 konum ${state.s61Score ? `(${state.s61Score.score} Puan)` : "(Puanlanmadı)"}
          </div>
        </div>
        <button type="button" class="btn btn-accent" id="btn-panel-submit">📤 Tüm Çalışmayı Öğretmene Gönder</button>
      </section>
    `;
  }

  // ---------- Bind Common & Module-Specific Logic ----------
  function bindCommonInteractions(root) {
    root.querySelectorAll("textarea[data-qid]").forEach((ta) => {
      ta.addEventListener("input", () => {
        const qid = ta.dataset.qid;
        state.answers[qid] = ta.value;
        const box = ta.closest(".question-box");
        const st = box ? box.querySelector(".q-status") : null;
        const ok = ta.value.trim().length > 0;
        if (box) box.classList.toggle("is-answered", ok);
        if (st) st.textContent = ok ? "✅ Yanıtlandı" : "Boş";
        saveState();
      });
    });

    root.querySelectorAll("[data-tabs-scope]").forEach((scope) => {
      const pills = scope.querySelectorAll(".tab-pill");
      const panels = scope.querySelectorAll(".tab-panel");
      pills.forEach((p) => {
        p.addEventListener("click", () => {
          const target = p.dataset.tab;
          pills.forEach((b) => b.classList.toggle("active", b === p));
          panels.forEach((pl) => pl.classList.toggle("active", pl.dataset.panel === target));
        });
      });
    });

    root.querySelectorAll("[data-nav-mod]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.navMod));
    });

    root.querySelectorAll("img.zoomable-img").forEach((img) => {
      img.addEventListener("click", () => {
        if (window.GeoCalibration && window.GeoCalibration.isActive()) return;
        openLightbox(img.getAttribute("src"), img.dataset.caption || img.alt);
      });
    });

    root.querySelectorAll(".zoom-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.dataset.zoomSrc || btn.dataset.zoomTarget;
        const cap = btn.dataset.zoomCaption || "Görsel İnceleme";
        if (src) openLightbox(src, cap);
      });
    });

    const bottomSubmit = root.querySelector("#btn-bottom-submit");
    if (bottomSubmit) bottomSubmit.addEventListener("click", openSubmitModal);
    const panelSubmit = root.querySelector("#btn-panel-submit");
    if (panelSubmit) panelSubmit.addEventListener("click", openSubmitModal);
  }

  function mountModuleSpecifics(modId, root) {
    if (modId === "m1") {
      const bindField = (elId, key) => {
        const el = root.querySelector(elId);
        if (!el) return;
        el.addEventListener("input", () => {
          state.student[key] = el.value;
          saveState();
        });
      };
      bindField("#st-name", "adSoyad");
      bindField("#st-class", "sinif");
      bindField("#st-no", "okulNo");

      const updateFcCounter = () => {
        const cnt = Object.values(state.learnedConcepts).filter(Boolean).length;
        const badge = root.querySelector("#fc-counter");
        if (badge) badge.textContent = `${cnt} / 17 Öğrenildi`;
      };

      root.querySelectorAll(".flashcard").forEach((card) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest(".fc-learn-btn")) return;
          card.classList.toggle("flipped");
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            card.classList.toggle("flipped");
          }
        });
      });

      root.querySelectorAll(".fc-learn-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.dataset.learn;
          state.learnedConcepts[id] = !state.learnedConcepts[id];
          const card = btn.closest(".flashcard");
          const isL = state.learnedConcepts[id];
          card.classList.toggle("learned", isL);
          btn.textContent = isL ? "✅ Öğrendim" : "Öğrendim İşaretle";
          const hint = card.querySelector(".fc-hint");
          if (hint) hint.textContent = isL ? "✅ Öğrenildi · Çevirmek için tıkla" : "Tanımı görmek için tıkla ↻";
          updateFcCounter();
          saveState();
        });
      });

      const flipAll = root.querySelector("#fc-flip-all");
      if (flipAll) {
        let allFlipped = false;
        flipAll.addEventListener("click", () => {
          allFlipped = !allFlipped;
          root.querySelectorAll(".flashcard").forEach((c) => c.classList.toggle("flipped", allFlipped));
        });
      }
    }

    if (modId === "m2") {
      const detailBar = root.querySelector("#earth-hotspot-detail");
      root.querySelectorAll(".hotspot-pin").forEach((pin) => {
        pin.addEventListener("click", (e) => {
          e.stopPropagation();
          const h = EARTH_HOTSPOTS.find((item) => item.id === pin.dataset.hotspot);
          if (!h) return;
          root.querySelectorAll(".hotspot-pin").forEach((p) => p.classList.remove("active"));
          pin.classList.add("active");
          if (detailBar) {
            detailBar.innerHTML = `<strong>${h.num}. ${h.title}:</strong> ${h.text}`;
          }
        });
      });
    }

    if (modId === "m3") {
      root.querySelectorAll("[data-pq-sel]").forEach((sel) => {
        sel.addEventListener("change", () => {
          state.m3Quiz[sel.dataset.pqSel] = sel.value;
          saveState();
        });
      });
      const checkBtn = root.querySelector("#m3-quiz-check");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          let score = 0;
          PLATE_QUIZ.forEach((q) => {
            const box = root.querySelector(`[data-pq="${q.id}"]`);
            const sel = root.querySelector(`[data-pq-sel="${q.id}"]`);
            const fb = box.querySelector(".pq-fb");
            box.classList.remove("ok", "bad");
            if (sel.value === q.answer) {
              score++;
              box.classList.add("ok");
              fb.innerHTML = `<span style="color:var(--accent-sage);font-weight:700;">✅ Doğru!</span> ${q.explain}`;
            } else {
              box.classList.add("bad");
              fb.innerHTML = `<span style="color:#dc2626;font-weight:700;">❌ İpucu:</span> ${q.explain}`;
            }
          });
          state.miniScores.m3 = score;
          root.querySelector("#m3-quiz-score").textContent = `Puan: ${score} / 6`;
          saveState();
          showToast(`Levha hareketleri alıştırması: ${score}/6 doğru`, score >= 5 ? "success" : "default");
        });
      }
    }

    if (modId === "m4") {
      const host = root.querySelector("#canvas-board-host");
      if (host && window.GeoCanvas) {
        window.GeoCanvas.mount(host, state.canvasDrawing, (dataUrl) => {
          state.canvasDrawing = dataUrl;
          saveState();
        });
      }
    }

    if (modId === "m5") {
      root.querySelectorAll("[data-vq-sel]").forEach((sel) => {
        sel.addEventListener("change", () => {
          state.m5Quiz[sel.dataset.vqSel] = sel.value;
          saveState();
        });
      });
      const checkBtn = root.querySelector("#m5-quiz-check");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          let score = 0;
          VOLCANO_LANDFORM_QUIZ.forEach((q) => {
            const box = root.querySelector(`[data-vq="${q.id}"]`);
            const sel = root.querySelector(`[data-vq-sel="${q.id}"]`);
            const fb = box.querySelector(".vq-fb");
            box.classList.remove("ok", "bad");
            if (sel.value === q.answer) {
              score++;
              box.classList.add("ok");
              fb.innerHTML = `<span style="color:var(--accent-sage);font-weight:700;">✅ Doğru</span>`;
            } else {
              box.classList.add("bad");
              fb.innerHTML = `<span style="color:#dc2626;font-weight:700;">❌ Yanlış</span> (Doğrusu: ${q.answer})`;
            }
          });
          state.miniScores.m5 = score;
          root.querySelector("#m5-quiz-score").textContent = `Puan: ${score} / 8`;
          saveState();
          showToast(`Yer şekilleri eşleştirmesi: ${score}/8 doğru`, score >= 6 ? "success" : "default");
        });
      }
    }

    if (modId === "m6") {
      const host = root.querySelector("#turkey-map-host");
      if (host && window.GeoTurkeyMap) {
        window.GeoTurkeyMap.mount(host, state, () => saveState());
      }
    }

    if (modId === "m8") {
      const sideView = root.querySelector("#s67-side-view");
      const overView = root.querySelector("#s67-overlay-view");
      const btnSide = root.querySelector("#btn-s67-side");
      const btnOver = root.querySelector("#btn-s67-overlay");
      const slider = root.querySelector("#s67-opacity-slider");
      const opLabel = root.querySelector("#s67-opacity-label");
      const topImg = root.querySelector("#s67-overlay-top");

      if (btnSide && btnOver) {
        btnSide.addEventListener("click", () => {
          sideView.style.display = "block";
          overView.style.display = "none";
          btnSide.className = "btn btn-sm btn-primary";
          btnOver.className = "btn btn-sm btn-outline";
        });
        btnOver.addEventListener("click", () => {
          sideView.style.display = "none";
          overView.style.display = "block";
          btnOver.className = "btn btn-sm btn-teal";
          btnSide.className = "btn btn-sm btn-outline";
        });
      }

      const setOpacity = (val) => {
        const v = Math.max(0, Math.min(100, Number(val)));
        if (slider) slider.value = v;
        if (opLabel) opLabel.textContent = `%${v}`;
        if (topImg) topImg.style.opacity = (v / 100).toFixed(2);
      };

      if (slider) slider.addEventListener("input", () => setOpacity(slider.value));
      root.querySelectorAll("[data-op]").forEach((b) => {
        b.addEventListener("click", () => setOpacity(b.dataset.op));
      });
    }

    if (modId === "m9") {
      root.querySelectorAll("[data-ge-sel]").forEach((sel) => {
        sel.addEventListener("change", () => {
          state.m9Events[sel.dataset.geSel] = sel.value;
          saveState();
        });
      });

      const chronoList = root.querySelector("#m9-chrono-list");
      const renderChrono = () => {
        chronoList.innerHTML = state.m9Order
          .map((id, idx) => {
            const era = GEO_ERAS_CORRECT.find((e) => e.id === id);
            return `
              <div class="chrono-card" data-era="${id}">
                <div>
                  <strong>${idx + 1}. ${era.name.split(" (")[0]}</strong>
                  <div style="font-size:0.8rem;color:var(--text-muted);">${era.sub}</div>
                </div>
                <div class="chrono-btns">
                  <button type="button" class="btn btn-sm btn-outline" data-move="up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""}>↑ Yukarı</button>
                  <button type="button" class="btn btn-sm btn-outline" data-move="down" data-idx="${idx}" ${idx === state.m9Order.length - 1 ? "disabled" : ""}>↓ Aşağı</button>
                </div>
              </div>
            `;
          })
          .join("");

        chronoList.querySelectorAll("[data-move]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.idx);
            const dir = btn.dataset.move === "up" ? -1 : 1;
            const target = idx + dir;
            if (target < 0 || target >= state.m9Order.length) return;
            const copy = [...state.m9Order];
            [copy[idx], copy[target]] = [copy[target], copy[idx]];
            state.m9Order = copy;
            saveState();
            renderChrono();
          });
        });
      };
      renderChrono();

      const checkBtn = root.querySelector("#m9-check-btn");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          let score = 0;
          GEO_EVENT_MATCH.forEach((item) => {
            const box = root.querySelector(`[data-ge="${item.id}"]`);
            const sel = root.querySelector(`[data-ge-sel="${item.id}"]`);
            const fb = box.querySelector(".ge-fb");
            box.classList.remove("ok", "bad");
            if (sel.value === item.answer) {
              score++;
              box.classList.add("ok");
              fb.innerHTML = `<span style="color:var(--accent-sage);font-weight:700;">✅ Doğru</span>`;
            } else {
              box.classList.add("bad");
              fb.innerHTML = `<span style="color:#dc2626;font-weight:700;">❌ Yanlış</span> (Doğrusu: ${item.answer})`;
            }
          });

          const correctIds = GEO_ERAS_CORRECT.map((e) => e.id);
          chronoList.querySelectorAll(".chrono-card").forEach((card, i) => {
            card.style.borderColor = card.dataset.era === correctIds[i] ? "var(--accent-sage)" : "#dc2626";
            card.style.background = card.dataset.era === correctIds[i] ? "var(--accent-sage-soft)" : "#fef2f2";
            if (card.dataset.era === correctIds[i]) score++;
          });

          state.miniScores.m9 = score;
          root.querySelector("#m9-quiz-score").textContent = `Puan: ${score} / 9`;
          saveState();
          showToast(`Jeolojik zamanlar kontrolü: ${score}/9 doğru`, score >= 7 ? "success" : "default");
        });
      }
    }
  }

  // ---------- Lightbox / Zoom Modal ----------
  let lbScale = 1, lbX = 0, lbY = 0, lbDragging = false, lbStartX = 0, lbStartY = 0;

  function applyLbTransform() {
    const img = document.getElementById("lightbox-img");
    const lbl = document.getElementById("lb-zoom-label");
    if (img) img.style.transform = `translate(${lbX}px, ${lbY}px) scale(${lbScale})`;
    if (lbl) lbl.textContent = `${Math.round(lbScale * 100)}%`;
  }

  function openLightbox(src, caption) {
    const modal = document.getElementById("lightbox-modal");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!modal || !img) return;
    lbScale = 1;
    lbX = 0;
    lbY = 0;
    img.src = src;
    img.alt = caption || "";
    if (cap) cap.textContent = caption || "Görsel İnceleme";
    applyLbTransform();
    modal.hidden = false;
  }

  function closeLightbox() {
    const modal = document.getElementById("lightbox-modal");
    if (modal) modal.hidden = true;
  }

  function initLightbox() {
    const modal = document.getElementById("lightbox-modal");
    const vp = document.getElementById("lightbox-viewport");
    if (!modal || !vp) return;

    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-zoom-in").addEventListener("click", () => {
      lbScale = Math.min(4, lbScale + 0.35);
      applyLbTransform();
    });
    document.getElementById("lb-zoom-out").addEventListener("click", () => {
      lbScale = Math.max(0.6, lbScale - 0.35);
      if (lbScale <= 1) { lbX = 0; lbY = 0; }
      applyLbTransform();
    });
    document.getElementById("lb-zoom-reset").addEventListener("click", () => {
      lbScale = 1; lbX = 0; lbY = 0;
      applyLbTransform();
    });

    vp.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.2 : -0.2;
      lbScale = Math.max(0.6, Math.min(4, lbScale + delta));
      if (lbScale <= 1) { lbX = 0; lbY = 0; }
      applyLbTransform();
    }, { passive: false });

    vp.addEventListener("pointerdown", (e) => {
      if (lbScale <= 1) return;
      lbDragging = true;
      lbStartX = e.clientX - lbX;
      lbStartY = e.clientY - lbY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!lbDragging) return;
      lbX = e.clientX - lbStartX;
      lbY = e.clientY - lbStartY;
      applyLbTransform();
    });
    window.addEventListener("pointerup", () => { lbDragging = false; });

    modal.addEventListener("click", (e) => {
      if (e.target === vp) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeLightbox();
    });
  }

  // ---------- Google Sheets Submission ----------
  function buildSubmissionPayload() {
    const { pct } = calcCompletion();
    const s61 = state.s61Score || computeS61LiveScore();

    const s61Summary = [
      "Orojenik: " + TURKEY_PINS.orojenik.map((p) => `${p.n}=${(state.s61Answers.orojenik || {})[p.n] || "-"}`).join(", "),
      "Volkanik: " + TURKEY_PINS.volkanik.map((p) => `${p.n}=${(state.s61Answers.volkanik || {})[p.n] || "-"}`).join(", "),
      "Ova: " + TURKEY_PINS.ova.map((p) => `${p.n}=${(state.s61Answers.ova || {})[p.n] || "-"}`).join(", ")
    ].join(" | ");

    const payload = {
      tarihSaat: new Date().toLocaleString("tr-TR"),
      adSoyad: state.student.adSoyad.trim(),
      sinif: state.student.sinif.trim(),
      okulNo: state.student.okulNo.trim(),
      tamamlamaYuzdesi: pct,
      s61Dogru: s61.correct,
      s61Yanlis: s61.wrong,
      s61Bos: s61.empty,
      s61Puan: s61.score,
      s61Ozet: s61Summary,
      modul3PukistirmeSkor: state.miniScores.m3 !== null ? `${state.miniScores.m3}/6` : "Yapılmadı",
      modul5EslestirmeSkor: state.miniScores.m5 !== null ? `${state.miniScores.m5}/8` : "Yapılmadı",
      modul9KronolojiSkor: state.miniScores.m9 !== null ? `${state.miniScores.m9}/9` : "Yapılmadı",
      canvasCizimYapildi: state.canvasDrawing ? "Evet" : "Hayır"
    };

    OPEN_QUESTIONS.forEach((q) => {
      payload[q.id] = (state.answers[q.id] || "").trim();
    });
    return payload;
  }

  function computeS61LiveScore() {
    let correct = 0, wrong = 0, empty = 0;
    ["orojenik", "volkanik", "ova"].forEach((cat) => {
      TURKEY_PINS[cat].forEach((p) => {
        const v = (state.s61Answers[cat] || {})[p.n] || "";
        if (!v) empty++;
        else if (v === p.name) correct++;
        else wrong++;
      });
    });
    return { correct, wrong, empty, score: Math.round((correct / 37) * 100) };
  }

  function openSubmitModal() {
    const ad = state.student.adSoyad.trim();
    const sinif = state.student.sinif.trim();
    const no = state.student.okulNo.trim();

    if (!ad || !sinif || !no) {
      showToast("Lütfen önce Modül 1'deki Öğrenci Kimlik Kartını eksiksiz doldurunuz.", "warn");
      navigateTo("m1");
      setTimeout(() => {
        const card = document.getElementById("identity-card");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
      return;
    }

    const modal = document.getElementById("submit-modal");
    const body = document.getElementById("submit-modal-body");
    const footer = document.getElementById("submit-modal-footer");
    const payload = buildSubmissionPayload();
    const qAnswered = OPEN_QUESTIONS.filter((q) => payload[q.id].length > 0).length;

    body.innerHTML = `
      <div class="callout" style="margin-top:0;">
        <strong>Öğrenci:</strong> ${escapeHTML(payload.adSoyad)} (${escapeHTML(payload.sinif)} · No: ${escapeHTML(payload.okulNo)})<br>
        <strong>Tamamlama Yüzdesi:</strong> %${payload.tamamlamaYuzdesi}<br>
        <strong>Açık Uçlu Sorular:</strong> ${qAnswered} / ${OPEN_QUESTIONS.length} yanıtlandı<br>
        <strong>Sayfa 61 Türkiye Haritası:</strong> ${payload.s61Dogru} Doğru, ${payload.s61Yanlis} Yanlış, ${payload.s61Bos} Boş (<strong>${payload.s61Puan} / 100 Puan</strong>)
      </div>
      <div id="submit-status-area" style="margin-top:12px;font-size:0.9rem;"></div>
    `;

    footer.innerHTML = `
      <button type="button" class="btn btn-outline" id="btn-download-backup">💾 Yanıtları İndir (JSON)</button>
      <button type="button" class="btn btn-accent" id="btn-confirm-send">🚀 Öğretmene Gönder</button>
    `;

    footer.querySelector("#btn-download-backup").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tektonik-surecler-${payload.okulNo || "ogrenci"}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    footer.querySelector("#btn-confirm-send").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const stArea = document.getElementById("submit-status-area");

      if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("BURAYA_GOOGLE_APPS_SCRIPT")) {
        stArea.innerHTML = `<div class="callout callout-amber">⚠️ Öğretmen henüz <code>js/config.js</code> içine Google Apps Script Web App bağlantısını eklememiş. Yanıtlarınızı kaybetmemek için <strong>"Yanıtları İndir (JSON)"</strong> butonunu kullanabilirsiniz.</div>`;
        return;
      }

      btn.disabled = true;
      btn.textContent = "Gönderiliyor...";
      stArea.innerHTML = `<div class="callout">⏳ Yanıtlarınız Google E-Tablolar'a gönderiliyor...</div>`;

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        stArea.innerHTML = `<div class="callout" style="border-left-color:var(--accent-sage);background:var(--accent-sage-soft);">✅ <strong>Harika!</strong> Çalışmanız öğretmenin Google E-Tablolar listesine başarıyla kaydedildi.</div>`;
        btn.textContent = "✅ Gönderildi";
        showToast("Çalışmanız başarıyla gönderildi!", "success");
      } catch (err) {
        stArea.innerHTML = `<div class="callout callout-magma">❌ Gönderim sırasında bağlantı hatası oluştu (${escapeHTML(err.message)}). İnternet bağlantınızı kontrol edip tekrar deneyin veya yanıtlarınızı JSON olarak indirin.</div>`;
        btn.disabled = false;
        btn.textContent = "🔄 Tekrar Dene";
      }
    });

    modal.hidden = false;
  }

  function closeSubmitModal() {
    const modal = document.getElementById("submit-modal");
    if (modal) modal.hidden = true;
  }

  // ---------- Sidebar Toggle ----------
  function closeMobileSidebar() {
    const shell = document.getElementById("app-shell");
    if (shell) shell.classList.remove("sidebar-mobile-open");
  }

  function initShellControls() {
    const shell = document.getElementById("app-shell");
    const toggleBtn = document.getElementById("sidebar-toggle");
    const closeBtn = document.getElementById("sidebar-close-btn");
    const backdrop = document.getElementById("sidebar-backdrop");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (window.innerWidth <= 960) {
          shell.classList.toggle("sidebar-mobile-open");
        } else {
          shell.classList.toggle("sidebar-collapsed");
        }
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (window.innerWidth <= 960) closeMobileSidebar();
        else shell.classList.add("sidebar-collapsed");
      });
    }
    if (backdrop) backdrop.addEventListener("click", closeMobileSidebar);

    document.getElementById("btn-top-submit").addEventListener("click", openSubmitModal);
    document.getElementById("btn-sidebar-submit").addEventListener("click", openSubmitModal);
    document.getElementById("submit-modal-close").addEventListener("click", closeSubmitModal);
    document.getElementById("submit-modal").addEventListener("click", (e) => {
      if (e.target.id === "submit-modal") closeSubmitModal();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      if (!confirm("Tarayıcıda kayıtlı tüm cevaplarınız ve çiziminiz silinsin mi?")) return;
      localStorage.removeItem(STORAGE_KEY);
      state = DEFAULT_STATE();
      updateSidebarStudent();
      updateProgressUI();
      renderModule("m1");
      showToast("Tüm yanıtlar sıfırlandı.", "default");
    });
  }

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    initShellControls();
    initLightbox();
    if (window.GeoCalibration) window.GeoCalibration.init();
    updateSidebarStudent();
    updateProgressUI();
    renderModule(state.activeModule || "m1");
  });

  window.GeoApp = {
    showToast,
    navigateTo
  };
})();
