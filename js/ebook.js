/* E-Book Materi: flipbook Heyzine tampil langsung di dalam ZAPIN, menyesuaikan layar (laptop, tablet, HP tegak/mendatar). */
(function () {
  'use strict';
  var SRC = 'https://heyzine.com/flip-book/9a7ab42a1c.html';
  PP.screens.ebook = function () {
    var timer = 0;
    return {
      html: '<div class="wrap eb-wrap"><div class="panel eb-panel">' +
        '<div class="eb-top"><div class="eb-tt"><h2 class="h-title" style="margin:0">E-Book Materi</h2><p class="small">Balik halaman dengan menggeser atau menekan panah.</p></div>' +
        '<div class="eb-btns"><button type="button" class="btn sm" id="ebHelp">❓ Cara balik halaman</button><button type="button" class="btn sm gold" id="ebFs">⛶ Layar penuh</button></div></div>' +
        '<div class="eb-stage" id="ebStage"><div class="eb-wait" id="ebWait"><div class="eb-spin" aria-hidden="true"></div><b>Mohon tunggu…</b><span>E-book sedang dimuat. Bisa beberapa detik tergantung sinyal.</span></div></div>' +
        '</div></div>',
      mount: function () {
        var h = document.getElementById('hudTitle'); if (h) h.textContent = 'E-Book Materi';
        var st = document.getElementById('ebStage'), wait = document.getElementById('ebWait'), f = document.createElement('iframe');
        f.title = 'E-Book Materi'; f.setAttribute('allowfullscreen', ''); f.setAttribute('allow', 'autoplay; fullscreen; clipboard-write'); f.setAttribute('scrolling', 'no');
        f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
        f.addEventListener('load', function () { setTimeout(function () { if (wait) wait.classList.add('off'); }, 600); });
        f.src = SRC; st.appendChild(f);
        var TXT = 'Halo! Ini buku digital. Untuk pindah halaman, tarik pojok kanan atas lembaran ke arah kiri, seperti membalik buku sungguhan. Untuk kembali ke halaman sebelumnya, tarik pojok kiri atas ke arah kanan. Kamu juga bisa menekan tanda panah di sisi buku.';
        var KEY = 'zapin_ebguide_v1';
        function close() { var o = document.getElementById('ebGuide'); if (o) o.remove(); try { window.PPSuara && PPSuara.stop(); } catch (e) { } try { localStorage.setItem(KEY, '1'); } catch (e) { } }
        function guide() {
          if (document.getElementById('ebGuide')) return;
          var o = document.createElement('div'); o.id = 'ebGuide'; o.className = 'ebg';
          o.innerHTML = '<div class="ebg-book" aria-hidden="true"><div class="ebg-page"></div><div class="ebg-curl"></div>' +
            '<svg class="ebg-arrow" viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M280 20 C 230 -10, 120 -10, 40 60" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-dasharray="3 14"/><polygon points="26,70 52,40 58,76" fill="#ffd23f"/></svg>' +
            '<div class="ebg-hand">👆</div></div>' +
            '<div class="ebg-card"><div class="ebg-owl">🦉</div><div class="ebg-tx"><b>Cara memindahkan halaman</b><span>Tarik <u>pojok kanan atas</u> lembaran ke arah <u>kiri</u>, seperti membalik buku sungguhan.</span><small>Kembali? Tarik pojok kiri atas ke kanan, atau tekan panah di sisi buku.</small></div>' +
            '<div class="ebg-bt"><button type="button" class="btn sm" id="ebgSay">🔊 Ulangi suara</button><button type="button" class="btn sm gold" id="ebgOk">Mengerti, coba sekarang</button></div></div>';
          st.appendChild(o);
          function say() { try { window.PPSuara && PPSuara.speak('owl', TXT, 'ebook'); } catch (e) { } }
          o.querySelector('#ebgOk').onclick = close; o.querySelector('#ebgSay').onclick = say; say();
        }
        document.getElementById('ebHelp').onclick = guide;
        var seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { }
        if (!seen) f.addEventListener('load', function () { setTimeout(guide, 900); });
        document.getElementById('ebFs').onclick = function () { try { (st.requestFullscreen || st.webkitRequestFullscreen).call(st); } catch (e) { PP.ui.toast('Layar penuh tidak didukung di perangkat ini.'); } };
      },
      unmount: function () { clearTimeout(timer); try { window.PPSuara && PPSuara.stop(); } catch (e) { } }
    };
  };
})();
