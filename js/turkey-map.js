// ============================================================================
// MODÜL 6 (SAYFA 61): TÜRKİYE'NİN DAĞLARI VE TEKTONİK OVALARI ETKİLEŞİMLİ HARİTA
// Hibrit: (1) Sürükle-Bırak / Dokun-Yerleştir + (2) Tıkla-Seç Açılır Liste
// Yüzdelik koordinat sistemi (left: X%, top: Y%, transform: translate(-50%, -50%))
// ============================================================================

(function () {
  const CATEGORIES = [
    { key: "orojenik", label: "Orojenik Dağlar (1–12)", short: "Orojenik Dağ", colorHex: "#c82829", emoji: "🔴" },
    { key: "volkanik", label: "Volkanik Dağlar (1–10)", short: "Volkanik Dağ", colorHex: "#6d4c9e", emoji: "🟣" },
    { key: "ova", label: "Tektonik Ovalar (1–15)", short: "Tektonik Ova", colorHex: "#0c74b8", emoji: "🔵" }
  ];

  // Deterministic alphabetical sorting for option pools so answer key order isn't given away
  function sortedNames(list) {
    return list.map((item) => item.name).sort((a, b) => a.localeCompare(b, "tr"));
  }

  function mountTurkeyMap(container, stateRef, onUpdateCallback) {
    if (!container) return;

    let activeCat = "orojenik";
    let mapFilter = "all";
    let selectedSlot = null; // { cat, n }
    let activeTapChip = null; // { cat, name } for tap-to-place accessibility
    let checkedMode = false;

    const answers = stateRef.s61Answers || { orojenik: {}, volkanik: {}, ova: {} };
    stateRef.s61Answers = answers;

    const pools = {
      orojenik: sortedNames(TURKEY_PINS.orojenik),
      volkanik: sortedNames(TURKEY_PINS.volkanik),
      ova: sortedNames(TURKEY_PINS.ova)
    };

    container.innerHTML = `
      <div class="turkey-controls-top">
        <div class="filter-pills" role="group" aria-label="Harita Pin Filtresi">
          <button type="button" class="filter-btn active" data-filter="all">Tümü (37)</button>
          <button type="button" class="filter-btn" data-filter="orojenik">🔴 Orojenik (12)</button>
          <button type="button" class="filter-btn" data-filter="volkanik">🟣 Volkanik (10)</button>
          <button type="button" class="filter-btn" data-filter="ova">🔵 Tektonik Ova (15)</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill pill-teal" id="s61-filled-count">0 / 37 Yerleştirildi</span>
          <button type="button" class="btn btn-sm btn-outline" id="s61-clear-btn">🗑️ Tümünü Temizle</button>
          <button type="button" class="btn btn-sm btn-accent" id="s61-check-btn">✅ Kontrol Et / Puanla</button>
        </div>
      </div>

      <div class="figure-card">
        <div class="calibratable-wrap" id="s61-map-wrap">
          <img src="assets/images/s61_turkiye_dag_ova_haritasi.jpg" alt="Türkiye Başlıca Orojenik Dağları, Volkanik Dağları ve Tektonik Ovaları Haritası" class="zoomable-img" data-caption="Sayfa 61: Türkiye'nin Başlıca Dağları ve Tektonik Ovaları" />
          <div id="s61-pin-layer"></div>
        </div>
        <div class="figure-caption">
          <span><strong>Harita Kullanımı:</strong> Numaralı pinin üzerine soldaki/aşağıdaki havuzdan isim sürükleyip bırakabilir veya pine tıklayıp açılan listeden seçebilirsiniz.</span>
          <button type="button" class="zoom-chip" data-zoom-target="assets/images/s61_turkiye_dag_ova_haritasi.jpg">🔍 Haritayı Büyüt</button>
        </div>
      </div>

      <div class="pin-inspector-bar" id="s61-inspector">
        <span style="color:#dbeafe;font-size:0.9rem;">👆 Haritada herhangi bir numaraya tıklayın veya havuzdan bir ismi sürükleyip numaranın üzerine bırakın.</span>
      </div>

      <div class="turkey-workspace">
        <aside class="chip-pool-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:0.95rem;color:var(--navy-900);">🏷️ İsim Havuzu</strong>
            <span style="font-size:0.75rem;color:var(--text-muted);" id="s61-pool-hint">Sürükleyin veya dokunun</span>
          </div>
          <div class="tabs-bar" style="margin:10px 0 6px;">
            ${CATEGORIES.map(
              (c, idx) => `
              <button type="button" class="tab-pill ${idx === 0 ? "active" : ""}" data-pool-cat="${c.key}" style="padding:6px 10px;font-size:0.78rem;">
                ${c.emoji} ${c.short}
              </button>
            `
            ).join("")}
          </div>
          <div class="chip-pool-list" id="s61-chip-pool"></div>
        </aside>

        <div>
          <div class="tabs-bar" style="margin-bottom:10px;">
            ${CATEGORIES.map(
              (c, idx) => `
              <button type="button" class="tab-pill ${idx === 0 ? "active" : ""}" data-list-cat="${c.key}">
                ${c.emoji} ${c.label}
              </button>
            `
            ).join("")}
          </div>
          <div class="turkey-list-grid" id="s61-slot-grid"></div>
        </div>
      </div>

      <div class="score-summary-bar" id="s61-score-bar">
        <div>
          <strong>Değerlendirme Durumu:</strong>
          <span id="s61-score-text">Henüz kontrol edilmedi. Eşleştirmelerinizi tamamlayıp "Kontrol Et / Puanla" butonuna basın.</span>
        </div>
        <span class="pill pill-amber" id="s61-score-pill">Puan: — / 100</span>
      </div>
    `;

    const pinLayer = container.querySelector("#s61-pin-layer");
    const chipPoolEl = container.querySelector("#s61-chip-pool");
    const slotGridEl = container.querySelector("#s61-slot-grid");
    const inspectorEl = container.querySelector("#s61-inspector");

    function getItem(cat, n) {
      return TURKEY_PINS[cat].find((x) => x.n === n);
    }

    function assignName(cat, n, name) {
      checkedMode = false;
      // If name is already used in another slot of this category, remove from previous slot
      if (name) {
        Object.keys(answers[cat]).forEach((k) => {
          if (Number(k) !== n && answers[cat][k] === name) {
            delete answers[cat][k];
          }
        });
        answers[cat][n] = name;
      } else {
        delete answers[cat][n];
      }
      activeTapChip = null;
      refreshAll();
      if (typeof onUpdateCallback === "function") onUpdateCallback(false);
    }

    function getUsedSet(cat) {
      return new Set(Object.values(answers[cat] || {}).filter(Boolean));
    }

    function updateCounters() {
      const totalFilled =
        Object.values(answers.orojenik).filter(Boolean).length +
        Object.values(answers.volkanik).filter(Boolean).length +
        Object.values(answers.ova).filter(Boolean).length;
      container.querySelector("#s61-filled-count").textContent = `${totalFilled} / 37 Yerleştirildi`;
    }

    function renderPins() {
      pinLayer.innerHTML = "";
      CATEGORIES.forEach((catObj) => {
        TURKEY_PINS[catObj.key].forEach((item) => {
          const val = answers[catObj.key][item.n] || "";
          const pin = document.createElement("button");
          pin.type = "button";
          pin.className = `turkey-pin ${catObj.key}`;
          pin.style.left = `${item.x}%`;
          pin.style.top = `${item.y}%`;
          pin.textContent = item.n;
          pin.title = val ? `#${item.n}: ${val}` : `${catObj.short} #${item.n}`;

          if (val) pin.classList.add("is-filled");
          if (selectedSlot && selectedSlot.cat === catObj.key && selectedSlot.n === item.n) {
            pin.classList.add("selected");
          }
          if (mapFilter !== "all" && mapFilter !== catObj.key) {
            pin.classList.add("is-dimmed");
          }
          if (checkedMode) {
            if (val === item.name) pin.classList.add("is-correct");
            else if (val) pin.classList.add("is-wrong");
          }

          // Click pin -> if a chip of matching category is tapped, assign directly; otherwise select & inspect
          pin.addEventListener("click", (e) => {
            e.stopPropagation();
            if (activeTapChip && activeTapChip.cat === catObj.key) {
              assignName(catObj.key, item.n, activeTapChip.name);
              selectedSlot = { cat: catObj.key, n: item.n };
              renderInspector();
              return;
            }
            selectedSlot = { cat: catObj.key, n: item.n };
            setActiveCategory(catObj.key);
            refreshAll();
            const row = container.querySelector(`#slot_${catObj.key}_${item.n}`);
            if (row) row.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });

          // Dropzone handlers on pin
          pin.addEventListener("dragover", (e) => {
            const dragCat = e.dataTransfer.getData("text/cat");
            if (!dragCat || dragCat === catObj.key) {
              e.preventDefault();
              pin.classList.add("drag-over");
            }
          });
          pin.addEventListener("dragleave", () => pin.classList.remove("drag-over"));
          pin.addEventListener("drop", (e) => {
            e.preventDefault();
            pin.classList.remove("drag-over");
            const droppedCat = e.dataTransfer.getData("text/cat");
            const droppedName = e.dataTransfer.getData("text/plain");
            if (droppedCat && droppedCat !== catObj.key) {
              if (window.GeoApp) window.GeoApp.showToast(`Bu etiket ${catObj.short} kategorisine ait değil.`, "warn");
              return;
            }
            if (droppedName) {
              selectedSlot = { cat: catObj.key, n: item.n };
              assignName(catObj.key, item.n, droppedName);
            }
          });

          pinLayer.appendChild(pin);
        });
      });
    }

    function renderChipPool() {
      const used = getUsedSet(activeCat);
      const names = pools[activeCat];
      chipPoolEl.innerHTML = "";
      names.forEach((name) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "drag-chip";
        chip.draggable = true;
        chip.textContent = name;
        if (used.has(name)) chip.classList.add("is-used");
        if (activeTapChip && activeTapChip.cat === activeCat && activeTapChip.name === name) {
          chip.classList.add("active-tap");
        }

        chip.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", name);
          e.dataTransfer.setData("text/cat", activeCat);
          e.dataTransfer.effectAllowed = "move";
        });

        chip.addEventListener("click", () => {
          if (selectedSlot && selectedSlot.cat === activeCat) {
            assignName(activeCat, selectedSlot.n, name);
            return;
          }
          if (activeTapChip && activeTapChip.name === name && activeTapChip.cat === activeCat) {
            activeTapChip = null;
          } else {
            activeTapChip = { cat: activeCat, name };
          }
          renderChipPool();
        });

        chipPoolEl.appendChild(chip);
      });
    }

    function renderSlotGrid() {
      const catMeta = CATEGORIES.find((c) => c.key === activeCat);
      const list = TURKEY_PINS[activeCat];
      const names = pools[activeCat];
      slotGridEl.innerHTML = "";

      list.forEach((item) => {
        const val = answers[activeCat][item.n] || "";
        const row = document.createElement("div");
        row.className = "slot-row";
        row.id = `slot_${activeCat}_${item.n}`;
        if (selectedSlot && selectedSlot.cat === activeCat && selectedSlot.n === item.n) {
          row.classList.add("selected");
        }
        if (checkedMode) {
          if (val === item.name) row.classList.add("is-correct");
          else if (val) row.classList.add("is-wrong");
        }

        const statusHtml = checkedMode
          ? val === item.name
            ? `<span style="color:var(--accent-sage);font-size:0.78rem;">✅ Doğru</span>`
            : `<span style="color:#dc2626;font-size:0.76rem;">❌ ${val ? "Tekrar dene" : "Boş"}</span>`
          : val
          ? `<button type="button" class="slot-clear-btn" title="Seçimi Kaldır">✕</button>`
          : `<span style="color:var(--text-muted);font-size:0.74rem;">Seçiniz / Bırakınız</span>`;

        row.innerHTML = `
          <div class="slot-row-head">
            <span><span class="slot-badge ${activeCat}">${item.n}</span> ${catMeta.short} #${item.n}</span>
            ${statusHtml}
          </div>
          <select class="select-input" aria-label="${catMeta.short} ${item.n}">
            <option value="">— Listeden seçiniz —</option>
            ${names.map((nm) => `<option value="${nm}" ${val === nm ? "selected" : ""}>${nm}</option>`).join("")}
          </select>
        `;

        const sel = row.querySelector("select");
        sel.addEventListener("change", () => {
          selectedSlot = { cat: activeCat, n: item.n };
          assignName(activeCat, item.n, sel.value);
        });

        const clearBtn = row.querySelector(".slot-clear-btn");
        if (clearBtn) {
          clearBtn.addEventListener("click", () => assignName(activeCat, item.n, ""));
        }

        row.addEventListener("click", (e) => {
          if (e.target.tagName === "SELECT" || e.target.tagName === "BUTTON") return;
          if (activeTapChip && activeTapChip.cat === activeCat) {
            assignName(activeCat, item.n, activeTapChip.name);
            return;
          }
          selectedSlot = { cat: activeCat, n: item.n };
          refreshAll();
        });

        row.addEventListener("dragover", (e) => {
          const dragCat = e.dataTransfer.getData("text/cat");
          if (!dragCat || dragCat === activeCat) {
            e.preventDefault();
            row.classList.add("drag-over");
          }
        });
        row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
        row.addEventListener("drop", (e) => {
          e.preventDefault();
          row.classList.remove("drag-over");
          const droppedCat = e.dataTransfer.getData("text/cat");
          const droppedName = e.dataTransfer.getData("text/plain");
          if (droppedCat && droppedCat !== activeCat) return;
          if (droppedName) {
            selectedSlot = { cat: activeCat, n: item.n };
            assignName(activeCat, item.n, droppedName);
          }
        });

        slotGridEl.appendChild(row);
      });
    }

    function renderInspector() {
      if (!selectedSlot) {
        inspectorEl.innerHTML = `<span style="color:#dbeafe;font-size:0.9rem;">👆 Haritada bir numaraya tıklayın veya havuzdan bir ismi sürükleyip numaranın üzerine bırakın.</span>`;
        return;
      }
      const item = getItem(selectedSlot.cat, selectedSlot.n);
      const catObj = CATEGORIES.find((c) => c.key === selectedSlot.cat);
      const val = answers[selectedSlot.cat][selectedSlot.n] || "";
      const names = pools[selectedSlot.cat];

      inspectorEl.innerHTML = `
        <div style="flex:1;min-width:220px;">
          <strong style="color:#fde047;">${catObj.emoji} Seçili Nokta: ${catObj.short} #${item.n}</strong>
          <div style="font-size:0.84rem;color:#cbd5e1;margin-top:2px;">💡 İpucu: ${item.hint}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <select id="s61-quick-select" aria-label="Hızlı Seçim">
            <option value="">— Seçim yapınız —</option>
            ${names.map((nm) => `<option value="${nm}" ${val === nm ? "selected" : ""}>${nm}</option>`).join("")}
          </select>
          ${val ? `<button type="button" class="btn btn-sm btn-ghost-light" id="s61-quick-clear">Temizle</button>` : ""}
        </div>
      `;

      const qs = inspectorEl.querySelector("#s61-quick-select");
      qs.addEventListener("change", () => assignName(selectedSlot.cat, selectedSlot.n, qs.value));
      const qc = inspectorEl.querySelector("#s61-quick-clear");
      if (qc) qc.addEventListener("click", () => assignName(selectedSlot.cat, selectedSlot.n, ""));
    }

    function setActiveCategory(catKey) {
      activeCat = catKey;
      if (activeTapChip && activeTapChip.cat !== catKey) activeTapChip = null;
      container.querySelectorAll("[data-pool-cat]").forEach((b) => b.classList.toggle("active", b.dataset.poolCat === catKey));
      container.querySelectorAll("[data-list-cat]").forEach((b) => b.classList.toggle("active", b.dataset.listCat === catKey));
    }

    function refreshAll() {
      renderPins();
      renderChipPool();
      renderSlotGrid();
      renderInspector();
      updateCounters();
    }

    function gradeAll(silent = false) {
      let correct = 0, wrong = 0, empty = 0;
      const total = 37;
      CATEGORIES.forEach((c) => {
        TURKEY_PINS[c.key].forEach((item) => {
          const val = answers[c.key][item.n] || "";
          if (!val) empty++;
          else if (val === item.name) correct++;
          else wrong++;
        });
      });
      const score = Math.round((correct / total) * 100);
      stateRef.s61Score = { correct, wrong, empty, total, score, checked: true };
      checkedMode = true;
      refreshAll();

      const scoreText = container.querySelector("#s61-score-text");
      const scorePill = container.querySelector("#s61-score-pill");
      scoreText.innerHTML = `<span style="color:var(--accent-sage);font-weight:700;">✅ ${correct} Doğru</span> · <span style="color:#dc2626;font-weight:700;">❌ ${wrong} Yanlış</span> · <span style="color:var(--text-muted);font-weight:700;">⬜ ${empty} Boş</span>`;
      scorePill.textContent = `Puan: ${score} / 100`;

      if (typeof onUpdateCallback === "function") onUpdateCallback(true);
      if (!silent && window.GeoApp) {
        window.GeoApp.showToast(`Harita Kontrolü: ${correct}/37 Doğru (${score} Puan)`, score >= 70 ? "success" : "default");
      }
    }

    // Event bindings
    container.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mapFilter = btn.dataset.filter;
        container.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (mapFilter !== "all") setActiveCategory(mapFilter);
        refreshAll();
      });
    });

    container.querySelectorAll("[data-pool-cat], [data-list-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.poolCat || btn.dataset.listCat;
        setActiveCategory(cat);
        refreshAll();
      });
    });

    container.querySelector("#s61-check-btn").addEventListener("click", () => gradeAll(false));

    container.querySelector("#s61-clear-btn").addEventListener("click", () => {
      if (!confirm("Sayfa 61 haritasındaki tüm yerleştirmeler temizlensin mi?")) return;
      answers.orojenik = {};
      answers.volkanik = {};
      answers.ova = {};
      checkedMode = false;
      selectedSlot = null;
      stateRef.s61Score = null;
      container.querySelector("#s61-score-text").textContent = "Harita temizlendi.";
      container.querySelector("#s61-score-pill").textContent = "Puan: — / 100";
      refreshAll();
      if (typeof onUpdateCallback === "function") onUpdateCallback(false);
    });

    // If previously graded, restore score display
    if (stateRef.s61Score && stateRef.s61Score.checked) {
      gradeAll(true);
    } else {
      refreshAll();
    }
  }

  window.GeoTurkeyMap = {
    mount: mountTurkeyMap
  };
})();
