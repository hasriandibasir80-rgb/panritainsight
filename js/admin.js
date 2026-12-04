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

// ====== BREAKING NEWS STATE ======
let breakingList = [];
let editBreakingId = null;

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function authHeaders() {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
  };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }
  return headers;
}

function tampilkanPanel() {
  document.getElementById("loginSection").hidden = true;
  document.getElementById("panelSection").hidden = false;
}

function tampilkanLogin() {
  document.getElementById("loginSection").hidden = false;
  document.getElementById("panelSection").hidden = true;
}

function simpanSession(data) {
  session = data;
  if (data) {
    sessionStorage.setItem("panrita_session", JSON.stringify(data));
    tampilkanPanel();
  } else {
    sessionStorage.removeItem("panrita_session");
    tampilkanLogin();
  }
}

async function muatDariSupabase() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=*&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errText}`);
    }
    const data = await res.json();
    artikel = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Gagal memuat artikel:", err);
    artikel = [];
  }
}

// ====== [BARU] CRUD BREAKING NEWS ======
async function muatBreakingAdmin(){
  try{
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/breaking_news?select=*&order=urutan.asc,created_at.desc`,
      { headers: authHeaders() }
    );
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    breakingList = Array.isArray(data) ? data : [];
    renderBreakingList();
  }catch(err){
    console.error("Gagal muat breaking news:", err);
    const listEl = document.getElementById("breakingList");
    if(listEl) listEl.innerHTML = "<p>Gagal memuat breaking news.</p>";
  }
}

function renderBreakingList(){
  const listEl = document.getElementById("breakingList");
  if(!listEl) return;
  if(!breakingList.length){
    listEl.innerHTML = "<p>Belum ada breaking news.</p>";
    return;
  }
  listEl.innerHTML = breakingList.map(b => `
    <div class="admin-item" style="display:flex;justify-content:space-between;align-items:center;padding:12px;border:1px solid #e5e7eb;border-radius:8px;background:${b.aktif ? '#f0fdf4' : '#fef2f2'}">
      <div style="flex:1">
        <strong>${esc(b.teks)}</strong>
        <div style="font-size:12px;color:#6b7280;margin-top:4px">
          ID: ${b.id} • Urutan: ${b.urutan} • Status: ${b.aktif ? '✅ Aktif' : '❌ Nonaktif'}
        </div>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" data-edit-b="${b.id}" style="padding:6px 12px;background:#3b82f6;color:white;border:none;border-radius:4px;cursor:pointer">Edit</button>
        <button type="button" data-toggle-b="${b.id}" style="padding:6px 12px;background:${b.aktif ? '#f59e0b' : '#10b981'};color:white;border:none;border-radius:4px;cursor:pointer">${b.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
        <button type="button" data-del-b="${b.id}" style="padding:6px 12px;background:#ef4444;color:white;border:none;border-radius:4px;cursor:pointer">Hapus</button>
      </div>
    </div>
  `).join("");
  
  document.querySelectorAll("[data-edit-b]").forEach(btn => {
    btn.addEventListener("click", () => {
      const b = breakingList.find(x => String(x.id) === btn.dataset.editB);
      if(!b) return;
      editBreakingId = b.id;
      document.getElementById("bTeks").value = b.teks;
      document.getElementById("bAktif").value = String(b.aktif);
      document.getElementById("bUrutan").value = b.urutan;
      const msg = document.getElementById("breakingMsg");
      if(msg) msg.textContent = "Mode edit: ubah lalu Simpan.";
      window.scrollTo({ top: document.getElementById("breakingSection").offsetTop, behavior: "smooth" });
    });
  });
  
  document.querySelectorAll("[data-toggle-b]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const b = breakingList.find(x => String(x.id) === btn.dataset.toggleB);
      if(!b) return;
      const newAktif = !b.aktif;
      try{
        const res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${b.id}`, {
          method: "PATCH",
          headers: { ...authHeaders(), Prefer: "return=representation" },
          body: JSON.stringify({ aktif: newAktif })
        });
        if(!res.ok) throw new Error("Gagal toggle");
        await muatBreakingAdmin();
      }catch(err){
        alert(err.message);
      }
    });
  });
  
  document.querySelectorAll("[data-del-b]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if(!confirm("Hapus breaking news ini?")) return;
      try{
        const res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${btn.dataset.delB}`, {
          method: "DELETE",
          headers: authHeaders()
        });
        if(!res.ok) throw new Error("Gagal hapus");
        await muatBreakingAdmin();
      }catch(err){
        alert(err.message);
      }
    });
  });
}

function resetBreakingForm(){
  editBreakingId = null;
  const form = document.getElementById("breakingForm");
  if(form) form.reset();
  const urut = document.getElementById("bUrutan");
  if(urut) urut.value = 0;
  const msg = document.getElementById("breakingMsg");
  if(msg) msg.textContent = "Mode breaking news baru.";
}

// ====== AKHIR CRUD BREAKING NEWS ======

function formatTanggal(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function renderAdmin() {
  const totalEl = document.getElementById("statTotal");
  const draftEl = document.getElementById("statDraft");
  const jadwalEl = document.getElementById("statJadwal");
  const listEl = document.getElementById("adminList");
  if (!totalEl || !listEl) return;

  totalEl.textContent = artikel.length;
  if (draftEl) draftEl.textContent = artikel.filter(a => !a.is_published).length;
  if (jadwalEl) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    jadwalEl.textContent = artikel.filter(a => {
      if (!a.publish_date) return false;
      const d = new Date(a.publish_date);
      return !isNaN(d) && d > today && !a.is_published;
    }).length;
  }

  if (!artikel.length) {
    listEl.innerHTML = "<p>Belum ada artikel.</p>";
    return;
  }

  listEl.innerHTML = artikel.map(a => `
    <div class="admin-item">
      <div>
        <strong>${esc(a.title)}</strong>
        <small>${esc(LABEL[a.category] || a.category || "-")} • ${a.is_published ? "Terbit" : "Draft"} • ${esc(formatTanggal(a.publish_date || a.created_at))}</small>
      </div>
      <div>
        <button type="button" data-edit="${a.id}">Edit</button>
        <button type="button" data-del="${a.id}">Hapus</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => {
      const a = artikel.find(x => String(x.id) === btn.dataset.edit);
      if (!a) return;
      editId = a.id;
      document.getElementById("aJudul").value = a.title || "";
      document.getElementById("aKategori").value = a.category || "";
      document.getElementById("aPenulis").value = a.author || "";
      document.getElementById("aRingkasan").value = a.excerpt || "";
      document.getElementById("aIsi").value = a.content || "";
      document.getElementById("aTag").value = a.tags || "";
      document.getElementById("aGambar").value = a.image_url || "";
      const statusEl = document.getElementById("aStatus");
      if (statusEl) statusEl.value = a.is_published ? "terbit" : "draft";
      const tglEl = document.getElementById("aTanggal");
      if (tglEl) tglEl.value = a.publish_date ? String(a.publish_date).slice(0, 10) : "";
      const pv = document.getElementById("fotoPreview");
      if (pv) {
        if (a.image_url) { pv.src = a.image_url; pv.classList.add("show"); }
        else pv.classList.remove("show");
      }
      const msg = document.getElementById("adminMsg");
      if (msg) msg.textContent = "Mode edit: ubah lalu Simpan Artikel.";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Hapus artikel?")) return;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${btn.dataset.del}`, {
          method: "DELETE",
          headers: authHeaders()
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || "Gagal menghapus artikel");
        }
        await muatDariSupabase();
        renderAdmin();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

function resetFormBaru() {
  editId = null;
  const form = document.getElementById("adminForm");
  if (form) form.reset();
  const pv = document.getElementById("fotoPreview");
  if (pv) pv.classList.remove("show");
  const msg = document.getElementById("adminMsg");
  if (msg) msg.textContent = "Mode artikel baru.";
  const up = document.getElementById("uploadStatus");
  if (up) up.textContent = "";
}

const fotoEl = document.getElementById("aFoto");
if (fotoEl) {
  fotoEl.addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById("uploadStatus");
    if (file.size > 2 * 1024 * 1024) {
      if (statusEl) statusEl.textContent = "Maks 2MB.";
      return;
    }
    if (statusEl) statusEl.textContent = "Mengupload...";
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd });
      const data = await res.json();
      if (!data.secure_url) throw new Error("Upload gagal");
      document.getElementById("aGambar").value = data.secure_url;
      const pv = document.getElementById("fotoPreview");
      if (pv) { pv.src = data.secure_url; pv.classList.add("show"); }
      if (statusEl) statusEl.textContent = "Upload berhasil";
    } catch {
      if (statusEl) statusEl.textContent = "Upload gagal";
    }
  });
}

const adminBaruBtn = document.getElementById("adminBaru");
if (adminBaruBtn) adminBaruBtn.addEventListener("click", resetFormBaru);

const adminForm = document.getElementById("adminForm");
if (adminForm) {
  adminForm.addEventListener("submit", async e => {
    e.preventDefault();
    const title = document.getElementById("aJudul").value.trim();
    if (!title) {
      document.getElementById("adminMsg").textContent = "Judul wajib diisi.";
      return;
    }
    const status = document.getElementById("aStatus").value;
    const tglVal = document.getElementById("aTanggal").value;
    const payload = {
      title,
      slug: slugify(title),
      category: document.getElementById("aKategori").value,
      author: document.getElementById("aPenulis").value,
      excerpt: document.getElementById("aRingkasan").value,
      content: document.getElementById("aIsi").value,
      image_url: document.getElementById("aGambar").value || null,
      tags: document.getElementById("aTag").value,
      publish_date: tglVal || null,
      is_published: status === "terbit"
    };
    try {
      let res;
      if (editId) {
        res = await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${editId}`, {
          method: "PATCH",
          headers: { ...authHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${SUPABASE_URL}/rest/v1/articles`, {
          method: "POST",
          headers: { ...authHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(payload)
        });
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Gagal menyimpan artikel. Cek RLS / login editor.");
      }
      document.getElementById("adminMsg").textContent = "Artikel berhasil disimpan.";
      resetFormBaru();
      await muatDariSupabase();
      renderAdmin();
    } catch (err) {
      document.getElementById("adminMsg").textContent = err.message;
    }
  });
}

// ====== [BARU] Event listener untuk form breaking news ======
const breakingForm = document.getElementById("breakingForm");
if(breakingForm){
  breakingForm.addEventListener("submit", async e => {
    e.preventDefault();
    const teks = document.getElementById("bTeks").value.trim();
    if(!teks){
      document.getElementById("breakingMsg").textContent = "Teks wajib diisi.";
      return;
    }
    const payload = {
      teks,
      aktif: document.getElementById("bAktif").value === "true",
      urutan: parseInt(document.getElementById("bUrutan").value) || 0
    };
    try{
      let res;
      if(editBreakingId){
        res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news?id=eq.${editBreakingId}`, {
          method: "PATCH",
          headers: { ...authHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(payload)
        });
      }else{
        res = await fetch(`${SUPABASE_URL}/rest/v1/breaking_news`, {
          method: "POST",
          headers: { ...authHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(payload)
        });
      }
      if(!res.ok){
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Gagal menyimpan");
      }
      document.getElementById("breakingMsg").textContent = "Breaking news berhasil disimpan.";
      resetBreakingForm();
      await muatBreakingAdmin();
    }catch(err){
      document.getElementById("breakingMsg").textContent = err.message;
    }
  });
}

const breakingBaruBtn = document.getElementById("breakingBaru");
if(breakingBaruBtn) breakingBaruBtn.addEventListener("click", resetBreakingForm);
// ====== AKHIR event listener breaking news ======

try {
  const saved = sessionStorage.getItem("panrita_session");
  if (saved) session = JSON.parse(saved);
} catch {}

if (session) tampilkanPanel(); else tampilkanLogin();

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    const msgEl = document.getElementById("loginMsg");
    if (msgEl) msgEl.textContent = "Memeriksa...";
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          email: document.getElementById("loginEmail").value,
          password: document.getElementById("loginPassword").value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error_description || data.msg || "Login gagal");
      simpanSession(data);
      await muatDariSupabase();
      renderAdmin();
      muatBreakingAdmin(); // [BARU] Muat breaking news setelah login
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message;
    }
  });
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) logoutBtn.addEventListener("click", () => simpanSession(null));

(async () => {
  await muatDariSupabase();
  if (session) {
    renderAdmin();
    muatBreakingAdmin(); // [BARU] Muat breaking news saat init
  }
})();
