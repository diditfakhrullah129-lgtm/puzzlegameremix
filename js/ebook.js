/* E-Book Materi: flipbook Heyzine tampil langsung di dalam ZAPIN, menyesuaikan layar (laptop, tablet, HP tegak/mendatar). */
(function () {
  'use strict';
  var SRC = 'https://heyzine.com/flip-book/9a7ab42a1c.html';
  PP.screens.ebook = function () {
    var timer = 0;
    return {
      html: '<div class="wrap eb-wrap"><div class="panel eb-panel">' +
        '<div class="eb-top"><div class="eb-tt"><h2 class="h-title" style="margin:0">E-Book Materi</h2><p class="small">Balik halaman dengan menggeser atau menekan panah.</p></div>' +
        '<button type="button" class="btn sm gold" id="ebFs">⛶ Layar penuh</button></div>' +
        '<div class="eb-stage" id="ebStage"><div class="eb-wait" id="ebWait"><div class="eb-spin" aria-hidden="true"></div><b>Mohon tunggu…</b><span>E-book sedang dimuat. Bisa beberapa detik tergantung sinyal.</span></div></div>' +
        '</div></div>',
      mount: function () {
        var h = document.getElementById('hudTitle'); if (h) h.textContent = 'E-Book Materi';
        var st = document.getElementById('ebStage'), wait = document.getElementById('ebWait'), f = document.createElement('iframe');
        f.title = 'E-Book Materi'; f.setAttribute('allowfullscreen', ''); f.setAttribute('allow', 'autoplay; fullscreen; clipboard-write'); f.setAttribute('scrolling', 'no');
        f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
        f.addEventListener('load', function () { setTimeout(function () { if (wait) wait.classList.add('off'); }, 600); });
        f.src = SRC; st.appendChild(f);
        document.getElementById('ebFs').onclick = function () { try { (st.requestFullscreen || st.webkitRequestFullscreen).call(st); } catch (e) { PP.ui.toast('Layar penuh tidak didukung di perangkat ini.'); } };
      },
      unmount: function () { clearTimeout(timer); }
    };
  };
})();
