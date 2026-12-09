document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  // Homepage deck: cue a track by hovering or focusing it in the track list, or with Rew / FF.
  // The track list holds the real links, so everything still works without this script.
  var deck = document.querySelector("[data-deck]");
  if (!deck) return;

  var tracks = Array.prototype.slice.call(document.querySelectorAll("[data-track]"));
  if (!tracks.length) return;

  var digits = deck.querySelectorAll("[data-digit]");
  var labelTrack = deck.querySelector("[data-label-track]");
  var spoolLeft = deck.querySelector('[data-spool="left"]');
  var spoolRight = deck.querySelector('[data-spool="right"]');
  var hubs = deck.querySelectorAll("[data-hub]");
  var play = deck.querySelector("[data-play]");
  var playLabel = deck.querySelector("[data-play-label]");
  var rew = deck.querySelector("[data-rew]");
  var ff = deck.querySelector("[data-ff]");
  var meta = deck.querySelector("[data-now-meta]");
  var title = deck.querySelector("[data-now-title]");
  var desc = deck.querySelector("[data-now-desc]");
  var current = 0;

  function cue(index) {
    var n = tracks.length;
    current = (index + n) % n;
    var t = tracks[current].dataset;
    var p = n > 1 ? current / (n - 1) : 0;

    tracks.forEach(function (el, i) {
      el.classList.toggle("is-cued", i === current);
    });

    t.count.split("").forEach(function (d, i) {
      if (digits[i]) digits[i].textContent = d;
    });
    labelTrack.textContent = "A" + t.num + " · " + t.name.toUpperCase();
    spoolLeft.setAttribute("r", Math.round(17 + 38 * (1 - p)));
    spoolRight.setAttribute("r", Math.round(17 + 38 * p));
    Array.prototype.forEach.call(hubs, function (hub) {
      hub.style.transform = "rotate(" + current * 300 + "deg)";
    });

    meta.textContent = "Track A" + t.num + " · " + t.stack + " · " + t.status;
    title.textContent = t.name;
    desc.textContent = t.desc;

    var href = tracks[current].getAttribute("href");
    if (href) {
      play.setAttribute("href", href);
      play.removeAttribute("aria-disabled");
      playLabel.textContent = t.cta || "Open";
    } else {
      play.removeAttribute("href");
      play.setAttribute("aria-disabled", "true");
      playLabel.textContent = "Not yet";
    }
  }

  tracks.forEach(function (el, i) {
    el.addEventListener("mouseenter", function () {
      if (i !== current) cue(i);
    });
    el.addEventListener("focus", function () {
      if (i !== current) cue(i);
    });
  });

  rew.hidden = false;
  ff.hidden = false;
  rew.addEventListener("click", function () {
    cue(current - 1);
  });
  ff.addEventListener("click", function () {
    cue(current + 1);
  });
});
