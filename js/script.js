import { SUPABASE_URL, SUPABASE_ANON_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_PRESET } from "./config.js";

const LABEL = {nasional:"Nasional",sulawesi:"Sulawesi Insight",pendidikan:"Pendidikan",ekonomi:"Ekonomi & UMKM",teknologi:"Teknologi & AI",pemerintahan:"Pemerintahan",budaya:"Budaya",opini:"Opini",tokoh:"Tokoh Inspiratif",kesehatan:"Kesehatan","gaya-hidup":"Gaya Hidup",olahraga:"Olah Raga"};

const TOKOH = [
{inisial:"??",nama:"ANDI SAIFUL",peran:"SEKERTARIS IPMI PANRITA — Bulukumba",cerita:"Meyakini bahwa literasi digital harus dimulai dari guru, bukan dari gawai."},
{inisial:"??",nama:"ANDI BATARA, S.Pd Gr",peran:"KETUA IPMI PANRITA",cerita:"Membangun sekolah yang aman, disiplin, dan menyenangkan untuk belajar."},
{inisial:"RA",nama:"Rahma Anggraini",peran:"Pelaku UMKM — Kuliner Lokal",cerita:"Dari dapur rumah ke etalase digital, tanpa meninggalkan cita rasa asli."},
];

const DOKUMEN = {
pedoman:{judul:"Pedoman Media Siber",isi:"<p>MO Panrita Insight berpegang pada kode etik jurnalistik, Undang-Undang Pers, dan Pedoman Media Siber.</p>"},
privasi:{judul:"Kebijakan Privasi",isi:"<p>Kami hanya mengumpulkan data yang diperlukan. Data tidak diperjualbelikan.</p>"},
disclaimer:{judul:"Disclaimer",isi:"<p>Artikel disajikan untuk informasi dan edukasi. Opini penulis adalah tanggung jawab penulis.</p>"}
};

const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"], BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"], now=new Date();
document.getElementById("tanggalHariIni").textContent = `${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} ${now.getFullYear()}`;
document.getElementById("tahun").textContent = now.getFullYear();

let artikel=[], filterAktif="semua", kataCari="", slideIndex=0;
let statusMuat="loading";

function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

function formatTanggalIndo(iso){
  if(!iso) return "";
  const d = new Date(iso);
  if(isNaN(d.getTime())) return String(iso);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

// ====== FUNGSI BREAKING NEWS ======
async function muatBreakingNews(){
  try{
    const url = `${SUPABASE_URL}/rest/v1/breaking_news` +
      `?select=id,teks,urutan` +
      `&aktif=eq.true` +
      `&order=urutan.asc,created_at.desc`;
    const res = await fetch(url, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      }
    });
    if(!res.ok){
      console.warn("Breaking news: fetch gagal, pakai fallback");
      return;
    }
    const data = await res.json();
    if(Array.isArray(data) && data.length > 0){
      const ticker = data.map(d => d.teks).join("  •  ");
      document.getElementById("tickerTeks").textContent = `BREAKING: ${ticker}  •  `;
    }
  }catch(e){
    console.warn("Breaking news: error", e);
  }
}
// ====== AKHIR FUNGSI BREAKING NEWS ======

// ====== [BARU] FUNGSI VIDEO — DIPISAH DARI muatBreakingNews ======
function ubahKeEmbedUrl(url) {
  if (!url) return "";
  const match = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? "https://youtube.com/embed/" + match[1] : "";
}

async function muatVideo() {
  try {
    const url = `${SUPABASE_URL}/rest/v1/video` +
      `?select=id,title,category,description,video_url,created_at` +
      `&order=created_at.desc`;
      

    const res = await fetch(url, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) {
      console.warn("Video: fetch gagal, pakai fallback");
      return;
    }

    const data = await res.json();
    const grid = document.getElementById("videoGrid");

    if (grid && Array.isArray(data) && data.length > 0) {
      grid.innerHTML = data.map(v => {
        const embedUrl = ubahKeEmbedUrl(v.video_url);
        const kategori = esc((v.category || "PILIHAN").toUpperCase());
        const judul = esc(v.title || "");
        const deskripsi = esc(v.description || "");

        return `
          <div class="video-box">
            <p class="video-label">VIDEO &bull; ${kategori}</p>
            <h3>${judul}</h3>
            ${embedUrl ? `
              <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:8px;margin:10px 0;">
                <iframe src="${embedUrl}" title="${judul}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
              </div>
            ` : ""}
            <p>${deskripsi}</p>
          </div>
        `;
      }).join("");
    } else if (grid) {
      grid.innerHTML = `<p style="text-align:center;padding:40px;color:#6b7280">Belum ada video.</p>`;
    }
  } catch (e) {
    console.warn("Video: error", e);
  }
}
// ====== AKHIR FUNGSI VIDEO ======

// ====== [FITUR: BANNER] TAMPILKAN BANNER DI BERANDA ======
async function muatBanners() {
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
      console.warn("Banner: fetch gagal");
      return;
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return;

    // Filter jadwal tayang di JS
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    const bannersAktif = data.filter(b => {
      if (b.mulai) {
        const mulai = new Date(b.mulai);
        if (mulai > hariIni) return false;
      }
      if (b.berakhir) {
        const berakhir = new Date(b.berakhir);
        if (berakhir < hariIni) return false;
      }
      return true;
    });

    // Kelompokkan per slot
    const slotMap = {};
    bannersAktif.forEach(b => {
      if (!slotMap[b.slot_position]) slotMap[b.slot_position] = [];
      slotMap[b.slot_position].push(b);
    });

    // Render per slot
    const slots = ["atas", "tengah", "bawah"];
    slots.forEach(slot => {
      const container = document.getElementById(`banner-${slot}`);
      if (!container) return;
      const banners = slotMap[slot];
      if (!banners || banners.length === 0) {
        container.innerHTML = "";
        return;
      }
      container.innerHTML = banners.map(b => `
        <div class="banner-item">
          <span class="banner-label">Iklan / Sponsored</span>
          <a href="${esc(b.link_url || '#')}" target="_blank" rel="noopener sponsored">
            <img src="${esc(b.image_url)}" alt="${esc(b.alt_text || 'Banner iklan')}" loading="lazy">
          </a>
        </div>
      `).join("");
    });
  } catch (e) {
    console.warn("Banner: error", e);
  }
}
// ====== [FITUR: BANNER] AKHIR ======

async function muatDariSupabase(){
  statusMuat = "loading";
  renderBerita();
  try{
    const url = `${SUPABASE_URL}/rest/v1/articles` +
      `?select=id,title,category,excerpt,content,image_url,author,is_published,created_at,slug,tags,publish_date` +
      `&is_published=eq.true` +
      `&order=created_at.desc` +
      `&limit=50`;
    const res = await fetch(url, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      }
    });
    if(!res.ok){
      const errText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errText}`);
    }
    const data = await res.json();
    if(!Array.isArray(data) || data.length === 0){
      artikel = []; statusMuat = "kosong";
    } else {
      artikel = data.map(d => ({
        id:        d.id,
        kategori:  d.category || "",
        judul:     d.title || "(tanpa judul)",
        penulis:   d.author || "Redaksi",
        tanggal:   formatTanggalIndo(d.publish_date || d.created_at),
        ringkasan: d.excerpt || "",
        isi:       Array.isArray(d.content) ? d.content : String(d.content || "").split(/\n\s*\n/).filter(Boolean),
        tag:       d.tags || "",
        status:    d.is_published ? "terbit" : "draft",
        gambar:    d.image_url || "",
        slug:      d.slug || ""
      }));
      statusMuat = "sukses";
    }
  }catch(e){
    console.error("Gagal memuat dari Supabase:", e);
    artikel = []; statusMuat = "gagal";
  }
}

function artikelTayang(){ return artikel.filter(a=>a.status==="terbit"); }

// ====== Ticker default ======
document.getElementById("tickerTeks").textContent = "BREAKING: Memuat berita terkini...";

const grid=document.getElementById("beritaGrid"), emptyEl=document.getElementById("beritaEmpty");
function thumbHTML(a){ return a.gambar ? `<div class="thumb has-img"><img src="${esc(a.gambar)}" alt="" loading="lazy"></div>` : `<div class="thumb t-${a.kategori}">${esc(LABEL[a.kategori]||a.kategori)}</div>`; }

function renderBerita(){
  if(statusMuat === "loading"){
    grid.innerHTML = Array(6).fill(0).map(()=>`<article class="card card-skeleton"><div class="thumb skeleton"></div><div class="card-body"><div class="skeleton-line" style="width:30%"></div><div class="skeleton-line" style="width:80%;height:18px"></div><div class="skeleton-line" style="width:60%"></div><div class="skeleton-line" style="width:90%"></div></div></article>`).join("");
    emptyEl.hidden = true; return;
  }
  if(statusMuat === "gagal"){
    grid.innerHTML = `<div class="state-message" style="grid-column:1/-1"><h3>⚠️ Gagal memuat artikel</h3><p>Koneksi ke Supabase terputus. Periksa koneksi internet Anda.</p><button class="btn btn-primary" id="retryBtn">Coba Lagi</button></div>`;
    document.getElementById("retryBtn").addEventListener("click", async ()=>{ await muatDariSupabase(); renderSemua(); });
    emptyEl.hidden = true; return;
  }
  if(statusMuat === "kosong"){
    grid.innerHTML = `<div class="state-message" style="grid-column:1/-1"><h3>📭 Belum ada artikel tayang</h3><p>Silakan tambahkan artikel melalui panel admin.</p><a href="pages/admin.html" class="btn btn-primary">Buka Admin</a></div>`;
    emptyEl.hidden = true; return;
  }
  const list = artikelTayang().filter(a => (filterAktif==="semua"||a.kategori===filterAktif) && (!kataCari || (a.judul+" "+a.ringkasan+" "+(a.tag||"")).toLowerCase().includes(kataCari)));
  grid.innerHTML = list.map(a=>`<article class="card">${thumbHTML(a)}<div class="card-body"><span class="chip">${esc(LABEL[a.kategori]||a.kategori)}</span><h3>${esc(a.judul)}</h3><p class="meta">Oleh ${esc(a.penulis)} &bull; ${esc(a.tanggal)}</p><p>${esc(a.ringkasan)}</p><button class="link-btn" data-baca="${a.id}">Baca selengkapnya &rarr;</button></div></article>`).join("");
  emptyEl.hidden = list.length>0;
  grid.querySelectorAll("[data-baca]").forEach(b=>b.addEventListener("click",()=>bukaArtikel(b.dataset.baca)));
  renderHero();
}

function renderHero(){
  const utama = artikelTayang()[0]; if(!utama) return;
  document.getElementById("heroJudul").textContent = utama.judul;
  document.getElementById("heroMeta").textContent = `Oleh ${utama.penulis} • ${utama.tanggal}`;
  document.getElementById("heroLead").textContent = utama.ringkasan;
  document.getElementById("heroBaca").onclick = ()=> bukaArtikel(utama.id);
}

function bukaArtikel(id){
  const a=artikel.find(x=>String(x.id)===String(id)); if(!a) return;
  document.getElementById("modalKategori").textContent=LABEL[a.kategori]||a.kategori;
  document.getElementById("modalJudul").textContent=a.judul;
  document.getElementById("modalMeta").textContent=`Oleh ${a.penulis} • ${a.tanggal} • Status: ${a.status}`;
  const img=document.getElementById("modalGambar"); if(a.gambar){img.src=a.gambar; img.hidden=false;} else img.hidden=true;
  document.getElementById("modalIsi").innerHTML=a.isi.map(p=>`<p>${esc(p)}</p>`).join("") +
    `<div style="margin-top:20px;padding-top:16px;border-top:1px solid #e5e7eb">` +
    `<a href="pages/article.html?slug=${encodeURIComponent(a.slug)}" class="btn btn-primary" style="display:inline-block;padding:10px 20px;text-decoration:none">📖 Baca di Halaman Penuh</a>` +
    `</div>`;
  document.getElementById("modalTag").textContent=a.tag||"-";
  document.getElementById("modal").hidden=false;
}

const slideBox=document.getElementById("slideBox"), slideDots=document.getElementById("slideDots");
function renderSlider(){
  const pilihan=artikelTayang().slice(0,3); if(!pilihan.length) return;
  slideIndex = ((slideIndex % pilihan.length)+pilihan.length)%pilihan.length;
  const a=pilihan[slideIndex];
  slideBox.innerHTML=`<div class="slide-card"><span class="chip">${esc(LABEL[a.kategori])}</span><h4>${esc(a.judul)}</h4><p>${esc(a.ringkasan)}</p><button class="link-btn" data-baca="${a.id}">Baca &rarr;</button></div>`;
  slideDots.innerHTML=pilihan.map((_,i)=>`<button class="${i===slideIndex?"on":""}" aria-label="Slide ${i+1}"></button>`).join("");
  slideBox.querySelector("[data-baca]").addEventListener("click",e=>bukaArtikel(e.target.dataset.baca));
  slideDots.querySelectorAll("button").forEach((d,i)=>d.addEventListener("click",()=>{slideIndex=i;renderSlider();}));
}
document.getElementById("slidePrev").addEventListener("click",()=>{slideIndex--;renderSlider();});
document.getElementById("slideNext").addEventListener("click",()=>{slideIndex++;renderSlider();});
setInterval(()=>{slideIndex++;renderSlider();},9000);

function renderPopuler(){
  document.getElementById("populerList").innerHTML = artikelTayang().slice(0,5).map(a=>`<li><a href="#" data-baca="${a.id}">${esc(a.judul)}</a><span>${esc(LABEL[a.kategori])}</span></li>`).join("");
  document.querySelectorAll("#populerList [data-baca]").forEach(x=>x.addEventListener("click",e=>{e.preventDefault();bukaArtikel(x.dataset.baca);}));
}

function renderTokoh(){ document.getElementById("tokohGrid").innerHTML = TOKOH.map(t=>`<div class="tokoh-card"><div class="tokoh-foto">${t.inisial}</div><div><strong>${esc(t.nama)}</strong><span>${esc(t.peran)}</span><p>${esc(t.cerita)}</p></div></div>`).join(""); }

document.querySelectorAll("#filterBerita button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.remove("active"));b.classList.add("active");filterAktif=b.dataset.filter;renderBerita();}));
document.querySelectorAll("[data-nav-kategori]").forEach(a=>a.addEventListener("click",()=>{filterAktif=a.dataset.navKategori;document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.toggle("active",x.dataset.filter===filterAktif));renderBerita();}));
document.querySelectorAll("[data-ke]").forEach(b=>b.addEventListener("click",()=>{filterAktif=b.dataset.ke;document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.toggle("active",x.dataset.filter===filterAktif));renderBerita();document.getElementById("berita").scrollIntoView({behavior:"smooth"});}));
const navLinks=document.getElementById("navLinks");
document.getElementById("navToggle").addEventListener("click",()=>navLinks.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(l=>l.addEventListener("click",()=>{document.querySelectorAll(".nav-links a").forEach(x=>x.classList.remove("active"));l.classList.add("active");navLinks.classList.remove("open");}));
const searchInput=document.getElementById("searchInput");
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();kataCari=searchInput.value.trim().toLowerCase();renderBerita();document.getElementById("berita").scrollIntoView({behavior:"smooth"});});
searchInput.addEventListener("input",()=>{kataCari=searchInput.value.trim().toLowerCase();renderBerita();});

function tutup(id){document.getElementById(id).hidden=true;}
document.getElementById("modalClose").addEventListener("click",()=>tutup("modal"));
document.getElementById("modal").addEventListener("click",e=>{if(e.target.id==="modal")tutup("modal");});
document.getElementById("docClose").addEventListener("click",()=>tutup("docModal"));
document.getElementById("docModal").addEventListener("click",e=>{if(e.target.id==="docModal")tutup("docModal");});
document.querySelectorAll(".footer-link").forEach(b=>b.addEventListener("click",()=>{const d=DOKUMEN[b.dataset.doc];document.getElementById("docJudul").textContent=d.judul;document.getElementById("docIsi").innerHTML=d.isi;document.getElementById("docModal").hidden=false;}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){tutup("modal");tutup("docModal");}});
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMsg").textContent=`Terima kasih! Email ${document.getElementById("newsletterEmail").value} sudah dicatat (demo — hubungkan ke layanan email saat sudah online).`;e.target.reset();});

async function salinTeks(teks, el){ try{ await navigator.clipboard.writeText(teks); el.textContent="Berhasil disalin! Tempelkan ke WhatsApp / email redaksi."; }catch{ el.textContent="Salin manual: "+teks; } }
document.getElementById("kontakForm").addEventListener("submit",e=>{e.preventDefault();const teks=`PESAN UNTUK REDAKSI PANRITA INSIGHT\nNama: ${document.getElementById("kontakNama").value}\nKontak: ${document.getElementById("kontakEmail").value}\nJenis: ${document.getElementById("kontakJenis").value}\n\n${document.getElementById("kontakIsi").value}`;salinTeks(teks, document.getElementById("kontakMsg"));});

// ====== renderSemua ======
function renderSemua(){ 
  renderBerita(); 
  renderSlider(); 
  renderPopuler(); 
  renderTokoh();
  muatBreakingNews();
  muatVideo();
  muatBanners();
}
(async ()=>{ await muatDariSupabase(); renderSemua(); })();
