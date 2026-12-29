/**
 * MENU E-BOOK - add-on untuk Index.html.
 * Pasang sebelum </body>:
 * <script src="ebook.js" data-api="URL_WEB_APP"></script>
 */
(function () {
  const API = document.currentScript.dataset.api;
  const tabForm = document.getElementById('tab-form');
  if (!tabForm) return;
  const bar = tabForm.parentElement;

  const style = document.createElement('style');
  style.textContent = `
    #section-ebook{display:none;padding:24px 16px;background:#f9fafb}
    .ebook-on ~ :not(#section-ebook){display:none!important}
    .ebook-on ~ #section-ebook{display:block}
    .ebook-on > button{border-bottom-color:transparent!important;color:#6b7280!important}
    .ebook-on > #tab-ebook{border-bottom-color:#fbbf24!important;color:#1e3a8a!important;font-weight:600}
    .eb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px}
    .eb-card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;display:flex;flex-direction:column}
    .eb-cover{position:relative;display:block;aspect-ratio:5/7;background:#1e3a8a;color:#fff}
    .eb-cover > i{position:absolute;top:45%;left:0;right:0;text-align:center;font-size:36px;opacity:.5}
    .eb-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .eb-badge{position:absolute;top:8px;right:8px;background:rgba(30,80,130,.92);font-size:11px;font-weight:700;padding:4px 9px;border-radius:5px}
    .eb-stat{position:absolute;left:6px;bottom:6px;display:flex;flex-wrap:wrap;gap:4px}
    .eb-stat span{background:rgba(0,0,0,.72);font-size:10px;font-weight:600;padding:4px 6px;border-radius:5px}
    .eb-body{padding:12px;display:flex;flex-direction:column;flex:1;font-size:12px;color:#6b7280;overflow-wrap:anywhere}
    .eb-body h3{font-size:15px;font-weight:700;color:#2c3e50;margin-bottom:12px;line-height:1.4}
    .eb-body b{display:block}
    .eb-body p{margin-bottom:6px}
    .eb-aksi{margin-top:auto;border-top:1px solid #eee;padding-top:12px;display:flex;flex-wrap:wrap;gap:6px}
    .eb-aksi a{background:#3498db;color:#fff;padding:8px 10px;border-radius:5px}
    .eb-info{grid-column:1/-1;text-align:center;color:#6b7280;padding:32px 0;font-size:14px}
  `;
  document.head.appendChild(style);

  // Tombol menu: tepat di sebelah "Isi Kunjungan"
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.id = 'tab-ebook';
  tab.className = 'flex-1 py-4 text-sm font-medium text-gray-500 border-b-4 border-transparent hover:text-unsri-navy hover:bg-gray-50 transition';
  tab.innerHTML = '<i class="fa-solid fa-book-open mr-2"></i> E-Book';
  tabForm.after(tab);

  const section = document.createElement('div');
  section.id = 'section-ebook';
  section.innerHTML = '<div class="eb-grid"></div>';
  bar.after(section);
  const grid = section.firstChild;

  let data = null;
  let sedangMuat = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function info(teks) {
    grid.innerHTML = `<div class="eb-info">${teks}</div>`;
  }

  function tampil() {
    if (!data.length) return info('Belum ada e-book.');
    const angka = n => n.toLocaleString('id-ID');
    grid.innerHTML = data.map(b => {
      const id = encodeURIComponent(b.id);
      const baca = `href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener" data-jenis="lihat" data-id="${esc(b.id)}"`;
      return `
        <div class="eb-card">
          <a class="eb-cover" ${baca}>
            <i class="fa-solid fa-book"></i>
            <img src="https://drive.google.com/thumbnail?id=${id}&sz=w600" alt="${esc(b.judul)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">
            <span class="eb-badge"><i class="fa-solid fa-graduation-cap"></i> ${esc(b.kategori)}</span>
            <div class="eb-stat">
              <span><i class="fa-solid fa-star" style="color:#f59e0b"></i> ${b.rating.toFixed(1)}</span>
              <span><i class="fa-solid fa-eye"></i> ${angka(b.dilihat)}</span>
              <span><i class="fa-solid fa-download"></i> ${angka(b.diunduh)}</span>
            </div>
          </a>
          <div class="eb-body">
            <h3>${esc(b.judul)}</h3>
            <p><b>Penulis:</b>${esc(b.penulis)}</p>
            <p><b>Ilustrator:</b>${esc(b.ilustrator)}</p>
            <p><b>Tema:</b>${esc(b.tema)}</p>
            <div class="eb-aksi">
              <a ${baca}>Baca Selengkapnya</a>
              <a href="https://drive.google.com/uc?export=download&id=${id}" target="_blank" rel="noopener" data-jenis="unduh" data-id="${esc(b.id)}" title="Unduh"><i class="fa-solid fa-download"></i></a>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function muat() {
    if (sedangMuat) return;
    sedangMuat = true;
    if (!data) info('<i class="fa-solid fa-spinner fa-spin"></i> Memuat e-book...');
    fetch(API + '?action=getDaftarEbook')
      .then(r => r.json())
      .then(res => {
        if (!res.success) throw new Error(res.message);
        data = res.data;
        tampil();
      })
      .catch(err => { if (!data) info('Gagal memuat e-book: ' + esc(err.message)); })
      .finally(() => { sedangMuat = false; });
  }

  grid.addEventListener('click', e => {
    const a = e.target.closest('a[data-jenis]');
    if (!a) return;
    const buku = data.find(b => b.id === a.dataset.id);
    const jenis = a.dataset.jenis;
    buku[jenis === 'lihat' ? 'dilihat' : 'diunduh']++;
    fetch(API, {
      method: 'POST',
      keepalive: true,
      body: JSON.stringify({ action: 'catatEbook', data: { id: buku.id, jenis: jenis } })
    }).catch(() => {});
    setTimeout(tampil, 100);
  });

  bar.addEventListener('click', e => {
    const tombol = e.target.closest('button');
    if (!tombol) return;
    bar.classList.toggle('ebook-on', tombol === tab);
    if (tombol === tab) muat();
  });
})();
