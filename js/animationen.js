/* ============================================================
   Die Platzmacher – Animationen
   Benötigt: js/gsap.min.js und js/ScrollTrigger.min.js (vorher laden)

   Aufbau dieser Datei:
   1. Startbereich: Überschrift, Kasten und Strich unter „frei“
   2. Sanftes Einblenden beim Scrollen
   3. Linie bei „So läuft es ab“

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

    var startbereich = function () {
      gsap.from(".hero-text > *", {
        y: 24, autoAlpha: 0, duration: 0.7, ease: "power2.out", stagger: 0.08
      });
      gsap.from(".trust-card li", {
        y: 16, autoAlpha: 0, duration: 0.6, ease: "power2.out", stagger: 0.1, delay: 0.3
      });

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


    /* ---------- 2. Sanftes Einblenden beim Scrollen --------- */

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
    [".cards .card", ".steps li", ".check-list li", ".vorher-nachher > *", ".galerie figure"].forEach(function (sel) {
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

  });
})();
