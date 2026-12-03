// PANRITA INSIGHT — data artikel contoh (ganti dengan berita asli redaksi)
const ARTIKEL_AWAL = [
{id:1,kategori:"pendidikan",judul:"Literasi Digital Jadi Kunci: Guru Sulawesi Selatan Siap Sambut Kelas Berbasis AI",penulis:"Redaksi Panrita Insight",tanggal:"Kamis, 3 Desember 2026",ringkasan:"Bukan soal mengganti guru dengan teknologi, tetapi soal memberi guru alat yang lebih tajam untuk membuat siswa berpikir, bertanya, dan berkarya.",isi:["Kelas yang baik tidak ditentukan oleh canggihnya alat, tetapi oleh jernihnya tujuan belajar. Teknologi, termasuk kecerdasan buatan, hanya akan bermanfaat jika guru memegang kendali pedagogisnya.","Dalam pelatihan literasi digital di Sulawesi Selatan, guru diajak membedakan tiga hal: mencari informasi, menilai kebenaran informasi, dan memakai informasi secara bertanggung jawab.","Praktik yang disarankan sederhana: siswa menulis dulu dengan pikirannya sendiri, baru memakai AI untuk memeriksa, memperkaya, dan membandingkan. Dengan cara ini, AI menjadi teman diskusi, bukan pengganti berpikir."],tag:"literasi digital, pendidikan, AI",status:"terbit"},
{id:2,kategori:"sulawesi",judul:"Bulukumba Bergerak: Literasi dan UMKM Jadi Dua Sayap Pembangunan Daerah",penulis:"Reporter Daerah",tanggal:"Rabu, 2 Desember 2026",ringkasan:"Pembangunan daerah tidak hanya soal infrastruktur. Ia juga soal manusia yang melek literasi dan usaha lokal yang naik kelas.",isi:["Bulukumba memiliki modal besar: budaya maritim, kerajinan, kuliner, dan masyarakat yang pekerja keras. Tantangannya adalah bagaimana modal itu diceritakan, dicatat, dan dipasarkan dengan lebih baik.","Literasi menjadi jembatan. Pelaku usaha yang bisa menulis deskripsi produk, memotret dengan jujur, dan melayani pelanggan dengan data akan lebih mudah dipercaya pasar.","Panrita Insight akan terus mengikuti cerita-cerita seperti ini: bukan sekadar kabar, tetapi pelajaran yang bisa ditiru daerah lain."],tag:"sulawesi selatan, bulukumba, umkm",status:"terbit"},
{id:3,kategori:"nasional",judul:"Nasional: Literasi Informasi Jadi Kebutuhan, Bukan Lagi Pelengkap",penulis:"Redaksi Panrita Insight",tanggal:"Rabu, 2 Desember 2026",ringkasan:"Di tengah banjir informasi, kemampuan memilah kabar benar dan kabar keliru menjadi keterampilan hidup yang paling mendesak.",isi:["Setiap hari, jutaan pesan beredar di grup chat dan media sosial. Tanpa literasi, kabar yang paling keras suaranya sering dianggap paling benar.","Tiga pertanyaan sederhana bisa menyelamatkan kita: siapa sumbernya, apa buktinya, dan apa kepentingannya? Jika tiga jawaban itu tidak jelas, tahan dulu untuk membagikan.","Media yang baik tidak hanya cepat, tetapi juga berani mengatakan: ini belum terverifikasi."],tag:"informasi nasional, literasi",status:"terbit"},
{id:4,kategori:"ekonomi",judul:"UMKM Naik Kelas: Tiga Langkah Kecil yang Paling Sering Diabaikan",penulis:"Kontributor UMKM",tanggal:"Selasa, 1 Desember 2026",ringkasan:"Banyak UMKM tidak kalah kualitas produk, tetapi kalah dalam pencatatan, foto produk, dan konsistensi pelayanan.",isi:["Langkah pertama adalah mencatat: berapa modal, berapa terjual, berapa sisa. Tanpa catatan, usaha berjalan dengan perasaan, bukan dengan data.","Langkah kedua adalah foto yang jujur dan rapi. Pelanggan online membeli dari foto sebelum membeli produknya.","Langkah ketiga adalah konsistensi: membalas pesan dengan cepat, menepati janji kirim, dan meminta maaf dengan tulus saat salah."],tag:"ekonomi umkm, usaha lokal",status:"terbit"},
{id:5,kategori:"teknologi",judul:"AI untuk Guru: Cara Memakai Chatbot Tanpa Membuat Siswa Malas Berpikir",penulis:"Redaktur Teknologi",tanggal:"Selasa, 1 Desember 2026",ringkasan:"AI bisa menjadi asisten guru yang hebat — asal siswa tetap diminta menulis, berdebat, dan membuktikan dulu.",isi:["Aturan praktisnya: otak dulu, AI kemudian. Siswa menulis draf sendiri, lalu meminta AI memberi masukan, bukan menggantikan drafnya.","Guru juga bisa memakai AI untuk membuat variasi soal, contoh kasus lokal, dan umpan balik yang lebih cepat.","Yang tidak boleh dititipkan ke AI adalah penilaian karakter, empati, dan keputusan akhir tentang siswa."],tag:"teknologi ai indonesia, guru",status:"terbit"},
{id:6,kategori:"pemerintahan",judul:"Pemerintahan yang Terbuka Dimulai dari Informasi yang Mudah Dipahami",penulis:"Redaksi Panrita Insight",tanggal:"Senin, 30 November 2026",ringkasan:"Keterbukaan bukan hanya soal data tersedia, tetapi soal data yang bisa dimengerti warga biasa.",isi:["Pengumuman yang baik memakai bahasa warga, bukan hanya bahasa berkas. Anggaran, jadwal, dan layanan harus bisa dibaca dalam satu menit.","Media berperan sebagai penerjemah: mengubah dokumen panjang menjadi penjelasan yang jujur, singkat, dan bisa dicek ulang.","Jika warga paham, warga bisa ikut mengawasi. Di situlah pembangunan menjadi milik bersama."],tag:"pemerintahan, transparansi",status:"terbit"},
{id:7,kategori:"budaya",judul:"Kearifan Bugis-Makassar: Siri', Kerja Keras, dan Hormat pada Ilmu",penulis:"Kontributor Budaya",tanggal:"Senin, 30 November 2026",ringkasan:"Nilai siri' sering disalahpahami sebagai gengsi. Padahal intinya adalah harga diri yang dijaga lewat kerja jujur dan ilmu.",isi:["Dalam budaya Bugis-Makassar, malu bukan soal kalah pamor, tetapi soal tidak menjaga amanah, tidak menghormati orang tua dan guru, serta tidak bekerja dengan sungguh-sungguh.","Nilai ini sangat cocok dengan jurnalisme: malu menyebar kabar yang belum jelas, malu menulis tanpa bukti, malu mengabaikan koreksi.","Panrita Insight ingin merawat nilai itu dalam bahasa masa kini: bangga karena akurat, bukan bangga karena viral."],tag:"budaya bugis makassar, kearifan lokal",status:"terbit"},
{id:8,kategori:"opini",judul:"Opini: Sekolah Bukan Pabrik Nilai, Tetapi Taman Bertumbuh",penulis:"Guru & Kolumnis",tanggal:"Minggu, 29 November 2026",ringkasan:"Jika hanya nilai yang dikejar, kita kehilangan hal terpenting: rasa ingin tahu, keberanian bertanya, dan kegembiraan belajar.",isi:["Nilai penting, tetapi ia adalah penanda, bukan tujuan. Tujuan sekolah adalah manusia yang bisa berpikir, merasa, dan bertindak dengan baik.","Guru yang baik bukan yang paling banyak memberi tugas, tetapi yang paling pandai membuat siswa ingin kembali besok dengan pertanyaan baru.","Mari menilai sekolah bukan hanya dari angka, tetapi dari berapa banyak siswa yang berani bermimpi dan berani mencoba."],tag:"opini pendidikan, guru",status:"terbit"},
{id:9,kategori:"tokoh",judul:"Tokoh Inspiratif: Guru yang Membangun Perpustakaan dari Ruang Kelas Sempit",penulis:"Reporter",tanggal:"Minggu, 29 November 2026",ringkasan:"Berawal dari satu rak buku bekas, kini ratusan siswa antre membaca setiap istirahat.",isi:["Ia tidak menunggu bantuan besar. Ia mulai dari yang ada: buku-buku sumbangan, rak kayu sederhana, dan jadwal baca 15 menit sebelum pelajaran.","Rahasianya bukan pada koleksi yang banyak, tetapi pada kebiasaan yang dijaga: setiap anak punya kartu baca, setiap buku punya cerita yang diceritakan kembali.","Kisah ini mengingatkan kita: perubahan besar sering dimulai dari ruangan kecil yang dirawat dengan cinta."],tag:"tokoh inspiratif, guru",status:"terbit"},
{id:10,kategori:"kesehatan",judul:"Kesehatan: Tidur Cukup Adalah Investasi Belajar yang Paling Murah",penulis:"Kontributor Kesehatan",tanggal:"Sabtu, 28 November 2026",ringkasan:"Siswa yang kurang tidur sulit fokus, mudah emosi, dan lambat mengingat. Solusinya sering bukan les tambahan, tetapi tidur yang cukup.",isi:["Anak usia sekolah membutuhkan tidur yang teratur. Layar yang menyala sampai larut malam adalah pencuri tidur yang paling sering tidak disadari.","Keluarga bisa sepakat: satu jam sebelum tidur, gawai disimpan, buku dibuka, dan lampu diredupkan.","Guru juga bisa membantu dengan tidak menumpuk tugas di malam hari dan mengingatkan pentingnya istirahat."],tag:"kesehatan, siswa",status:"terbit"},
{id:11,kategori:"gaya-hidup",judul:"Gaya Hidup: Hidup Sederhana, Pikiran Lapang",penulis:"Redaksi Panrita Insight",tanggal:"Sabtu, 28 November 2026",ringkasan:"Tidak semua hal harus dibeli, diikuti, dan dipamerkan. Kadang, hidup yang tenang dimulai dari berani berkata cukup.",isi:["Media sosial membuat kita membandingkan hidup kita dengan potongan terbaik hidup orang lain. Itu perbandingan yang tidak adil.","Sederhana bukan berarti miskin. Sederhana berarti tahu prioritas: keluarga, ilmu, kesehatan, dan karya.","Mulailah dari hal kecil: rapikan satu laci, selesaikan satu buku, dan syukuri satu hal setiap malam."],tag:"gaya hidup, inspirasi",status:"terbit"},
{id:12,kategori:"pendidikan",judul:"Pendidikan: Cara Membuat Anak Berani Bertanya di Kelas",penulis:"Guru & Kolumnis",tanggal:"Jumat, 27 November 2026",ringkasan:"Anak tidak bertanya bukan karena tidak penasaran, tetapi karena takut salah dan takut ditertawakan.",isi:["Ubah kalimat kita: dari 'Siapa yang belum paham?' menjadi 'Pertanyaan apa yang paling menarik hari ini?'","Rayakan pertanyaan, bukan hanya jawaban benar. Tulis pertanyaan siswa di papan dan jadikan bahan diskusi.","Jika satu anak berani bertanya, sepuluh anak lain ikut berani berpikir."],tag:"pendidikan, kelas",status:"terbit"},
{id:13,kategori:"teknologi",judul:"Teknologi: Kenali Hoaks AI — Gambar dan Video Palsu yang Semakin Meyakinkan",penulis:"Redaktur Teknologi",tanggal:"Jumat, 27 November 2026",ringkasan:"AI bisa membuat wajah, suara, dan video yang terlihat nyata. Satu-satunya penangkal adalah kebiasaan memeriksa sumber.",isi:["Ciri yang patut dicurigai: terlalu sempurna, terlalu emosional, dan tidak ada sumber asli yang bisa dilacak.","Sebelum membagikan, cek: apakah media besar yang kredibel juga memberitakannya? Apakah ada video aslinya? Apakah akun penyebarnya jelas?","Ajarkan anak untuk tidak malu berkata: saya belum yakin, saya cek dulu."],tag:"teknologi ai indonesia, hoaks",status:"terbit"},
{id:14,kategori:"ekonomi",judul:"Ekonomi: Pasar Tradisional Bisa Menang Jika Mau Bercerita",penulis:"Kontributor UMKM",tanggal:"Kamis, 26 November 2026",ringkasan:"Pasar tradisional punya keunggulan yang tidak dimiliki toko online: rasa, aroma, tawar-menawar, dan hubungan manusia.",isi:["Yang perlu ditambah bukan mengganti pasar, tetapi menceritakannya: siapa penjualnya, dari mana bahannya, dan apa cerita di balik dagangannya.","Foto yang jujur, harga yang jelas, dan layanan yang ramah adalah promosi yang paling murah dan paling awet.","Jika pasar diceritakan dengan baik, pembeli muda pun akan datang — bukan karena nostalgia, tetapi karena kualitas."],tag:"ekonomi umkm, pasar",status:"terbit"},
{id:15,kategori:"budaya",judul:"Budaya: Pantun, Cerita Lisan, dan Cara Orang Tua Dulu Mengajar Nilai",penulis:"Kontributor Budaya",tanggal:"Kamis, 26 November 2026",ringkasan:"Sebelum ada gawai, nilai ditanam lewat cerita. Pantun dan kisah lisan adalah kurikulum pertama di rumah.",isi:["Cerita yang baik tidak menggurui. Ia membuat anak tertawa, berpikir, lalu diam sejenak karena merasa tersentuh.","Orang tua dulu pandai memilih momen: cerita disampaikan saat makan, saat bekerja, dan saat menjelang tidur.","Tugas kita sekarang: jangan biarkan cerita itu hilang. Rekam, tulis, dan ceritakan kembali dengan bahasa anak masa kini."],tag:"budaya bugis makassar, cerita",status:"terbit"},
{id:16,kategori:"opini",judul:"Opini: Jangan Biarkan Algoritma Memilihkan Apa yang Kita Percaya",penulis:"Kolumnis",tanggal:"Rabu, 25 November 2026",ringkasan:"Jika kita hanya membaca yang kita sukai, kita akan semakin yakin pada hal yang belum tentu benar.",isi:["Algoritma dirancang untuk membuat kita betah, bukan untuk membuat kita benar. Ia memberi yang kita sukai, bukan yang kita butuhkan.","Obatnya adalah kesengajaan: sengaja membaca sudut pandang berbeda, sengaja mencari data primer, sengaja berdiskusi dengan orang yang tidak sepaham.","Media yang sehat tidak membuat pembaca nyaman terus-menerus. Ia membuat pembaca berpikir."],tag:"opini, literasi",status:"terbit"},
{id:17,kategori:"sulawesi",judul:"Sulawesi Insight: Pelajar Bulukumba Belajar Jurnalistik dari Halaman Sekolah",penulis:"Reporter Daerah",tanggal:"Rabu, 25 November 2026",ringkasan:"Majalah dinding yang dirawat dengan serius bisa menjadi sekolah jurnalistik pertama yang paling jujur.",isi:["Pelajar belajar wawancara, menulis, menyunting, dan menerima koreksi. Semua keterampilan itu adalah jurnalisme dalam bentuk paling dasar.","Guru pembina tidak perlu menjadi wartawan profesional. Cukup menjadi penjaga standar: cek fakta, tulis dengan jujur, dan berani meminta maaf saat salah.","Dari mading inilah, kelak lahir penulis, reporter, dan pemimpin redaksi masa depan Sulawesi Selatan."],tag:"sulawesi selatan, pelajar",status:"terbit"},
{id:18,kategori:"kesehatan",judul:"Kesehatan: Jalan Pagi 20 Menit, Kebiasaan Kecil dengan Dampak Besar",penulis:"Kontributor Kesehatan",tanggal:"Selasa, 24 November 2026",ringkasan:"Tidak perlu alat mahal. Jalan pagi yang rutin sudah cukup untuk memperbaiki suasana hati, tidur, dan fokus belajar.",isi:["Mulailah dari yang ringan: 20 menit, tiga kali seminggu, tanpa target yang memberatkan.","Ajak keluarga atau teman agar kebiasaan ini bertahan. Yang sulit bukan memulainya, tetapi menjaganya.","Tubuh yang bergerak akan membuat pikiran lebih jernih — dan pikiran yang jernih akan membuat tulisan lebih baik."],tag:"kesehatan, gaya hidup",status:"terbit"},
];
const LABEL = {nasional:"Nasional",sulawesi:"Sulawesi Insight",pendidikan:"Pendidikan",ekonomi:"Ekonomi & UMKM",teknologi:"Teknologi & AI",pemerintahan:"Pemerintahan",budaya:"Budaya",opini:"Opini",tokoh:"Tokoh Inspiratif",kesehatan:"Kesehatan","gaya-hidup":"Gaya Hidup"};
const TOKOH = [
{inisial:"HB",nama:"Hasriandi Basir, S.Pd",peran:"Guru & Penggerak Literasi — Bulukumba",cerita:"Meyakini bahwa literasi digital harus dimulai dari guru, bukan dari gawai."},
{inisial:"IM",nama:"ANDI BATARA, S.Pd Gr",peran:"KETUA IPMI PANRITA",cerita:"Membangun sekolah yang aman, disiplin, dan menyenangkan untuk belajar."},
{inisial:"RA",nama:"Rahma Anggraini",peran:"Pelaku UMKM — Kuliner Lokal",cerita:"Dari dapur rumah ke etalase digital, tanpa meninggalkan cita rasa asli."},
];
const DOKUMEN = {
pedoman:{judul:"Pedoman Media Siber",isi:"<p>Tabloid Panrita Insight berpegang pada kode etik jurnalistik, Undang-Undang Pers, dan Pedoman Media Siber. Kami memverifikasi informasi, memberi ruang hak jawab, membedakan fakta dan opini, serta tidak menyebarkan ujaran kebencian, hoaks, dan konten yang merendahkan martabat manusia.</p><p><strong>Koreksi:</strong> jika ada kesalahan, redaksi akan memperbaiki secara terbuka dan mencantumkan catatan koreksi.</p>"},
privasi:{judul:"Kebijakan Privasi",isi:"<p>Kami hanya mengumpulkan data yang diperlukan, misalnya email untuk newsletter dan pesan yang kamu kirim ke redaksi. Data tidak diperjualbelikan. Kamu bisa meminta penghapusan data dengan menghubungi redaksi.</p>"},
disclaimer:{judul:"Disclaimer",isi:"<p>Artikel di situs ini disajikan untuk informasi dan edukasi. Opini penulis adalah tanggung jawab penulis, bukan sikap resmi redaksi, kecuali dinyatakan lain. Redaksi tidak bertanggung jawab atas keputusan yang diambil hanya berdasarkan satu artikel tanpa verifikasi lanjutan.</p>"}
};
// Tanggal
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"], BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"], now=new Date();
document.getElementById("tanggalHariIni").textContent = `${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} ${now.getFullYear()}`;
document.getElementById("tahun").textContent = now.getFullYear();
// Data (localStorage untuk Panel Redaksi)
const KUNCI="panrita-insight-artikel";
function muatArtikel(){ try{ const s=localStorage.getItem(KUNCI); if(s){ const d=JSON.parse(s); if(Array.isArray(d)&&d.length) return d; } }catch(e){} return JSON.parse(JSON.stringify(ARTIKEL_AWAL)); }
let artikel = muatArtikel(), filterAktif="semua", kataCari="", slideIndex=0, editId=null;
function simpan(){ localStorage.setItem(KUNCI, JSON.stringify(artikel)); }
function artikelTayang(){ return artikel.filter(a=>a.status==="terbit"); }
// Breaking
document.getElementById("tickerTeks").textContent = "BREAKING: Literasi digital jadi fokus utama Panrita Insight  •  UMKM Bulukumba naik kelas lewat cerita dan data  •  Guru Sulawesi Selatan siap sambut kelas berbasis AI  •  ";
function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
// Render berita
const grid=document.getElementById("beritaGrid"), emptyEl=document.getElementById("beritaEmpty");
function renderBerita(){
  const list = artikelTayang().filter(a => (filterAktif==="semua"||a.kategori===filterAktif) && (!kataCari || (a.judul+" "+a.ringkasan+" "+a.tag).toLowerCase().includes(kataCari)));
  grid.innerHTML = list.map(a=>`<article class="card"><div class="thumb t-${a.kategori}">${esc(LABEL[a.kategori]||a.kategori)}</div><div class="card-body"><span class="chip">${esc(LABEL[a.kategori]||a.kategori)}</span><h3>${esc(a.judul)}</h3><p class="meta">Oleh ${esc(a.penulis)} &bull; ${esc(a.tanggal)}</p><p>${esc(a.ringkasan)}</p><button class="link-btn" data-baca="${a.id}">Baca selengkapnya &rarr;</button></div></article>`).join("");
  emptyEl.hidden = list.length>0;
  grid.querySelectorAll("[data-baca]").forEach(b=>b.addEventListener("click",()=>bukaArtikel(+b.dataset.baca)));
}
function bukaArtikel(id){
  const a=artikel.find(x=>x.id===id); if(!a) return;
  document.getElementById("modalKategori").textContent=LABEL[a.kategori]||a.kategori;
  document.getElementById("modalJudul").textContent=a.judul;
  document.getElementById("modalMeta").textContent=`Oleh ${a.penulis} • ${a.tanggal} • Status: ${a.status}`;
  document.getElementById("modalIsi").innerHTML=a.isi.map(p=>`<p>${esc(p)}</p>`).join("");
  document.getElementById("modalTag").textContent=a.tag||"-";
  document.getElementById("modal").hidden=false;
}
// Slider + populer
const slideBox=document.getElementById("slideBox"), slideDots=document.getElementById("slideDots");
function renderSlider(){
  const pilihan=artikelTayang().slice(0,3);
  if(!pilihan.length) return;
  const a=pilihan[slideIndex%pilihan.length];
  slideBox.innerHTML=`<div class="slide-card"><span class="chip">${esc(LABEL[a.kategori])}</span><h4>${esc(a.judul)}</h4><p>${esc(a.ringkasan)}</p><button class="link-btn" data-baca="${a.id}">Baca &rarr;</button></div>`;
  slideDots.innerHTML=pilihan.map((_,i)=>`<button class="${i===slideIndex%pilihan.length?"on":""}" aria-label="Slide ${i+1}"></button>`).join("");
  slideBox.querySelector("[data-baca]").addEventListener("click",e=>bukaArtikel(+e.target.dataset.baca));
  slideDots.querySelectorAll("button").forEach((d,i)=>d.addEventListener("click",()=>{slideIndex=i;renderSlider();}));
}
document.getElementById("slidePrev").addEventListener("click",()=>{slideIndex--;renderSlider();});
document.getElementById("slideNext").addEventListener("click",()=>{slideIndex++;renderSlider();});
setInterval(()=>{slideIndex++;renderSlider();},9000);
function renderPopuler(){
  document.getElementById("populerList").innerHTML = artikelTayang().slice(0,5).map(a=>`<li><a href="#" data-baca="${a.id}">${esc(a.judul)}</a><span>${esc(LABEL[a.kategori])}</span></li>`).join("");
  document.querySelectorAll("#populerList [data-baca]").forEach(x=>x.addEventListener("click",e=>{e.preventDefault();bukaArtikel(+x.dataset.baca);}));
}
function renderTokoh(){
  document.getElementById("tokohGrid").innerHTML = TOKOH.map(t=>`<div class="tokoh-card"><div class="tokoh-foto">${t.inisial}</div><div><strong>${esc(t.nama)}</strong><span>${esc(t.peran)}</span><p>${esc(t.cerita)}</p></div></div>`).join("");
}
// Filter + nav kategori + kategori card
document.querySelectorAll("#filterBerita button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.remove("active"));b.classList.add("active");filterAktif=b.dataset.filter;renderBerita();}));
document.querySelectorAll("[data-nav-kategori]").forEach(a=>a.addEventListener("click",()=>{filterAktif=a.dataset.navKategori;document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.toggle("active",x.dataset.filter===filterAktif));renderBerita();}));
document.querySelectorAll("[data-ke]").forEach(b=>b.addEventListener("click",()=>{filterAktif=b.dataset.ke;document.querySelectorAll("#filterBerita button").forEach(x=>x.classList.toggle("active",x.dataset.filter===filterAktif));renderBerita();document.getElementById("berita").scrollIntoView({behavior:"smooth"});}));
// Menu aktif + toggle HP
const navLinks=document.getElementById("navLinks");
document.getElementById("navToggle").addEventListener("click",()=>navLinks.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(l=>l.addEventListener("click",()=>{document.querySelectorAll(".nav-links a").forEach(x=>x.classList.remove("active"));l.classList.add("active");navLinks.classList.remove("open");}));
// Pencarian real-time
const searchInput=document.getElementById("searchInput");
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();kataCari=searchInput.value.trim().toLowerCase();renderBerita();document.getElementById("berita").scrollIntoView({behavior:"smooth"});});
searchInput.addEventListener("input",()=>{kataCari=searchInput.value.trim().toLowerCase();renderBerita();});
// Modal artikel + dokumen
function tutup(id){document.getElementById(id).hidden=true;}
document.getElementById("modalClose").addEventListener("click",()=>tutup("modal"));
document.getElementById("modal").addEventListener("click",e=>{if(e.target.id==="modal")tutup("modal");});
document.getElementById("docClose").addEventListener("click",()=>tutup("docModal"));
document.getElementById("docModal").addEventListener("click",e=>{if(e.target.id==="docModal")tutup("docModal");});
document.querySelectorAll(".footer-link").forEach(b=>b.addEventListener("click",()=>{const d=DOKUMEN[b.dataset.doc];document.getElementById("docJudul").textContent=d.judul;document.getElementById("docIsi").innerHTML=d.isi;document.getElementById("docModal").hidden=false;}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){tutup("modal");tutup("docModal");tutup("adminModal");}});
// Newsletter + kontak (salin ke redaksi)
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMsg").textContent=`Terima kasih! Email ${document.getElementById("newsletterEmail").value} sudah dicatat untuk newsletter (demo — hubungkan ke layanan email saat sudah online).`;e.target.reset();});
async function salinTeks(teks, el){ try{ await navigator.clipboard.writeText(teks); el.textContent="Berhasil disalin! Tempelkan ke WhatsApp / email redaksi."; }catch{ el.textContent="Salin manual: "+teks; } }
document.getElementById("kontakForm").addEventListener("submit",e=>{e.preventDefault();const teks=`PESAN UNTUK REDAKSI PANRITA INSIGHT\nNama: ${document.getElementById("kontakNama").value}\nKontak: ${document.getElementById("kontakEmail").value}\nJenis: ${document.getElementById("kontakJenis").value}\n\n${document.getElementById("kontakIsi").value}`;salinTeks(teks, document.getElementById("kontakMsg"));});
// Panel Redaksi
const adminModal=document.getElementById("adminModal");
document.getElementById("adminBtn").addEventListener("click",()=>{adminModal.hidden=false;renderAdmin();});
document.getElementById("adminClose").addEventListener("click",()=>tutup("adminModal"));
adminModal.addEventListener("click",e=>{if(e.target.id==="adminModal")tutup("adminModal");});
function renderAdmin(){
  document.getElementById("statTotal").textContent=artikel.length;
  document.getElementById("statDraft").textContent=artikel.filter(a=>a.status==="draft").length;
  document.getElementById("statJadwal").textContent=artikel.filter(a=>a.status==="jadwal").length;
  document.getElementById("adminList").innerHTML=artikel.map(a=>`<div class="admin-item"><div><strong>${esc(a.judul)}</strong><small>${esc(LABEL[a.kategori])} • ${esc(a.status)} • ${esc(a.tanggal)}</small></div><div><button data-edit="${a.id}">Edit</button> <button data-del="${a.id}">Hapus</button></div></div>`).join("")||"<p>Belum ada artikel.</p>";
  document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const a=artikel.find(x=>x.id===+b.dataset.edit);editId=a.id;document.getElementById("aJudul").value=a.judul;document.getElementById("aKategori").value=a.kategori;document.getElementById("aPenulis").value=a.penulis;document.getElementById("aStatus").value=a.status;document.getElementById("aRingkasan").value=a.ringkasan;document.getElementById("aIsi").value=a.isi.join("\n\n");document.getElementById("aTag").value=a.tag;document.getElementById("adminMsg").textContent="Mode edit: ubah lalu Simpan Artikel.";}));
  document.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Hapus artikel ini?")){artikel=artikel.filter(x=>x.id!==+b.dataset.del);simpan();renderAdmin();renderBerita();renderPopuler();renderSlider();}}));
}
document.getElementById("adminForm").addEventListener("submit",e=>{e.preventDefault();
  const isi=document.getElementById("aIsi").value.split(/\n\s*\n/).filter(Boolean);
  const data={kategori:document.getElementById("aKategori").value,judul:document.getElementById("aJudul").value,penulis:document.getElementById("aPenulis").value,tanggal:document.getElementById("aTanggal").value?new Date(document.getElementById("aTanggal").value+"T00:00:00").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):now.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),ringkasan:document.getElementById("aRingkasan").value,isi,status:document.getElementById("aStatus").value,tag:document.getElementById("aTag").value};
  if(editId){ const i=artikel.findIndex(x=>x.id===editId); artikel[i]={...artikel[i],...data}; editId=null; document.getElementById("adminMsg").textContent="Artikel berhasil diperbarui."; }
  else { artikel.unshift({id:Date.now(),...data}); document.getElementById("adminMsg").textContent="Artikel berhasil disimpan."; }
  simpan(); e.target.reset(); renderAdmin(); renderBerita(); renderPopuler(); renderSlider();
});
document.getElementById("adminReset").addEventListener("click",()=>{if(confirm("Kembalikan ke 18 artikel contoh awal?")){localStorage.removeItem(KUNCI);artikel=JSON.parse(JSON.stringify(ARTIKEL_AWAL));editId=null;renderAdmin();renderBerita();renderPopuler();renderSlider();document.getElementById("adminMsg").textContent="Artikel contoh awal dikembalikan.";}});
// Render awal
renderBerita(); renderSlider(); renderPopuler(); renderTokoh();
// Upload foto di Panel Redaksi
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = 'image/*';

document.getElementById("aRingkasan").parentNode.appendChild(fileInput);

fileInput.style.display = 'block';
fileInput.style.margin = '10px 0';

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'panrita_upload');

  try {
    const res = await fetch('https://api.cloudinary.com/v1_1/sk1gsulh/image/upload', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    
    // Masukkan URL gambar ke field Ringkasan (opsional)
    document.getElementById("aRingkasan").value += ` [Gambar: ${data.secure_url}]`;

    // Atau simpan URL-nya di variabel tersendiri
    document.getElementById("adminMsg").textContent = `Foto berhasil diupload: ${data.secure_url}`;
  } catch (error) {
    document.getElementById("adminMsg").textContent = 'Gagal upload foto.';
  }
});
