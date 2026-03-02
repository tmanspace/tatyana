"use strict";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function clampMin0(n) {
  return n < 0 ? 0 : n;
}

function updateTimer(targetMs) {
  const nowMs = Date.now();
  let diffMs = targetMs - nowMs;

  diffMs = clampMin0(diffMs);

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  const dEl = document.getElementById("tDays");
  const hEl = document.getElementById("tHours");
  const mEl = document.getElementById("tMins");
  const sEl = document.getElementById("tSecs");

  if (dEl) dEl.textContent = String(days);
  if (hEl) hEl.textContent = pad2(hours);
  if (mEl) mEl.textContent = pad2(mins);
  if (sEl) sEl.textContent = pad2(secs);
}

function setupParallax() {
  const bg = document.getElementById("heroBg");
  if (!bg) return;

  const onScroll = () => {
    const y = window.scrollY;
    const shift = Math.min(80, y * 0.18);
    bg.style.transform = `translateY(${shift}px) scale(1.08)`;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function setupOrientationOverlay() {
  const overlay = document.getElementById("rotateOverlay");
  if (!overlay) return;

  const apply = () => {
    const isLandscape = window.matchMedia("(orientation: landscape)").matches;
    overlay.setAttribute("aria-hidden", isLandscape ? "false" : "true");
  };

  window.addEventListener("orientationchange", apply);
  window.addEventListener("resize", apply);
  apply();
}

function setupRsvpSubmit() {
  const form = document.getElementById("rsvpForm");
  const status = document.getElementById("formStatus");
  const btn = form ? form.querySelector('button[type="submit"]') : null;

  if (!form || !status || !btn) return;

  // Дедлайн: до 5 марта 2026 включительно (UTC+03:00)
  const deadlineMs = new Date("2026-03-05T23:59:59+03:00").getTime();

  const applyDeadlineState = () => {
    const nowMs = Date.now();
    if (nowMs > deadlineMs) {
      btn.disabled = true;
      btn.style.opacity = "0.6";
      status.textContent = "Анкета закрыта: ответы принимались до 5 марта.";
      return false;
    }
    return true;
  };

  applyDeadlineState();

  // !!! ВСТАВЬ СВОЙ ENDPOINT !!!
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/ВСТАВЬ_СВОЙ_ID";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!applyDeadlineState()) return;

    status.textContent = "Отправляю…";
    btn.disabled = true;

    try {
      const formData = new FormData(form);

      const resp = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: formData,
        headers: {
          "Accept": "application/json"
        }
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      status.textContent = "Готово ✅ Спасибо! Ответ записан.";
      form.reset();
    } catch (err) {
      status.textContent = "Не получилось отправить 😕 Попробуйте ещё раз или напишите организатору.";
    } finally {
      btn.disabled = false;
    }
  });
}