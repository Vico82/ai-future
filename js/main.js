/* =========================================================
   AI FUTURE — script comun pentru toate paginile
   JavaScript simplu, fără biblioteci externe.
   ========================================================= */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Header, bară de progres, buton „sus” ---------- */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var toTop = $(".to-top");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 20);
    if (progress) {
      var max = document.body.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
    if (toTop) toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Meniu mobil ---------- */
  var toggle = $(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Apariție la scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Carduri interactive: lumină + înclinare 3D ---------- */
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  $$(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      card.style.setProperty("--mx", x + "px");
      card.style.setProperty("--my", y + "px");
      if (canHover && !reduceMotion && card.hasAttribute("data-tilt")) {
        var rx = ((y / r.height) - 0.5) * -8;
        var ry = ((x / r.width) - 0.5) * 8;
        card.style.transform = "translateY(-8px) perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      }
    });
    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
    });
  });

  /* ---------- Lumină care urmărește cursorul ---------- */
  if (canHover && !reduceMotion) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    var gx = window.innerWidth / 2, gy = window.innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = "translate(" + (gx - 210) + "px," + (gy - 210) + "px)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Contoare animate ---------- */
  var counters = $$("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    if (reduceMotion) { el.textContent = prefix + target.toFixed(decimals).replace(".", ",") + suffix; return; }
    var start = null, dur = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals).replace(".", ",") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCounter(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { cio.observe(c); });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ---------- Text care se „tastează” singur ---------- */
  var typed = $("[data-typed]");
  if (typed) {
    var words = typed.getAttribute("data-typed").split("|");
    var wi = 0, ci = 0, deleting = false;
    if (reduceMotion) {
      typed.textContent = words[0];
    } else {
      (function tick() {
        var w = words[wi];
        typed.textContent = w.substring(0, ci);
        var delay = deleting ? 45 : 95;
        if (!deleting && ci === w.length) { deleting = true; delay = 1800; }
        else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 400; }
        ci += deleting ? -1 : 1;
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- Rețea neuronală animată (canvas) ---------- */
  var canvas = document.getElementById("neural-canvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var nodes = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mouse = { x: -9999, y: -9999 };

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, (W * H) / 16000));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.8 + 0.8,
          hue: Math.random() < 0.55 ? "46,230,255" : "168,85,255"
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var link = Math.min(150, W / 7);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;

        var mdx = a.x - mouse.x, mdy = a.y - mouse.y;
        var md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 160) {
          ctx.strokeStyle = "rgba(46,230,255," + (1 - md / 160) * 0.6 + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }

        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d = dx * dx + dy * dy;
          if (d < link * link) {
            var alpha = (1 - Math.sqrt(d) / link) * 0.35;
            ctx.strokeStyle = "rgba(" + a.hue + "," + alpha + ")";
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(" + a.hue + ",0.9)";
        ctx.shadowColor = "rgba(" + a.hue + ",1)";
        ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }

    var hero = canvas.parentElement;
    hero.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });

    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
    draw();
  }

  /* ---------- Tab-uri ---------- */
  $$("[data-tabs]").forEach(function (wrap) {
    var btns = $$('[role="tab"]', wrap);
    function select(btn, focus) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) btn.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = btns[(i + 1) % btns.length];
        if (e.key === "ArrowLeft") n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Acordeon ---------- */
  $$(".acc-item").forEach(function (item) {
    var btn = $(".acc-btn", item);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Carduri care se întorc (pentru telefon / tastatură) ---------- */
  $$(".flip").forEach(function (card) {
    card.addEventListener("click", function () {
      var f = card.classList.toggle("flipped");
      card.setAttribute("aria-pressed", f ? "true" : "false");
    });
  });

  /* ---------- Demonstrație chat (răspunsuri predefinite, fără internet) ---------- */
  var chat = $("#chat-body");
  if (chat) {
    var answers = {
      "ce": "Sunt un asistent virtual demonstrativ. Un asistent real, precum ChatGPT, este un model de limbaj antrenat pe cantități uriașe de text, care prezice cuvânt cu cuvânt cel mai potrivit răspuns la întrebarea ta.",
      "teme": "Te pot ajuta să înțelegi lecția, să-ți explic pașii unei probleme sau să-ți dau exemple. Dar tema trebuie să rămână a ta — AI-ul e un profesor de buzunar, nu o fotocopiatoare! 😉",
      "gresesc": "Da, pot greși! Modelele AI pot „halucina”, adică pot inventa informații care sună convingător. De aceea, verifică mereu datele importante în surse de încredere.",
      "poezie": "Prin fire de lumină și cod, / un gând nou se naște-n nod. / Nu are inimă, dar învață, / din fiecare zi și dimineață. ✨"
    };
    var promptBtns = $$("[data-ask]");
    promptBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-ask");
        promptBtns.forEach(function (b) { b.disabled = true; });
        addMsg("user", btn.textContent);
        var t = addMsg("bot typing", "<span></span><span></span><span></span>", true);
        setTimeout(function () {
          t.remove();
          var m = addMsg("bot", "");
          typeInto(m, answers[key] || "Întrebare interesantă!", function () {
            promptBtns.forEach(function (b) { b.disabled = false; });
          });
        }, 900);
      });
    });
    function addMsg(cls, text, html) {
      var d = document.createElement("div");
      d.className = "msg " + cls;
      if (html) d.innerHTML = text; else d.textContent = text;
      chat.appendChild(d);
      chat.scrollTop = chat.scrollHeight;
      return d;
    }
    function typeInto(el, text, done) {
      if (reduceMotion) { el.textContent = text; done(); return; }
      var i = 0;
      (function step() {
        el.textContent = text.substring(0, i);
        i += 2;
        if (i <= text.length + 1) setTimeout(step, 16); else { el.textContent = text; done(); }
      })();
    }
  }

  /* ---------- Quiz (fără colectare de date) ---------- */
  var quiz = $("#quiz");
  if (quiz) {
    var questions = [
      { q: "Ce înseamnă „învățare automată” (machine learning)?", a: ["Calculatorul este programat manual pentru fiecare situație", "Calculatorul învață tipare din date și exemple", "Calculatorul se conectează singur la internet", "Un robot care învață să meargă pe jos"], c: 1, e: "Corect: sistemele de machine learning descoperă singure tipare în date, fără reguli scrise pentru fiecare caz." },
      { q: "Ce este o „halucinație” în cazul unui chatbot AI?", a: ["Un virus informatic", "O eroare de afișare a ecranului", "Un răspuns inventat care pare credibil", "Un mod special de economisire a bateriei"], c: 2, e: "Exact: modelele de limbaj pot genera informații false, dar convingătoare — de aceea verificăm sursele." },
      { q: "Care dintre acestea este un exemplu de AI din viața de zi cu zi?", a: ["Recomandările de videoclipuri", "Un calculator de buzunar simplu", "Un bec cu întrerupător", "O carte tipărită"], c: 0, e: "Da! Platformele video folosesc AI pentru a-ți recomanda conținut pe baza preferințelor tale." },
      { q: "Ce principiu ține de utilizarea responsabilă a AI?", a: ["Să copiezi tot ce scrie AI-ul fără să verifici", "Să introduci parole și date personale în chatboți", "Să verifici informațiile și să menționezi când ai folosit AI", "Să crezi orice imagine văzută online"], c: 2, e: "Perfect: transparența și verificarea informațiilor sunt baza folosirii responsabile a AI." },
      { q: "Ce face o rețea neuronală artificială?", a: ["Copiază exact creierul uman", "Procesează date prin straturi de „neuroni” matematici conectați", "Funcționează doar cu electricitate solară", "Este un cablu de internet foarte rapid"], c: 1, e: "Corect: e un model matematic inspirat de creier, alcătuit din straturi de noduri conectate." }
    ];
    var qi = 0, score = 0;
    var qText = $("#quiz-q"), qOpts = $("#quiz-options"), qFb = $("#quiz-feedback"),
        qNext = $("#quiz-next"), qCount = $("#quiz-count"), qBar = $("#quiz-bar"), qBody = $("#quiz-body");

    function render() {
      var item = questions[qi];
      qCount.textContent = "Întrebarea " + (qi + 1) + " din " + questions.length;
      qBar.style.width = (qi / questions.length) * 100 + "%";
      qText.textContent = item.q;
      qFb.textContent = "";
      qNext.hidden = true;
      qOpts.innerHTML = "";
      item.a.forEach(function (txt, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = txt;
        b.addEventListener("click", function () { choose(idx, b); });
        qOpts.appendChild(b);
      });
    }
    function choose(idx, btn) {
      var item = questions[qi];
      var all = $$("button", qOpts);
      all.forEach(function (b) { b.disabled = true; });
      all[item.c].classList.add("correct");
      if (idx === item.c) { score++; qFb.textContent = "✅ " + item.e; }
      else { btn.classList.add("wrong"); qFb.textContent = "❌ Nu chiar. " + item.e; }
      qNext.hidden = false;
      qNext.textContent = qi === questions.length - 1 ? "Vezi rezultatul" : "Următoarea întrebare";
      qNext.focus();
    }
    function finish() {
      qBar.style.width = "100%";
      qCount.textContent = "Quiz încheiat";
      var msg = score === questions.length ? "Excelent! Ești pregătit pentru viitorul AI! 🚀"
        : score >= 3 ? "Foarte bine! Știi deja multe despre inteligența artificială. 👏"
        : "Un început bun! Mai citește o dată paginile site-ului și încearcă din nou. 💡";
      qBody.innerHTML = '<div class="quiz-result"><div class="score gradient-text">' + score + " / " + questions.length +
        '</div><p>' + msg + '</p><button type="button" class="btn" id="quiz-restart">Încearcă din nou</button></div>';
      $("#quiz-restart").addEventListener("click", function () {
        qi = 0; score = 0;
        qBody.innerHTML = "";
        qBody.appendChild(qText); qBody.appendChild(qOpts); qBody.appendChild(qFb); qBody.appendChild(qActions);
        render();
      });
    }
    var qActions = qNext.parentElement;
    qNext.addEventListener("click", function () {
      qi++;
      if (qi < questions.length) render(); else finish();
    });
    render();
  }

  /* ---------- Anul curent în footer ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
