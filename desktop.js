/* Cadangan Popup: dipakai hanya jika halaman belum punya window.Popup (mis. cepat.js tidak dimuat).
   Tersedia: Popup.tanya(teks, opsi, onYa), Popup.info(teks, opsi), Popup.isi(teks, opsi, onIsi). */
(function () {
  if (window.Popup) return;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function buka(teks, o, mode, cb) {
    o = o || {};
    var bg = el('div', 'pp-bg');
    bg.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit');
    var bx = el('div', 'pp-box');
    bx.setAttribute('style', 'background:#fff;color:#0f172a;border-radius:16px;max-width:380px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3)');
    bx.appendChild(Object.assign(el('div', 'pp-jd', o.judul || (mode === 'info' ? 'Informasi' : 'Konfirmasi')), {})).setAttribute('style', 'font-weight:800;font-size:17px;margin-bottom:8px');
    bx.appendChild(el('div', 'pp-tx', teks || '')).setAttribute('style', 'font-size:14px;line-height:1.5;color:#334155');
    if (o.rincian) {
      var r = el('div', 'pp-rc'); r.setAttribute('style', 'margin-top:10px;padding:10px;border-radius:10px;background:#f1f5f9;font-size:13px');
      if (o.rincianJudul) { var rj = el('div', '', o.rincianJudul); rj.setAttribute('style', 'font-weight:700;margin-bottom:2px'); r.appendChild(rj); }
      r.appendChild(el('div', '', o.rincian)); bx.appendChild(r);
    }
    var inp = null;
    if (mode === 'isi') {
      inp = document.createElement(o.sandi ? 'input' : 'textarea'); if (o.sandi) inp.type = 'password';
      inp.placeholder = o.placeholder || ''; inp.setAttribute('style', 'width:100%;margin-top:10px;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;box-sizing:border-box');
      bx.appendChild(inp);
    }
    var bar = el('div', 'pp-bar'); bar.setAttribute('style', 'display:flex;gap:8px;justify-content:flex-end;margin-top:16px');
    function tutup() { if (bg.parentNode) bg.parentNode.removeChild(bg); }
    function tombol(t, warna, fn) { var b = el('button', '', t); b.type = 'button'; b.setAttribute('style', 'border:0;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;' + warna); b.onclick = fn; bar.appendChild(b); return b; }
    if (mode !== 'info') tombol('Batal', 'background:#e2e8f0;color:#334155', tutup);
    var ya = tombol(o.ok || 'OK', 'color:#fff;background:' + (o.bahaya ? '#dc2626' : '#2563eb'), function () {
      var v = inp ? inp.value : undefined;
      if (inp && o.wajib && !String(v).trim()) { inp.focus(); return; }
      tutup(); if (cb) cb(v);
    });
    bx.appendChild(bar); bg.appendChild(bx);
    bg.addEventListener('click', function (e) { if (e.target === bg) tutup(); });
    document.body.appendChild(bg); (inp || ya).focus();
  }
  window.Popup = {
    tanya: function (t, o, cb) { buka(t, o, 'tanya', cb); },
    info: function (t, o) { buka(t, o, 'info'); },
    isi: function (t, o, cb) { buka(t, o, 'isi', cb); }
  };
})();
/* SMART Mariso 1 - tambahan tampilan laptop. Hanya bekerja di layar >= 1100px; di HP tidak melakukan apa pun. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(min-width: 1100px)') : null;
  if (!mq) return;
  var done = false;
  function $(id) { return document.getElementById(id); }
  function jalan() {
    if (done || !mq.matches) return;
    if (document.documentElement.classList.contains('emb')) return;  // Pengaturan di dalam iframe: tanpa sidebar
    done = true;
    // Logo sekolah: ambil dari banner, taruh di sidebar (CSS menyembunyikan logo di banner).
    var bnavEl = document.querySelector('.bnav');
    var lg = document.querySelector('.ban-top > img, .brand-row > img, .bt > img');
    if (bnavEl && lg && !bnavEl.querySelector('.dsk-logo')) {
      var im = document.createElement('img'); im.className = 'dsk-logo'; im.alt = ''; im.src = lg.getAttribute('src');
      bnavEl.insertBefore(im, bnavEl.firstChild);
    }
    // Halaman utama: tab pertama disebut "Beranda" + catatan bahwa absen dilakukan dari HP.
    var nav = $('navAbsen') || document.querySelector('.bn-row a[href="index.html"]');
    if (nav) {
      var n = nav.lastChild; while (n && !(n.nodeType === 3 && n.nodeValue.trim())) n = n.previousSibling;
      if (n) n.nodeValue = 'Beranda'; else { var sp = document.createElement('span'); sp.textContent = 'Beranda'; nav.appendChild(sp); }
      var va = $('viewAbsen');  // hanya ada di halaman utama
      if (va && !$('dskNote')) { var d = document.createElement('div'); d.id = 'dskNote'; d.className = 'dsk-note'; d.textContent = 'Absen Masuk, Absen Pulang, dan absen siswa dilakukan dari HP. Di laptop kamu bisa melihat data, mengisi jurnal, dan mencetak laporan.'; va.parentNode.insertBefore(d, va); }
    }
    // "Sambungkan HP": baris di halaman utama dipindah jadi menu di sidebar (muncul hanya kalau izin laptop ON).
    var rowL = $('lnkLaptopRow'), lnkL = $('lnkLaptop'), rowNav = document.querySelector('.bnav .bn-row');
    if (rowL && lnkL && rowNav && !$('dskLaptop')) {
      var bl = document.createElement('button'); bl.type = 'button'; bl.id = 'dskLaptop'; bl.style.display = 'none';
      bl.innerHTML = '<span class="ni"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/></svg></span>Sambungkan HP';
      rowNav.appendChild(bl);
      bl.addEventListener('click', function () { lnkL.click(); });
      var selaras = function () { bl.style.display = (rowL.style.display === 'none') ? 'none' : ''; };
      new MutationObserver(selaras).observe(rowL, { attributes: true, attributeFilter: ['style'] });
      selaras();
    }
    try { menuNilai(); } catch (e) { }
    try { grupMengajar(); } catch (e) { }
    namaOtomatis();
    keluarLaptop();
    berandaLaptop();
    // Menu admin di sidebar.
    var na = $('navAdmin'), bn = $('bnav');
    if (na && bn && window.admSub) {
      var box = document.createElement('div'); box.className = 'dsk-adm'; box.id = 'dskAdm';
      var grup = [
        ['Absensi', [['pan', 'Pantauan'], ['man', 'Absen Manual'], ['rwa', 'Riwayat Absen Guru'], ['ujn', 'Pantau Ujian Semester'], ['ppu', 'Pantau Perpustakaan']]],
        ['Akademik', [['kl', 'Kelas & Siswa'], ['ds', 'Dashboard Siswa'], ['rek', 'Ringkasan Sekolah'], ['aj', 'Perangkat Ajar'], ['lap', 'Verifikasi Laporan']]],
        ['Pengaturan', [['dev', 'Perangkat Guru'], ['lp', 'Login di Laptop'], ['pengaturan', 'Pengaturan']]]
      ];
      var item = []; grup.forEach(function (g) { g[1].forEach(function (x) { item.push(x); }); });
      var tutupG = {}; try { tutupG = JSON.parse(localStorage.getItem('sm1_dsk_grup') || '{}') || {}; } catch (e) { }
      box.innerHTML = grup.map(function (g) {
        return '<div class="dsk-gh' + (tutupG[g[0]] ? ' tutup' : '') + '" data-g="' + g[0] + '"><span>' + g[0].toUpperCase() + '</span><i>\u25BE</i></div>' +
          g[1].map(function (x) { return '<button type="button" data-k="' + x[0] + '" data-g="' + g[0] + '"' + (tutupG[g[0]] ? ' class="gt"' : '') + '>' + x[1] + '</button>'; }).join('');
      }).join('');
      na.parentNode.insertBefore(box, na.nextSibling);
      box.addEventListener('click', function (e) {
        var gh = e.target.closest('.dsk-gh');
        if (gh) { var gn = gh.getAttribute('data-g'); tutupG[gn] = !tutupG[gn]; try { localStorage.setItem('sm1_dsk_grup', JSON.stringify(tutupG)); } catch (x) { } gh.classList.toggle('tutup', !!tutupG[gn]); [].forEach.call(box.querySelectorAll('button[data-g="' + gn + '"]'), function (b2) { b2.classList.toggle('gt', !!tutupG[gn]); }); return; }
        var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-k');
        if (k === 'pengaturan') k = 'pg';
        if (k === 'rwa') { var rb = $('rwaBuka'); if (rb) rb.click(); return; }
        if (k === 'ujn') { var ub = $('ujnBuka'); if (ub) ub.click(); return; }
        if (k === 'ppu') { var pb = $('ppuBuka'); if (pb) pb.click(); return; }
        if (!document.body.classList.contains('mode-admin')) na.click();
        window.admSub(k);
      });
      function sinkron() {
        var a = document.body.classList.contains('mode-admin') && na.style.display !== 'none';
        box.classList.toggle('on', a);
        var t = !!window.__admTerbatas;
        [].forEach.call(box.querySelectorAll('button'), function (b) { var k = b.getAttribute('data-k'); b.style.display = (t && (k === 'dev' || k === 'lp' || k === 'pengaturan' || k === 'man')) ? 'none' : ''; if (k === 'rwa') { var rb = $('rwaBuka'); b.style.display = (rb && rb.style.display !== 'none') ? '' : 'none'; } if (k === 'ujn') { var rb2 = $('rwaBuka'); b.style.display = (rb2 && rb2.style.display !== 'none') ? '' : 'none'; } if (k === 'ppu') { var rb3 = $('rwaBuka'); b.style.display = (rb3 && rb3.style.display !== 'none') ? '' : 'none'; } });
        var aktif = ''; ['Pan', 'Ds', 'Kl', 'Rek', 'Lap', 'Aj', 'Man', 'Dev', 'Lp', 'Pg'].forEach(function (p) { var el = $('admPane' + p); if (el && el.classList.contains('on')) aktif = (p === 'Pg' ? 'pengaturan' : p.toLowerCase()); });
        [].forEach.call(box.querySelectorAll('button'), function (b) { b.classList.toggle('on', b.getAttribute('data-k') === aktif); });
        [].forEach.call(box.querySelectorAll('.dsk-gh'), function (h) { var gn = h.getAttribute('data-g'), ada2 = false; [].forEach.call(box.querySelectorAll('button[data-g="' + gn + '"]'), function (b) { if (b.style.display !== 'none') ada2 = true; }); h.style.display = ada2 ? '' : 'none'; });
      }
      new MutationObserver(sinkron).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: false });
      var pn = $('viewAdmin'); if (pn) new MutationObserver(sinkron).observe(pn, { attributes: true, subtree: true, attributeFilter: ['class'] });
      na.addEventListener('click', function () { setTimeout(function () { if (mq.matches && !window.__admTerbatas && window.__admPin) window.admSub('pan'); sinkron(); }, 30); });
      sinkron();
      // Kolom cari menu di header Admin (laptop). Tekan "/" untuk mencari, Enter membuka hasil pertama, Esc menutup.
      var gt = $('admGt');
      if (gt && !$('dskCari')) {
        var wrap = document.createElement('div'); wrap.className = 'dsk-cari'; wrap.id = 'dskCariBox';
        wrap.innerHTML = '<input type="search" id="dskCari" placeholder="Cari menu\u2026  ( / )" autocomplete="off" aria-label="Cari menu admin"><div id="dskCariHasil" class="dsk-ch"></div>';
        gt.appendChild(wrap);
        var inp = $('dskCari'), hs = $('dskCariHasil');
        function cocok(q) {
          q = q.trim().toLowerCase(); var out = [];
          if (!q) return out;
          [].forEach.call(box.querySelectorAll('button'), function (b) { if (b.style.display !== 'none' && b.textContent.toLowerCase().indexOf(q) !== -1) out.push(b); });
          return out;
        }
        function gambarHasil() {
          var r = cocok(inp.value);
          if (!inp.value.trim()) { hs.style.display = 'none'; hs.innerHTML = ''; return; }
          hs.innerHTML = r.length ? r.map(function (b) { return '<button type="button" data-k="' + b.getAttribute('data-k') + '"><span>' + b.getAttribute('data-g') + '</span>' + b.textContent + '</button>'; }).join('') : '<div class="kosong">Menu tidak ditemukan</div>';
          hs.style.display = 'block';
        }
        function buka(k) { inp.value = ''; gambarHasil(); inp.blur(); var t = box.querySelector('button[data-k="' + k + '"]'); if (t) t.click(); }
        inp.addEventListener('input', gambarHasil);
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { var r = cocok(inp.value); if (r.length) buka(r[0].getAttribute('data-k')); }
          if (e.key === 'Escape') { inp.value = ''; gambarHasil(); inp.blur(); }
        });
        hs.addEventListener('mousedown', function (e) { var b = e.target.closest('button'); if (b) { e.preventDefault(); buka(b.getAttribute('data-k')); } });
        document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) hs.style.display = 'none'; });
        document.addEventListener('keydown', function (e) {
          if (e.key !== '/' || !mq.matches || !document.body.classList.contains('mode-admin')) return;
          var tg = e.target, tn = tg && tg.tagName; if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || (tg && tg.isContentEditable)) return;
          e.preventDefault(); inp.focus();
        });
      }
    }
  }


  // Laptop yang sudah tertaut: nama guru dipilih otomatis (kolom "Pilih nama" disembunyikan oleh CSS),
  // sehingga Laporan/Kelas/Riwayat langsung terbuka. Kunci hanya dari gerbang "Absen masuk dulu".
  // Menu "Nilai & Rapor" di sidebar laptop (muncul setelah menu Kelas pernah terbuka / di halaman Nilai).
  function menuNilai() {
    var row = document.querySelector('.bnav .bn-row');
    var kl = $('navKelasLink') || $('navKelas') || document.querySelector('.bnav .bn-row a[href^="kelas.html"]') || $('navLaporanLink');
    if (!row || !kl || $('dskNilai')) return;
    var di = /nilai\.html/.test(location.pathname), ok = false, kode = '', dev = '';
    try { ok = localStorage.getItem('sm1_nilai_ok') === '1'; kode = localStorage.getItem('absensi_guru_terakhir') || ''; dev = localStorage.getItem('absensi_device_id') || ''; } catch (e) { }
    if (!di && !ok) return;
    var btn = kl.tagName === 'BUTTON', a = document.createElement(btn ? 'button' : 'a'); a.id = 'dskNilai'; if (btn) a.type = 'button'; a.className = String(kl.className || '').replace(/\bon\b/g, '').trim();
    var tujuan = 'nilai.html' + (kode ? '?kode=' + encodeURIComponent(kode) + '&dev=' + encodeURIComponent(dev) : '');
    if (btn) a.onclick = function () { location.href = tujuan; }; else a.href = tujuan;
    a.innerHTML = '<span class="ni"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 8h6M8 12h4"/></svg></span>' + (mq.matches ? 'Nilai & Rapor' : 'Nilai');
    if (di) { a.className = (a.className + ' on').trim(); a.setAttribute('aria-current', 'page'); kl.classList.remove('on'); kl.removeAttribute('aria-current'); }
    kl.parentNode.insertBefore(a, kl.nextSibling);
    // Ikut tersembunyi seperti tab Kelas (tenaga kependidikan): sinkron dengan tombol Kelas, dan cek akses langsung di halaman lain.
    var kelasPunya = kl.id === 'navKelasLink' || kl.id === 'navKelas';
    function sinkron() { var hilang = kelasPunya && (kl.style.display === 'none' || kl.hidden); a.style.display = hilang ? 'none' : ''; }
    sinkron();
    if (kelasPunya && window.MutationObserver) new MutationObserver(sinkron).observe(kl, { attributes: true, attributeFilter: ['style', 'hidden'] });
    if (!$('guruSelect') && window.KelasAkses && kode && !di) {
      try { window.KelasAkses.cek(kode, dev, function (ok) { if (!ok) { a.style.display = 'none'; try { localStorage.setItem('sm1_nilai_ok', '0'); } catch (e) { } } }); } catch (e) { }
    }
  }
  window.addEventListener('sm1-nilai-ok', function () { menuNilai(); });
  // Di HP: item "Nilai" di menu bawah (jalan() hanya berjalan di laptop).
  function nilaiHP() { if (!mq.matches) { try { menuNilai(); } catch (e) { } } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nilaiHP); else nilaiHP();


  // Sidebar laptop seragam di semua halaman: Beranda · Riwayat · Mengajar (bisa dibuka-tutup) · Admin.
  // Menu lama (Laporan / Kelas / Nilai) disembunyikan lewat CSS dan tetap ada di halaman untuk keperluan program.
  function grupMengajar() {
    var row = document.querySelector('.bnav .bn-row'); if (!row || $('dskMg')) return;
    var IK = {
      mg: '<path d="M3 3h7.5v7.5H3zM13.5 3H21v7.5h-7.5zM3 13.5h7.5V21H3zM13.5 13.5H21V21h-7.5z"/>'
    };
    function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function param(n) { try { return new URLSearchParams(location.search).get(n) || ''; } catch (e) { return ''; } }
    function kd() { var g = $('guruSelect'); return (g && g.value) || param('kode') || ls('absensi_guru_terakhir'); }
    function dv() { try { if (typeof getDeviceId === 'function') { var d = getDeviceId(); if (d) return d; } } catch (e) { } return param('dev') || ls('absensi_device_id'); }
    var DAFTAR = [
      ['jur', 'Jurnal Mengajar', 'kelas.html#jur', 'K', 'Harian di kelas'], ['abs', 'Absen Siswa', 'kelas.html#abs', 'K', 'Harian di kelas'], ['sis', 'Siswa', 'kelas.html#sis', 'K', 'Data kelas'],
      ['riw', 'Riwayat Kelas', 'kelas.html#riw', 'K', 'Data kelas'], ['ds', 'Dashboard Kelas', 'kelas.html#ds', 'K', 'Data kelas'], ['perpus', 'Perpustakaan Sekolah', 'kelas.html#perpus', 'P', 'Data kelas'],
      ['nil', 'Nilai & Rapor', 'nilai.html', 'N', 'Penilaian'], ['ujn', 'Ujian Semester', 'ujian.html', 'K', 'Penilaian'],
      ['pa', 'Perangkat Ajar', 'laporan.html', 'A', 'Administrasi guru'], ['keg', 'Catatan Kegiatan', 'laporan.html#kegiatan', '', 'Administrasi guru'], ['std', '8 Standar', 'laporan.html#standar', '', 'Administrasi guru']
    ];
    var box = document.createElement('div'); box.id = 'dskMg'; box.className = 'dsk-mg';
    var buka = false, tutupManual = false;  // Mengajar hanya terbuka di halaman Mengajar; tab lain menutupnya otomatis (seperti Admin)
    box.innerHTML = '<a class="dsk-mg-h" id="dskMgH" href="mengajar.html"><span class="ni"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK.mg + '</svg></span><span class="dsk-mg-t">Mengajar</span><i class="dsk-mg-c" id="dskMgC" role="button" aria-label="Buka atau tutup submenu">▾</i></a><div class="dsk-mg-s" id="dskMgS"></div>';
    var adm = $('navAdmin') || $('navAdminLink');
    if (adm && adm.parentNode === row) row.insertBefore(box, adm); else row.appendChild(box);
    var S = $('dskMgS'), H = $('dskMgH');
    function enc() { var k = kd(); return k ? '?kode=' + encodeURIComponent(k) + '&dev=' + encodeURIComponent(dv()) : ''; }
    function href(h) { var i = h.indexOf('#'); return i < 0 ? h + enc() : h.slice(0, i) + enc() + h.slice(i); }
    function izin() {
      var k = kd(), kl = ls('sm1_dsk_k_' + k);
      return { K: kl !== '0', N: ls('sm1_nilai_ok') !== '0', A: ls('sm1_pa_tidak_' + k) !== '1', P: ['g-022', 'g-001'].indexOf(String(k).toLowerCase()) >= 0 };
    }
    function aktif(h) {
      var p = location.pathname.split('/').pop() || 'index.html', i = h.indexOf('#'), hp = i < 0 ? h : h.slice(0, i), hs = i < 0 ? '' : h.slice(i), ch = location.hash || '';
      if (p !== hp) return false;
      if (hp === 'laporan.html') return hs === (ch === '#kegiatan' || ch === '#standar' ? ch : '');
      if (hp === 'kelas.html') return hs === (['#jur', '#abs', '#sis', '#riw', '#ds', '#perpus'].indexOf(ch) >= 0 ? ch : '');
      return true;
    }
    var awalG = false;
    var tutupG = {}; try { tutupG = JSON.parse(ls('sm1_dsk_mgg') || '{}') || {}; } catch (e) { }
    function gambar() {
      var z = izin(), h = '<a data-mg="semua" href="' + href('mengajar.html') + '">Semua menu</a>', urut = [], per = {};
      DAFTAR.forEach(function (d) { if (d[3] && !z[d[3]]) return; if (!per[d[4]]) { per[d[4]] = []; urut.push(d[4]); } per[d[4]].push(d); });
      var aktifG = {};
      urut.forEach(function (g) {
        per[g].forEach(function (d) { if (aktif(d[2])) aktifG[g] = true; });
        if (!awalG && aktifG[g] && tutupG[g]) { tutupG[g] = false; }
        var tg = !!tutupG[g];
        h += '<div class="dsk-mgg' + (tg ? ' tutup' : '') + '" data-g="' + g + '"><span>' + g.toUpperCase() + '</span><i>\u25BE</i></div>';
        per[g].forEach(function (d) { h += '<a class="gi' + (tg ? ' gt' : '') + '" data-mg="' + d[0] + '" data-g="' + g + '" href="' + href(d[2]) + '">' + d[1].replace('&', '&amp;') + '</a>'; });
      });
      awalG = true; S.innerHTML = h;
      var onMg = false;
      [].forEach.call(S.querySelectorAll('a'), function (a) {
        var d = DAFTAR.filter(function (x) { return x[0] === a.getAttribute('data-mg'); })[0], h2 = d ? d[2] : 'mengajar.html', on = aktif(h2);
        a.classList.toggle('on', on); if (on) onMg = true;
      });
      H.href = href('mengajar.html'); H.classList.toggle('on', onMg);
      var halMg = /\/(mengajar|kelas|laporan|nilai|ujian)\.html/.test(location.pathname);
      box.classList.toggle('tutup', !((halMg && !tutupManual) || buka));
    }
    function gerbang(e) {
      if (!document.body.classList.contains('gerbang')) return;
      var lama = $('navLaporan') || $('navKelas'); if (!lama) return;
      e.preventDefault(); e.stopPropagation(); lama.click();
    }
    box.addEventListener('click', function (e) {
      var c = e.target.closest('#dskMgC');
      if (c) { e.preventDefault(); var tutupSkrg = box.classList.contains('tutup'); buka = tutupSkrg; tutupManual = !tutupSkrg; box.classList.toggle('tutup', !tutupSkrg); return; }
      var gh = e.target.closest('.dsk-mgg');
      if (gh) { var gn = gh.getAttribute('data-g'); tutupG[gn] = !tutupG[gn]; lsSet('sm1_dsk_mgg', JSON.stringify(tutupG)); gh.classList.toggle('tutup', !!tutupG[gn]); [].forEach.call(S.querySelectorAll('a.gi[data-g]'), function (x) { if (x.getAttribute('data-g') === gn) x.classList.toggle('gt', !!tutupG[gn]); }); return; }
      if (e.target.closest('a')) gerbang(e);
    }, true);
    gambar();
    new MutationObserver(function () { if (document.body.classList.contains('mode-admin')) { buka = false; box.classList.add('tutup'); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('hashchange', gambar);
    var g = $('guruSelect'); if (g) g.addEventListener('change', function () { cekAkses(); gambar(); });
    function cekAkses() {
      var k = kd(); if (!k || !window.KelasAkses) return;
      try { window.KelasAkses.cek(k, dv(), function (ok) { var b = ok ? '1' : '0'; if (ls('sm1_dsk_k_' + k) !== b) { lsSet('sm1_dsk_k_' + k, b); gambar(); } }); } catch (e) { }
    }
    cekAkses(); setTimeout(cekAkses, 2500);
    // Nama guru di halaman utama baru terisi belakangan: sinkronkan tautan.
    var n = 0, t = setInterval(function () { gambar(); if (++n > 8) clearInterval(t); }, 1500);
    window.addEventListener('sm1-nilai-ok', gambar);
  }

  // Laptop yang sudah tertaut: nama guru dipilih otomatis (kolom "Pilih nama" disembunyikan CSS).
  function namaOtomatis() {
    var sel = $('guruSelect'); if (!sel) return;
    var kode = '', dev = '';
    try { kode = localStorage.getItem('absensi_guru_terakhir') || ''; dev = localStorage.getItem('absensi_device_id') || ''; } catch (e) { }
    if (!kode || !dev) return;
    document.body.classList.add('pg-paired');
    var nama = '';
    try { var c = JSON.parse(sessionStorage.getItem('sm1_lp') || 'null'); if (c && c.k === kode && c.nama) nama = c.nama; } catch (e) { }
    var tanya = false;
    function pastikan() {
      var kl = kode.toLowerCase(), opt = null, i;
      for (i = 0; i < sel.options.length; i++) if (String(sel.options[i].value).toLowerCase() === kl) { opt = sel.options[i]; break; }
      if (!opt) {
        if (!nama) {
          if (!tanya && window.google && google.script && google.script.run) {
            tanya = true;
            google.script.run.withSuccessHandler(function (r) { if (r && r.ok && r.nama) nama = r.nama; }).infoLaptopGuru(kode, dev);
          }
          return;
        }
        opt = document.createElement('option'); opt.value = kode; opt.textContent = nama; sel.appendChild(opt);
      }
      if (sel.value !== opt.value) { sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    pastikan(); setInterval(pastikan, 700);
  }

  // Tombol "Keluar dari laptop ini": hanya muncul di perangkat yang terdaftar sebagai laptop (bukan HP utama).
  function keluarLaptop() {
    var bn = $('bnav') || document.querySelector('.bnav'); if (!bn || $('dskKeluar') || !(window.google && google.script && google.script.run)) return;
    var kode = '', dev = '';
    try { kode = localStorage.getItem('absensi_guru_terakhir') || ''; dev = localStorage.getItem('absensi_device_id') || ''; } catch (e) { }
    if (!kode || !dev) return;
    function tampil(nama) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'dskKeluar'; b.className = 'dsk-keluar';
      b.innerHTML = '<span>Keluar dari laptop ini</span><small>' + String(nama || '').replace(/[&<>"]/g, '') + '</small>';
      var cr = bn.querySelector('.bn-credit'); if (cr) bn.insertBefore(b, cr); else bn.appendChild(b);
      b.onclick = function () {
        if (!confirm('Keluar dari laptop ini?\n\nLaptop akan dilepas dari akun ' + (nama || kode) + '. Untuk masuk lagi, pindai QR dari HP utama.')) return;
        b.disabled = true;
        google.script.run.withSuccessHandler(function (r) {
          if (r && r.ok) { try { localStorage.removeItem('absensi_guru_terakhir'); sessionStorage.removeItem('sm1_lp'); } catch (e) { } location.href = 'laptop.html'; }
          else { b.disabled = false; alert((r && r.message) || 'Gagal keluar. Coba lagi.'); }
        }).withFailureHandler(function () { b.disabled = false; alert('Tidak bisa terhubung ke server. Coba lagi.'); }).lepasLaptopSendiri(kode, dev);
      };
    }
    var cache = null; try { cache = JSON.parse(sessionStorage.getItem('sm1_lp') || 'null'); } catch (e) { }
    if (cache && cache.k === kode && cache.d === dev && Date.now() - cache.t < 600000) { if (cache.n) tampil(cache.nama); return; }
    google.script.run.withSuccessHandler(function (r) {
      var n = !!(r && r.ok && r.iniTambahan);
      try { sessionStorage.setItem('sm1_lp', JSON.stringify({ k: kode, d: dev, t: Date.now(), n: n, nama: r && r.nama })); } catch (e) { }
      if (n) tampil(r.nama);
    }).infoLaptopGuru(kode, dev);
  }
  // Beranda laptop: kartu angka + Jurnal hari ini + Riwayat absen (hanya membaca data yang sudah ada).
  function berandaLaptop() {
    var va = $('viewAbsen'), sel = $('guruSelect');
    if (!va || !sel || $('dskDash')) return;
    var GR = window.google && window.google.script && window.google.script.run;
    if (!GR) return;
    var box = document.createElement('div'); box.id = 'dskDash'; box.className = 'dsk-dash'; box.style.display = 'none';
    va.parentNode.insertBefore(box, va);
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function dev() { try { return localStorage.getItem('absensi_device_id') || ''; } catch (e) { return ''; } }
    function panggil(fn, args, cb) {
      try { var r = GR.withSuccessHandler(function (x) { cb(x && x.ok !== false ? x : null); }).withFailureHandler(function () { cb(null); }); r[fn].apply(r, args); } catch (e) { cb(null); }
    }
    var D = {}, last = '', lnkKelas = (document.querySelector('.bn-row a[href^="kelas.html"]') || {}).href || 'kelas.html';
    var lnkRiw = (document.querySelector('.bn-row a[href^="riwayat.html"]') || {}).href || 'riwayat.html';
    function gambar() {
      var r = D.riw && D.riw.ringkasan || {}, js = D.jur && D.jur.items || [], hari = D.jur && D.jur.hariIni || '';
      var hariIni = js.filter(function (j) { return j.tanggal === hari; });
      var siswa = '-';
      if (D.kls && D.kls.tampil !== false) { siswa = 0; (D.kls.kelas || []).forEach(function (k) { if (k.saya) siswa += (k.jumlahSiswa || 0); }); }
      var ik = function (p) { return '<span class="dd-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg></span>'; };
      var st = function (ic, n, t) { return '<div class="dd-st">' + ik(ic) + '<div><b>' + esc(n) + '</b><span>' + t + '</span></div></div>'; };
      var st0 = D.st || {}, nm = (sel.options[sel.selectedIndex] && (sel.options[sel.selectedIndex].getAttribute('data-nama') || sel.options[sel.selectedIndex].text)) || '';
      var sapa = (function () { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; })();
      var chip = st0.hariKerja === false ? 'Hari ini libur' : st0.ket ? 'Hari ini: ' + esc(st0.ket) : st0.sudahKeluar ? 'Sudah absen pulang ' + esc(String(st0.jamKeluar || '').slice(0, 5)) : st0.sudahMasuk ? 'Sudah absen masuk ' + esc(String(st0.jamMasuk || '').slice(0, 5)) : 'Belum absen hari ini';
      var hero = '<div class="dd-hero"><small>' + sapa + (nm ? ', ' + esc(nm) : '') + '</small><div class="dd-clock" id="ddClock">' + new Date().toLocaleTimeString('id-ID') + '</div><span class="dd-chip">' + chip + '</span><span class="dd-chip dd-chip2">Absen hanya lewat HP</span></div>';
      var h = hero + '<div class="dd-stats">' +
        st('<path d="M5 12l5 5L20 7"/>', (r.hadir || 0) + (r.terlambat || 0), 'Hari hadir bulan ini') +
        st('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6"/>', js.length, 'Jurnal bulan ini') +
        st('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 010 6M18 15c2 .6 3 2.2 3 5"/>', siswa, 'Siswa di kelas saya') + '</div>';
      h += '<div class="dd-cols"><div class="dd-card"><h3>Jurnal mengajar hari ini</h3>';
      if (!hariIni.length) h += '<p class="dd-nol">Belum ada jurnal yang diisi hari ini.</p>';
      else hariIni.forEach(function (j) { h += '<div class="dd-row"><i>' + esc(String(j.kelas).replace(/\D/g, '') ? 'K' + String(j.kelas).replace(/\D/g, '') : 'K') + '</i><div><b>' + esc(j.kelas) + ' · ' + esc(j.mapel) + '</b><small>Jam ke-' + esc(j.jamKe) + ' · ' + esc(j.cara) + '</small></div><span class="dd-ok">Jurnal terisi</span></div>'; });
      h += '<a class="dd-btn" href="' + esc(lnkKelas) + '">Buka Jurnal Mengajar</a></div><div class="dd-side"><div class="dd-card"><h3>Riwayat absen saya</h3><p class="dd-sub">Bulan ini</p><div class="dd-chips"><span class="c1">Hadir ' + (r.hadir || 0) + '</span><span class="c2">Terlambat ' + (r.terlambat || 0) + '</span><span class="c4">Izin ' + (r.izin || 0) + '</span><span class="c3">Alpa ' + (r.alpa || 0) + '</span></div><a class="dd-btn" href="' + esc(lnkRiw) + '">Lihat riwayat lengkap</a></div>';
      var tl = function (w, a1, b1) { return '<div class="dd-tl"><i style="background:' + w + '"></i><span>' + a1 + '</span><small>' + b1 + '</small></div>'; };
      var jm = String(st0.jamMasuk || '').slice(0, 5), jk = String(st0.jamKeluar || '').slice(0, 5);
      h += '<div class="dd-card"><h3>Hari ini</h3><p class="dd-sub">Catatan absen</p>' +
        tl(st0.sudahMasuk ? '#16a34a' : '#cbd5e1', 'Absen masuk', st0.sudahMasuk ? esc(jm) : 'belum') +
        tl(st0.sudahKeluar ? '#16a34a' : '#cbd5e1', 'Absen pulang', st0.sudahKeluar ? esc(jk) : 'belum') +
        (hariIni.length ? tl('#3b82f6', 'Jurnal diisi', hariIni.length + ' kelas') : '') + '</div>';
      var inf = (D.inf && D.inf.items) || [];
      h += '<div class="dd-card"><h3>Pengumuman</h3><p class="dd-sub">Dari admin sekolah</p>' + (inf.length ? inf.slice(0, 3).map(function (x) { return '<div class="dd-an"><b>' + esc(x.judul) + '</b><span>' + esc(x.isi) + '</span></div>'; }).join('') : '<p class="dd-nol">Belum ada pengumuman.</p>') + '</div>';
      h += '</div></div>';
      box.innerHTML = h; box.style.display = '';
    }
    function muat() {
      var kode = sel.value, d = dev(); D = {};
      if (!kode || !d) { box.style.display = 'none'; return; }
      var t = new Date(), bln = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2), n = 5;
      function sel1() { if (--n === 0 && sel.value === kode) gambar(); }
      panggil('getRiwayatAbsen', [kode, d, bln], function (x) { D.riw = x; sel1(); });
      panggil('getJurnalGuru', [kode, d, bln], function (x) { D.jur = x; sel1(); });
      panggil('getKelasGuru', [kode, d], function (x) { D.kls = x; sel1(); });
      panggil('getStatusHariIni', [kode, d], function (x) { D.st = x; sel1(); });
      panggil('getInfoGuru', [kode, d], function (x) { D.inf = x; sel1(); });
    }
    setInterval(function () { var c = document.getElementById('ddClock'); if (c) c.textContent = new Date().toLocaleTimeString('id-ID'); }, 1000);
    setInterval(function () { if (sel.value !== last) { last = sel.value; muat(); } }, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', jalan); else jalan();
  if (mq.addEventListener) mq.addEventListener('change', jalan);
})();
