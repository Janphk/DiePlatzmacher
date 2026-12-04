/* ============================================================
   Die Platzmacher – Intro beim ersten Besuch
   Benötigt: js/gsap.min.js (vorher laden)

   Drei Strichmännchen kommen herein, heben je einen Karton
   hoch und tragen ihn aus dem Bild. Danach blendet die Seite ein.

   Wann läuft das Intro?
   - Nur beim ersten Besuch (der Browser merkt sich das).
   - Nicht, wenn am Gerät „Bewegung reduzieren“ eingestellt ist.
   - Zum Anschauen jederzeit: index.html?intro im Browser öffnen.
   Ob es läuft, entscheidet das kleine Skript oben im <head>
   (es setzt dann die Klasse "intro" auf <html>).
   ============================================================ */

(function () {
  var html = document.documentElement;
  if (!html.classList.contains("intro")) return;

  var overlay = document.querySelector(".intro-overlay");

  // Signal an animationen.js: jetzt darf die Startseite einblenden.
  var fertigGemeldet = false;
  function meldeFertig() {
    if (fertigGemeldet) return;
    fertigGemeldet = true;
    document.dispatchEvent(new Event("intro:fertig"));
  }

  // Intro komplett wegräumen, Seite wieder normal.
  // (maenner wird weiter unten gefüllt; hier nur die Geh-Bewegungen stoppen)
  var maenner = [];
  function aufraeumen() {
    maenner.forEach(function (m) { (m.geh || []).forEach(function (t) { t.kill(); }); });
    meldeFertig();
    html.classList.remove("intro");
    html.style.overflow = "";
    if (overlay) overlay.remove();
  }

  // Ohne GSAP, ohne Overlay oder im Hintergrund-Tab: Intro auslassen.
  if (!window.gsap || !overlay || document.hidden) { aufraeumen(); return; }

  try { localStorage.setItem("dpm-intro-gesehen", "1"); } catch (e) {}
  html.style.overflow = "hidden";   // während des Intros nicht scrollen


  /* ---------- Einstellungen ------------------------------- */
  var KARTON_X = [200, 300, 400];  // wo die drei Kartons stehen
  var SCHRITT  = 0.13;             // Dauer eines Schritts in Sekunden
  var WINKEL   = 30;               // wie weit die Beine ausschwingen
  var HEBEN    = 132;              // wie hoch der Karton über den Kopf geht


  /* ---------- Figuren einsammeln -------------------------- */
  maenner = gsap.utils.toArray(".intro-mann").map(function (g, i) {
    return {
      mann:   g,
      beine:  g.querySelectorAll(".bein"),
      arme:   g.querySelectorAll(".arm"),
      karton: document.querySelectorAll(".intro-karton")[i],
      hub:    document.querySelectorAll(".karton-hub")[i]
    };
  });

  // Alle Gliedmaßen drehen sich um ihr oberes Ende (Hüfte bzw. Schulter).
  maenner.forEach(function (m) {
    gsap.set([m.beine, m.arme], { transformOrigin: "50% 0%" });
  });

  // Startpositionen: Kartons stehen, Männchen warten links außerhalb.
  // Sie gehen als Reihe herein, jeder genau bis zu "seinem" Karton.
  var WEG_REIN  = 340;
  var WEG_RAUS  = 440;
  maenner.forEach(function (m, i) {
    gsap.set(m.karton, { x: KARTON_X[i] });
    gsap.set(m.mann,   { x: KARTON_X[i] - WEG_REIN });
  });


  /* ---------- Gehen --------------------------------------- */
  // Startet die Geh-Bewegung (Beine, Arme, leichtes Wippen).
  // mitKarton = true: Arme bleiben oben, der Karton wippt mit.
  function losgehen(m, i, mitKarton) {
    var versatz = i * 0.07;   // nicht ganz im Gleichschritt, wirkt natürlicher
    m.geh = [
      gsap.fromTo(m.beine,
        { rotation: function (k) { return k ? WINKEL : -WINKEL; } },
        { rotation: function (k) { return k ? -WINKEL : WINKEL; },
          duration: SCHRITT, ease: "sine.inOut", yoyo: true, repeat: -1 }),
      gsap.fromTo(mitKarton ? [m.mann, m.karton] : m.mann,
        { y: 3 }, { y: 0, duration: SCHRITT / 2, ease: "sine.out", yoyo: true, repeat: -1 })
    ];
    if (!mitKarton) {
      m.geh.push(gsap.fromTo(m.arme,
        { rotation: function (k) { return k ? -16 : 16; } },
        { rotation: function (k) { return k ? 16 : -16; },
          duration: SCHRITT, ease: "sine.inOut", yoyo: true, repeat: -1 }));
    }
    m.geh.forEach(function (t) { t.seek(versatz); });
  }

  // Stoppt die Geh-Bewegung und stellt die Figur ruhig hin.
  function stehenbleiben(m) {
    (m.geh || []).forEach(function (t) { t.kill(); });
    gsap.to(m.beine, { rotation: 0, duration: 0.18, ease: "power1.out" });
    gsap.to(m.mann,  { y: 0, duration: 0.18 });
  }


  /* ---------- Ablauf -------------------------------------- */
  var tl = gsap.timeline();

  // 1. Logo, Boden und Kartons erscheinen
  tl.from(".intro-logo", { autoAlpha: 0, y: 10, duration: 0.4, ease: "power2.out" }, 0)
    .from(".intro-boden", { scaleX: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "power2.out" }, 0)
    .from(".karton-hub", { autoAlpha: 0, y: -8, duration: 0.3, ease: "power2.out", stagger: 0.05 }, 0.05);

  // 2. Männchen kommen herein
  tl.add(function () { maenner.forEach(function (m, i) { losgehen(m, i, false); }); }, 0);
  maenner.forEach(function (m, i) {
    tl.to(m.mann, { x: KARTON_X[i], duration: 0.85, ease: "power1.out" }, 0);
  });
  tl.add(function () { maenner.forEach(stehenbleiben); }, 0.85);

  // 3. In die Knie, Karton greifen, über den Kopf heben
  maenner.forEach(function (m, i) {
    var t = 0.9 + i * 0.04;
    tl.to(m.mann, { y: 6, duration: 0.15, ease: "power2.out" }, t)
      .to(m.arme, { rotation: function (k) { return k ? -40 : 40; }, duration: 0.15, ease: "power2.out" }, t)
      .to(m.mann, { y: 0, duration: 0.35, ease: "power2.inOut" }, t + 0.17)
      .to(m.hub,  { y: -HEBEN, duration: 0.35, ease: "power2.inOut" }, t + 0.17)
      .to(m.arme, { rotation: function (k) { return k ? -150 : 150; }, duration: 0.35, ease: "power2.inOut" }, t + 0.17);
  });

  // 4. Mit dem Karton aus dem Bild gehen
  tl.add(function () { maenner.forEach(function (m, i) { losgehen(m, i, true); }); }, 1.5);
  maenner.forEach(function (m) {
    tl.to([m.mann, m.karton], { x: "+=" + WEG_RAUS, duration: 0.95, ease: "power1.in" }, 1.5);
  });

  // 5. Raum ist frei: Intro blendet aus, die Seite erscheint
  tl.add(meldeFertig, 2.05);
  tl.to(overlay, { autoAlpha: 0, duration: 0.45, ease: "power1.inOut" }, 2.05);
  tl.add(aufraeumen);


  /* ---------- Überspringen -------------------------------- */
  function ueberspringen() {
    tl.kill();
    meldeFertig();
    gsap.to(overlay, { autoAlpha: 0, duration: 0.3, onComplete: aufraeumen });
  }
  var knopf = overlay.querySelector(".intro-skip");
  if (knopf) knopf.addEventListener("click", ueberspringen);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && html.classList.contains("intro")) ueberspringen();
  });
})();
