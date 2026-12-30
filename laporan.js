/**
 * LAPORAN KUNJUNGAN TAHUNAN - add-on menu Dashboard.
 * Pasang sebelum </body>:
 * <script src="laporan.js" data-api="URL_WEB_APP"></script>
 */
(function () {
  const API = document.currentScript.dataset.api;
  const wadah = document.getElementById('dashContent') || document.getElementById('section-dashboard');
  const tab = document.getElementById('tab-dashboard');
  if (!wadah || !tab) return;

  const style = document.createElement('style');
  style.textContent = `
    #laporan-tahunan{margin-bottom:32px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(15,31,77,.08)}
    .lp-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:16px;padding:24px;background:linear-gradient(135deg,#1e3a8a,#0f1f4d);color:#fff;border-bottom:3px solid #fbbf24}
    .lp-judul{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#fbbf24;font-weight:600}
    .lp-total{font-size:44px;font-weight:700;line-height:1.2}
    .lp-sub{font-size:13px;color:#cbd5e1}
    .lp-tahun{display:flex;flex-wrap:wrap;gap:6px}
    .lp-tahun button{padding:5px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);font-size:12px;color:#fff}
    .lp-tahun button.aktif{background:#fbbf24;border-color:#fbbf24;color:#0f1f4d;font-weight:700}
    .lp-body{padding:20px}
    .lp-bulan{display:grid;grid-template-columns:repeat(12,1fr);gap:2px}
    .lp-bulan div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:130px;font-size:10px;color:#6b7280}
    .lp-bulan i{width:60%;min-height:2px;border-radius:4px 4px 0 0;background:linear-gradient(#3b5bdb,#1e3a8a);margin:4px 0}
    .lp-body h4{margin:22px 0 10px;font-size:13px;font-weight:700;color:#1e3a8a}
    .lp-jur{margin-bottom:8px;font-size:12px}
    .lp-jur div{display:flex;justify-content:space-between}
    .lp-jur em{display:block;height:6px;background:#f1f5f9;border-radius:9px}
    .lp-jur em i{display:block;height:100%;background:#fbbf24;border-radius:9px}
    .lp-body table{width:100%;font-size:13px;border-collapse:collapse}
    .lp-body th,.lp-body td{text-align:left;padding:8px 6px;border-bottom:1px solid #eef2f7}
    .lp-body th{font-size:11px;text-transform:uppercase;color:#9ca3af}
    .lp-info{padding:28px;text-align:center;color:#6b7280;font-size:13px}
  `;
  document.head.appendChild(style);

  const panel = document.createElement('div');
  panel.id = 'laporan-tahunan';
  wadah.insertBefore(panel, wadah.children[1] || null);

  const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const angka = n => n.toLocaleString('id-ID');
  let lap = null;
  let pilih = null;

  function tampil() {
    const d = lap.data.find(x => x.tahun === pilih) || lap.data[0];
    pilih = d.tahun;
    const lalu = lap.data.find(x => x.tahun === d.tahun - 1);
    let ket = 'tahun berjalan';
    if (d.tahun < lap.tahunIni) {
      ket = 'tahun selesai';
      if (lalu && lalu.total) {
        const p = Math.round((d.total - lalu.total) / lalu.total * 100);
        ket = (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% dari ' + lalu.tahun;
      }
    }
    const maxB = Math.max(1, ...d.bulan);
    const maxJ = Math.max(1, ...d.jurusan);

    panel.innerHTML = `
      <div class="lp-head">
        <div>
          <div class="lp-judul">Laporan Kunjungan Tahunan</div>
          <div class="lp-total">${angka(d.total)}</div>
          <div class="lp-sub">kunjungan tahun ${d.tahun} · ${ket}</div>
        </div>
        <div class="lp-tahun">${lap.data.map(x => `<button type="button" data-th="${x.tahun}" class="${x.tahun === d.tahun ? 'aktif' : ''}">${x.tahun}</button>`).join('')}</div>
      </div>
      <div class="lp-body">
        <div class="lp-bulan">${d.bulan.map((n, i) => `<div><span>${n || ''}</span><i style="height:${n / maxB * 90}px"></i>${BULAN[i]}</div>`).join('')}</div>
        <h4>Per Program Studi</h4>
        ${lap.jurusan.map((j, i) => `<div class="lp-jur"><div><span>${j}</span><b>${angka(d.jurusan[i])}</b></div><em><i style="width:${d.jurusan[i] / maxJ * 100}%"></i></em></div>`).join('')}
        <h4>Rekap Semua Tahun</h4>
        <table>
          <tr><th>Tahun</th><th>Jumlah Kunjungan</th><th>Status</th></tr>
          ${lap.data.map(x => `<tr><td>${x.tahun}</td><td>${angka(x.total)}</td><td>${x.tahun < lap.tahunIni ? 'Arsip' : 'Berjalan'}</td></tr>`).join('')}
        </table>
      </div>`;
  }

  function muat() {
    if (!lap) panel.innerHTML = '<div class="lp-info">Memuat laporan tahunan...</div>';
    fetch(API + '?action=getLaporanTahunan')
      .then(r => r.json())
      .then(res => {
        if (!res.success) throw new Error(res.message);
        lap = res;
        tampil();
      })
      .catch(err => {
        if (lap) return;
        panel.innerHTML = '<div class="lp-info"></div>';
        panel.firstChild.textContent = 'Gagal memuat laporan: ' + err.message;
      });
  }

  panel.addEventListener('click', e => {
    const b = e.target.closest('button[data-th]');
    if (!b) return;
    pilih = Number(b.dataset.th);
    tampil();
  });
  tab.addEventListener('click', muat);
})();
