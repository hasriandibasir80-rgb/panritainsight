import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_PRESET
} from "./config.js";

const LABEL = {
  nasional: "Nasional",
  sulawesi: "Sulawesi Insight",
  pendidikan: "Pendidikan",
  ekonomi: "Ekonomi & UMKM",
  teknologi: "Teknologi & AI",
  pemerintahan: "Pemerintahan",
  budaya: "Budaya",
  opini: "Opini",
  tokoh: "Tokoh Inspiratif",
  kesehatan: "Kesehatan",
  "gaya-hidup": "Gaya Hidup",
  "olahraga": "Olah Raga"
};

let artikel = [];
let editId = null;
let session = null;
let breakingList = [];
let editBreakingId = null;
let videoList = [];
let editVideoId = null;
let galeriUrls = [];
let galeriCaptions = [];
let bannerList = [];
let editBannerId = null;

// ====== [TAHAP 3] State untuk filter draft ======
let filterDraft = 'semua';
// ====== [TAHAP 3] AKHIR ======

function slugify(text) {
  return String(text || "").toLowerCase().trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

function esc(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function authHeaders() {
  const headers = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
  return headers;
}

function tampilkanPanel() {
  const loginOnly = document.getElementById("loginOnly");
  const adminPanel = document.getElementById("adminPanel");
  if (loginOnly) loginOnly.hidden = true;
  if (adminPanel) adminPanel.hidden = false;
}

function tampilkanLogin() {
  const loginOnly = document.getElementById("loginOnly");
  const adminPanel = document.getElementById("adminPanel");
  if (loginOnly) loginOnly.hidden = false;
  if (adminPanel) adminPanel.hidden = true;
}

function simpanSession(data) {
  session = data;
  if (data) { sessionStorage.setItem("panrita_session", JSON.stringify(data)); tampilkanPanel(); }
  else { sessionStorage.removeItem("panrita_session"); tampilkanLogin(); }
}
// ====== [FIX 401] Refresh token otomatis ======
async function ensureSession() {
  if (!session?.access_token) return false;
  
  let expDetik;
  if (session.expires_at) {
    expDetik = Number(session.expires_at);
  } else if (session.expires_in) {
    if (!session._loginTime) {
      session._loginTime = Math.floor(Date.now() / 1000);
      sessionStorage.setItem("panrita_session", JSON.stringify(session));
    }
    expDetik = session._loginTime + Number(session.expires_in);
  } else {
    expDetik = 0;
  }

  const now = Math.floor(Date.now() / 1000);
  const sisa = expDetik - now;

  if (sisa < 300) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const newSession = await res.json();
      if (!res.ok) throw new Error(newSession.error_description || 'Gagal refresh token');
      simpanSession(newSession);
      return true;
    } catch (err) {
      console.error('Gagal refresh session:', err);
      return false;
    }
  }
  return true;
}
// ====== [FIX 401] AKHIR ======
// ====== [TAHAP 1] Refresh token otomatis sebelum expired ======
async function ensureSession() {
  if (!session?.access_token) return false;
  
  const exp = session.expires_at; // timestamp detik
  const now = Math.floor(Date.now() / 1000);
  const sisa = exp - now;
  
  // Kalau token expired dalam 5 menit (300 detik), refresh
  if (sisa < 300) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const newSession = await res.json();
      if (!res.ok) throw new Error(newSession.error_description || 'Gagal refresh token');
      simpanSession(newSession); // Update session dengan token baru
      return true;
    } catch (err) {
      console.error('Gagal refresh session:', err);
      return false;
    }
  }
  return true;
}
// ====== [TAHAP 1] AKHIR ======

async function muatDariSupabase() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?select=*&order=created_at.desc`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    artikel = (await res.json()) || [];
  } catch (err) { console.error(err); artikel = []; }
}

// ====== BREAKING NEWS ======
async function muatBreakingAdmin() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/breaking_news?select=*&order=urutan.asc,created_at.desc`,
      { headers: authHeaders() }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    breakingList = (await res.json()) || [];
    renderBreakingList();
  } catch (err) {
    console.error("Gagal muat breaking:", err);
    const el = document.getElementById("breakingList");
    if (el) el.innerHTML = "<p>Gagal memuat breaking news.</p>";
  }
}

function renderBreakingList() {
  const listEl = document.getElementById("breakingList");
  if (!listEl) return;
  if (!breakingList.length) { listEl.innerHTML = "<p>Belum ada breaking news.</p>"; return; }
  listEl.innerHTML = breakingList.map(b => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border:1px solid #e5e7eb;border-radius:8px;background:${b.aktif ? '#f0fdf4' : '#fef2f2'};margin-bottom:8px">
      <div style="flex:1">
        <strong>${esc(b.teks)}</strong>
        <div style="font-size:12px;color:#6b7280;margin-top:4px">ID: ${b.id} • Urutan: ${b.urutan} • ${b.aktif ? '✅ Aktif' : '❌ Nonaktif'}</div>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" data-edit-b="${b.id}" style="padding:6px 12px;background:#3b82f6;color:white;border:none;border-radius:4px;cursor:pointer">Edit</button>
        <button type="button" data-toggle-b="${b.id}" style="padding:6px 12px;background:${b.aktif ? '#f59e0b' : '#10b981'};color:white;border:none;border-radius:4px;cursor:pointer">${b.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
        <button type="button" data-del-b="${b.id}" style="padding:6px 12px;background:#ef4444;color:white;border:none;border-radius:4px;cursor:pointer">Hapus</button>
      </div>
    </div>`).join("");

  document.querySelectorAll("[data-edit-b]").forEach(btn => btn.addEventListener("click", () => {
    const b = breakingList.find(x => String(x.id) === btn.dataset.editB);
    if (!b) return;
    editBreakingId = b.id;
    document.getElementById("bTeks").value = b.teks;
    document.getElementById("bAktif").value = String(b.aktif);
    document.getElementById("bUrutan").value = b.urutan;
    const msg = document.getElementById("breakingMsg");
    if (msg) msg.textContent = "Mode edit: ubah lalu Simpan.";
    window.scrollTo({ top: document.getElementById("breakingSection").offsetTop, behavior: "smooth" });
  }));

  document.querySelectorAll("[data-toggle-b]").forEach(btn => btn.addEventListener("click", async () => {
    const b = breakingList.find(x => String(x.id) === btn.dataset.toggleB);
    if (!b) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${b.id}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({ aktif: !b.aktif })
      });
      if (!res.ok) throw new Error("Gagal toggle");
      await muatBreakingAdmin();
    } catch (err) { alert(err.message); }
  }));

  document.querySelectorAll("[data-del-b]").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Hapus breaking news ini?")) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${btn.dataset.delB}`, {
        method: "DELETE", headers: authHeaders()
      });
      if (!res.ok) throw new Error("Gagal hapus");
      await muatBreakingAdmin();
    } catch (err) { alert(err.message); }
  }));
}

function resetBreakingForm() {
  editBreakingId = null;
  const form = document.getElementById("breakingForm");
  if (form) form.reset();
  const urut = document.getElementById("bUrutan");
  if (urut) urut.value = 0;
  const msg = document.getElementById("breakingMsg");
  if (msg) msg.textContent = "Mode breaking news baru.";
}
// ====== AKHIR BREAKING NEWS ======

// ====== CRUD VIDEO ======
async function muatVideoAdmin() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/video?select=*&order=created_at.desc`,
      { headers: authHeaders() }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    videoList = (await res.json()) || [];
    renderVideoList();
  } catch (err) {
    console.error("Gagal muat video:", err);
    const el = document.getElementById("videoList");
    if (el) el.innerHTML = "<p>Gagal memuat video.</p>";
  }
}

function renderVideoList() {
  const listEl = document.getElementById("videoList");
  if (!listEl) return;
  if (!videoList.length) { listEl.innerHTML = "<p>Belum ada video.</p>"; return; }
  listEl.innerHTML = videoList.map(v => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:8px;flex-wrap:wrap;gap:8px">
      <div style="flex:1;min-width:200px">
        <strong>${esc(v.title)}</strong>
        <div style="font-size:12px;color:#6b7280;margin-top:4px">
          ID: ${v.id} • Kategori: ${esc(v.category || "-")} • URL: ${esc(v.video_url || "-")}
        </div>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" data-edit-v="${v.id}" style="padding:6px 12px;background:#3b82f6;color:white;border:none;border-radius:4px;cursor:pointer">Edit</button>
        <button type="button" data-del-v="${v.id}" style="padding:6px 12px;background:#ef4444;color:white;border:none;border-radius:4px;cursor:pointer">Hapus</button>
      </div>
    </div>`).join("");

  document.querySelectorAll("[data-edit-v]").forEach(btn => btn.addEventListener("click", () => {
    const v = videoList.find(x => String(x.id) === btn.dataset.editV);
    if (!v) return;
    editVideoId = v.id;
    document.getElementById("vJudul").value = v.title || "";
    document.getElementById("vKategori").value = v.category || "lainnya";
    document.getElementById("vUrl").value = v.video_url || "";
    document.getElementById("vDeskripsi").value = v.description || "";
    const msg = document.getElementById("videoMsg");
    if (msg) msg.textContent = "Mode edit: ubah lalu Simpan.";
    window.scrollTo({ top: document.getElementById("videoSection").offsetTop, behavior: "smooth" });
  }));

  document.querySelectorAll("[data-del-v]").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Hapus video ini?")) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/video?id=eq.${btn.dataset.delV}`, {
        method: "DELETE", headers: authHeaders()
      });
      if (!res.ok) throw new Error("Gagal hapus");
      await muatVideoAdmin();
    } catch (err) { alert(err.message); }
  }));
}

function resetVideoForm() {
  editVideoId = null;
  const form = document.getElementById("videoForm");
  if (form) form.reset();
  const msg = document.getElementById("videoMsg");
  if (msg) msg.textContent = "Mode video baru.";
}

const videoForm = document.getElementById("videoForm");
if (videoForm) videoForm.addEventListener("submit", async e => {
  e.preventDefault();
  
  // ====== [TAHAP 1] Cek session sebelum submit ======
  const sessionOk = await ensureSession();
  if (!sessionOk) {
    document.getElementById("videoMsg").textContent = "Sesi expired. Silakan login ulang.";
    simpanSession(null);
    return;
  }
  // ====== [TAHAP 1] AKHIR ======
  
  const judul = document.getElementById("vJudul").value.trim();
  const url = document.getElementById("vUrl").value.trim();
  if (!judul || !url) {
    document.getElementById("videoMsg").textContent = "Judul dan URL wajib diisi.";
    return;
  }
  const payload = {
    title: judul,
    category: document.getElementById("vKategori").value,
    video_url: url,
    description: document.getElementById("vDeskripsi").value.trim()
  };
  try {
    let res;
    if (editVideoId) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/video?id=eq.${editVideoId}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(`${SUPABASE_URL}/rest/v1/video`, {
        method: "POST", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    }
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || "Gagal simpan"); }
    document.getElementById("videoMsg").textContent = "Video berhasil disimpan.";
    resetVideoForm();
    await muatVideoAdmin();
  } catch (err) { document.getElementById("videoMsg").textContent = err.message; }
});

const videoBaruBtn = document.getElementById("videoBaru");
if (videoBaruBtn) videoBaruBtn.addEventListener("click", resetVideoForm);
// ====== AKHIR CRUD VIDEO ======

// ====== [FITUR: BANNER] CRUD IKLAN / BANNER ======
async function muatBannerAdmin() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/banners?select=*&order=slot_position.asc,urutan.asc,created_at.desc`,
      { headers: authHeaders() }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    bannerList = (await res.json()) || [];
    renderBannerList();
  } catch (err) {
    console.error("Gagal muat banner:", err);
    const el = document.getElementById("bannerList");
    if (el) el.innerHTML = "<p>Gagal memuat banner.</p>";
  }
}

function renderBannerList() {
  const listEl = document.getElementById("bannerList");
  if (!listEl) return;
  if (!bannerList.length) { listEl.innerHTML = "<p>Belum ada banner.</p>"; return; }
  listEl.innerHTML = bannerList.map(b => `
    <div style="display:flex;gap:12px;align-items:center;padding:12px;border:1px solid #e5e7eb;border-radius:8px;background:${b.aktif ? '#f0fdf4' : '#fef2f2'};flex-wrap:wrap">
      <img src="${esc(b.image_url)}" alt="${esc(b.alt_text || '')}" style="width:120px;height:60px;object-fit:cover;border-radius:6px;border:1px solid #e5e7eb;background:#fff">
      <div style="flex:1;min-width:160px">
        <strong>Slot: ${esc(b.slot_position)}</strong>
        <div style="font-size:12px;color:#6b7280;margin-top:4px">
          ID: ${b.id} • Urutan: ${b.urutan} • ${b.aktif ? '✅ Aktif' : '❌ Nonaktif'}
          ${b.mulai || b.berakhir ? `<br>Jadwal: ${esc(b.mulai || 'sekarang')} → ${esc(b.berakhir || 'selama-lamanya')}` : ''}
          ${b.link_url ? `<br>Link: ${esc(b.link_url)}` : ''}
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" data-edit-bn="${b.id}" style="padding:6px 12px;background:#3b82f6;color:white;border:none;border-radius:4px;cursor:pointer">Edit</button>
        <button type="button" data-toggle-bn="${b.id}" style="padding:6px 12px;background:${b.aktif ? '#f59e0b' : '#10b981'};color:white;border:none;border-radius:4px;cursor:pointer">${b.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
        <button type="button" data-del-bn="${b.id}" style="padding:6px 12px;background:#ef4444;color:white;border:none;border-radius:4px;cursor:pointer">Hapus</button>
      </div>
    </div>`).join("");

  document.querySelectorAll("[data-edit-bn]").forEach(btn => btn.addEventListener("click", () => {
    const b = bannerList.find(x => String(x.id) === btn.dataset.editBn);
    if (!b) return;
    editBannerId = b.id;
    document.getElementById("bnImageUrl").value = b.image_url || "";
    document.getElementById("bnSlot").value = b.slot_position || "atas";
    document.getElementById("bnAktif").value = String(b.aktif);
    document.getElementById("bnLink").value = b.link_url || "";
    document.getElementById("bnAlt").value = b.alt_text || "";
    document.getElementById("bnUrutan").value = b.urutan ?? 0;
    document.getElementById("bnMulai").value = b.mulai ? String(b.mulai).slice(0,10) : "";
    document.getElementById("bnBerakhir").value = b.berakhir ? String(b.berakhir).slice(0,10) : "";
    const pv = document.getElementById("bnPreview");
    if (pv) { if (b.image_url) { pv.src = b.image_url; pv.style.display = "block"; } else pv.style.display = "none"; }
    const msg = document.getElementById("bannerMsg");
    if (msg) msg.textContent = "Mode edit: ubah lalu Simpan.";
    window.scrollTo({ top: document.getElementById("bannerSection").offsetTop, behavior: "smooth" });
  }));

  document.querySelectorAll("[data-toggle-bn]").forEach(btn => btn.addEventListener("click", async () => {
    const b = bannerList.find(x => String(x.id) === btn.dataset.toggleBn);
    if (!b) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${b.id}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({ aktif: !b.aktif })
      });
      if (!res.ok) throw new Error("Gagal toggle");
      await muatBannerAdmin();
    } catch (err) { alert(err.message); }
  }));

  document.querySelectorAll("[data-del-bn]").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Hapus banner ini?")) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${btn.dataset.delBn}`, {
        method: "DELETE", headers: authHeaders()
      });
      if (!res.ok) throw new Error("Gagal hapus");
      await muatBannerAdmin();
    } catch (err) { alert(err.message); }
  }));
}

function resetBannerForm() {
  editBannerId = null;
  const form = document.getElementById("bannerForm");
  if (form) form.reset();
  const pv = document.getElementById("bnPreview");
  if (pv) pv.style.display = "none";
  const us = document.getElementById("bnUploadStatus");
  if (us) us.textContent = "";
  const msg = document.getElementById("bannerMsg");
  if (msg) msg.textContent = "Mode banner baru.";
}

const bnFotoEl = document.getElementById("bnFoto");
if (bnFotoEl) bnFotoEl.addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  const s = document.getElementById("bnUploadStatus");
  if (file.size > 2 * 1024 * 1024) { if (s) s.textContent = "Maks 2MB."; return; }
  if (s) s.textContent = "Mengupload...";
  const fd = new FormData(); fd.append("file", file); fd.append("upload_preset", CLOUDINARY_PRESET);
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd });
    const data = await res.json();
    if (!data.secure_url) throw new Error("Upload gagal");
    document.getElementById("bnImageUrl").value = data.secure_url;
    const pv = document.getElementById("bnPreview");
    if (pv) { pv.src = data.secure_url; pv.style.display = "block"; }
    if (s) s.textContent = "Upload berhasil";
  } catch { if (s) s.textContent = "Upload gagal"; }
});

const bannerBaruBtn = document.getElementById("bannerBaru");
if (bannerBaruBtn) bannerBaruBtn.addEventListener("click", resetBannerForm);

const bannerForm = document.getElementById("bannerForm");
if (bannerForm) bannerForm.addEventListener("submit", async e => {
  e.preventDefault();
  
  // ====== [TAHAP 1] Cek session sebelum submit ======
  const sessionOk = await ensureSession();
  if (!sessionOk) {
    document.getElementById("bannerMsg").textContent = "Sesi expired. Silakan login ulang.";
    simpanSession(null);
    return;
  }
  // ====== [TAHAP 1] AKHIR ======
  
  const imageUrl = document.getElementById("bnImageUrl").value.trim();
  const slot = document.getElementById("bnSlot").value;
  if (!imageUrl) { document.getElementById("bannerMsg").textContent = "Gambar banner wajib diisi."; return; }
  if (!slot) { document.getElementById("bannerMsg").textContent = "Slot wajib dipilih."; return; }
  const payload = {
    slot_position: slot,
    image_url: imageUrl,
    link_url: document.getElementById("bnLink").value.trim() || null,
    alt_text: document.getElementById("bnAlt").value.trim() || null,
    aktif: document.getElementById("bnAktif").value === "true",
    urutan: parseInt(document.getElementById("bnUrutan").value) || 0,
    mulai: document.getElementById("bnMulai").value || null,
    berakhir: document.getElementById("bnBerakhir").value || null
  };
  try {
    let res;
    if (editBannerId) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${editBannerId}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(`${SUPABASE_URL}/rest/v1/banners`, {
        method: "POST", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    }
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || "Gagal simpan"); }
    document.getElementById("bannerMsg").textContent = "Banner berhasil disimpan.";
    resetBannerForm(); await muatBannerAdmin();
  } catch (err) { document.getElementById("bannerMsg").textContent = err.message; }
});
// ====== [FITUR: BANNER] AKHIR CRUD IKLAN ======

// ====== [BARU] GALERI GAMBAR MULTI-UPLOAD ======
function renderGaleriPreview() {
  const galeriPreview = document.getElementById("galeriPreview");
  const galeriUrlsInput = document.getElementById("aGaleriUrls");
  const galeriCaptionsInput = document.getElementById("aGaleriCaptions");
  if (!galeriPreview) return;
  
  galeriPreview.innerHTML = galeriUrls.map((url, i) => `
    <div style="width:160px;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;background:#fff">
      <div style="position:relative;width:100%;height:100px">
        <img src="${esc(url)}" style="width:100%;height:100%;object-fit:cover" alt="Galeri ${i + 1}">
        <button type="button" data-hapus-galeri="${i}" style="position:absolute;top:4px;right:4px;background:#ef4444;color:white;border:none;border-radius:50%;width:22px;height:22px;cursor:pointer;font-size:14px;line-height:1">×</button>
      </div>
      <input type="text" class="input-caption-galeri" data-idx="${i}" value="${esc(galeriCaptions[i] || '')}" placeholder="Caption foto ${i + 1}..." style="width:100%;padding:8px;border:none;border-top:1px solid #eee;font-size:13px">
    </div>
  `).join("");

  if (galeriUrlsInput) galeriUrlsInput.value = JSON.stringify(galeriUrls);
  if (galeriCaptionsInput) galeriCaptionsInput.value = JSON.stringify(galeriCaptions);

  galeriPreview.querySelectorAll("[data-hapus-galeri]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.hapusGaleri);
      galeriUrls.splice(idx, 1);
      galeriCaptions.splice(idx, 1);
      renderGaleriPreview();
    });
  });

  galeriPreview.querySelectorAll(".input-caption-galeri").forEach(input => {
    input.addEventListener("input", () => {
      const idx = parseInt(input.dataset.idx);
      galeriCaptions[idx] = input.value;
      if (galeriCaptionsInput) galeriCaptionsInput.value = JSON.stringify(galeriCaptions);
    });
  });
}

function resetGaleri() {
  galeriUrls = [];
  galeriCaptions = [];
  const gp = document.getElementById("galeriPreview");
  if (gp) gp.innerHTML = "";
  const gu = document.getElementById("aGaleriUrls");
  if (gu) gu.value = "[]";
  const gc = document.getElementById("aGaleriCaptions");
  if (gc) gc.value = "[]";
  const gs = document.getElementById("uploadGaleriStatus");
  if (gs) gs.textContent = "";
  const gEl = document.getElementById("aGaleri");
  if (gEl) gEl.value = "";
}

function loadGaleriEdit(urlsJson, captionsJson) {
  try {
    galeriUrls = urlsJson ? (typeof urlsJson === 'string' ? JSON.parse(urlsJson) : urlsJson) : [];
    if (!Array.isArray(galeriUrls)) galeriUrls = [];
  } catch { galeriUrls = []; }
  try {
    let allCaps = captionsJson ? (typeof captionsJson === 'string' ? JSON.parse(captionsJson) : captionsJson) : [];
    if (!Array.isArray(allCaps)) allCaps = [];
    galeriCaptions = allCaps.slice(1);
    const capUtama = document.getElementById("aCaptionUtama");
    if (capUtama) capUtama.value = allCaps[0] || "";
  } catch {
    galeriCaptions = [];
  }
  while (galeriCaptions.length < galeriUrls.length) galeriCaptions.push("");
  renderGaleriPreview();
}
// ====== AKHIR GALERI GAMBAR ======

const uploadGaleriBtn = document.getElementById("uploadGaleriBtn");
const galeriEl = document.getElementById("aGaleri");
const galeriStatus = document.getElementById("uploadGaleriStatus");

if (uploadGaleriBtn && galeriEl) {
  uploadGaleriBtn.addEventListener("click", async () => {
    const files = galeriEl.files;
    if (!files || files.length === 0) {
      if (galeriStatus) galeriStatus.textContent = "Pilih file dulu.";
      return;
    }

    if (galeriUrls.length + files.length > 10) {
      if (galeriStatus) galeriStatus.textContent = `Maksimal 10 gambar. Sudah ada ${galeriUrls.length}, mau tambah ${files.length}.`;
      return;
    }

    if (galeriStatus) galeriStatus.textContent = `Mengupload 0/${files.length}...`;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 2 * 1024 * 1024) {
        if (galeriStatus) galeriStatus.textContent = `${file.name} terlalu besar (maks 2MB). Dilewati.`;
        continue;
      }

      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_PRESET);

      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd });
        const data = await res.json();
        if (!data.secure_url) throw new Error("Upload gagal");
        galeriUrls.push(data.secure_url);
        renderGaleriPreview();
        if (galeriStatus) galeriStatus.textContent = `Mengupload ${i + 1}/${files.length}...`;
      } catch {
        if (galeriStatus) galeriStatus.textContent = `${file.name} gagal diupload.`;
      }
    }

    if (galeriStatus) galeriStatus.textContent = `Selesai! ${galeriUrls.length} gambar di galeri.`;
    galeriEl.value = "";
  });
}
// ====== AKHIR GALERI GAMBAR ======

function formatTanggal(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function renderAdmin() {
  const totalEl = document.getElementById("statTotal");
  const draftEl = document.getElementById("statDraft");
  const listEl = document.getElementById("adminList");
  if (!totalEl || !listEl) return;
  
  totalEl.textContent = artikel.length;
  if (draftEl) draftEl.textContent = artikel.filter(a => !a.is_published).length;
  
  // ====== [TAHAP 3] Update counter di tombol filter ======
  const countTerbit = artikel.filter(a => a.is_published).length;
  const countDraft = artikel.filter(a => !a.is_published).length;
  const btnSemua = document.querySelector('[data-filter="semua"]');
  const btnTerbit = document.querySelector('[data-filter="terbit"]');
  const btnDraft = document.querySelector('[data-filter="draft"]');
  if (btnSemua) btnSemua.textContent = `Semua (${artikel.length})`;
  if (btnTerbit) btnTerbit.textContent = `Terbit (${countTerbit})`;
  if (btnDraft) btnDraft.textContent = `Draft (${countDraft})`;
  // ====== [TAHAP 3] AKHIR ======
  
  // ====== [TAHAP 3] Apply filter ======
  let filtered = artikel;
  if (filterDraft === 'terbit') filtered = artikel.filter(a => a.is_published);
  else if (filterDraft === 'draft') filtered = artikel.filter(a => !a.is_published);
  // ====== [TAHAP 3] AKHIR ======
  
  if (!filtered.length) { listEl.innerHTML = "<p>Belum ada artikel.</p>"; return; }
  listEl.innerHTML = filtered.map(a => `
    <div class="admin-item">
      <div><strong>${esc(a.title)}</strong>
      <small>${esc(LABEL[a.category] || a.category || "-")} • ${a.is_published ? "Terbit" : "Draft"} • ${esc(formatTanggal(a.publish_date || a.created_at))}</small></div>
      <div><button type="button" data-edit="${a.id}">Edit</button>
      <button type="button" data-del="${a.id}">Hapus</button></div>
    </div>`).join("");

  document.querySelectorAll("[data-edit]").forEach(btn => btn.addEventListener("click", () => {
    const a = filtered.find(x => String(x.id) === btn.dataset.edit);
    if (!a) return;
    editId = a.id;
    document.getElementById("aJudul").value = a.title || "";
    document.getElementById("aKategori").value = a.category || "";
    document.getElementById("aPenulis").value = a.author || "";
    document.getElementById("aRingkasan").value = a.excerpt || "";
    document.getElementById("aIsi").value = a.content || "";
    document.getElementById("aTag").value = a.tags || "";
    document.getElementById("aGambar").value = a.image_url || "";
    loadGaleriEdit(a.image_urls, a.image_captions);
    const s = document.getElementById("aStatus"); if (s) s.value = a.is_published ? "terbit" : "draft";
    const t = document.getElementById("aTanggal"); if (t) t.value = a.publish_date ? String(a.publish_date).slice(0, 10) : "";
    const pv = document.getElementById("fotoPreview");
    if (pv) { if (a.image_url) { pv.src = a.image_url; pv.classList.add("show"); } else pv.classList.remove("show"); }
    const msg = document.getElementById("adminMsg"); if (msg) msg.textContent = "Mode edit: ubah lalu Simpan.";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }));

  document.querySelectorAll("[data-del]").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Hapus artikel?")) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${btn.dataset.del}`, {
        method: "DELETE", headers: authHeaders()
      });
      if (!res.ok) throw new Error("Gagal hapus");
      await muatDariSupabase(); renderAdmin();
    } catch (err) { alert(err.message); }
  }));
}

// ====== [TAHAP 3] Handler untuk tombol filter ======
document.querySelectorAll('.filter-draft button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-draft button').forEach(b => {
      b.classList.remove('btn-primary');
      b.classList.add('btn-ghost');
    });
    btn.classList.remove('btn-ghost');
    btn.classList.add('btn-primary');
    filterDraft = btn.dataset.filter;
    renderAdmin();
  });
});
// ====== [TAHAP 3] AKHIR ======

function resetFormBaru() {
  editId = null;
  const form = document.getElementById("adminForm"); if (form) form.reset();
  const pv = document.getElementById("fotoPreview"); if (pv) pv.classList.remove("show");
  const msg = document.getElementById("adminMsg"); if (msg) msg.textContent = "Mode artikel baru.";
  const up = document.getElementById("uploadStatus"); if (up) up.textContent = "";
  const capU = document.getElementById("aCaptionUtama"); if (capU) capU.value = "";
  resetGaleri();
}

const fotoEl = document.getElementById("aFoto");
if (fotoEl) fotoEl.addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  const s = document.getElementById("uploadStatus");
  if (file.size > 2 * 1024 * 1024) { if (s) s.textContent = "Maks 2MB."; return; }
  if (s) s.textContent = "Mengupload...";
  const fd = new FormData(); fd.append("file", file); fd.append("upload_preset", CLOUDINARY_PRESET);
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd });
    const data = await res.json();
    if (!data.secure_url) throw new Error("Upload gagal");
    document.getElementById("aGambar").value = data.secure_url;
    const pv = document.getElementById("fotoPreview");
    if (pv) { pv.src = data.secure_url; pv.classList.add("show"); }
    if (s) s.textContent = "Upload berhasil";
  } catch { if (s) s.textContent = "Upload gagal"; }
});

const adminBaruBtn = document.getElementById("adminBaru");
if (adminBaruBtn) adminBaruBtn.addEventListener("click", resetFormBaru);

const adminForm = document.getElementById("adminForm");
if (adminForm) adminForm.addEventListener("submit", async e => {
  e.preventDefault();
  
  // ====== [TAHAP 1] Cek session sebelum submit ======
  const sessionOk = await ensureSession();
  if (!sessionOk) {
    document.getElementById("adminMsg").textContent = "Sesi expired. Silakan login ulang.";
    simpanSession(null);
    return;
  }
  // ====== [TAHAP 1] AKHIR ======
  
  const title = document.getElementById("aJudul").value.trim();
  if (!title) { document.getElementById("adminMsg").textContent = "Judul wajib diisi."; return; }
  
  // ====== [TAHAP 2] Validasi kondisional berdasarkan status ======
  const status = document.getElementById("aStatus").value;
  const ringkasan = document.getElementById("aRingkasan").value.trim();
  const isi = document.getElementById("aIsi").value.trim();
  
  if (status !== "draft") {
    if (!ringkasan) { 
      document.getElementById("adminMsg").textContent = "Ringkasan wajib diisi untuk artikel terbit."; 
      return; 
    }
    if (!isi) { 
      document.getElementById("adminMsg").textContent = "Isi wajib diisi untuk artikel terbit."; 
      return; 
    }
  }
  // ====== [TAHAP 2] AKHIR ======
  
  const tglVal = document.getElementById("aTanggal").value;
  const payload = {
    title, slug: slugify(title), category: document.getElementById("aKategori").value,
    author: document.getElementById("aPenulis").value, excerpt: ringkasan,
    content: isi, image_url: document.getElementById("aGambar").value || null,
    image_urls: document.getElementById("aGaleriUrls").value || "[]",
    image_captions: JSON.stringify([document.getElementById("aCaptionUtama")?.value?.trim() || "", ...galeriCaptions.map(c => (c || "").trim())]),
    tags: document.getElementById("aTag").value, publish_date: tglVal || null,
    is_published: status === "terbit"
  };
  try {
    let res;
    if (editId) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${editId}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(`${SUPABASE_URL}/rest/v1/articles`, {
        method: "POST", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    }
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || "Gagal simpan"); }
    document.getElementById("adminMsg").textContent = "Artikel berhasil disimpan.";
    resetFormBaru(); await muatDariSupabase(); renderAdmin();
  } catch (err) { document.getElementById("adminMsg").textContent = err.message; }
});

// ====== FORM BREAKING NEWS SUBMIT ======
const breakingForm = document.getElementById("breakingForm");
if (breakingForm) breakingForm.addEventListener("submit", async e => {
  e.preventDefault();
  
  // ====== [TAHAP 1] Cek session sebelum submit ======
  const sessionOk = await ensureSession();
  if (!sessionOk) {
    document.getElementById("breakingMsg").textContent = "Sesi expired. Silakan login ulang.";
    simpanSession(null);
    return;
  }
  // ====== [TAHAP 1] AKHIR ======
  
  const teks = document.getElementById("bTeks").value.trim();
  if (!teks) { document.getElementById("breakingMsg").textContent = "Teks wajib diisi."; return; }
  const payload = {
    teks,
    aktif: document.getElementById("bAktif").value === "true",
    urutan: parseInt(document.getElementById("bUrutan").value) || 0
  };
  try {
    let res;
    if (editBreakingId) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${editBreakingId}`, {
        method: "PATCH", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news`, {
        method: "POST", headers: { ...authHeaders(), Prefer: "return=representation" }, body: JSON.stringify(payload)
      });
    }
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || "Gagal simpan"); }
    document.getElementById("breakingMsg").textContent = "Breaking news berhasil disimpan.";
    resetBreakingForm(); await muatBreakingAdmin();
  } catch (err) { document.getElementById("breakingMsg").textContent = err.message; }
});

const breakingBaruBtn = document.getElementById("breakingBaru");
if (breakingBaruBtn) breakingBaruBtn.addEventListener("click", resetBreakingForm);
// ====== AKHIR FORM BREAKING ======

try { const saved = sessionStorage.getItem("panrita_session"); if (saved) session = JSON.parse(saved); } catch {}
if (session) tampilkanPanel(); else tampilkanLogin();

const loginForm = document.getElementById("loginForm");
if (loginForm) loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  const msgEl = document.getElementById("loginMsg"); if (msgEl) msgEl.textContent = "Memeriksa...";
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: document.getElementById("loginEmail").value, password: document.getElementById("loginPassword").value })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || "Login gagal");
    simpanSession(data);
    await muatDariSupabase(); renderAdmin(); muatBreakingAdmin(); muatVideoAdmin(); muatBannerAdmin();
  } catch (err) { if (msgEl) msgEl.textContent = err.message; }
});

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) logoutBtn.addEventListener("click", () => simpanSession(null));

(async () => {
  await muatDariSupabase();
  if (session) { renderAdmin(); muatBreakingAdmin(); muatVideoAdmin(); muatBannerAdmin(); }
})();
