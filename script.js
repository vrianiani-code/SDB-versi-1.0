// ==========================================
// FILE JAVASCRIPT UTAMA (script.js)
// ==========================================
let selectedTime = null;

document.addEventListener("DOMContentLoaded", () => {
  initLogin();
  initLogout();
  initMobileMenu();

  if (document.getElementById("booking-form")) {
    initDashboard();
    initClock();
  }

  if (
    document.getElementById("dynamic-history-table") ||
    document.getElementById("completed-history-table")
  ) {
    initHistory();
  }

  if (document.getElementById("action-modal")) {
    initActionModal();
  }
});

// ==========================================
// LOGIN
// ==========================================
function initLogin() {
  const loginForm = document.getElementById("login-form");
  if (!loginForm) return;

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const namaNasabah = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMsg = document.getElementById("login-error");

    if (!namaNasabah || !password) {
      errorMsg.textContent = "Nama dan password harus diisi!";
      errorMsg.classList.remove("hidden");
      return;
    }

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("namaNasabah", namaNasabah);

    alert("Berhasil masuk!");
    window.location.href = "dashboard.html";
  });
}


// ==========================================
// LOGOUT
// ==========================================
function initLogout() {
  const logoutBtn = document.getElementById("logout-btn");
  const logoutMobile = document.getElementById("logout-mobile");

  function doLogout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("namaNasabah");
    window.location.href = "login.html";
  }

  if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  if (logoutMobile) logoutMobile.addEventListener("click", doLogout);
}

// ==========================================
// HAMBURGER MENU
// ==========================================
function initMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const dropdown = document.getElementById("mobile-dropdown");

  if (menuBtn && dropdown) {
    menuBtn.addEventListener("click", () => {
      dropdown.classList.toggle("hidden");
      const icon = menuBtn.querySelector(".material-symbols-outlined");
      if (icon) {
        icon.textContent = dropdown.classList.contains("hidden")
          ? "menu"
          : "close";
      }
    });
  }
}

// ==========================================
// JAM DIGITAL
// ==========================================
function initClock() {
  const timeElement = document.getElementById("current-time");
  if (!timeElement) return;

  setInterval(() => {
    const now = new Date();
    const jam = now.getHours().toString().padStart(2, "0");
    const menit = now.getMinutes().toString().padStart(2, "0");
    const detik = now.getSeconds().toString().padStart(2, "0");
    timeElement.textContent = `${jam} : ${menit} : ${detik} WIB`;
  }, 1000);
}

// ==========================================
// DASHBOARD & BOOKING
// ==========================================
function initDashboard() {
  const form = document.getElementById("booking-form");
  const buttons = document.querySelectorAll("[data-time]");
  const selectedTimeText = document.getElementById("selected-time");
  const confirmBtn = document.getElementById("confirm-booking");
  const cancelBtn = document.getElementById("cancel-booking");
  const slotCountText = document.getElementById("slot-count");
  const currentDateText = document.getElementById("current-date");
  const selectedDateText = document.getElementById("selected-date");
  const namaInput = document.getElementById("nama");
  const teleponInput = document.getElementById("telepon");
  const successModal = document.getElementById("success-modal");
  const modalTrackingId = document.getElementById("modal-tracking-id");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const typeRadios = document.querySelectorAll(
    'input[name="booking-type"]'
  );
  const preDateSection = document.getElementById("pre-date-section");
  const samedayNoteSection = document.getElementById("sameday-note-section");
  const preDateInput = document.getElementById("pre-date");

  let bookedSlots =
    JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
  let bookingHistory =
    JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];

  const hari = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const bulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const bulanSingkat = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Ags",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  const today = new Date();
  const formattedFullDate = `${
    hari[today.getDay()]
  }, ${today.getDate()} ${bulan[today.getMonth()]} ${today.getFullYear()}`;
  const formattedShortDate = `${today.getDate()} ${
    bulanSingkat[today.getMonth()]
  } ${today.getFullYear()}`;

  if (currentDateText) currentDateText.textContent = formattedFullDate;
  if (selectedDateText) selectedDateText.textContent = formattedShortDate;

  if (preDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    preDateInput.min = tomorrow.toISOString().split("T")[0];
  }

  if (preDateInput && selectedDateText) {
    preDateInput.addEventListener("change", () => {
      const val = preDateInput.value;
      if (!val) return;
      const [thn, bln, tgl] = val.split("-");
      selectedDateText.textContent = `${parseInt(tgl)} ${
        bulanSingkat[parseInt(bln) - 1]
      } ${thn}`;
    });
  }

  function isSlotPassed(time, type, selectedDate) {
    const now = new Date();
    const [jam, menit] = time.split(":").map(Number);

    if (type === "pre") {
      const target = new Date(selectedDate + "T" + time);
      return target.getTime() < now.getTime();
    }

    const target = new Date();
    target.setHours(jam, menit, 0, 0);
    return target.getTime() < now.getTime();
  }

  function refreshSlots() {
    const selectedType =
      document.querySelector('input[name="booking-type"]:checked')?.value ||
      "normal";
    const tglPre = preDateInput?.value;

    buttons.forEach((btn) => {
      const btnTime = btn.getAttribute("data-time");
      const statusTextElement = btn.querySelector(".slot-status");

      const passed = isSlotPassed(btnTime, selectedType, tglPre);
      const key = tglPre ? `${tglPre}-${btnTime}` : btnTime;
      const isBooked = bookedSlots.includes(key);

      if (passed || isBooked) {
        btn.className =
          "group relative overflow-hidden bg-neutral-200/70 p-4 rounded-xl text-left cursor-not-allowed border border-neutral-300 opacity-60 pointer-events-none";
        btn.disabled = true;
        if (statusTextElement) {
          statusTextElement.textContent = passed ? "Lewat" : "Penuh";
          statusTextElement.className =
            "slot-status text-xs mt-1 font-bold text-red-600";
        }
      } else {
        btn.className =
          "group relative overflow-hidden bg-white p-4 rounded-xl border border-neutral-200 text-left transition hover:bg-primary-container";
        btn.disabled = false;
        if (statusTextElement) {
          statusTextElement.textContent = "Tersedia";
          statusTextElement.className =
            "slot-status text-xs mt-1 font-medium text-emerald-600";
        }
      }
    });

    updateSlotCount();
  }

  function updateSlotCount() {
    if (slotCountText) {
      const available = Array.from(buttons).filter(
        (b) => !b.disabled
      ).length;
      slotCountText.textContent = available + " Slot Tersedia";
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      selectedTime = btn.getAttribute("data-time");
      if (selectedTimeText) selectedTimeText.textContent = selectedTime;

      buttons.forEach((b) => {
        if (!b.disabled) {
          b.classList.remove(
            "bg-primary-container",
            "ring-2",
            "ring-primary"
          );
        }
      });
      btn.classList.add("bg-primary-container", "ring-2", "ring-primary");
    });
  });

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (!selectedTime) {
        alert("Pilih waktu terlebih dahulu!");
        return;
      }
      if (!namaInput.value.trim() || !teleponInput.value.trim()) {
        alert("Lengkapi data terlebih dahulu!");
        return;
      }

      const teleponValue = teleponInput.value.trim();
      if (!/^[0-9]+$/.test(teleponValue)) {
        alert("Nomor telepon harus berupa angka");
        return;
      }
      if (teleponValue.length < 10 || teleponValue.length > 13) {
        alert("Nomor telepon harus 10-13 digit!");
        return;
      }
      if (!/^08[1-9][0-9]{7,10}$/.test(teleponValue)) {
        alert("Format nomor telepon salah, gunakan 08xxx...");
        return;
      }

      const selectedType =
        document.querySelector('input[name="booking-type"]:checked')?.value ||
        "normal";
      let tanggalTampilan = formattedShortDate;
      let slotKey = selectedTime;

      if (selectedType === "pre") {
        const tglTarget = preDateInput?.value;
        if (!tglTarget) {
          alert("Pilih tanggal terlebih dahulu!");
          return;
        }
        const [thn, bln, tgl] = tglTarget.split("-");
        tanggalTampilan = `${parseInt(tgl)} ${
          bulanSingkat[parseInt(bln) - 1]
        } ${thn}`;
        slotKey = `${tglTarget}-${selectedTime}`;

        if (isSlotPassed(selectedTime, "pre", tglTarget)) {
          alert("Waktu tersebut sudah lewat, pilih waktu lain!");
          return;
        }
      } else if (selectedType === "sameday") {
        const jamPilih = parseInt(selectedTime.split(":")[0]);
        if (jamPilih - new Date().getHours() < 2) {
          alert("Waktu harus minimal 2 jam dari sekarang!");
          return;
        }
        if (isSlotPassed(selectedTime, "sameday")) {
          alert("Waktu tersebut sudah lewat!");
          return;
        }
      } else {
        if (isSlotPassed(selectedTime, "normal")) {
          alert("Waktu tersebut sudah lewat!");
          return;
        }
      }

      if (!bookedSlots.includes(slotKey)) {
        bookedSlots.push(slotKey);
        localStorage.setItem(
          "runtimeBookedSlots",
          JSON.stringify(bookedSlots)
        );
      }

      const trackingId = "A-" + Math.floor(100 + Math.random() * 900);
      const statusText =
         selectedType === "pre"
            ? "Pre-Booking Terdaftar"
            : "Reservasi Hari Ini";


      const dataBaru = {
        id: trackingId,
        nama: namaInput.value.trim(),
        telepon: teleponValue,
        tanggal: tanggalTampilan,
        waktu: selectedTime,
        bookedAt: Date.now(),
        status: statusText,
        done: false,
      };

      bookingHistory.unshift(dataBaru);
      localStorage.setItem(
        "runtimeActiveBookings",
        JSON.stringify(bookingHistory)
      );

      if (successModal && modalTrackingId) {
        modalTrackingId.textContent = "#" + trackingId;
        successModal.classList.remove("hidden");
      } else {
        alert("Berhasil! ID: #" + trackingId);
        window.location.href = "history.html";
      }
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", () => {
      window.location.href = "history.html";
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      selectedTime = null;
      if (selectedTimeText) selectedTimeText.textContent = "-";
      if (selectedDateText)
        selectedDateText.textContent = formattedShortDate;
      form.reset();
      buttons.forEach((b) => {
        if (!b.disabled) {
          b.classList.remove(
            "bg-primary-container",
            "ring-2",
            "ring-primary"
          );
        }
      });
      preDateSection.classList.add("hidden");
      samedayNoteSection.classList.add("hidden");
      document.querySelector(
        'input[name="booking-type"][value="normal"]'
      ).checked = true;
      refreshSlots();
    });
  }

  typeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        // Sembunyikan dulu keduanya
        preDateSection.classList.add("hidden");
        samedayNoteSection.classList.add("hidden");

        if (radio.value === "pre") {
        // Kalau Pre-Booking → muncul pilih tanggal
            preDateSection.classList.remove("hidden");
        } else if (radio.value === "sameday") {
        // Kalau Hari Ini → muncul catatan hari ini
            samedayNoteSection.classList.remove("hidden");
        if (selectedDateText) {
            selectedDateText.textContent = formattedShortDate;
        }
        }

        refreshSlots();
    });
    });

    // Jalankan sekali saat halaman dbuka
    document.querySelector('input[name="booking-type"]:checked')?.dispatchEvent(new Event("change"));

    if (preDateInput) {
    preDateInput.addEventListener("change", refreshSlots);
    }

    refreshSlots();

    const namaNasabah = localStorage.getItem("namaNasabah");
    const welcomeEl = document.getElementById("welcome-name");
    if (welcomeEl && namaNasabah) {
    welcomeEl.textContent = namaNasabah;
    }

    const rebookData = localStorage.getItem("rebookData");
    if (rebookData) {
    const data = JSON.parse(rebookData);
    if (namaInput) namaInput.value = data.nama || "";
    if (teleponInput) teleponInput.value = data.telepon || "";
    localStorage.removeItem("rebookData");
    }

}

// ==========================================
// DATA PENYIMPANAN
// ==========================================
let preBookingData =
  JSON.parse(localStorage.getItem("preBookingList")) || [];
let canceledData =
  JSON.parse(localStorage.getItem("canceledList")) || [];
let rescheduleData =
  JSON.parse(localStorage.getItem("rescheduleList")) || [];
let failedData =
  JSON.parse(localStorage.getItem("failedList")) || [];

function saveAllData() {
  localStorage.setItem("preBookingList", JSON.stringify(preBookingData));
  localStorage.setItem("canceledList", JSON.stringify(canceledData));
  localStorage.setItem("rescheduleList", JSON.stringify(rescheduleData));
  localStorage.setItem("failedList", JSON.stringify(failedData));
}

// ==========================================
// HALAMAN HISTORY
// ==========================================
function initHistory() {
  const activeTableBody = document.getElementById(
    "dynamic-history-table"
  );
  const completedTableBody = document.getElementById(
    "completed-history-table"
  );
  const statActive = document.getElementById("stat-active-count");
  const statCompleted = document.getElementById("stat-completed-count");
  const statTotal = document.getElementById("stat-total-count");

  function renderTables() {
    const allBookings =
      JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
    const now = Date.now();

    let updatedList = [];
    allBookings.forEach((item) => {
        if (!item.done && now - item.bookedAt >= 60 * 60 * 1000) {
            failedData.push(item);
        } 
        else {
            updatedList.push(item);
        }
    });

    saveAllData();
    localStorage.setItem("runtimeActiveBookings", JSON.stringify(updatedList));

    const activeList = updatedList.filter((item) => !item.done);
    const completedList = updatedList.filter((item) => item.done);

    if (statActive) statActive.textContent = activeList.length;
    if (statCompleted)
      statCompleted.textContent = completedList.length + failedData.length;
    if (statTotal)
      statTotal.textContent = activeList.length + completedList.length + failedData.length;

    // TABEL RESERVASI AKTIF
    if (activeList.length === 0) {
      activeTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="p-8 text-center text-neutral-400 bg-white/50 italic">
            Belum ada reservasi aktif.
          </td>
        </tr>`;
    } else {
      let activeHtml = "";
      activeList.forEach((item) => {
        activeHtml += `
          <tr class="hover:bg-yellow-50/20 transition bg-white/80 text-center">
            <td class="p-4 font-bold text-yellow-700">#${item.id}</td>
            <td class="p-4 font-semibold text-neutral-800">${item.nama}</td>
            <td class="p-4 text-neutral-600 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-neutral-800">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4 flex flex-col items-center justify-center gap-2">
              <button class="done-btn text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition" data-id="${item.id}">
                Selesai
              </button>
              <div class="flex gap-2">
                <button class="reschedule-btn text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition" data-id="${item.id}">
                  Ubah Jadwal
                </button>
                <button class="cancel-btn text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-700 font-semibold hover:bg-red-100 transition" data-id="${item.id}">
                  Batalkan
                </button>
              </div>
            </td>
          </tr>
        `;
      });
      activeTableBody.innerHTML = activeHtml;
    }

    // TABEL SELESAI & GAGAL
    const allHistory = [...completedList, ...failedData];
    if (allHistory.length === 0) {
      completedTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="p-8 text-center text-neutral-400 bg-white/50 italic">
            Belum ada riwayat.
          </td>
        </tr>`;
    } else {
      let completedHtml = "";
      allHistory.forEach((item) => {
        const isFailed = failedData.some((f) => f.id === item.id);
        completedHtml += `
          <tr class="hover:bg-yellow-50/20 transition bg-white/80 text-center">
            <td class="p-4 font-bold text-neutral-600">#${item.id}</td>
            <td class="p-4 font-semibold text-neutral-700">${item.nama}</td>
            <td class="p-4 text-neutral-500 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-neutral-700">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4">
              <span class="text-xs px-3 py-1 rounded-full ${isFailed ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'} font-semibold">
                ${isFailed ? 'Gagal' : 'Selesai'}
              </span>
              <div class="mt-2">
                <button class="rebook-btn text-xs px-3 py-1.5 rounded-lg bg-primary-container text-primary font-semibold hover:brightness-95 transition" data-id="${item.id}">
                  Re-Book
                </button>
              </div>
            </td>
          </tr>
        `;
      });
      completedTableBody.innerHTML = completedHtml;
    }

    attachHistoryEvents();
  }

  renderTables();
  setInterval(renderTables, 10000);
}

// ==========================================
// EVENT TOMBOL HISTORY
// ==========================================
function attachHistoryEvents() {
  const cancelButtons = document.querySelectorAll(".cancel-btn");
  const rescheduleButtons = document.querySelectorAll(".reschedule-btn");
  const rebookButtons = document.querySelectorAll(".rebook-btn");
  const doneButtons = document.querySelectorAll(".done-btn");

  cancelButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openActionModal("Batalkan Reservasi", `Yakin mau batalkan reservasi #${id}?`, "cancel", id);
    });
  });

  rescheduleButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openRescheduleModal(id);
    });
  });

  rebookButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      const allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
      const failed = JSON.parse(localStorage.getItem("failedList")) || [];
      const item = allBookings.find((b) => b.id === id) || failed.find((b) => b.id === id);
      if (item) {
        localStorage.setItem("rebookData", JSON.stringify(item));
        window.location.href = "dashboard.html";
      }
    });
  });

  doneButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      markAsDone(id);
    });
  });
}

// ==========================================
// TANDAI DONE
// ==========================================
function markAsDone(id) {
  let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const index = allBookings.findIndex((b) => b.id === id);
  if (index !== -1) {
    allBookings[index].done = true;
    localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));
    alert("Reservasi ditandai selesai!");
    window.location.reload();
  }
}

// ==========================================
// MODAL AKSI
// ==========================================
let currentAction = null;
let currentId = null;

function initActionModal() {
  const modal = document.getElementById("action-modal");
  const closeBtn = document.getElementById("modal-action-close");
  const cancelBtn = document.getElementById("modal-action-cancel");
  const confirmBtn = document.getElementById("modal-action-confirm");

  function closeModal() {
    modal.classList.add("hidden");
    currentAction = null;
    currentId = null;
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  if (confirmBtn) {
    confirmBtn.addEventListener("click", function () {
      if (currentAction === "cancel") {
        doCancelBooking(currentId);
      } else if (currentAction === "reschedule") {
        doReschedule(currentId);
      }
      closeModal();
    });
  }
}

function openActionModal(title, content, action, id) {
  const modal = document.getElementById("action-modal");
  const titleEl = document.getElementById("modal-action-title");
  const contentEl = document.getElementById("modal-action-content");
  titleEl.textContent = title;
  contentEl.innerHTML = `<p>${content}</p>`;
  currentAction = action;
  currentId = id;
  modal.classList.remove("hidden");
}

// ==========================================
// BATALKAN BOOKING
// ==========================================
function doCancelBooking(id) {
  let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const item = allBookings.find((b) => b.id === id);
  if (item) {
    canceledData.push(item);
    saveAllData();
    allBookings = allBookings.filter((b) => b.id !== id);
    localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));

    let bookedSlots = JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
    bookedSlots = bookedSlots.filter((s) => !s.includes(item.waktu));
    localStorage.setItem("runtimeBookedSlots", JSON.stringify(bookedSlots));

    alert("Reservasi berhasil dibatalkan!");
    window.location.reload();
  }
}

// ==========================================
// UBAH JADWAL
// ==========================================
function openRescheduleModal(id) {
  const allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const item = allBookings.find((b) => b.id === id);
  if (!item) return;

  const modal = document.getElementById("action-modal");
  const titleEl = document.getElementById("modal-action-title");
  const contentEl = document.getElementById("modal-action-content");

  titleEl.textContent = "Ubah Jadwal";
  contentEl.innerHTML = `
    <div class="space-y-4">
      <div class="bg-neutral-50 rounded-xl p-3">
        <p class="text-xs text-neutral-500">Jadwal Lama</p>
        <p class="font-bold text-neutral-800">${item.tanggal} • ${item.waktu} WIB</p>
      </div>
      <div>
        <label class="block text-sm font-semibold text-neutral-700 mb-2">Tanggal Baru</label>
        <input type="date" id="reschedule-date" class="w-full px-4 py-2.5 rounded-xl bg-neutral-100 border border-transparent focus:ring-2 focus:ring-primary outline-none">
      </div>
      <div>
        <label class="block text-sm font-semibold text-neutral-700 mb-2">Waktu Baru</label>
        <select id="reschedule-time" class="w-full px-4 py-2.5 rounded-xl bg-neutral-100 border border-transparent focus:ring-2 focus:ring-primary outline-none">
          <option value="08:00">08:00</option>
          <option value="09:00">09:00</option>
          <option value="10:00">10:00</option>
          <option value="11:00">11:00</option>
          <option value="13:00">13:00</option>
          <option value="14:00">14:00</option>
        </select>
      </div>
    </div>
  `;

    currentAction = "reschedule";
    currentId = id;
    modal.classList.remove("hidden");

    // Pasang event: kalau tanggal berubah, cek jam
    const dateInput = document.getElementById("reschedule-date");
    const timeSelect = document.getElementById("reschedule-time");

      function cekJamLewat() {
        const tglPilih = dateInput.value;
        if (!tglPilih) return;

        const sekarang = new Date();
        const jamSekarang = sekarang.getHours();
        const menitSekarang = sekarang.getMinutes();

        // Ambil tanggal hari ini dengan format yang SAMA
        const thn = sekarang.getFullYear();
        const bln = String(sekarang.getMonth() + 1).padStart(2, "0");
        const tgl = String(sekarang.getDate()).padStart(2, "0");
        const tglHariIni = `${thn}-${bln}-${tgl}`;

        // Kalau tanggalnya sebelum hari ini → matikan SEMUA
        if (tglPilih < tglHariIni) {
        Array.from(timeSelect.options).forEach(opt => opt.disabled = true);
        return;
        }

        // Kalau setelah hari ini → aktifkan SEMUA
        if (tglPilih > tglHariIni) {
        Array.from(timeSelect.options).forEach(opt => opt.disabled = false);
        return;
        }

        // Kalau HARI INI → matikan jam yang sudah lewat
        Array.from(timeSelect.options).forEach(opt => {
        const [j, m] = opt.value.split(":").map(Number);
        if (j < jamSekarang || (j === jamSekarang && m <= menitSekarang)) {
            opt.disabled = true;
        } else {
            opt.disabled = false;
        }
        });
    }


  dateInput.addEventListener("change", cekJamLewat);
  cekJamLewat();
}

function doReschedule(id) {
  const newDate = document.getElementById("reschedule-date").value;
  const newTime = document.getElementById("reschedule-time").value;

  if (!newDate) {
    alert("Pilih tanggal baru dulu!");
    return;
  }

  if (!newTime) {
    alert("Pilih waktu baru dulu!");
    return;
  }

  const sekarang = new Date();
  const thn = sekarang.getFullYear();
  const bln = String(sekarang.getMonth() + 1).padStart(2, "0");
  const tgl = String(sekarang.getDate()).padStart(2, "0");
  const tglHariIni = `${thn}-${bln}-${tgl}`;

  // Cek tanggal sudah lewat
  if (newDate < tglHariIni) {
    alert("Tanggal tersebut sudah lewat, pilih tanggal lain!");
    return;
  }

  // Cek jam sudah lewat kalau hari ini
  if (newDate === tglHariIni) {
    const [j, m] = newTime.split(":").map(Number);
    if (j < sekarang.getHours() || (j === sekarang.getHours() && m <= sekarang.getMinutes())) {
      alert("Jam tersebut sudah lewat, pilih jam lain!");
      return;
    }
  }

  let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const index = allBookings.findIndex((b) => b.id === id);

  if (index === -1) {
    alert("Data reservasi tidak ditemukan!");
    return;
  }

  const oldItem = allBookings[index];

  rescheduleData.push({
    ...oldItem,
    jadwalLama: oldItem.tanggal + " " + oldItem.waktu,
  });
  saveAllData();

  const [thnBaru, blnBaru, tglBaru] = newDate.split("-");
  const bulanSingkat = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ags","Sep","Okt","Nov","Des"];
  const tanggalBaru = `${parseInt(tglBaru)} ${bulanSingkat[parseInt(blnBaru)-1]} ${thnBaru}`;

  allBookings[index].tanggal = tanggalBaru;
  allBookings[index].waktu = newTime;
  allBookings[index].bookedAt = Date.now();
  allBookings[index].done = false;

  localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));

  // Kembalikan slot lama, tambah slot baru
  let bookedSlots = JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
  bookedSlots = bookedSlots.filter((s) => !s.includes(oldItem.waktu));

  const newKey = `${newDate}-${newTime}`;
  if (!bookedSlots.includes(newKey)) {
    bookedSlots.push(newKey);
  }

  localStorage.setItem("runtimeBookedSlots", JSON.stringify(bookedSlots));

  alert("Jadwal berhasil diubah!");
  window.location.reload();
}
