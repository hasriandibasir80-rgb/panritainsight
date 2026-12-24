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

// ====== Counter Pembaca ======
function incrementView(articleId) {
  const viewedKey = `viewed_article_${articleId}`;
  if (sessionStorage.getItem(viewedKey)) return;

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
        sessionStorage.setItem(viewedKey, "true");
        console.log(`View count incremented for article ${articleId}`);
      } else {
        console.warn("Gagal increment view count");
      }
    })
    .catch(err => console.warn("Error increment view:", err));
}
// ====== AKHIR Counter Pembaca ======

// ====== Lightbox untuk Gallery + Caption ======
function openLightbox(url, caption) {
  const existing = document.getElementById("lightbox");
  if (existing) existing.remove();

  const lightbox = document.createElement("div");
  lightbox.id = "lightbox";
  lightbox.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.92);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:zoom-out;padding:20px;box-sizing:border-box";

  const img = document.createElement("img");
  img.src = url;
  img.style.cssText = "max-width:95%;max-height:80%;object-fit:contain;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,0.5)";
  img.alt = caption || "Foto diperbesar";

  const closeBtn = document.createElement("button");
  closeBtn.innerHTML = "×";
  closeBtn.style.cssText = "position:absolute;top:20px;right:20px;background:white;border:none;border-radius:50%;width:44px;height:44px;font-size:24px;cursor:pointer;font-weight:bold;color:#1e3a5f;box-shadow:0 2px 8px rgba(0,0,0,0.3)";
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    lightbox.remove();
  });

  lightbox.appendChild(img);
  if (caption) {
    const cap = document.createElement("p");
    cap.textContent = caption;
    cap.style.cssText = "color:#fff;font-size:14px;font-style:italic;text-align:center;margin-top:12px;max-width:90%";
    lightbox.appendChild(cap);
  }
  lightbox.appendChild(closeBtn);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.remove();
  });

  const escHandler = (e) => {
    if (e.key === "Escape") {
      lightbox.remove();
      document.removeEventListener("keydown", escHandler);
    }
  };
  document.addEventListener("keydown", escHandler);

  document.body.appendChild(lightbox);
}
window.openLightbox = openLightbox;
// ====== AKHIR Lightbox ======

// ====== [B3 MARKER v2] Render isi artikel dengan marker gambar ======
function renderIsiDenganMarker(content, galleryUrls, allCaptions) {
  const isiArray = Array.isArray(content)
    ? content
    : String(content || "").split(/\n\s*\n/).filter(Boolean);

  return isiArray.map(p => {
    const parts = p.split(/\[IMG(\d+)\]/);

    if (parts.length === 1) {
      return `<p>${esc(p)}</p>`;
    }

    let html = '';
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        const teks = parts[i].trim();
        if (teks) html += `<p>${esc(teks)}</p>`;
      } else {
        const imgIndex = parseInt(parts[i]) - 1;
        const url = galleryUrls[imgIndex];
        const caption = allCaptions[imgIndex + 1] || '';

        if (url) {
          html += `<figure class="article-inline-image">
            <img src="${esc(url)}" alt="${esc(caption || `Gambar ${imgIndex + 1}`)}" loading="lazy">
            ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}
          </figure>`;
        } else {
          html += `<p class="marker-warning">[Gambar ${parts[i]} tidak tersedia]</p>`;
        }
      }
    }
    return html;
  }).join("");
}
// ====== [B3 MARKER v2] AKHIR ======

// ====== [B3 MARKER v3] Deteksi gambar yang sudah dipakai marker ======
// Fungsi ini scan isi artikel, kumpulkan index gambar yang sudah dipakai
// supaya galeri bawah tidak menampilkan gambar dobel
function getUsedMarkerIndexes(content) {
  const used = new Set();
  const text = Array.isArray(content) ? content.join('\n\n') : String(content || '');
  const matches = text.matchAll(/\[IMG(\d+)\]/g);
  for (const match of matches) {
    used.add(parseInt(match[1]) - 1); // konversi ke index 0-based
  }
  return used;
}
// ====== [B3 MARKER v3] AKHIR ======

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

  incrementView(a.id);

  document.getElementById("kategori").textContent =
    LABEL[a.category] || a.category;

  document.getElementById("kategori").style.background =
    getCategoryColor(a.category);

  document.getElementById("judul").textContent =
    a.title;

  const viewCount = a.view_count || 0;
  document.getElementById("meta").textContent =
    `Oleh ${a.author || "Redaksi"} • ${formatTanggal(a.publish_date || a.created_at)} • 👁 ${viewCount} pembaca`;

  const viewEl = document.getElementById("viewCount");
  if (viewEl) {
    viewEl.textContent = `👁 ${viewCount} orang telah membaca artikel ini`;
  }

  let allCaptions = [];
  try {
    allCaptions = a.image_captions ? JSON.parse(a.image_captions) : [];
    if (!Array.isArray(allCaptions)) allCaptions = [];
  } catch { allCaptions = []; }

  if (a.image_url) {
    const img = document.getElementById("gambar");
    img.src = a.image_url;
    img.alt = allCaptions[0] || a.title;
    img.hidden = false;
    const capUtama = document.getElementById("captionUtama");
    if (capUtama) {
      if (allCaptions[0]) {
        capUtama.textContent = allCaptions[0];
        capUtama.hidden = false;
      } else {
        capUtama.hidden = true;
      }
    }
  }

  let galleryUrls = [];
  try {
    galleryUrls = a.image_urls ? JSON.parse(a.image_urls) : [];
    if (!Array.isArray(galleryUrls)) galleryUrls = [];
  } catch {
    galleryUrls = [];
  }

  // ====== [B3 MARKER v3] Filter galeri: skip gambar yang sudah dipakai marker ======
  const usedIndexes = getUsedMarkerIndexes(a.content);
  let galleryItems = galleryUrls
    .map((url, i) => ({ url, caption: allCaptions[i + 1] || '', index: i }))
    .filter(item => item.url !== a.image_url && !usedIndexes.has(item.index));
  // ====== [B3 MARKER v3] AKHIR ======

  const galleryContainer = document.getElementById("galleryContainer");
  if (galleryContainer && galleryItems.length > 0) {
    galleryContainer.innerHTML = `
      <h3 style="margin:30px 0 15px 0;font-size:20px;color:#1e3a5f;border-bottom:2px solid #e5e7eb;padding-bottom:8px">📷 Galeri Foto (${galleryItems.length})</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px">
        ${galleryItems.map((item, i) => `
          <figure class="gallery-item" style="margin:0;cursor:zoom-in" onclick="openLightbox('${esc(item.url)}', '${esc(item.caption)}')">
            <div style="aspect-ratio:1;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb">
              <img src="${esc(item.url)}" loading="lazy" style="width:100%;height:100%;object-fit:cover" alt="${esc(item.caption || `Foto galeri ${i + 1}`)}">
            </div>
            ${item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : ''}
          </figure>
        `).join("")}
      </div>
    `;
    galleryContainer.hidden = false;
  } else if (galleryContainer) {
    galleryContainer.hidden = true;
  }

  // Isi artikel dengan dukungan marker gambar
  const isiContainer = document.getElementById("isi");
  isiContainer.innerHTML = renderIsiDenganMarker(a.content, galleryUrls, allCaptions);

  const tags = String(a.tags || "").split(",").map(t => t.trim()).filter(Boolean);
  document.getElementById("tags").innerHTML =
    tags.map(tag => `<span class="article-tag">#${esc(tag)}</span>`).join("");

  updateSEO(a);
  setupShareButtons(a);
  muatBannersArtikel();
}

function updateSEO(a) {
  document.title = `${a.title} | Panrita Insight`;
  document.getElementById("metaDescription").setAttribute("content", a.excerpt || "");
  document.getElementById("ogTitle").setAttribute("content", a.title);
  document.getElementById("ogDescription").setAttribute("content", a.excerpt || "");
  document.getElementById("ogImage").setAttribute("content", a.image_url || "");
  document.getElementById("ogUrl").setAttribute("content", window.location.href);
}

function setupShareButtons(a) {
  const artikelUrl = window.location.href;
  const shareText = encodeURIComponent(`${a.title}\n\n${a.excerpt || ""}\n\n${artikelUrl}`);

  document.getElementById("shareWa").href = `https://wa.me/?text=${shareText}`;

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
        <div class="related-card" onclick="location.href='article.html?slug=${encodeURIComponent(a.slug)}'">
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.excerpt || "")}</p>
        </div>
      `).join("");
  } catch (err) {
    console.error(err);
  }
}

// ====== [FITUR: BANNER] TAMPILKAN BANNER DI HALAMAN ARTIKEL ======
async function muatBannersArtikel() {
  try {
    const url = `${SUPABASE_URL}/rest/v1/banners` +
      `?select=*` +
      `&aktif=eq.true` +
      `&order=urutan.asc,created_at.desc`;

    const res = await fetch(url, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) {
      console.warn("Banner artikel: fetch gagal");
      return;
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return;

    const tanggalLokalStr = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const hariIniStr = tanggalLokalStr(new Date());
    const bannersAktif = data.filter(b => {
      const mulai = b.mulai ? String(b.mulai).slice(0,10) : null;
      const berakhir = b.berakhir ? String(b.berakhir).slice(0,10) : null;
      if (mulai && mulai > hariIniStr) return false;
      if (berakhir && berakhir < hariIniStr) return false;
      return true;
    });

    const slotMap = {};
    bannersAktif.forEach(b => {
      if (!slotMap[b.slot_position]) slotMap[b.slot_position] = [];
      slotMap[b.slot_position].push(b);
    });

    const sidebarContainer = document.getElementById("banner-sidebar");
    if (sidebarContainer) {
      const banners = slotMap["sidebar"];
      if (banners && banners.length > 0) {
        sidebarContainer.innerHTML = banners.map(b => `
          <div class="banner-item">
            <span class="banner-label">Iklan / Sponsored</span>
            <a href="${esc(b.link_url || '#')}" target="_blank" rel="noopener sponsored">
              <img src="${esc(b.image_url)}" alt="${esc(b.alt_text || 'Banner iklan')}" loading="lazy">
            </a>
          </div>
        `).join("");
      } else {
        sidebarContainer.innerHTML = "";
      }
    }

    const artikelContainer = document.getElementById("banner-artikel");
    if (artikelContainer) {
      const banners = slotMap["artikel"];
      if (banners && banners.length > 0) {
        artikelContainer.innerHTML = banners.map(b => `
          <div class="banner-item">
            <span class="banner-label">Iklan / Sponsored</span>
            <a href="${esc(b.link_url || '#')}" target="_blank" rel="noopener sponsored">
              <img src="${esc(b.image_url)}" alt="${esc(b.alt_text || 'Banner iklan')}" loading="lazy">
            </a>
          </div>
        `).join("");

        const isiContainer = document.getElementById("isi");
        if (isiContainer) {
          const paragraphs = isiContainer.querySelectorAll("p");
          if (paragraphs.length >= 3) {
            paragraphs[2].after(artikelContainer);
          }
        }
      } else {
        artikelContainer.innerHTML = "";
      }
    }
  } catch (e) {
    console.warn("Banner artikel: error", e);
  }
}
// ====== [FITUR: BANNER] AKHIR ======

loadArticle();
