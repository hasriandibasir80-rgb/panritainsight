import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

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
  olahraga: "Olah Raga"
};

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

const now = new Date();
const tglEl = document.getElementById("tanggalHariIni");
if (tglEl) tglEl.textContent = `${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} ${now.getFullYear()}`;
const tahunEl = document.getElementById("tahun");
if (tahunEl) tahunEl.textContent = now.getFullYear();

function esc(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatTanggal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

function getCategoryColor(cat) {
  const colors = {
    nasional: "#1e3a8a", sulawesi: "#047857", pendidikan: "#78350f",
    ekonomi: "#7c2d12", teknologi: "#581c87", pemerintahan: "#1e40af",
    budaya: "#854d0e", opini: "#374151", tokoh: "#065f46",
    kesehatan: "#9f1239", "gaya-hidup": "#0e7490", "olahraga": "#b91c1c"
  };
  return colors[cat] || "#c62828";
}

// ====== [BARU] Counter Pembaca ======
function incrementView(articleId) {
  // Cek sessionStorage — hanya increment 1x per session per artikel
  const viewedKey = `viewed_article_${articleId}`;
  if (sessionStorage.getItem(viewedKey)) return; // Sudah pernah dilihat di session ini

  fetch(`${SUPABASE_URL}/rest/v1/rpc/increment_view`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": "Bearer " + SUPABASE_ANON_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ article_id: articleId })
  })
    .then(res => {
      if (res.ok) {
        sessionStorage.setItem(viewedKey, "true"); // Tandai sudah di-view
        console.log(`View count incremented for article ${articleId}`);
      } else {
        console.warn("Gagal increment view count");
      }
    })
    .catch(err => console.warn("Error increment view:", err));
}
// ====== AKHIR Counter Pembaca ======

const params = new URLSearchParams(location.search);
const slug = params.get("slug");

async function loadArticle() {
  if (!slug) {
    document.getElementById("loading").innerHTML =
      `<div class="article-404">
        <h2>URL tidak valid</h2>
        <p>Slug artikel tidak ditemukan di URL.</p>
        <a href="../index.html" class="back-link">← Kembali ke Beranda</a>
      </div>`;
    return;
  }

  try {
    const url = `${SUPABASE_URL}/rest/v1/articles?slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&select=*`;
    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: "Bearer " + SUPABASE_ANON_KEY
      }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    if (!data.length) {
      document.getElementById("loading").innerHTML =
        `<div class="article-404">
          <h2>Artikel tidak ditemukan</h2>
          <p>Artikel dengan slug "${esc(slug)}" tidak ada atau belum dipublikasikan.</p>
          <a href="../index.html" class="back-link">← Kembali ke Beranda</a>
        </div>`;
      return;
    }

    const artikel = data[0];

    renderArticle(artikel);

    loadRelated(artikel);
  } catch (err) {
    document.getElementById("loading").innerHTML =
      `<div class="article-404">
        <h2>Gagal memuat artikel</h2>
        <p>Periksa koneksi internet Anda.</p>
        <a href="../index.html" class="back-link">← Kembali ke Beranda</a>
      </div>`;

    console.error(err);
  }
}

function renderArticle(a) {
  document.getElementById("loading").hidden = true;
  document.getElementById("articleBox").hidden = false;

  // [BARU] Increment view count
  incrementView(a.id);

  document.getElementById("kategori").textContent =
    LABEL[a.category] || a.category;

  document.getElementById("kategori").style.background =
    getCategoryColor(a.category);

  document.getElementById("judul").textContent =
    a.title;

  // [BARU] Tampilkan view count di meta
  const viewCount = a.view_count || 0;
  document.getElementById("meta").textContent =
    `Oleh ${a.author || "Redaksi"} • ${formatTanggal(a.publish_date || a.created_at)} • 👁️ ${viewCount} pembaca`;

  // [BARU] Tampilkan view count di elemen terpisah
  const viewEl = document.getElementById("viewCount");
  if (viewEl) {
    viewEl.textContent = `👁️ ${viewCount} orang telah membaca artikel ini`;
  }

  if (a.image_url) {
    const img = document.getElementById("gambar");
    img.src = a.image_url;
    img.hidden = false;
  }

  const isiContainer =
    document.getElementById("isi");

  const isiArray =
    Array.isArray(a.content)
      ? a.content
      : String(a.content || "")
          .split(/\n\s*\n/)
          .filter(Boolean);

  isiContainer.innerHTML =
    isiArray.map(p => `<p>${esc(p)}</p>`).join("");

  const tags =
    String(a.tags || "")
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);

  document.getElementById("tags").innerHTML =
    tags.map(tag =>
      `<span class="article-tag">#${esc(tag)}</span>`
    ).join("");

  updateSEO(a);
  setupShareButtons(a);
}

function updateSEO(a) {
  document.title =
    `${a.title} | Panrita Insight`;

  document.getElementById("metaDescription")
    .setAttribute(
      "content",
      a.excerpt || ""
    );

  document.getElementById("ogTitle")
    .setAttribute(
      "content",
      a.title
    );

  document.getElementById("ogDescription")
    .setAttribute(
      "content",
      a.excerpt || ""
    );

  document.getElementById("ogImage")
    .setAttribute(
      "content",
      a.image_url || ""
    );

  document.getElementById("ogUrl")
    .setAttribute(
      "content",
      window.location.href
    );
}

function setupShareButtons(a) {
  const artikelUrl = window.location.href;
  const shareText = encodeURIComponent(`${a.title}\n\n${a.excerpt || ""}\n\n${artikelUrl}`);

  document.getElementById("shareWa").href =
    `https://wa.me/?text=${shareText}`;

  document.getElementById("copyLinkBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(artikelUrl);
      const msg = document.getElementById("copyMsg");
      msg.style.display = "block";
      setTimeout(() => { msg.style.display = "none"; }, 3000);
    } catch {
      alert("Gagal menyalin link. Silakan copy manual dari address bar.");
    }
  });
}

async function loadRelated(article) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/articles?category=eq.${encodeURIComponent(article.category)}&id=neq.${article.id}&is_published=eq.true&limit=3&select=id,title,excerpt,slug,category`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + SUPABASE_ANON_KEY
        }
      }
    );

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const list = await res.json();

    document.getElementById("relatedGrid").innerHTML =
      list.map(a => `
        <div
          class="related-card"
          onclick="location.href='article.html?slug=${encodeURIComponent(a.slug)}'">
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.excerpt || "")}</p>
        </div>
      `).join("");
  } catch (err) {
    console.error(err);
  }
}

loadArticle();
