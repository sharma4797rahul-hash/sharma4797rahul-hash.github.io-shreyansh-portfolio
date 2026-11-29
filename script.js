
/* ==========================================
   SHREYANSH. — INTERACTIVE PORTFOLIO ENGINE
   Three.js + Auto Scroll + Live Build
========================================== */


/* ==========================================
   1. BASIC WEBSITE FUNCTIONS
========================================== */

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* MOBILE NAVIGATION */

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {

  menuButton.addEventListener("click", () => {

    navLinks.classList.toggle("open");

    menuButton.textContent =
      navLinks.classList.contains("open") ? "✕" : "☰";

  });

  navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navLinks.classList.remove("open");
      menuButton.textContent = "☰";

    });

  });

}


/* CURSOR GLOW */

const cursorGlow = document.querySelector(".cursor-glow");

window.addEventListener("pointermove", event => {

  if (!window.matchMedia("(pointer:fine)").matches) return;

  if (cursorGlow) {

    cursorGlow.style.left = event.clientX + "px";
    cursorGlow.style.top = event.clientY + "px";

  }

}, { passive: true });


/* ==========================================
   2. SCROLL REVEAL
========================================== */

const revealElements = document.querySelectorAll(
  ".section-heading, .about-layout, " +
  ".projects-heading, .project-card, " +
  ".toolkit-layout, .tool-note, .contact-content"
);

const revealObserver = new IntersectionObserver(
  entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("visible");

        revealObserver.unobserve(entry.target);

      }

    });

  },
  {
    threshold: 0.12
  }
);

revealElements.forEach(element => {

  element.classList.add("reveal");
  revealObserver.observe(element);

});


/* ==========================================
   3. AUTOMATIC SCROLL ENGINE
========================================== */

(() => {

  const button = document.getElementById("auto-control");
  const label = document.getElementById("auto-label");
  const icon = document.querySelector(".auto-icon");

  if (!button) return;

  let autoEnabled = true;
  let paused = false;

  let animationFrame = null;
  let resumeTimer = null;

  let previousTime = 0;

  const SCROLL_SPEED = 20;
  const RESUME_DELAY = 1800;


  function updateButton() {

    button.classList.toggle("paused", paused);

    if (label) {
      label.textContent = paused
        ? "AUTO EXPERIENCE PAUSED"
        : "AUTO EXPERIENCE ON";
    }

    if (icon) {
      icon.textContent = paused ? "▶" : "Ⅱ";
    }

    button.setAttribute(
      "aria-pressed",
      String(autoEnabled && !paused)
    );

  }


  function stopScroll() {

    if (animationFrame !== null) {

      cancelAnimationFrame(animationFrame);
      animationFrame = null;

    }

    previousTime = 0;

  }


  function pauseScroll() {

    paused = true;

    stopScroll();

    updateButton();

  }


  function startScroll() {

    if (!autoEnabled || document.hidden) return;

    paused = false;

    updateButton();

    if (animationFrame !== null) return;

    previousTime = 0;

    animationFrame = requestAnimationFrame(scrollLoop);

  }


  function scrollLoop(timestamp) {

    if (!autoEnabled || paused || document.hidden) {

      stopScroll();
      return;

    }

    if (!previousTime) {
      previousTime = timestamp;
    }

    const delta = Math.min(
      (timestamp - previousTime) / 1000,
      0.05
    );

    previousTime = timestamp;

    const maxScroll =
      document.documentElement.scrollHeight -
      window.innerHeight;

    if (window.scrollY >= maxScroll - 2) {

      autoEnabled = false;
      paused = true;

      stopScroll();
      updateButton();

      return;

    }

    window.scrollBy(
      0,
      SCROLL_SPEED * delta
    );

    animationFrame = requestAnimationFrame(scrollLoop);

  }


  function scheduleResume() {

    clearTimeout(resumeTimer);

    if (!autoEnabled) return;

    resumeTimer = setTimeout(() => {

      startScroll();

    }, RESUME_DELAY);

  }


  /* MANUAL CONTROL */

  button.addEventListener("click", () => {

    clearTimeout(resumeTimer);

    if (autoEnabled && !paused) {

      pauseScroll();

    } else {

      autoEnabled = true;
      startScroll();

    }

  });


  /* TOUCHSCREEN CONTROL */

  window.addEventListener("touchstart", event => {

    if (event.target.closest("#auto-control")) return;

    clearTimeout(resumeTimer);

    if (autoEnabled) {
      pauseScroll();
    }

  }, { passive: true });


  window.addEventListener("touchend", () => {

    scheduleResume();

  }, { passive: true });


  window.addEventListener("touchcancel", () => {

    scheduleResume();

  }, { passive: true });


  /* MOUSE / TRACKPAD */

  window.addEventListener("wheel", () => {

    if (!autoEnabled) return;

    pauseScroll();
    scheduleResume();

  }, { passive: true });


  /* KEYBOARD */

  window.addEventListener("keydown", event => {

    const keys = [
      "ArrowDown",
      "ArrowUp",
      "PageDown",
      "PageUp",
      "Home",
      "End",
      " "
    ];

    if (keys.includes(event.key) && autoEnabled) {

      pauseScroll();
      scheduleResume();

    }

  });


  /* TAB VISIBILITY */

  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

      pauseScroll();

    } else if (autoEnabled) {

      scheduleResume();

    }

  });


  updateButton();

  // Allow the visitor to see the opening screen first.
  setTimeout(startScroll, 2500);

})();


/* ==========================================
   4. SELF-BUILDING TEXT ENGINE
========================================== */

(() => {

  const selectors = [
    ".hero h1",
    ".hero-description",
    ".eyebrow",
    ".about h2",
    ".about-description p",
    ".projects-heading h2",
    ".projects-heading p",
    ".project-info h3",
    ".project-info p",
    ".toolkit h2",
    ".tool-list span",
    ".contact h2"
  ];

  const elements = document.querySelectorAll(
    selectors.join(",")
  );


  function prepareText(element) {

    if (element.dataset.prepared === "true") return;

    element.dataset.prepared = "true";

    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT
    );

    const nodes = [];

    while (walker.nextNode()) {

      if (walker.currentNode.nodeValue.trim()) {
        nodes.push(walker.currentNode);
      }

    }


    nodes.forEach(node => {

      const text = node.nodeValue;
      const fragment = document.createDocumentFragment();

      for (const character of text) {

        if (character === " ") {

          fragment.appendChild(
            document.createTextNode(" ")
          );

          continue;

        }

        const span = document.createElement("span");

        span.className = "build-char";
        span.textContent = character;

        fragment.appendChild(span);

      }

      node.parentNode.replaceChild(fragment, node);

    });


    if (element.matches(
      ".hero h1, .about h2, .projects-heading h2, " +
      ".toolkit h2, .contact h2"
    )) {

      element.classList.add("building-heading");

    }

  }


  elements.forEach(prepareText);


  const textObserver = new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        const element = entry.target;

        const characters = element.querySelectorAll(
          ".build-char"
        );

        characters.forEach((character, index) => {

          setTimeout(() => {

            character.classList.add("built");

          }, index * 24);

        });

        element.classList.add("build-complete");

        textObserver.unobserve(element);

      });

    },
    {
      threshold: 0.12
    }
  );


  elements.forEach(element => {

    textObserver.observe(element);

  });

})();


/* ==========================================
   5. ANIMATED BUILDER CURSORS
========================================== */

(() => {

  const cursors = document.querySelectorAll(".ai-cursor");

  if (!cursors.length) return;

  document.addEventListener("pointerdown", () => {

    cursors.forEach(cursor => {

      cursor.style.filter = "brightness(1.5)";

    });

  });


  document.addEventListener("pointerup", () => {

    cursors.forEach(cursor => {

      cursor.style.filter = "brightness(1)";

    });

  });

})();


/* ==========================================
   6. THREE.JS INITIALIZATION
========================================== */

(() => {

  const canvas = document.getElementById("scene");

  if (!canvas || !window.THREE) {

    console.warn("Three.js could not be loaded.");
    return;

  }

  let renderer;
  let scene;
  let camera;

  let particles;
  let mainRing;
  let secondRing;

  let animationFrame = null;

  let mouseX = 0;
  let mouseY = 0;

  let running = false;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  try {

    /* SCENE */

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    camera.position.z = 17;


    /* RENDERER */

    renderer = new THREE.WebGLRenderer({

      canvas,
      alpha: true,
      antialias: true

    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );


    /* PARTICLES */

    const particleCount =
      window.innerWidth < 650 ? 450 : 1100;

    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(
      particleCount * 3
    );

    const sizes = new Float32Array(
      particleCount
    );


    for (let i = 0; i < particleCount; i++) {

      positions[i * 3] =
        (Math.random() - 0.5) * 28;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 17;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 14;

      sizes[i] =
        Math.random() * 1.5 + 0.3;

    }


    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "size",
      new THREE.BufferAttribute(sizes, 1)
    );


    const particleMaterial = new THREE.PointsMaterial({

      color: 0xf5d547,
      size: 0.045,
      transparent: true,
      opacity: 0.8,
      depthWrite: false

    });


    particles = new THREE.Points(
      geometry,
      particleMaterial
    );

    scene.add(particles);


    /* MAIN RING */

    const ringGeometry = new THREE.TorusGeometry(
      5.8,
      0.012,
      8,
      120
    );

    const ringMaterial = new THREE.MeshBasicMaterial({

      color: 0xf5d547,
      transparent: true,
      opacity: 0.24

    });


    mainRing = new THREE.Mesh(
      ringGeometry,
      ringMaterial
    );

    mainRing.position.set(4.5, -0.2, -3);
    mainRing.rotation.x = 0.9;

    scene.add(mainRing);


    /* SECOND RING */

    const secondRingGeometry = new THREE.TorusGeometry(
      4.2,
      0.008,
      6,
      100
    );

    const secondRingMaterial = new THREE.MeshBasicMaterial({

      color: 0xffe88a,
      transparent: true,
      opacity: 0.12

    });


    secondRing = new THREE.Mesh(
      secondRingGeometry,
      secondRingMaterial
    );

    secondRing.position.set(4.5, -0.2, -3);
    secondRing.rotation.y = 0.8;

    scene.add(secondRing);


    /* MOUSE PARALLAX */

    window.addEventListener("pointermove", event => {

      mouseX =
        (event.clientX / window.innerWidth - 0.5) * 2;

      mouseY =
        (event.clientY / window.innerHeight - 0.5) * 2;

    }, { passive: true });


    /* CLOCK */

    const clock = new THREE.Clock();


    /* ANIMATION LOOP */

    function animate() {

      if (!running) return;

      animationFrame = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();


      if (!reducedMotion) {

        particles.rotation.y =
          time * 0.018 + mouseX * 0.035;

        particles.rotation.x =
          Math.sin(time * 0.12) * 0.04 +
          mouseY * 0.025;


        mainRing.rotation.z =
          time * 0.035;

        secondRing.rotation.z =
          -time * 0.025;

        secondRing.rotation.x =
          Math.sin(time * 0.3) * 0.2;


        camera.position.x +=
          (mouseX * 0.5 - camera.position.x) * 0.025;

        camera.position.y +=
          (-mouseY * 0.4 - camera.position.y) * 0.025;

      }


      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

    }


    /* START / STOP */

    function startEngine() {

      if (running || document.hidden) return;

      running = true;

      animate();

    }


    function stopEngine() {

      running = false;

      if (animationFrame !== null) {

        cancelAnimationFrame(animationFrame);
        animationFrame = null;

      }

    }


    /* RESIZE */

    window.addEventListener("resize", () => {

      camera.aspect =
        window.innerWidth / window.innerHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.5)
      );

    });


    /* VISIBILITY */

    document.addEventListener("visibilitychange", () => {

      if (document.hidden) {
        stopEngine();
      } else {
        startEngine();
      }

    });


    startEngine();

    console.log("SHREYANSH 3D ENGINE ONLINE");

  } catch (error) {

    console.error(
      "THREE.JS ERROR:",
      error
    );

  }

})();


console.log("SHREYANSH PORTFOLIO LOADED");
