/* ============================================================
   Die Platzmacher – Animationen
   Benötigt: js/gsap.min.js und js/ScrollTrigger.min.js (vorher laden)

   Aufbau dieser Datei:
   1. Startbereich: Überschrift, Kasten und Strich unter „frei“
   2. Linie bei „So läuft es ab“

   Bewusst ruhig gehalten: Nur der Startbereich blendet einmal
   ein. Alles weiter unten ist sofort da, ohne Einblenden.

   Wer auf Handy oder PC „Bewegung reduzieren“ eingestellt hat,
   bekommt keine dieser Animationen zu sehen. Die Seite ist dann
   einfach sofort komplett sichtbar.
   ============================================================ */

(function () {
  // Falls GSAP nicht geladen wurde: nichts tun, Seite bleibt normal sichtbar.
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", function () {

    /* ---------- 1. Startbereich ----------------------------- */
    // Läuft gerade das Intro (js/intro.js), startet das hier erst,
    // wenn das Intro fertig ist. Sonst sofort beim Laden.

    // Eine einheitliche Bewegung für das Einblenden: 8 Pixel hoch,
    // gleiche Dauer, gleiche Kurve.
    var einblenden = { y: 8, autoAlpha: 0, duration: 0.6, ease: "power2.out" };

    var startbereich = function () {
      gsap.from(".hero-text > *", Object.assign({}, einblenden, { stagger: 0.06 }));
      gsap.from(".hero-bild, .zusagen", Object.assign({}, einblenden, { delay: 0.2, stagger: 0.1 }));

      // Strich unter „frei“: zieht sich einmal von links nach rechts.
      //   delay    = nach wie vielen Sekunden er losgeht
      //   duration = wie viele Sekunden das Ziehen dauert
      // autoRound: false muss bleiben, sonst rundet GSAP die Werte
      // auf ganze Zahlen und der Strich springt auf einmal ganz da.
      var strich = document.querySelector(".mark-line path");
      if (strich) {
        gsap.fromTo(strich,
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, delay: 0.5, duration: 2, ease: "sine.inOut", autoRound: false }
        );
      }
    };

    if (document.documentElement.classList.contains("intro")) {
      document.addEventListener("intro:fertig", startbereich, { once: true });
    } else {
      startbereich();
    }


    /* ---------- 2. Linie bei „So läuft es ab“ --------------- */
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

  });
})();
