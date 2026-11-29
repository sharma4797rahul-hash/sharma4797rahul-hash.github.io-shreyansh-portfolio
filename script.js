
/* =========================================
   SHREYANSH. — WEBSITE INTERACTIONS
========================================= */


/* FOOTER YEAR */

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}


/* MOBILE NAVIGATION */

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  nav.classList.toggle("open");

  menuButton.textContent =
    nav.classList.contains("open") ? "✕" : "☰";
});

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.textContent = "☰";
  });
});


/* CURSOR GLOW */

const glow = document.querySelector(".cursor-glow");

window.addEventListener("pointermove", event => {

  if (!window.matchMedia("(pointer:fine)").matches) {
    return;
  }

  if (glow) {
    glow.style.left = event.clientX + "px";
    glow.style.top = event.clientY + "px";
  }

});


/* SCROLL REVEAL */

const revealElements = document.querySelectorAll(
  ".section-heading, .about-layout, " +
  ".projects-heading, .project-card, " +
  ".toolkit-layout, .tool-note, .contact-content"
);

revealElements.forEach(element => {
  element.classList.add("reveal");
});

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
  revealObserver.observe(element);
});


/* =========================================
   THREE.JS 3D BACKGROUND
========================================= */

(() => {

  const canvas = document.getElementById("scene");

  if (!canvas || !window.THREE) {
    console.warn("Three.js unavailable.");
    return;
  }

  let renderer;
  let scene;
  let camera;
  let particleSystem;
  let mainRing;
  let secondRing;
  let animationFrame;

  let mouseX = 0;
  let mouseY = 0;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* INITIALIZE */

  try {

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    camera.position.z = 17;


    /* WEBGL RENDERER */

    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.7)
    );

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );


    /* PARTICLE SYSTEM */

    const particleCount =
      window.innerWidth < 650 ? 650 : 1500;

    const particleGeometry = new THREE.BufferGeometry();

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

      sizes[i] = Math.random() * 1.5 + 0.3;

    }

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    particleGeometry.setAttribute(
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


    particleSystem = new THREE.Points(
      particleGeometry,
      particleMaterial
    );

    scene.add(particleSystem);


    /* MAIN 3D RING */

    const ringGeometry = new THREE.TorusGeometry(
      5.8,
      0.012,
      8,
      160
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
      120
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


    /* MOUSE INTERACTION */

    window.addEventListener(
      "pointermove",
      event => {

        mouseX =
          (event.clientX / window.innerWidth - 0.5) * 2;

        mouseY =
          (event.clientY / window.innerHeight - 0.5) * 2;

      },
      { passive: true }
    );


    /* ANIMATION */

    const clock = new THREE.Clock();

    function animate() {

      animationFrame = requestAnimationFrame(animate);

      if (reducedMotion) {
        renderer.render(scene, camera);
        return;
      }

      const time = clock.getElapsedTime();


      /* PARTICLE MOVEMENT */

      particleSystem.rotation.y =
        time * 0.018 + mouseX * 0.035;

      particleSystem.rotation.x =
        Math.sin(time * 0.12) * 0.04 +
        mouseY * 0.025;


      /* RING ROTATION */

      mainRing.rotation.z =
        time * 0.035;

      secondRing.rotation.z =
        -time * 0.025;

      secondRing.rotation.x =
        Math.sin(time * 0.3) * 0.2;


      /* CAMERA PARALLAX */

      camera.position.x +=
        (mouseX * 0.5 - camera.position.x) * 0.025;

      camera.position.y +=
        (-mouseY * 0.4 - camera.position.y) * 0.025;

      camera.lookAt(0, 0, 0);


      renderer.render(scene, camera);

    }


    /* RESPONSIVE RESIZE */

    function resize() {

      camera.aspect =
        window.innerWidth / window.innerHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.7)
      );

    }

    window.addEventListener("resize", resize);


    /* VISIBILITY CONTROL */

    let isRunning = false;

    function startAnimation() {

      if (isRunning) return;

      isRunning = true;

      animate();

    }

    function stopAnimation() {

      isRunning = false;

      cancelAnimationFrame(animationFrame);

    }

    document.addEventListener(
      "visibilitychange",
      () => {

        if (document.hidden) {
          stopAnimation();
        } else {
          startAnimation();
        }

      }
    );


    startAnimation();

    console.log("SHREYANSH 3D ENGINE ONLINE");

  } catch (error) {

    console.error(
      "Three.js initialization failed:",
      error
    );

  }

})();
