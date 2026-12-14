// ============================================================================
// MODÜL 4 - ADIM 4: "10 MİLYON YIL SONRA DÜNYA" HTML5 CANVAS ÇİZİM ALANI
// ============================================================================

(function () {
  const SWATCHES = [
    { name: "Okyanus Mavisi", color: "#2563eb" },
    { name: "Kara Sarısı / Toprak", color: "#ca8a04" },
    { name: "Orman Yeşili", color: "#15803d" },
    { name: "Dağ Kahverengisi", color: "#7c2d12" },
    { name: "Fay / Volkan Kırmızısı", color: "#dc2626" },
    { name: "Kurşun Siyah", color: "#1e293b" },
    { name: "Kutup Beyazı", color: "#ffffff" },
    { name: "Sığ Deniz Turkuazı", color: "#06b6d4" }
  ];

  function mountDrawingBoard(container, savedDataUrl, onSaveCallback) {
    if (!container) return;

    let currentColor = SWATCHES[1].color;
    let brushSize = 5;
    let isEraser = false;
    let isDrawing = false;
    let showGuides = true;
    const history = [];
    const MAX_HISTORY = 25;

    container.innerHTML = `
      <div class="canvas-wrapper">
        <div class="canvas-toolbar">
          <div class="color-swatches" role="group" aria-label="Renk Paleti">
            ${SWATCHES.map(
              (s, i) => `
              <button type="button" class="swatch-btn ${i === 1 ? "active" : ""}" data-color="${s.color}" title="${s.name}" style="background:${s.color};"></button>
            `
            ).join("")}
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;font-weight:700;">
            Kalınlık:
            <input type="range" id="cv-size" min="2" max="24" value="5" style="width:82px;" />
            <span id="cv-size-val">5px</span>
          </label>
          <button type="button" class="btn btn-sm btn-ghost-light" id="cv-eraser">🧽 Silgi</button>
          <button type="button" class="btn btn-sm btn-ghost-light" id="cv-guides">🌐 Dünya Rehberi: Açık</button>
          <button type="button" class="btn btn-sm btn-ghost-light" id="cv-undo">↩️ Geri Al</button>
          <button type="button" class="btn btn-sm btn-ghost-light" id="cv-clear">🗑️ Temizle</button>
          <button type="button" class="btn btn-sm btn-accent" id="cv-download">💾 Çizimi Kaydet (PNG)</button>
        </div>
        <div class="canvas-stage-inner">
          <canvas id="future-world-canvas" width="960" height="460"></canvas>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:0.82rem;color:var(--text-muted);">
        <span>💡 İpucu: Kıtaların yıllık ~10 cm hareketi 10 milyon yılda yaklaşık <strong>1.000 km</strong> kaymaya denk gelir (Atlas Okyanusu genişler, Kızıldeniz büyür, Akdeniz daralır).</span>
        <span id="cv-save-status">${savedDataUrl ? "✅ Çiziminiz kayıtlı" : "Henüz çizim yapılmadı"}</span>
      </div>
    `;

    const canvas = container.querySelector("#future-world-canvas");
    const ctx = canvas.getContext("2d");

    function fillBaseBackground() {
      ctx.save();
      ctx.fillStyle = "#f4f9fd";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (showGuides) {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width * 0.44, canvas.height * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Equator & Prime Meridian guides
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.06, canvas.height / 2);
        ctx.lineTo(canvas.width * 0.94, canvas.height / 2);
        ctx.moveTo(canvas.width / 2, canvas.height * 0.08);
        ctx.lineTo(canvas.width / 2, canvas.height * 0.92);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 13px sans-serif";
        ctx.fillText("Ekvator", canvas.width * 0.08, canvas.height / 2 - 6);
        ctx.fillText("10 Milyon Yıl Sonra Dünya Taslağı", 18, 26);
      }
      ctx.restore();
    }

    function pushHistory() {
      if (history.length >= MAX_HISTORY) history.shift();
      history.push(canvas.toDataURL("image/png"));
    }

    function persistCanvas(markUsed = true) {
      const url = canvas.toDataURL("image/png");
      const statusEl = container.querySelector("#cv-save-status");
      if (markUsed && statusEl) statusEl.textContent = "✅ Çiziminiz otomatik kaydedildi";
      if (typeof onSaveCallback === "function") {
        onSaveCallback(markUsed ? url : "");
      }
    }

    // Initialize canvas
    fillBaseBackground();
    if (savedDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        pushHistory();
      };
      img.src = savedDataUrl;
    } else {
      pushHistory();
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = isEraser ? "#f4f9fd" : currentColor;
      ctx.lineWidth = isEraser ? brushSize * 2.2 : brushSize;
      // Draw a dot immediately for single taps
      ctx.lineTo(p.x + 0.01, p.y + 0.01);
      ctx.stroke();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing) return;
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    function finishStroke() {
      if (!isDrawing) return;
      isDrawing = false;
      ctx.closePath();
      pushHistory();
      persistCanvas(true);
    }

    canvas.addEventListener("pointerup", finishStroke);
    canvas.addEventListener("pointercancel", finishStroke);

    // Toolbar controls
    container.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        isEraser = false;
        container.querySelector("#cv-eraser").classList.remove("btn-accent");
        container.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentColor = btn.dataset.color;
      });
    });

    const sizeSlider = container.querySelector("#cv-size");
    const sizeVal = container.querySelector("#cv-size-val");
    sizeSlider.addEventListener("input", () => {
      brushSize = Number(sizeSlider.value);
      sizeVal.textContent = `${brushSize}px`;
    });

    const eraserBtn = container.querySelector("#cv-eraser");
    eraserBtn.addEventListener("click", () => {
      isEraser = !isEraser;
      eraserBtn.classList.toggle("btn-accent", isEraser);
    });

    const guideBtn = container.querySelector("#cv-guides");
    guideBtn.addEventListener("click", () => {
      showGuides = !showGuides;
      guideBtn.textContent = showGuides ? "🌐 Dünya Rehberi: Açık" : "🌐 Dünya Rehberi: Kapalı";
      if (history.length <= 1) {
        fillBaseBackground();
        history.length = 0;
        pushHistory();
      } else if (window.GeoApp) {
        window.GeoApp.showToast("Rehber çizgisi ayarı bir sonraki temizlemede uygulanır.", "default");
      }
    });

    container.querySelector("#cv-undo").addEventListener("click", () => {
      if (history.length <= 1) return;
      history.pop();
      const prev = history[history.length - 1];
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        persistCanvas(history.length > 1);
      };
      img.src = prev;
    });

    container.querySelector("#cv-clear").addEventListener("click", () => {
      fillBaseBackground();
      history.length = 0;
      pushHistory();
      const statusEl = container.querySelector("#cv-save-status");
      if (statusEl) statusEl.textContent = "Tuval temizlendi";
      persistCanvas(false);
    });

    container.querySelector("#cv-download").addEventListener("click", () => {
      const a = document.createElement("a");
      a.download = "10-milyon-yil-sonra-dunya.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    });
  }

  window.GeoCanvas = {
    mount: mountDrawingBoard
  };
})();
