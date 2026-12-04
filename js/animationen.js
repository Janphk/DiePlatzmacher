/* ============================================================
   Die Platzmacher – Animationen
   Benötigt: js/gsap.min.js und js/ScrollTrigger.min.js (vorher laden)

   Aufbau dieser Datei:
   1. Einstellungen (hier kannst du gefahrlos Dinge ändern)
   2. Sanftes Einblenden beim Scrollen
   3. Linie bei „So läuft es ab“
   4. Wechselndes Wort in der Überschrift

   Wer auf Handy oder PC „Bewegung reduzieren“ eingestellt hat,
   bekommt keine dieser Animationen zu sehen. Die Seite ist dann
   einfach sofort komplett sichtbar.
   ============================================================ */

(function () {
  // Falls GSAP nicht geladen wurde: nichts tun, Seite bleibt normal sichtbar.
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);


  /* ---------- 1. Einstellungen ------------------------------ */

  // Die Wörter, die in der Überschrift durchwechseln.
  // Das erste Wort muss dasselbe sein wie in index.html.
  var WECHSEL_WOERTER = ["Ihr Raum", "Ihr Keller", "Ihr Dachboden", "Ihre Wohnung", "Ihre Garage"];

  // Wechselndes Wort komplett ausschalten? Dann hier false eintragen.
  var WORT_WECHSEL_AN = true;

  // Sekunden, die jedes Wort stehen bleibt.
  var WORT_PAUSE = 2.4;


  var mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", function () {

    /* ---------- 2. Sanftes Einblenden ----------------------- */

    // Hero: beim Laden der Seite nacheinander einblenden
    gsap.from(".hero-text > *", {
      y: 24, autoAlpha: 0, duration: 0.7, ease: "power2.out", stagger: 0.08
    });
    gsap.from(".trust-card li", {
      y: 16, autoAlpha: 0, duration: 0.6, ease: "power2.out", stagger: 0.1, delay: 0.3
    });

    // Einzelne Elemente: blenden ein, sobald sie ins Bild scrollen
    gsap.utils.toArray(
      ".section h2, .section-intro, #warum .two-col > div > p, .area-box, #kontakt .lead, .direct-contact, .form"
    ).forEach(function (el) {
      gsap.from(el, {
        y: 28, autoAlpha: 0, duration: 0.7, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });

    // Gruppen (Kärtchen, Schritte, Häkchen): nacheinander mit kleinem Versatz
    [".cards .card", ".steps li", ".check-list li"].forEach(function (sel) {
      gsap.set(sel, { y: 32, autoAlpha: 0 });
      ScrollTrigger.batch(sel, {
        start: "top 90%",
        once: true,
        onEnter: function (els) {
          gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power2.out", stagger: 0.12 });
        }
      });
    });


    /* ---------- 3. Linie bei „So läuft es ab“ --------------- */
    // Die Linie selbst ist in style.css gestaltet (.steps::after).
    // Hier wird nur ihr Fortschritt (--linie, 0 bis 1) an das Scrollen gekoppelt.

    var steps = document.querySelector(".steps");
    if (steps) {
      steps.classList.add("steps-animated");

      // Auf dem Handy läuft die Linie senkrecht und soll am letzten Kreis enden.
      var setzeLinienEnde = function () {
        var letzter = steps.querySelector("li:last-child");
        if (letzter) steps.style.setProperty("--linie-ende", (letzter.offsetHeight - 20) + "px");
      };
      setzeLinienEnde();
      ScrollTrigger.addEventListener("refreshInit", setzeLinienEnde);

      gsap.fromTo(steps, { "--linie": 0 }, {
        "--linie": 1,
        ease: "none",
        scrollTrigger: { trigger: steps, start: "top 75%", end: "bottom 65%", scrub: 0.6 }
      });
    }


    /* ---------- 4. Wechselndes Wort ------------------------- */

    var wrap = document.querySelector(".swap-wrap");
    var word = document.querySelector(".swap-word");

    if (WORT_WECHSEL_AN && wrap && word && WECHSEL_WOERTER.length > 1) {
      var i = 0;
      wrap.parentNode.classList.add("swap-aktiv");
      // Die Breite wird mitanimiert, damit „wird frei.“ weich nachrückt statt zu springen.
      gsap.set(wrap, { width: word.offsetWidth });

      var naechstesWort = function () {
        i = (i + 1) % WECHSEL_WOERTER.length;
        gsap.timeline({ onComplete: function () { gsap.delayedCall(WORT_PAUSE, naechstesWort); } })
          .to(word, { yPercent: -100, autoAlpha: 0, duration: 0.35, ease: "power2.in" })
          .add(function () {
            word.textContent = WECHSEL_WOERTER[i];
            gsap.to(wrap, { width: word.offsetWidth, duration: 0.45, ease: "power2.inOut" });
          })
          .fromTo(word, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out" });
      };

      var start = gsap.delayedCall(WORT_PAUSE + 0.6, naechstesWort);

      // Aufräumen, falls jemand währenddessen „Bewegung reduzieren“ einschaltet
      return function () {
        start.kill();
        gsap.killTweensOf(naechstesWort);
        word.textContent = WECHSEL_WOERTER[0];
        wrap.parentNode.classList.remove("swap-aktiv");
        gsap.set(wrap, { clearProps: "width" });
      };
    }
  });
})();
