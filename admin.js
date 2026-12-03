import { SUPABASE_URL, SUPABASE_ANON_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_PRESET } from "./config.js";
const LABEL = {nasional:"Nasional",sulawesi:"Sulawesi Insight",pendidikan:"Pendidikan",ekonomi:"Ekonomi & UMKM",teknologi:"Teknologi & AI",pemerintahan:"Pemerintahan",budaya:"Budaya",opini:"Opini",tokoh:"Tokoh Inspiratif",kesehatan:"Kesehatan","gaya-hidup":"Gaya Hidup"};
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"], BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"], now=new Date();
let artikel=[], editId=null, session=null;
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function authHeaders(){ const h={"apikey":SUPABASE_ANON_KEY,"Content-Type":"application/json"}; if(session?.access_token) h["Authorization"]="Bearer "+session.access_token; return h; }
function tampilkanPanel(){ document.getElementById("loginSection").hidden=true; document.getElementById("panelSection").hidden=false; }
function tampilkanLogin(){ document.getElementById("loginSection").hidden=false; document.getElementById("panelSection").hidden=true; }
function simpanSession(s){ session=s; if(s) sessionStorage.setItem("panrita_session", JSON.stringify(s)); else sessionStorage.removeItem("panrita_session"); if(s) tampilkanPanel(); else tampilkanLogin(); }
async function muatDariSupabase(){ try{ const res=await fetch(`${SUPABASE_URL}/rest/v1/artikel?select=*&order=created_at.desc`, {headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY}}); if(!res.ok) return; const data=await res.json(); if(Array.isArray(data)){ artikel=data.map(d=>({id:d.id,kategori:d.kategori,judul:d.judul,penulis:d.penulis,tanggal:d.tanggal,ringkasan:d.ringkasan,isi:Array.isArray(d.isi)?d.isi:String(d.isi||"").split(/\n\s*\n/).filter(Boolean),tag:d.tag||"",status:d.status||"terbit",gambar:d.gambar||""})); } }catch(e){ console.warn(e); } }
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
try{ const saved=sessionStorage.getItem("panrita_session"); if(saved) session=JSON.parse(saved); }catch{}
if(session){ tampilkanPanel(); } else { tampilkanLogin(); }
document.getElementById("loginForm").addEventListener("submit", async e=>{ e.preventDefault(); document.getElementById("loginMsg").textContent="Memeriksa..."; try{ const res=await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {method:"POST", headers:{"apikey":SUPABASE_ANON_KEY,"Content-Type":"application/json"}, body: JSON.stringify({email:document.getElementById("loginEmail").value, password:document.getElementById("loginPassword").value})}); const data=await res.json(); if(!res.ok) throw new Error(data.msg || data.error_description || "Login gagal"); simpanSession(data); await muatDariSupabase(); renderAdmin(); }catch(err){ document.getElementById("loginMsg").textContent=err.message; } });
document.getElementById("logoutBtn").addEventListener("click",()=>{ simpanSession(null); });
(async ()=>{ await muatDariSupabase(); if(session) renderAdmin(); })();
