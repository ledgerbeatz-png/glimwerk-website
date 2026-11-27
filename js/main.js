(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });
  }

  var form = document.getElementById("kontaktformular");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent =
        "Das Formular ist noch nicht angebunden. Bitte nutzen Sie vorerst [E-Mail] oder [Telefon].";
      status.classList.add("is-visible");
    });
  }

  var year = document.getElementById("y");
  if (year) year.textContent = String(new Date().getFullYear());

  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  var canvas = document.querySelector(".hero-mesh");
  if (!canvas || reduce) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var points = [];
  var running = true;
  var hero = canvas.closest(".hero") || canvas.parentElement;
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var count = 0;

  function resize() {
    var rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    count = Math.max(22, Math.min(46, Math.round((width * height) / 18000)));
    points = [];
    for (var i = 0; i < count; i++) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
        teal: Math.random() > 0.45
      });
    }
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    var i, j, a, b, dx, dy, dist, max = 140;
    for (i = 0; i < points.length; i++) {
      a = points[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;
    }
    for (i = 0; i < points.length; i++) {
      a = points[i];
      for (j = i + 1; j < points.length; j++) {
        b = points[j];
        dx = a.x - b.x;
        dy = a.y - b.y;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < max) {
          ctx.strokeStyle = a.teal
            ? "rgba(62, 224, 196," + (0.09 * (1 - dist / max)) + ")"
            : "rgba(139, 124, 255," + (0.1 * (1 - dist / max)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < points.length; i++) {
      a = points[i];
      ctx.fillStyle = a.teal ? "rgba(62, 224, 196, 0.7)" : "rgba(201, 195, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);

  if ("IntersectionObserver" in window) {
    var vis = new IntersectionObserver(
      function (entries) {
        running = entries[0] && entries[0].isIntersecting && !document.hidden;
        if (running) requestAnimationFrame(step);
      },
      { threshold: 0 }
    );
    vis.observe(hero);
  }
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(step);
  });
  requestAnimationFrame(step);
})();
