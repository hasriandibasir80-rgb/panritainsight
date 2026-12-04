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
  "olahraga": "Olah Raga"
};

let artikel = [];
let editId = null;
let session = null;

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
    if (!res.ok) return;
    const data = await res.json();
    artikel = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(err);
  }
}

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
  // Jadwal = terbit di masa depan (publish_date > hari ini) & belum terbit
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
      // Perbaikan: isi juga status & tanggal, yang hilang di versi sebelumnya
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
      await fetch(`${SUPABASE_URL}/rest/v1/articles?id=eq.${btn.dataset.del}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      await muatDariSupabase();
      renderAdmin();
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
    muatBreakingAdmin(); // [BARU] Muat breaking news di admin
  }
})();
