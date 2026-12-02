// ============================================================
// TABLOID PANRITA - IPMI Panrita
// File ini mengatur SEMUA interaksi:
// tanggal, menu HP, filter berita, pencarian, modal, formulir.
// ============================================================

// 1. Tanggal hari ini & tahun di footer
const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const sekarang = new Date();
const tanggalEl = document.getElementById("tanggalHariIni");
if (tanggalEl) {
  tanggalEl.textContent = `${hari[sekarang.getDay()]}, ${sekarang.getDate()} ${bulan[sekarang.getMonth()]} ${sekarang.getFullYear()}`;
}
const tahunEl = document.getElementById("tahun");
if (tahunEl) tahunEl.textContent = sekarang.getFullYear();

// 2. Menu navigasi di HP
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
}

// 3. Tandai menu yang sedang aktif
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-links a").forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    if (navLinks) navLinks.classList.remove("open");
  });
});

// 4. Filter berita berdasarkan kategori
const filterButtons = document.querySelectorAll(".filter button");
const beritaCards = document.querySelectorAll("#beritaGrid .card");
const beritaEmpty = document.getElementById("beritaEmpty");

function terapkanFilter(kategori) {
  let tampil = 0;
  beritaCards.forEach((card) => {
    const cocok = kategori === "semua" || card.dataset.kategori === kategori;
    card.style.display = cocok ? "" : "none";
    if (cocok) tampil++;
  });
  if (beritaEmpty) beritaEmpty.hidden = tampil !== 0;
}
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    terapkanFilter(btn.dataset.filter);
  });
});

// 5. Pencarian berita berdasarkan judul
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
if (searchForm && searchInput) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const kata = searchInput.value.trim().toLowerCase();
    filterButtons.forEach((b) => b.classList.toggle("active", b.dataset.filter === "semua"));
    let tampil = 0;
    beritaCards.forEach((card) => {
      const cocok = !kata || card.dataset.judul.toLowerCase().includes(kata);
      card.style.display = cocok ? "" : "none";
      if (cocok) tampil++;
    });
    if (beritaEmpty) {
      beritaEmpty.hidden = tampil !== 0;
      if (tampil === 0) beritaEmpty.textContent = `Tidak ada berita dengan kata "${searchInput.value}". Coba kata lain.`;
    }
    document.getElementById("berita").scrollIntoView({ behavior: "smooth" });
  });
}

// 6. Modal "Baca selengkapnya" untuk berita
const modal = document.getElementById("modal");
const modalJudul = document.getElementById("modalJudul");
const modalMeta = document.getElementById("modalMeta");
const modalIsi = document.getElementById("modalIsi");
const modalClose = document.getElementById("modalClose");

function tutupModal() { if (modal) modal.hidden = true; }
document.querySelectorAll(".link-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const [judul, tanggal, p1, p2] = btn.dataset.detail.split("|");
    modalJudul.textContent = judul;
    modalMeta.textContent = tanggal;
    modalIsi.innerHTML = `<p>${p1}</p><p>${p2}</p>`;
    modal.hidden = false;
  });
});
if (modalClose) modalClose.addEventListener("click", tutupModal);
if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) tutupModal(); });

// 7. Modal galeri (klik foto)
const galeriModal = document.getElementById("galeriModal");
const galeriPreview = document.getElementById("galeriPreview");
const galeriCaption = document.getElementById("galeriCaption");
const galeriClose = document.getElementById("galeriClose");

function tutupGaleri() { if (galeriModal) galeriModal.hidden = true; }
document.querySelectorAll(".galeri-item").forEach((item) => {
  item.addEventListener("click", () => {
    galeriCaption.textContent = item.dataset.caption;
    galeriPreview.textContent = item.querySelector("span").textContent;
    galeriPreview.className = "galeri-preview " + [...item.classList].find((c) => c.startsWith("thumb-"));
    galeriModal.hidden = false;
  });
});
if (galeriClose) galeriClose.addEventListener("click", tutupGaleri);
if (galeriModal) galeriModal.addEventListener("click", (e) => { if (e.target === galeriModal) tutupGaleri(); });

// 8. Tutup modal dengan tombol Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { tutupModal(); tutupGaleri(); }
});

// 9. Formulir kirim karya: salin hasil isian (agar mudah dikirim ke redaksi)
const kirimForm = document.getElementById("kirimForm");
const formMsg = document.getElementById("formMsg");
if (kirimForm) {
  kirimForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const teks = `KIRIMAN UNTUK TABLOID PANRITA - IPMI PANRITA\nNama: ${document.getElementById("namaPengirim").value}\nBidang / Jabatan: ${document.getElementById("kelasPengirim").value}\nJenis: ${document.getElementById("jenisKiriman").value}\n\n${document.getElementById("isiKiriman").value}`;
    try {
      await navigator.clipboard.writeText(teks);
      formMsg.textContent = "Berhasil disalin! Tempelkan ke WhatsApp / email redaksi.";
    } catch {
      formMsg.textContent = "Salin manual: blok teks di bawah ini. (Browser ini tidak mengizinkan salin otomatis)";
      const area = document.createElement("textarea");
      area.value = teks; area.rows = 6; area.style.width = "100%";
      kirimForm.appendChild(area);
    }
  });
}
