// ============================================================================
// ÖĞRETMEN KOORDİNAT KALİBRASYON MODU (Ctrl+Shift+K)
// Görseller üzerinde tıklanan noktanın normalize yüzdelik (%) konumunu verir.
// ============================================================================

(function () {
  let active = false;
  let lastCrosshair = null;

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  }

  function fallbackCopy(txt) {
    const ta = document.createElement("textarea");
    ta.value = txt;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
  }

  function setCalibrationMode(next) {
    active = !!next;
    document.body.classList.toggle("calibration-mode", active);
    const hud = document.getElementById("calibration-hud");
    if (hud) hud.hidden = !active;
    if (!active && lastCrosshair) {
      lastCrosshair.remove();
      lastCrosshair = null;
    }
    if (window.GeoApp && typeof window.GeoApp.showToast === "function") {
      window.GeoApp.showToast(
        active
          ? "Kalibrasyon Modu Açıldı: Görsel üzerinde herhangi bir noktaya tıklayın."
          : "Kalibrasyon Modu Kapatıldı.",
        active ? "warn" : "default"
      );
    }
  }

  function initCalibration() {
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "K" || e.key === "k")) {
        e.preventDefault();
        setCalibrationMode(!active);
      }
    });

    const exitBtn = document.getElementById("cal-exit-btn");
    if (exitBtn) {
      exitBtn.addEventListener("click", () => setCalibrationMode(false));
    }

    // Capture phase so calibration intercepts image clicks before Lightbox opens
    document.addEventListener(
      "click",
      (e) => {
        if (!active) return;
        const wrap = e.target.closest(".calibratable-wrap");
        if (!wrap) return;

        e.preventDefault();
        e.stopPropagation();

        const rect = wrap.getBoundingClientRect();
        const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
        const coordText = `left: ${xPct.toFixed(2)}%, top: ${yPct.toFixed(2)}%`;

        if (lastCrosshair) lastCrosshair.remove();
        const dot = document.createElement("span");
        dot.className = "cal-crosshair";
        dot.style.left = `${xPct.toFixed(2)}%`;
        dot.style.top = `${yPct.toFixed(2)}%`;
        wrap.appendChild(dot);
        lastCrosshair = dot;

        const img = wrap.querySelector("img");
        const srcName = img ? img.getAttribute("src").split("/").pop() : "görsel";
        const readout = document.getElementById("cal-readout");
        if (readout) {
          readout.innerHTML = `<strong>${srcName}</strong><br>${coordText} <span style="color:#86efac;">(Panoya kopyalandı!)</span>`;
        }
        copyText(coordText);
      },
      true
    );
  }

  window.GeoCalibration = {
    init: initCalibration,
    isActive: () => active
  };
})();
