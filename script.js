import { SUPABASE_URL, SUPABASE_ANON_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_PRESET } from "./config.js";
const LABEL = {nasional:"Nasional",sulawesi:"Sulawesi Insight",pendidikan:"Pendidikan",ekonomi:"Ekonomi & UMKM",teknologi:"Teknologi & AI",pemerintahan:"Pemerintahan",budaya:"Budaya",opini:"Opini",tokoh:"Tokoh Inspiratif",kesehatan:"Kesehatan","gaya-hidup":"Gaya Hidup"};
const TOKOH = [
{inisial:"HB",nama:"Hasriandi Basir, S.Pd",peran:"Guru & Penggerak Literasi — Bulukumba",cerita:"Meyakini bahwa literasi digital harus dimulai dari guru, bukan dari gawai."},
{inisial:"IM",nama:"ANDI BATARA, S.Pd Gr",peran:"KETUA IPMI PANRITA",cerita:"Membangun sekolah yang aman, disiplin, dan menyenangkan untuk belajar."},
{inisial:"RA",nama:"Rahma Anggraini",peran:"Pelaku UMKM — Kuliner Lokal",cerita:"Dari dapur rumah ke etalase digital, tanpa meninggalkan cita rasa asli."},
];
const DOKUMEN = {
pedoman:{judul:"Pedoman Media Siber",isi:"<p>Tabloid Panrita Insight berpegang pada kode etik jurnalistik, Undang-Undang Pers, dan Pedoman Media Siber.</p>"},
privasi:{judul:"Kebijakan Privasi",isi:"<p>Kami hanya mengumpulkan data yang diperlukan. Data tidak diperjualbelikan.</p>"},
disclaimer:{judul:"Disclaimer",isi:"<p>Artikel disajikan untuk informasi dan edukasi. Opini penulis adalah tanggung jawab penulis.</p>"}
};
// Fallback kalau Supabase kosong / offline — 3 artikel contoh saja, sisanya dari Supabase
const FALLBACK = [
{id:1,kategori:"pendidikan",judul:"Literasi Digital Jadi Kunci: Guru Sulawesi Selatan Siap Sambut Kelas Berbasis AI",penulis:"Redaksi Panrita Insight",tanggal:"Kamis, 3 Desember 2026",ringkasan:"Bukan soal mengganti guru dengan teknologi, tetapi soal memberi guru alat yang lebih tajam.",isi:["Kelas yang baik tidak ditentukan oleh canggihnya alat, tetapi oleh jernihnya tujuan belajar."],tag:"literasi digital, pendidikan, AI",status:"terbit",gambar:""},
{id:2,kategori:"sulawesi",judul:"Bulukumba Bergerak: Literasi dan UMKM Jadi Dua Sayap Pembangunan Daerah",penulis:"Reporter Daerah",tanggal:"Rabu, 2 Desember 2026",ringkasan:"Pembangunan daerah tidak hanya soal infrastruktur.",isi:["Bulukumba memiliki modal besar: budaya maritim, kerajinan, kuliner, dan masyarakat yang pekerja keras."],tag:"sulawesi selatan, bulukumba, umkm",status:"terbit",gambar:""},
{id:3,kategori:"nasional",judul:"Nasional: Literasi Informasi Jadi Kebutuhan, Bukan Lagi Pelengkap",penulis:"Redaksi Panrita Insight",tanggal:"Rabu, 2 Desember 2026",ringkasan:"Di tengah banjir informasi, kemampuan memilah kabar benar menjadi keterampilan hidup.",isi:["Setiap hari, jutaan pesan beredar di grup chat dan media sosial."],tag:"informasi nasional, literasi",status:"terbit",gambar:""},
];
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"], BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"], now=new Date();
document.getElementById("tanggalHariIni").textContent = `${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} ${now.getFullYear()}`;
document.getElementById("tahun").textContent = now.getFullYear();
let artikel=[...FALLBACK], filterAktif="semua", kataCari="", slideIndex=0, editId=null, session=null;
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function authHeaders(){ const h={"apikey":SUPABASE_ANON_KEY,"Content-Type":"application/json"}; if(session?.access_token) h["Authorization"]="Bearer "+session.access_token; return h; }
async function muatDariSupabase(){
  try{
    const res = await fetch(`${SUPABASE_URL}/rest/v1/artikel?select=*&order=created_at.desc`, {headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY}});
    if(!res.ok) return;
    const data = await res.json();
    if(Array.isArray(data) && data.length){
      artikel = data.map(d=>({id:d.id,kategori:d.kategori,judul:d.judul,penulis:d.penulis,tanggal:d.tanggal,ringkasan:d.ringkasan,isi:Array.isArray(d.isi)?d.isi:String(d.isi||"").split(/\n\s*\n/).filter(Boolean),tag:d.tag||"",status:d.status||"terbit",gambar:d.gambar||""}));
    }
  }catch(e){ console.warn("Supabase belum bisa dijangkau, pakai fallback.", e); }
}
function artikelTayang(){ return artikel.filter(a=>a.status==="terbit"); }
document.getElementById("tickerTeks").textContent = "BREAKING: Literasi digital jadi fokus utama Panrita Insight  •  UMKM Bulukumba naik kelas lewat cerita dan data  •  Guru Sulawesi Selatan siap sambut kelas berbasis AI  •  ";
// Render
const grid=document.getElementById("beritaGrid"), emptyEl=document.getElementById("beritaEmpty");
function thumbHTML(a){ return a.gambar ? `<div class="thumb has-img"><img src="${esc(a.gambar)}" alt="" loading="lazy"></div>` : `<div class="thumb t-${a.kategori}">${esc(LABEL[a.kategori]||a.kategori)}</div>`; }
function renderBerita(){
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
  document.getElementById("modalIsi").innerHTML=a.isi.map(p=>`<p>${esc(p)}</p>`).join("");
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
document.addEventListener("keydown",e=>{if(e.key==="Escape"){tutup("modal");tutup("docModal");tutup("adminModal");tutup("loginModal");}});
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMsg").textContent=`Terima kasih! Email ${document.getElementById("newsletterEmail").value} sudah dicatat (demo — hubungkan ke layanan email saat sudah online).`;e.target.reset();});
async function salinTeks(teks, el){ try{ await navigator.clipboard.writeText(teks); el.textContent="Berhasil disalin! Tempelkan ke WhatsApp / email redaksi."; }catch{ el.textContent="Salin manual: "+teks; } }
document.getElementById("kontakForm").addEventListener("submit",e=>{e.preventDefault();const teks=`PESAN UNTUK REDAKSI PANRITA INSIGHT\nNama: ${document.getElementById("kontakNama").value}\nKontak: ${document.getElementById("kontakEmail").value}\nJenis: ${document.getElementById("kontakJenis").value}\n\n${document.getElementById("kontakIsi").value}`;salinTeks(teks, document.getElementById("kontakMsg"));});
// === AUTH EDITOR - Panel disembunyikan untuk pengunjung ===
function simpanSession(s){ session=s; if(s) sessionStorage.setItem("panrita_session", JSON.stringify(s)); else sessionStorage.removeItem("panrita_session"); updateAdminUI(); }
function updateAdminUI(){ document.getElementById("adminBtn").hidden = !session; }
try{ const saved=sessionStorage.getItem("panrita_session"); if(saved) session=JSON.parse(saved); }catch{}
updateAdminUI();
function bukaLogin(){ document.getElementById("loginModal").hidden=false; }
document.getElementById("loginClose").addEventListener("click",()=>tutup("loginModal"));
document.getElementById("loginModal").addEventListener("click",e=>{if(e.target.id==="loginModal")tutup("loginModal");});
// Cara masuk editor: buka panritainsight.online/?redaksi — tidak ada link publik
if(new URLSearchParams(location.search).has("redaksi")){ if(!session) bukaLogin(); else document.getElementById("adminModal").hidden=false; }
document.getElementById("loginForm").addEventListener("submit", async e=>{
  e.preventDefault();
  document.getElementById("loginMsg").textContent="Memeriksa...";
  try{
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {method:"POST", headers:{"apikey":SUPABASE_ANON_KEY,"Content-Type":"application/json"}, body: JSON.stringify({email:document.getElementById("loginEmail").value, password:document.getElementById("loginPassword").value})});
    const data = await res.json(); if(!res.ok) throw new Error(data.msg || data.error_description || "Login gagal");
    simpanSession(data); tutup("loginModal"); await muatDariSupabase(); renderSemua(); document.getElementById("adminModal").hidden=false; renderAdmin();
  }catch(err){ document.getElementById("loginMsg").textContent = err.message; }
});
document.getElementById("logoutBtn").addEventListener("click",()=>{ simpanSession(null); tutup("adminModal"); });
// === PANEL REDAKSI - hanya setelah login ===
const adminModal=document.getElementById("adminModal");
document.getElementById("adminBtn").addEventListener("click",()=>{ if(!session){ bukaLogin(); return; } adminModal.hidden=false; renderAdmin(); });
document.getElementById("adminClose").addEventListener("click",()=>tutup("adminModal"));
adminModal.addEventListener("click",e=>{if(e.target.id==="adminModal")tutup("adminModal");});
function renderAdmin(){
  document.getElementById("statTotal").textContent=artikel.length;
  document.getElementById("statDraft").textContent=artikel.filter(a=>a.status==="draft").length;
  document.getElementById("statJadwal").textContent=artikel.filter(a=>a.status==="jadwal").length;
  document.getElementById("adminList").innerHTML=artikel.map(a=>`<div class="admin-item"><div><strong>${esc(a.judul)}</strong><small>${esc(LABEL[a.kategori])} • ${esc(a.status)} • ${esc(a.tanggal)}</small></div><div><button data-edit="${a.id}">Edit</button> <button data-del="${a.id}">Hapus</button></div></div>`).join("")||"<p>Belum ada artikel.</p>";
  document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const a=artikel.find(x=>String(x.id)===String(b.dataset.edit));editId=a.id;document.getElementById("aJudul").value=a.judul;document.getElementById("aKategori").value=a.kategori;document.getElementById("aPenulis").value=a.penulis;document.getElementById("aStatus").value=a.status;document.getElementById("aRingkasan").value=a.ringkasan;document.getElementById("aIsi").value=a.isi.join("\n\n");document.getElementById("aTag").value=a.tag;document.getElementById("aGambar").value=a.gambar||"";const pv=document.getElementById("fotoPreview"); if(a.gambar){pv.src=a.gambar; pv.classList.add("show");} else pv.classList.remove("show"); document.getElementById("adminMsg").textContent="Mode edit: ubah lalu Simpan Artikel.";}));
  document.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click", async ()=>{ if(!confirm("Hapus artikel ini?")) return; await fetch(`${SUPABASE_URL}/rest/v1/artikel?id=eq.${b.dataset.del}`, {method:"DELETE", headers:authHeaders()}); await muatDariSupabase(); renderSemua(); renderAdmin(); }));
}
// Upload Cloudinary - field gambar terpisah, bukan ditempel ke ringkasan
document.getElementById("aFoto").addEventListener("change", async e=>{
  const file=e.target.files[0]; if(!file) return;
  if(file.size > 2*1024*1024){ document.getElementById("uploadStatus").textContent="Maks 2MB."; return; }
  document.getElementById("uploadStatus").textContent="Mengupload...";
  const fd=new FormData(); fd.append("file", file); fd.append("upload_preset", CLOUDINARY_PRESET);
  try{
    const res=await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {method:"POST", body:fd});
    const data=await res.json(); if(!data.secure_url) throw new Error("Upload gagal");
    document.getElementById("aGambar").value=data.secure_url;
    const pv=document.getElementById("fotoPreview"); pv.src=data.secure_url; pv.classList.add("show");
    document.getElementById("uploadStatus").textContent="Foto berhasil diupload.";
  }catch{ document.getElementById("uploadStatus").textContent="Gagal upload foto."; }
});
document.getElementById("adminForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const isi=document.getElementById("aIsi").value.split(/\n\s*\n/).filter(Boolean);
  const tanggalInput=document.getElementById("aTanggal").value;
  const payload={kategori:document.getElementById("aKategori").value,judul:document.getElementById("aJudul").value,penulis:document.getElementById("aPenulis").value,tanggal:tanggalInput?new Date(tanggalInput+"T00:00:00").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):now.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),ringkasan:document.getElementById("aRingkasan").value,isi,status:document.getElementById("aStatus").value,tag:document.getElementById("aTag").value,gambar:document.getElementById("aGambar").value||null};
  try{
    let res;
    if(editId){ res=await fetch(`${SUPABASE_URL}/rest/v1/artikel?id=eq.${editId}`, {method:"PATCH", headers:{...authHeaders(),"Prefer":"return=representation"}, body:JSON.stringify(payload)}); }
    else { res=await fetch(`${SUPABASE_URL}/rest/v1/artikel`, {method:"POST", headers:{...authHeaders(),"Prefer":"return=representation"}, body:JSON.stringify(payload)}); }
    if(!res.ok) throw new Error("Gagal simpan. Cek RLS / login editor.");
    document.getElementById("adminMsg").textContent="Artikel berhasil disimpan ke Supabase.";
    editId=null; e.target.reset(); document.getElementById("fotoPreview").classList.remove("show");
    await muatDariSupabase(); renderSemua(); renderAdmin();
  }catch(err){ document.getElementById("adminMsg").textContent=err.message; }
});
document.getElementById("adminBaru").addEventListener("click",()=>{ editId=null; document.getElementById("adminForm").reset(); document.getElementById("fotoPreview").classList.remove("show"); document.getElementById("adminMsg").textContent="Mode artikel baru."; });
function renderSemua(){ renderBerita(); renderSlider(); renderPopuler(); renderTokoh(); }
(async ()=>{ await muatDariSupabase(); renderSemua(); })();
