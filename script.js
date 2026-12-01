/* IMD318 Personal Resume Website | script.js
   One shared script for every page. Each part checks that its elements exist first,
   so the same file works on all pages. */

(function () {
  "use strict";

  /* ---------- Dark mode toggle (remembers your choice) ---------- */
  var toggle = document.getElementById("theme-toggle");
  var label = document.getElementById("theme-label");
  function showTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    toggle.setAttribute("aria-pressed", dark);
    label.textContent = dark ? "Light mode" : "Dark mode";
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      if (dark) { document.documentElement.removeAttribute("data-theme"); }
      else { document.documentElement.setAttribute("data-theme", "dark"); }
      try { localStorage.setItem("theme", dark ? "light" : "dark"); } catch (e) {}
      showTheme();
    });
    showTheme();
  }

  /* ---------- Clock (Malaysia time, updates every second) ---------- */
  var TZ = "Asia/Kuala_Lumpur";
  var timeEls = document.querySelectorAll(".js-time");
  var dateEls = document.querySelectorAll(".js-date");
  var handH = document.getElementById("hand-h");
  var handM = document.getElementById("hand-m");
  var handS = document.getElementById("hand-s");
  var ticks = document.querySelector(".analog .ticks");

  // Draw the 12 tick marks on the analog clock
  if (ticks) {
    var NS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 12; i++) {
      var line = document.createElementNS(NS, "line");
      line.setAttribute("x1", "100"); line.setAttribute("y1", "14");
      line.setAttribute("x2", "100"); line.setAttribute("y2", i % 3 === 0 ? "28" : "21");
      line.setAttribute("transform", "rotate(" + i * 30 + " 100 100)");
      ticks.appendChild(line);
    }
  }

  var timeFormat, dateFormat, partsFormat;
  try {
    timeFormat = new Intl.DateTimeFormat("en-MY", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    dateFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    partsFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });
  } catch (e) {}

  function tick() {
    var now = new Date();
    var time = timeFormat ? timeFormat.format(now).toUpperCase() : now.toLocaleTimeString();
    var date = dateFormat ? dateFormat.format(now) : now.toDateString();
    timeEls.forEach(function (el) { el.textContent = time; });
    dateEls.forEach(function (el) { el.textContent = date; });

    if (handH && partsFormat) {
      var h = 0, m = 0, s = 0;
      partsFormat.formatToParts(now).forEach(function (p) {
        if (p.type === "hour") { h = parseInt(p.value, 10) % 12; }
        if (p.type === "minute") { m = parseInt(p.value, 10); }
        if (p.type === "second") { s = parseInt(p.value, 10); }
      });
      handH.setAttribute("transform", "rotate(" + ((h + m / 60) * 30) + " 100 100)");
      handM.setAttribute("transform", "rotate(" + ((m + s / 60) * 6) + " 100 100)");
      handS.setAttribute("transform", "rotate(" + (s * 6) + " 100 100)");
    }
  }
  if (timeEls.length || handH) { tick(); setInterval(tick, 1000); }

  /* ---------- Search: finds the pages that match the typed word ---------- */
  var PAGES = [
    { t: "Home", u: "index.html", k: "home clock time welcome explore" },
    { t: "About", u: "about.html", k: "about me photo student dedicated confident independent coding eldest siblings johor uitm segamat baking cooking team" },
    { t: "Experience", u: "experience.html", k: "work experience internship intern key responsibilities records confidential pejabat pendidikan daerah kota tinggi records files office map location" },
    { t: "Education", u: "education.html", k: "education school primary secondary sekolah kebangsaan menengah felda semenchu diploma information management uitm segamat cgpa map campus" },
    { t: "Skills", u: "skills.html", k: "skills communication public speaking coding html css independent dedication" },
    { t: "Languages", u: "languages.html", k: "languages malay english bahasa communication emcee hosting public speaking muet documentation minutes correspondence" },
    { t: "Hobbies", u: "hobbies.html", k: "hobbies interests baking cooking recipe red velvet japanese cream puff craquelin choux custard strawberry ingredients" },
    { t: "Music", u: "music.html", k: "music songs away lalu biru aezy twoz a3 eleanor whisper youtube video background player volume" },
    { t: "Gallery", u: "gallery.html", k: "gallery photos pictures friends cafe beach mirror selfie school memories coffee" },
    { t: "Family", u: "family.html", k: "family members father mother sister sisters names grandmother nenek grandma photos" },
    { t: "Contact", u: "contact.html", k: "contact email instagram tiktok social message" }
  ];
  var form = document.getElementById("search-form");
  var input = document.getElementById("search-input");
  var message = document.getElementById("search-message");
  var results = document.getElementById("search-results");

  function clearSearch() {
    message.textContent = "";
    while (results.firstChild) { results.removeChild(results.firstChild); }
  }
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();                       // stop the page from reloading
      clearSearch();
      var query = input.value.trim().toLowerCase();
      if (query === "") { return; }
      var found = PAGES.filter(function (p) { return (p.t + " " + p.k).toLowerCase().indexOf(query) !== -1; });
      if (found.length === 0) {
        message.textContent = "No results for \"" + input.value.trim() + "\".";
        return;
      }
      message.textContent = found.length === 1 ? "1 page found:" : found.length + " pages found:";
      found.forEach(function (p) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = p.u;
        a.textContent = p.t;
        li.appendChild(a);
        results.appendChild(li);
      });
    });
    input.addEventListener("input", function () { if (input.value === "") { clearSearch(); } });
  }

  /* ---------- Progress bar and back-to-top button ---------- */
  var bar = document.getElementById("progress");
  var toTop = document.getElementById("to-top");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? window.scrollY / max : 0;
    if (bar) { bar.style.transform = "scaleX(" + progress + ")"; }
    if (toTop) { toTop.classList.toggle("show", window.scrollY > 400); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Welcome screen: click to skip (home page only) ---------- */
  var welcome = document.getElementById("welcome");
  if (welcome) { welcome.addEventListener("click", function () { welcome.classList.add("hide"); }); }

  /* ---------- Photo viewer (gallery and family pages) ---------- */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = document.getElementById("lb-img");
    var lbCap = document.getElementById("lb-cap");
    var lbCount = document.getElementById("lb-count");
    var lbGroup = [];     // photos in the section that was clicked
    var lbIndex = 0;      // which one is showing
    var lbOpener = null;  // button to return focus to when closing

    var showPhoto = function (index) {
      lbIndex = (index + lbGroup.length) % lbGroup.length;     // wrap around at the ends
      var img = lbGroup[lbIndex].querySelector("img");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = lbGroup[lbIndex].closest("figure").querySelector("figcaption").textContent;
      lbCount.textContent = (lbIndex + 1) + " / " + lbGroup.length;
    };
    var openViewer = function (button) {
      lbGroup = Array.prototype.filter.call(button.closest("section").querySelectorAll(".zoom"), function (b) { return b.querySelector("img"); });
      lbOpener = button;
      showPhoto(lbGroup.indexOf(button));
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";                 // stop the page scrolling behind
      document.getElementById("lb-close").focus();
    };
    var closeViewer = function () {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lbOpener) { lbOpener.focus(); }
    };
    document.querySelectorAll(".zoom").forEach(function (button) {
      button.addEventListener("click", function () { if (button.querySelector("img")) { openViewer(button); } });
    });
    document.getElementById("lb-close").addEventListener("click", closeViewer);
    document.getElementById("lb-prev").addEventListener("click", function () { showPhoto(lbIndex - 1); });
    document.getElementById("lb-next").addEventListener("click", function () { showPhoto(lbIndex + 1); });
    lightbox.addEventListener("click", function (event) { if (event.target === lightbox) { closeViewer(); } });
    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) { return; }
      if (event.key === "Escape") { closeViewer(); }
      if (event.key === "ArrowLeft") { showPhoto(lbIndex - 1); }
      if (event.key === "ArrowRight") { showPhoto(lbIndex + 1); }
    });
  }
})();

/* ---------- Background music (plays on every page, with volume control) ----------
   The song file is music/background.mp3. To change the song, replace that file (keep the same name),
   or edit the title and artist in the PLAYLIST below. The song keeps its place when you open another page.
   You can add more songs by adding more lines to the PLAYLIST. */
(function () {
  "use strict";

  var PLAYLIST = [
    { title: "My favourite song", artist: "Background music", src: "music/background.mp3" }
  ];
  var DEFAULT_VOLUME = 30;   // starts quiet so nobody is surprised

  var audio = document.getElementById("bg-audio");
  var box = document.getElementById("music-player");
  if (!audio || !box) { return; }

  var playBtn = document.getElementById("mp-play");
  var prevBtn = document.getElementById("mp-prev");
  var nextBtn = document.getElementById("mp-next");
  var muteBtn = document.getElementById("mp-mute");
  var volume = document.getElementById("mp-volume");
  var volText = document.getElementById("mp-vol-text");
  var titleEl = document.getElementById("mp-title");
  var statusEl = document.getElementById("mp-status");
  var openBtn = document.getElementById("mp-open");
  var minBtn = document.getElementById("mp-min");

  /* --- Saved settings: volume lives in localStorage (remembered), position in sessionStorage (this visit) --- */
  function read(store, key, fallback) {
    try { var v = window[store].getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  }
  function write(store, key, value) {
    try { window[store].setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  var track = read("sessionStorage", "bgTrack", 0);
  var savedTime = read("sessionStorage", "bgTime", 0);
  var wantsPlay = read("sessionStorage", "bgPlaying", true);   // true until the visitor pauses it
  var vol = read("localStorage", "bgVolume", DEFAULT_VOLUME);
  var muted = read("localStorage", "bgMuted", false);
  if (track < 0 || track >= PLAYLIST.length) { track = 0; }

  /* --- Screen updates --- */
  function refresh() {
    var playing = !audio.paused;
    box.classList.toggle("is-playing", playing);
    box.classList.toggle("is-muted", muted || vol === 0);
    playBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    muteBtn.setAttribute("aria-label", (muted || vol === 0) ? "Unmute" : "Mute");
    muteBtn.setAttribute("aria-pressed", muted || vol === 0);
    titleEl.textContent = PLAYLIST[track].title + " \u2013 " + PLAYLIST[track].artist;
    volume.value = vol;
    volText.textContent = vol + "%";
    document.querySelectorAll(".track-card").forEach(function (card) {
      var current = parseInt(card.getAttribute("data-track"), 10) === track;
      card.classList.toggle("is-current", current);
      card.classList.toggle("is-playing", current && playing);
      var b = card.querySelector(".play-track");
      if (b) { b.textContent = current && playing ? "Pause" : "Play"; }
    });
  }
  function say(text) { statusEl.textContent = text; }

  /* --- Loading and playing --- */
  function loadTrack(index, startAt) {
    track = (index + PLAYLIST.length) % PLAYLIST.length;
    audio.src = PLAYLIST[track].src;
    write("sessionStorage", "bgTrack", track);
    if (startAt) {
      audio.addEventListener("loadedmetadata", function once() {
        audio.removeEventListener("loadedmetadata", once);
        try { audio.currentTime = startAt; } catch (e) {}
      });
    }
    refresh();
  }
  function play() {
    wantsPlay = true;
    write("sessionStorage", "bgPlaying", true);
    var attempt = audio.play();
    if (attempt && attempt.then) {
      attempt.then(function () { say(""); refresh(); }).catch(function () {
        // The browser blocks sound until the visitor clicks or taps something
        say("Click anywhere to start the music");
        waitForTap();
        refresh();
      });
    }
  }
  function pause() {
    wantsPlay = false;
    write("sessionStorage", "bgPlaying", false);
    audio.pause();
    refresh();
  }
  var waiting = false;
  function waitForTap() {
    if (waiting) { return; }
    waiting = true;
    var start = function () {
      ["pointerdown", "keydown", "touchstart"].forEach(function (name) { document.removeEventListener(name, start, true); });
      waiting = false;
      if (wantsPlay && audio.paused) { play(); }
    };
    ["pointerdown", "keydown", "touchstart"].forEach(function (name) { document.addEventListener(name, start, true); });
  }

  /* --- Buttons --- */
  playBtn.addEventListener("click", function () { if (audio.paused) { play(); } else { pause(); } });
  prevBtn.addEventListener("click", function () { loadTrack(track - 1); if (wantsPlay) { play(); } });
  nextBtn.addEventListener("click", function () { loadTrack(track + 1); if (wantsPlay) { play(); } });
  volume.addEventListener("input", function () {
    vol = parseInt(volume.value, 10);
    audio.volume = vol / 100;
    if (vol > 0 && muted) { muted = false; audio.muted = false; write("localStorage", "bgMuted", false); }
    write("localStorage", "bgVolume", vol);
    refresh();
  });
  muteBtn.addEventListener("click", function () {
    if (vol === 0) { vol = DEFAULT_VOLUME; audio.volume = vol / 100; write("localStorage", "bgVolume", vol); muted = false; }
    else { muted = !muted; }
    audio.muted = muted;
    write("localStorage", "bgMuted", muted);
    refresh();
  });
  // "Play" buttons on the Music page
  document.querySelectorAll(".play-track").forEach(function (button) {
    button.addEventListener("click", function () {
      var wanted = parseInt(button.closest(".track-card").getAttribute("data-track"), 10);
      if (wanted === track && !audio.paused) { pause(); return; }
      if (wanted !== track) { loadTrack(wanted); }
      play();
    });
  });

  /* --- Audio events --- */
  audio.addEventListener("play", refresh);
  audio.addEventListener("pause", refresh);
  audio.addEventListener("ended", function () { loadTrack(track + 1); play(); });   // next song, then back to the first
  audio.addEventListener("error", function () {
    say("Music file not found. Add " + PLAYLIST[track].src);
    playBtn.disabled = true;
  });
  var lastSave = 0;
  audio.addEventListener("timeupdate", function () {
    var now = Date.now();
    if (now - lastSave > 1000) { lastSave = now; write("sessionStorage", "bgTime", audio.currentTime); }
  });
  window.addEventListener("pagehide", function () { write("sessionStorage", "bgTime", audio.currentTime); });

  /* --- On the Music page, pause the background song while a YouTube video is played (clicking a video moves focus into it) --- */
  window.addEventListener("blur", function () {
    setTimeout(function () {
      if (document.activeElement && document.activeElement.tagName === "IFRAME" && !audio.paused) {
        audio.pause();   // a temporary pause: it is not remembered, so the music can carry on later
        say("Paused while the video plays");
      }
    }, 0);
  });

  /* --- With only one song: repeat it and hide the previous/next buttons --- */
  if (PLAYLIST.length === 1) {
    audio.loop = true;
    prevBtn.hidden = true;
    nextBtn.hidden = true;
  }

  /* --- Minimise / open the player (remembered; starts minimised on small screens) --- */
  var collapsed = read("localStorage", "bgCollapsed", window.innerWidth <= 820);
  function applyCollapsed() {
    box.classList.toggle("is-collapsed", collapsed);
    document.body.classList.toggle("player-collapsed", collapsed);
    openBtn.setAttribute("aria-expanded", !collapsed);
    minBtn.setAttribute("aria-expanded", !collapsed);
  }
  minBtn.addEventListener("click", function () { collapsed = true; write("localStorage", "bgCollapsed", true); applyCollapsed(); openBtn.focus(); });
  openBtn.addEventListener("click", function () { collapsed = false; write("localStorage", "bgCollapsed", false); applyCollapsed(); minBtn.focus(); });
  applyCollapsed();

  /* --- Start --- */
  audio.volume = vol / 100;
  audio.muted = muted;
  loadTrack(track, savedTime);
  if (wantsPlay) { play(); }
})();
