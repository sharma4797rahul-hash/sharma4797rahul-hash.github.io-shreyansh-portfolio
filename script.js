
/* ==========================================
   SHREYANSH. — CINEMATIC PORTFOLIO ENGINE
   Three.js + Guided AI Building + Golden Reveal
========================================== */

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ==========================================
   1. BASIC WEBSITE FUNCTIONS
========================================== */

const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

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

/* Cursor glow */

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
  ".section-heading, .about-layout, .projects-heading, " +
  ".project-card, .toolkit-layout, .tool-note, .contact-content"
);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealElements.forEach(element => {
  element.classList.add("reveal");
  revealObserver.observe(element);
});


/* ==========================================
   3. AUTOMATIC SCROLL CONTROL
========================================== */

(() => {
  const button = document.getElementById("auto-control");
  const label = document.getElementById("auto-label");
  const icon = document.querySelector(".auto-icon");

  if (!button) return;

  let enabled = true;
  let paused = false;
  let frame = null;
  let lastTime = 0;
  let resumeTimer = null;

  // Increased from 20 to 65 pixels per second.
  const SPEED = 65;
  const RESUME_DELAY = 1800;

  function updateButton() {
    button.classList.toggle("paused", paused);

    if (label) {
      label.textContent = paused
        ? "AUTO EXPERIENCE PAUSED"
        : "AUTO EXPERIENCE ON";
    }

    if (icon) icon.textContent = paused ? "▶" : "Ⅱ";

    button.setAttribute("aria-pressed", String(enabled && !paused));
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastTime = 0;
  }

  function pause() {
    paused = true;
    stop();
    updateButton();
  }

  function loop(timestamp) {
    if (!enabled || paused || document.hidden) {
      stop();
      return;
    }

    if (!lastTime) lastTime = timestamp;

    const delta = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    if (window.scrollY >= maxScroll - 2) {
      enabled = false;
      paused = true;
      stop();
      updateButton();
      return;
    }

    window.scrollBy(0, SPEED * delta);
    frame = requestAnimationFrame(loop);
  }

  function start() {
    if (!enabled || document.hidden || frame !== null) return;

    paused = false;
    updateButton();
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }

  function scheduleResume() {
    clearTimeout(resumeTimer);

    if (!enabled) return;

    resumeTimer = setTimeout(start, RESUME_DELAY);
  }

  button.addEventListener("click", () => {
    clearTimeout(resumeTimer);

    if (enabled && !paused) {
      pause();
    } else {
      enabled = true;
      start();
    }
  });

  window.addEventListener("touchstart", event => {
    if (event.target.closest("#auto-control")) return;

    clearTimeout(resumeTimer);
    if (enabled) pause();
  }, { passive: true });

  window.addEventListener("touchend", scheduleResume, { passive: true });
  window.addEventListener("touchcancel", scheduleResume, { passive: true });

  window.addEventListener("wheel", () => {
    if (!enabled) return;
    pause();
    scheduleResume();
  }, { passive: true });

  window.addEventListener("keydown", event => {
    if ([
      "ArrowDown", "ArrowUp", "PageDown",
      "PageUp", "Home", "End", " "
    ].includes(event.key) && enabled) {
      pause();
      scheduleResume();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
    } else {
      scheduleResume();
    }
  });

  updateButton();
  setTimeout(start, 2500);
})();


/* ==========================================
   4. GUIDED AI BUILDING ENGINE
========================================== */

(() => {
  const cursors = [...document.querySelectorAll(".ai-cursor")];

  if (!cursors.length) {
    console.warn("AI cursor elements were not found.");
  }

  const targets = [
    ".hero h1",
    ".hero-description",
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

  const elements = [];

  targets.forEach(selector => {
    document.querySelectorAll(selector).forEach(element => {
      if (!elements.includes(element)) elements.push(element);
    });
  });

  // Make text characters available for the reveal animation.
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
      const fragment = document.createDocumentFragment();

      for (const character of node.nodeValue) {
        if (character === " ") {
          fragment.appendChild(document.createTextNode(" "));
          continue;
        }

        const span = document.createElement("span");
        span.className = "build-char";
        span.textContent = character;

        span.style.opacity = "0";
        span.style.display = "inline-block";
        span.style.transition = "opacity 180ms ease, transform 180ms ease";
        span.style.transform = "translateY(5px)";

        fragment.appendChild(span);
      }

      node.parentNode.replaceChild(fragment, node);
    });

    if (element.matches("h1, h2")) {
      element.classList.add("building-heading");
    }
  }

  elements.forEach(prepareText);

  // Give cursors controlled, visible movement.
  cursors.forEach((cursor, index) => {
    cursor.style.position = "fixed";
    cursor.style.left = "0px";
    cursor.style.top = "0px";
    cursor.style.right = "auto";
    cursor.style.bottom = "auto";
    cursor.style.zIndex = "9998";
    cursor.style.opacity = "0";
    cursor.style.pointerEvents = "none";
    cursor.style.transition =
      "left 850ms cubic-bezier(.2,.8,.2,1), " +
      "top 850ms cubic-bezier(.2,.8,.2,1), opacity 300ms ease";
    cursor.style.animation = "none";
    cursor.dataset.cursorIndex = index;
  });

  function moveCursor(cursor, element) {
    return new Promise(resolve => {
      if (!cursor || !element) {
        resolve();
        return;
      }

      const rect = element.getBoundingClientRect();

      cursor.style.opacity = "1";
      cursor.style.left =
        Math.max(8, Math.min(window.innerWidth - 100, rect.left + 12)) + "px";
      cursor.style.top =
        Math.max(8, Math.min(window.innerHeight - 50, rect.top + 8)) + "px";

      setTimeout(resolve, 900);
    });
  }

  function clickEffect(element, cursor) {
    if (!element) return;

    const rect = element.getBoundingClientRect();

    const marker = document.createElement("div");
    marker.className = "ai-click-effect";
    marker.style.left = (rect.left + 12) + "px";
    marker.style.top = (rect.top + 8) + "px";

    document.body.appendChild(marker);

    if (cursor) {
      cursor.classList.add("cursor-clicking");
      setTimeout(() => cursor.classList.remove("cursor-clicking"), 350);
    }

    element.classList.add("ai-being-built");

    setTimeout(() => marker.remove(), 700);
  }

  async function revealText(element) {
    const characters = [...element.querySelectorAll(".build-char")];

    characters.forEach((character, index) => {
      setTimeout(() => {
        character.style.opacity = "1";
        character.style.transform = "translateY(0)";
        character.classList.add("built");
      }, index * 22);
    });

    const duration = Math.min(characters.length * 22 + 250, 2400);
    await wait(duration);

    element.classList.add("build-complete");
    element.classList.add("visible");
  }

  let buildingStarted = false;

  async function startBuilding() {
    if (buildingStarted) return;
    buildingStarted = true;

    await wait(1300);

    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];

      // Scroll the exact target into view before the cursor visits it.
      element.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      await wait(850);

      const cursor = cursors[i % cursors.length];

      await moveCursor(cursor, element);

      clickEffect(element, cursor);

      await wait(300);

      await revealText(element);

      await wait(250);
    }

    // Hide cursors before the final cinematic reveal.
    cursors.forEach(cursor => {
      cursor.style.opacity = "0";
    });

    await wait(800);
    showFinalReveal();
  }

  if (elements.length) {
    startBuilding();
  }

})();


/* ==========================================
   5. GOLDEN PARTICLE + AVATAR FINALE
========================================== */

function showFinalReveal() {
  if (document.getElementById("shreyansh-finale")) return;

  const avatarImage = document.querySelector(
    'img[src*="shreyansh-avatar"]'
  );

  if (!avatarImage) {
    console.warn("Avatar image not found. Check assets/shreyansh-avatar.png");
    return;
  }

  const finale = document.createElement("div");
  finale.id = "shreyansh-finale";

  finale.innerHTML = `
    <div class="finale-flash"></div>
    <div class="finale-particles"></div>
    <div class="finale-content">
      <div class="finale-avatar-wrap">
        <img class="finale-avatar" src="${avatarImage.src}" alt="Shreyansh">
      </div>
      <div class="finale-name">SHREYANSH.</div>
      <div class="finale-message">LET'S BUILD TOGETHER.</div>
      <div class="finale-subtitle">IDEAS INTO EXPERIENCES.</div>
    </div>
  `;

  document.body.appendChild(finale);

  const particleContainer = finale.querySelector(".finale-particles");

  // Create a decorative golden burst.
  for (let i = 0; i < 90; i++) {
    const particle = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 350;

    particle.className = "finale-particle";
    particle.style.setProperty("--x", Math.cos(angle) * distance + "px");
    particle.style.setProperty("--y", Math.sin(angle) * distance + "px");
    particle.style.setProperty("--delay", Math.random() * 450 + "ms");
    particle.style.setProperty("--size", 2 + Math.random() * 5 + "px");

    particleContainer.appendChild(particle);
  }

  requestAnimationFrame(() => {
    finale.classList.add("finale-active");
  });
}


/* ==========================================
   6. THREE.JS BACKGROUND
========================================== */

(() => {
  const canvas = document.getElementById("scene");

  if (!canvas || !window.THREE) {
    console.warn("Three.js could not be loaded.");
    return;
  }

  let renderer, scene, camera;
  let particles, mainRing, secondRing;
  let animationFrame = null;
  let running = false;

  let mouseX = 0;
  let mouseY = 0;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  try {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    camera.position.z = 17;

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.setSize(window.innerWidth, window.innerHeight);

    /* Particles */

    const particleCount = window.innerWidth < 650 ? 450 : 1100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 17;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      sizes[i] = Math.random() * 1.5 + 0.3;
    }

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "size",
      new THREE.BufferAttribute(sizes, 1)
    );

    particles = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xf5d547,
        size: 0.045,
        transparent: true,
        opacity: 0.8,
        depthWrite: false
      })
    );

    scene.add(particles);

    /* Rings */

    mainRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.8, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({
        color: 0xf5d547,
        transparent: true,
        opacity: 0.24
      })
    );

    mainRing.position.set(4.5, -0.2, -3);
    mainRing.rotation.x = 0.9;
    scene.add(mainRing);

    secondRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.008, 6, 100),
      new THREE.MeshBasicMaterial({
        color: 0xffe88a,
        transparent: true,
        opacity: 0.12
      })
    );

    secondRing.position.set(4.5, -0.2, -3);
    secondRing.rotation.y = 0.8;
    scene.add(secondRing);

    /* Mouse parallax */

    window.addEventListener("pointermove", event => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const clock = new THREE.Clock();

    function animate() {
      if (!running) return;

      animationFrame = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      if (!reducedMotion) {
        particles.rotation.y = time * 0.018 + mouseX * 0.035;
        particles.rotation.x =
          Math.sin(time * 0.12) * 0.04 + mouseY * 0.025;

        mainRing.rotation.z = time * 0.035;
        secondRing.rotation.z = -time * 0.025;
        secondRing.rotation.x = Math.sin(time * 0.3) * 0.2;

        camera.position.x +=
          (mouseX * 0.5 - camera.position.x) * 0.025;

        camera.position.y +=
          (-mouseY * 0.4 - camera.position.y) * 0.025;
      }

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }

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

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.5)
      );
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopEngine();
      else startEngine();
    });

    startEngine();

    console.log("SHREYANSH 3D ENGINE ONLINE");

  } catch (error) {
    console.error("THREE.JS ERROR:", error);
  }
})();


console.log("SHREYANSH CINEMATIC PORTFOLIO LOADED");
