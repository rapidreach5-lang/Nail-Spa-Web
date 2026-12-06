(function () {
  const PHONE_RAW = "306988978763"; // International format without + for WhatsApp
  const PHONE_SMS = "+306988978763";

  // Schedule in minutes from midnight (Europe/Athens local time)
  // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const SCHEDULE = {
    0: null, // Κυριακή: Κλειστά
    1: { open: 9 * 60, close: 21 * 60, label: "21:00" }, // Δευτέρα
    2: { open: 9 * 60, close: 21 * 60, label: "21:00" }, // Τρίτη
    3: { open: 9 * 60, close: 20 * 60, label: "20:00" }, // Τετάρτη
    4: { open: 9 * 60, close: 21 * 60, label: "21:00" }, // Πέμπτη
    5: { open: 9 * 60, close: 20 * 60, label: "20:00" }, // Παρασκευή
    6: { open: 9 * 60, close: 15 * 60, label: "15:00" }  // Σάββατο
  };

  function getAthensNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Athens",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(now);

    const map = {};
    for (const part of parts) {
      map[part.type] = part.value;
    }

    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = dayMap[map.weekday];
    const hour = parseInt(map.hour, 10) % 24;
    const minute = parseInt(map.minute, 10);

    return { day, currentMinutes: hour * 60 + minute };
  }

  function updateStatus() {
    const badge = document.getElementById("status-badge");
    const text = document.getElementById("status-text");
    if (!badge || !text) return;

    const { day, currentMinutes } = getAthensNow();
    const todayHours = SCHEDULE[day];

    document.querySelectorAll(".hours-list li").forEach((li) => {
      li.classList.toggle("today", Number(li.dataset.day) === day);
    });

    if (todayHours && currentMinutes >= todayHours.open && currentMinutes < todayHours.close) {
      badge.classList.remove("is-closed");
      badge.classList.add("is-open");
      text.textContent = `Ανοιχτά τώρα • Κλείνει στις ${todayHours.label}`;
    } else {
      badge.classList.remove("is-open");
      badge.classList.add("is-closed");
      if (todayHours && currentMinutes < todayHours.open) {
        text.textContent = "Κλειστά τώρα • Ανοίγει στις 09:00";
      } else {
        text.textContent = "Κλειστά τώρα";
      }
    }
  }

  // Booking drawer & message generator
  const modal = document.getElementById("booking-modal");
  const openBtns = [
    document.getElementById("open-booking-btn"),
    document.getElementById("sticky-book-btn")
  ].filter(Boolean);
  const closeBtn = document.getElementById("close-booking-btn");
  const serviceSelect = document.getElementById("service-select");
  const timeInput = document.getElementById("preferred-time");
  const nameInput = document.getElementById("client-name");
  const waBtn = document.getElementById("send-whatsapp-btn");
  const smsBtn = document.getElementById("send-sms-btn");

  function buildBookingMessage() {
    const service = serviceSelect ? serviceSelect.value : "Ραντεβού";
    const time = timeInput && timeInput.value.trim() ? timeInput.value.trim() : "όποτε έχετε διαθεσιμότητα";
    const clientName = nameInput && nameInput.value.trim() ? ` (${nameInput.value.trim()})` : "";
    return `Καλησπέρα${clientName}, θα ήθελα να κλείσω ραντεβού για: ${service} — ${time}.`;
  }

  function updateBookingLinks() {
    const encoded = encodeURIComponent(buildBookingMessage());
    if (waBtn) {
      waBtn.href = `https://wa.me/${PHONE_RAW}?text=${encoded}`;
    }
    if (smsBtn) {
      smsBtn.href = `sms:${PHONE_SMS}?body=${encoded}`;
    }
  }

  function openModal() {
    updateBookingLinks();
    if (modal) {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
    }
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    }
  }

  openBtns.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  [serviceSelect, timeInput, nameInput].forEach((el) => {
    if (el) el.addEventListener("input", updateBookingLinks);
  });

  updateStatus();
  updateBookingLinks();
  setInterval(updateStatus, 60000);
})();