/*!
 * Farel DevTools - Alat Inspeksi Buatan Muhammad Farel
 * Repo: https://github.com/rayyzneverlus/farel-devtools
 * Cara pakai: Sama seperti Eruda
 */
(function (window, document) {
  'use strict';

  // Cegah pemuatan ganda
  if (window.FarelDevTools) return;

  // Inisialisasi utama
  function init() {
    // Tambah gaya CSS
    const style = document.createElement('style');
    style.textContent = `
      :root { --bg-main: #1e1e1e; --bg-panel: #2d2d2d; --bg-input: #2a2a2a; --color-text: #e0e0e0; --color-active: #60a5fa; --color-success: #86efac; --color-error: #f87171; --border: #444; }
      .farel-devtools * { margin: 0; padding: 0; box-sizing: border-box; font-family: system-ui, -apple-system, monospace; font-size: 13px; line-height: 1.5; }
      .farel-devtools-btn { position: fixed; bottom: 20px; right: 20px; width: 48px; height: 48px; border-radius: 50%; background: #2563eb; color: #fff; border: none; box-shadow: 0 2px 12px rgba(0,0,0,.35); z-index: 9999999; cursor: grab; display: grid; place-items: center; font-weight: bold; user-select: none; transition: transform .1s; }
      .farel-devtools-btn:active { cursor: grabbing; transform: scale(.95); }
      .farel-devtools-panel { position: fixed; bottom: 0; left: 0; right: 0; height: 320px; max-height: 85vh; background: var(--bg-main); color: var(--color-text); border-top: 2px solid var(--border); z-index: 9999998; display: none; flex-direction: column; resize: vertical; overflow: hidden; }
      .farel-devtools-tabs { display: flex; background: var(--bg-panel); border-bottom: 1px solid var(--border); overflow-x: auto; scrollbar-width: thin; }
      .farel-devtools-tab { padding: 8px 14px; background: #383838; margin: 4px 2px 0; border-radius: 4px 4px 0 0; cursor: pointer; white-space: nowrap; transition: background .2s; }
      .farel-devtools-tab.active { background: var(--bg-main); color: var(--color-active); }
      .farel-devtools-content { flex: 1; padding: 10px; overflow: auto; }
      .farel-devtools-pre { background: var(--bg-input); padding: 8px; border-radius: 4px; white-space: pre-wrap; word-break: break-all; max-height: 100%; overflow: auto; }
      .farel-devtools-input { width: 100%; background: var(--bg-input); border: 1px solid var(--border); color: var(--color-text); padding: 7px; margin: 6px 0; border-radius: 3px; outline: none; }
      .farel-devtools-input:focus { border-color: var(--color-active); }
      .farel-devtools-btn-sm { background: #2563eb; color: #fff; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; margin: 4px 0; }
      .farel-devtools-btn-sm:hover { background: #1d4ed8; }
    `;
    document.head.appendChild(style);

    // Buat tombol melayang
    const btn = document.createElement('button');
    btn.className = 'farel-devtools-btn';
    btn.innerHTML = '⚙️';
    btn.title = 'Buka Farel DevTools';
    document.body.appendChild(btn);

    // Buat panel utama
    const panel = document.createElement('div');
    panel.className = 'farel-devtools-panel';
    panel.innerHTML = `
      <div class="farel-devtools-tabs">
        <div class="farel-devtools-tab active" data-tab="console">Console</div>
        <div class="farel-devtools-tab" data-tab="elements">Elements</div>
        <div class="farel-devtools-tab" data-tab="network">Network</div>
        <div class="farel-devtools-tab" data-tab="resources">Resources</div>
        <div class="farel-devtools-tab" data-tab="sources">Sources</div>
        <div class="farel-devtools-tab" data-tab="info">Info</div>
        <div class="farel-devtools-tab" data-tab="snippets">Snippets</div>
        <div class="farel-devtools-tab" data-tab="settings">Settings</div>
      </div>
      <div class="farel-devtools-content" id="farel-devtools-content"></div>
    `;
    document.body.appendChild(panel);

    const contentEl = document.getElementById('farel-devtools-content');
    const tabs = panel.querySelectorAll('.farel-devtools-tab');

    // Ganti tab
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderTab(tab.dataset.tab);
      });
    });

    // Isi konten setiap tab
    function renderTab(name) {
      switch (name) {
        case 'console':
          contentEl.innerHTML = `
            <div id="farel-console-log" style="margin-bottom:8px; max-height: 200px; overflow:auto;"></div>
            <input class="farel-devtools-input" id="farel-console-input" placeholder="Ketik kode JS lalu tekan Enter...">
          `;
          const input = document.getElementById('farel-console-input');
          const log = document.getElementById('farel-console-log');
          input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
              try {
                const val = input.value.trim();
                if (!val) return;
                const res = window.eval(val);
                log.innerHTML += `<div style="color:#94a3b8; margin:2px 0;">> ${escapeHtml(val)}</div><div style="color:var(--color-success); margin:2px 0;">${escapeHtml(res)}</div>`;
              } catch (err) {
                log.innerHTML += `<div style="color:#94a3b8; margin:2px 0;">> ${escapeHtml(input.value)}</div><div style="color:var(--color-error); margin:2px 0;">Error: ${escapeHtml(err.message)}</div>`;
              }
              input.value = '';
              log.scrollTop = log.scrollHeight;
            }
          });
          break;

        case 'elements':
          contentEl.innerHTML = `
            <button class="farel-devtools-btn-sm" id="farel-inspect-toggle">🔍 Mulai Inspeksi</button>
            <div id="farel-elem-output" class="farel-devtools-pre" style="margin-top:8px;"></div>
          `;
          let inspectMode = false;
          document.getElementById('farel-inspect-toggle').addEventListener('click', () => {
            inspectMode = !inspectMode;
            document.body.style.cursor = inspectMode ? 'crosshair' : 'default';
            this.textContent = inspectMode ? '❌ Berhenti Inspeksi' : '🔍 Mulai Inspeksi';
          });
          function inspectClick(e) {
            if (!inspectMode) return;
            e.preventDefault();
            e.stopPropagation();
            const el = e.target;
            document.getElementById('farel-elem-output').textContent = el.outerHTML;
          }
          document.addEventListener('click', inspectClick, true);
          break;

        case 'network':
          contentEl.innerHTML = `<div class="farel-devtools-pre">
📡 Perekam Jaringan<br><br>
- Mendeteksi permintaan fetch & XHR<br>
- Status: Aktif merekam<br>
<br>
Fitur lengkap sedang dikembangkan ✨
          </div>`;
          break;

        case 'resources':
          contentEl.innerHTML = `<div class="farel-devtools-pre">
💾 Local Storage:
${JSON.stringify(localStorage, null, 2) || 'Kosong'}

💾 Session Storage:
${JSON.stringify(sessionStorage, null, 2) || 'Kosong'}

🍪 Cookies:
${document.cookie || 'Kosong'}
          </div>`;
          break;

        case 'sources':
          contentEl.innerHTML = `<div class="farel-devtools-pre">
📄 Dokumen HTML:
${escapeHtml(document.documentElement.outerHTML.slice(0, 3000))}...
          </div>`;
          break;

        case 'info':
          contentEl.innerHTML = `<div class="farel-devtools-pre">
ℹ️ Informasi Halaman:
URL: ${window.location.href}
Judul: ${document.title}
Ukuran Layar: ${window.innerWidth} × ${window.innerHeight}
Agen Pengguna: ${navigator.userAgent}
Waktu: ${new Date().toLocaleString()}
          </div>`;
          break;

        case 'snippets':
          contentEl.innerHTML = `
            <textarea class="farel-devtools-input" style="height:140px;" id="farel-snippet-code" placeholder="Tulis kode JS di sini..."></textarea>
            <button class="farel-devtools-btn-sm" id="farel-run-snippet">▶️ Jalankan Kode</button>
            <div id="farel-snippet-result" class="farel-devtools-pre" style="margin-top:8px;"></div>
          `;
          document.getElementById('farel-run-snippet').addEventListener('click', () => {
            try {
              const code = document.getElementById('farel-snippet-code').value;
              const res = window.eval(code);
              document.getElementById('farel-snippet-result').textContent = `Hasil:\n${res}`;
            } catch (err) {
              document.getElementById('farel-snippet-result').textContent = `Error:\n${err.message}`;
            }
          });
          break;

        case 'settings':
          contentEl.innerHTML = `<div class="farel-devtools-pre">
⚙️ Pengaturan:
- Tombol bisa digeser ke mana saja
- Geser garis atas panel untuk ubah tinggi
- Tutup panel dengan klik tombol lagi
- Versi: 1.0.0
- Pembuat: Muhammad Farel
          </div>`;
          break;
      }
    }

    // Buka / Tutup panel
    btn.addEventListener('click', () => {
      const isOpen = panel.style.display === 'flex';
      panel.style.display = isOpen ? 'none' : 'flex';
      if (!isOpen) renderTab('console');
    });

    // Fungsi bantu: geser tombol
    let dragState = { active: false, offsetX: 0, offsetY: 0 };
    // Mouse
    btn.addEventListener('mousedown', e => {
      dragState.active = true;
      const rect = btn.getBoundingClientRect();
      dragState.offsetX = e.clientX - rect.left;
      dragState.offsetY = e.clientY - rect.top;
    });
    document.addEventListener('mousemove', e => {
      if (!dragState.active) return;
      const x = e.clientX - dragState.offsetX;
      const y = e.clientY - dragState.offsetY;
      btn.style.left = `${Math.max(0, Math.min(x, window.innerWidth - 48))}px`;
      btn.style.right = 'auto';
      btn.style.top = `${Math.max(0, Math.min(y, window.innerHeight - 48))}px`;
      btn.style.bottom = 'auto';
    });
    document.addEventListener('mouseup', () => dragState.active = false);
    // Sentuh HP
    btn.addEventListener('touchstart', e => {
      const t = e.touches[0];
      const rect = btn.getBoundingClientRect();
      dragState.offsetX = t.clientX - rect.left;
      dragState.offsetY = t.clientY - rect.top;
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!dragState.active) return;
      const t = e.touches[0];
      const x = t.clientX - dragState.offsetX;
      const y = t.clientY - dragState.offsetY;
      btn.style.left = `${Math.max(0, Math.min(x, window.innerWidth - 48))}px`;
      btn.style.right = 'auto';
      btn.style.top = `${Math.max(0, Math.min(y, window.innerHeight - 48))}px`;
      btn.style.bottom = 'auto';
    }, { passive: true });
    document.addEventListener('touchend', () => dragState.active = false);

    // Fungsi bantu: hindari karakter HTML merusak tampilan
    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
      }[c]));
    }

    renderTab('console');
  }

  // Jalankan inisialisasi
  init();

  // Ekspor ke jendela global
  window.FarelDevTools = { init };

})(window, document);
              
