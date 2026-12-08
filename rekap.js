/* Rekap: simpan data yang sudah tampil di layar jadi file Excel (.xlsx) atau PDF, tanpa memanggil server.
   Di HP: .xlsx dibagikan lewat menu bagikan (Simpan ke Drive, WhatsApp, Email). Di laptop: langsung terunduh. */
(function () {
  var Rekap = window.Rekap = { sumber: {} };
  var enc = new TextEncoder();

  // ---------- ZIP sederhana (tanpa kompresi) ----------
  var tabelCrc = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = tabelCrc[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u16(n) { return [n & 255, (n >>> 8) & 255]; }
  function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
  function zip(files) { // files: [{nama, isi(string)}]
    var bagian = [], pusat = [], pos = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.nama), d = enc.encode(f.isi), crc = crc32(d);
      var lh = [0x50, 0x4B, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(d.length), u32(d.length), u16(nm.length), u16(0));
      bagian.push(new Uint8Array(lh), nm, d);
      pusat.push([0x50, 0x4B, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(d.length), u32(d.length), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(pos)), nm);
      pos += lh.length + nm.length + d.length;
    });
    var pu = 0, pb = [];
    pusat.forEach(function (x) { var a = x instanceof Uint8Array ? x : new Uint8Array(x); pb.push(a); pu += a.length; });
    var akhir = new Uint8Array([0x50, 0x4B, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(pu), u32(pos), u16(0)));
    return new Blob(bagian.concat(pb, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // ---------- XLSX ----------
  function x(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kol(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - m) / 26); } return s; }
  function sel(v, r, c, gaya) {
    var ref = kol(c) + r, st = gaya ? ' s="' + gaya + '"' : '';
    if (v === null || v === undefined || v === '') return gaya ? '<c r="' + ref + '"' + st + '/>' : '';
    if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
    return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
  }
  function lembar(sh) {
    var kolom = sh.kolom || [], baris = sh.baris || [], r = 1, rows = '', lebar = sh.lebar || [];
    if (sh.judul) { rows += '<row r="' + r + '">' + sel(sh.judul, r, 0, 2) + '</row>'; r++; }
    if (sh.sub) { rows += '<row r="' + r + '">' + sel(sh.sub, r, 0, 0) + '</row>'; r++; }
    if (sh.judul || sh.sub) r++;
    var hr = r;
    rows += '<row r="' + r + '">' + kolom.map(function (k, c) { return sel(k, r, c, 1); }).join('') + '</row>'; r++;
    baris.forEach(function (b) { rows += '<row r="' + r + '">' + b.map(function (v, c) { return sel(v, r, c, typeof v === 'number' || (kolom[c] && lebar[c] && lebar[c] < 8) ? 3 : 4); }).join('') + '</row>'; r++; });
    var cols = kolom.map(function (k, c) { var w = lebar[c] || Math.max(8, Math.min(40, String(k).length + 4)); return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">' +
      '<pane ySplit="' + hr + '" topLeftCell="A' + (hr + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>' + cols + '</cols><sheetData>' + rows + '</sheetData></worksheet>';
  }
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1E3A8A"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBBBBBB"/></left><right style="thin"><color rgb="FFBBBBBB"/></right><top style="thin"><color rgb="FFBBBBBB"/></top><bottom style="thin"><color rgb="FFBBBBBB"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  function nmSheet(s, i) { s = String(s || 'Rekap ' + (i + 1)).replace(/[\\\/?*\[\]:]/g, ' ').trim().slice(0, 31); return s || 'Rekap'; }
  Rekap.buatXlsx = function (sheets) {
    var n = sheets.length, f = [];
    f.push({ nama: '[Content_Types].xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' });
    f.push({ nama: '_rels/.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' });
    f.push({ nama: 'xl/workbook.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + x(nmSheet(s.nama, i)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' });
    f.push({ nama: 'xl/_rels/workbook.xml.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (n + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
    f.push({ nama: 'xl/styles.xml', isi: STYLES });
    sheets.forEach(function (s, i) { f.push({ nama: 'xl/worksheets/sheet' + (i + 1) + '.xml', isi: lembar(s) }); });
    return zip(f);
  };

  // ---------- Simpan / bagikan ----------
  function sentuh() { try { return window.matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }
  function unduh(blob, nama) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function namaAman(s) { return String(s || 'Rekap').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 80) || 'Rekap'; }
  /** d = { nama, judul, sub, kolom, baris, lebar }  atau  { nama, sheets:[{...}] } */
  Rekap.simpan = function (d, pesan) {
    var sheets = d.sheets || [{ nama: d.judul || d.nama, judul: d.judul, sub: d.sub, kolom: d.kolom, baris: d.baris, lebar: d.lebar }];
    var blob = Rekap.buatXlsx(sheets), nama = namaAman(d.nama) + '.xlsx';
    var fl = null; try { fl = new File([blob], nama, { type: blob.type }); } catch (e) { }
    if (fl && sentuh() && navigator.share && navigator.canShare && navigator.canShare({ files: [fl] })) {
      navigator.share({ files: [fl], title: d.judul || nama }).then(function () { if (pesan) pesan('ok', 'Pilih "Simpan ke Drive" di menu bagikan.'); }, function (e) { if (e && e.name === 'AbortError') return; unduh(blob, nama); if (pesan) pesan('ok', 'File diunduh: ' + nama); });
      return;
    }
    unduh(blob, nama); if (pesan) pesan('ok', 'File diunduh: ' + nama + '. Seret ke Google Drive kalau mau disimpan di sana.');
  };

  // ---------- Cetak / PDF ----------
  var css = document.createElement('style');
  css.textContent = '#rkCetak{display:none}@media print{body.cetak-rk>*:not(#rkCetak){display:none!important}body.cetak-rk #rkCetak{display:block!important;color:#000;background:#fff;font:11px/1.35 Arial,sans-serif}' +
    '#rkCetak h1{font-size:15px;margin:0 0 2px}#rkCetak p{margin:0 0 8px;color:#333}#rkCetak table{border-collapse:collapse;width:100%}#rkCetak th,#rkCetak td{border:1px solid #777;padding:3px 5px;text-align:left;vertical-align:top}#rkCetak th{background:#e5e7eb}#rkCetak tr{break-inside:avoid}}' +
    '.rk-bar{display:flex;gap:8px;margin:0 0 10px;flex-wrap:wrap}.rk-bar button{flex:1 1 150px;border:0;border-radius:14px;padding:11px 12px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer}' +
    '@media (min-width:1100px){.rk-bar button{flex:0 0 auto;min-width:230px}}'+
    '.rk-bar .rk-x{background:#1e3a8a;color:#fff}.rk-bar .rk-p{background:#eef3ff;color:#1e3a8a}.rk-st{flex-basis:100%;font-size:12px;font-weight:600;color:#475569;min-height:0}';
  document.head.appendChild(css);
  Rekap.cetak = function (d) {
    var sheets = d.sheets || [d], h = '';
    sheets.forEach(function (s) {
      h += '<h1>' + x(s.judul || s.nama || '') + '</h1>' + (s.sub ? '<p>' + x(s.sub) + '</p>' : '') + '<table><thead><tr>' + (s.kolom || []).map(function (k) { return '<th>' + x(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        (s.baris || []).map(function (b) { return '<tr>' + b.map(function (v) { return '<td>' + x(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table><br>';
    });
    var el = document.getElementById('rkCetak'); if (!el) { el = document.createElement('div'); el.id = 'rkCetak'; document.body.appendChild(el); }
    var lebar = Math.max.apply(null, sheets.map(function (s) { return (s.kolom || []).length; }));
    var st = document.getElementById('rkPage'); if (!st) { st = document.createElement('style'); st.id = 'rkPage'; document.head.appendChild(st); }
    st.textContent = '@page{size:' + (lebar > 8 ? 'landscape' : 'portrait') + ';margin:12mm}';
    el.innerHTML = h; document.body.classList.add('cetak-rk');
    var selesai = function () { document.body.classList.remove('cetak-rk'); window.removeEventListener('afterprint', selesai); };
    window.addEventListener('afterprint', selesai); window.print(); setTimeout(selesai, 4000);
  };

  // ---------- Tombol siap pakai ----------
  /** Sisipkan Rekap.tombol('kunci') ke HTML halaman; daftarkan Rekap.sumber.kunci = function(){ return d; } */
  Rekap.tombol = function (kunci, labelX, tanpaPdf) {
    return '<div class="rk-bar" data-rk-bar="' + kunci + '"><button type="button" class="rk-x" data-rk="x" data-rk-k="' + kunci + '">' + (labelX || 'Simpan rekap (Excel)') + '</button>' + (tanpaPdf ? '' : '<button type="button" class="rk-p" data-rk="p" data-rk-k="' + kunci + '">PDF / Cetak</button>') + '<span class="rk-st" aria-live="polite"></span></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rk]'); if (!b) return;
    var k = b.getAttribute('data-rk-k'), fn = Rekap.sumber[k], bar = b.parentNode, st = bar.querySelector('.rk-st');
    var pesan = function (t, m) { if (st) st.textContent = m; };
    var d; try { d = fn && fn(); } catch (er) { d = null; }
    if (!d || !((d.sheets && d.sheets.length) || (d.baris && d.baris.length))) { pesan('err', 'Belum ada data untuk disimpan.'); return; }
    if (b.getAttribute('data-rk') === 'x') Rekap.simpan(d, pesan); else Rekap.cetak(d);
  });
})();
