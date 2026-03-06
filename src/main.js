import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ==========================================================================
// Mobile Nav Logic
// ==========================================================================
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('#nav-menu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

// ==========================================================================
// Smooth Anchor Scroll
// ==========================================================================
const anchorLinks = document.querySelectorAll('a[href^="#"]');
anchorLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId.length <= 1) return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Hide header on scroll down, show on scroll up
let lastScrollY = window.scrollY;
const header = document.querySelector('.site-header');

window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    if (window.scrollY > lastScrollY) {
      header.style.transform = 'translateY(-100%)';
    } else {
      header.style.transform = 'translateY(0)';
    }
  }
  lastScrollY = window.scrollY;
}, { passive: true });

// ==========================================================================
// Premium Text Reveal Setup
// ==========================================================================
// Wrap words in specific elements to allow staggered entrance
const h1Text = document.querySelector('.hero h1');
if (h1Text) {
  const words = h1Text.textContent.trim().split(/\s+/);
  const wrappedWords = words.map((word, index) => {
    // Add staggered delay inline based on word index
    const delay = (index * 0.05).toFixed(2);
    return `<span class="word"><span class="word-inner" style="transition-delay: ${delay}s">${word}</span></span>`;
  }).join(' ');
  h1Text.innerHTML = wrappedWords;
}

// ==========================================================================
// Foolproof CSS Observer Reveals
// ==========================================================================
const observerOptions = {
  root: null,
  rootMargin: '0px 0px -10% 0px',
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      // Uncomment the line below if you only want it to animate once
      // observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));


// ==========================================================================
// Parallax Scrolling for Project Images
// ==========================================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  const projectVisuals = gsap.utils.toArray('.project-visual');

  projectVisuals.forEach(visual => {
    const img = visual.querySelector('.project-image');
    if (img) {
      // Moves image smoothly on scroll
      gsap.to(img, {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: visual,
          start: "top bottom", // when top of container hits bottom of viewport
          end: "bottom top",   // when bottom of container hits top of viewport
          scrub: 1             // smooth scrubbing
        }
      });
    }
  });
}

// ==========================================================================
// Particle Constellation Network & Interaction
// ==========================================================================
const canvas = document.getElementById('particle-canvas');
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

if (canvas) {
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  const particleCount = 100;
  const connectionDistance = 150;

  // Mouse position targeting
  let mouse = { x: null, y: null };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  };
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 1;
      this.vy = (Math.random() - 0.5) * 1;
      this.radius = Math.random() * 2 + 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx = -this.vx;
      if (this.y < 0 || this.y > height) this.vy = -this.vy;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.4)';
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  const animateParticles = () => {
    ctx.clearRect(0, 0, width, height);

    // Inject invisible mouse node to connect lines
    if (mouse.x != null && mouse.y != null) {
      particles.push({ x: mouse.x, y: mouse.y, vx: 0, vy: 0, radius: 0, isMouse: true });
    }

    for (let i = 0; i < particles.length; i++) {
      if (!particles[i].isMouse) particles[i].update();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);

          const opacity = 1 - (distance / connectionDistance);

          if (particles[i].isMouse || particles[j].isMouse) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${opacity * 0.9})`; // Glow brighter near mouse
            // Slight gravitational pull towards cursor
            const target = particles[i].isMouse ? particles[j] : particles[i];
            if (!target.isMouse) {
              target.x -= dx * 0.015;
              target.y -= dy * 0.015;
            }
          } else {
            ctx.strokeStyle = `rgba(14, 165, 233, ${opacity * 0.25})`;
          }

          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (mouse.x != null && mouse.y != null) particles.pop();
    requestAnimationFrame(animateParticles);
  };

  animateParticles();

  // ==========================================================================
  // Space Custom Cursor Interactivity
  // ==========================================================================
  if (cursorDot && cursorRing) {
    document.body.style.cursor = 'none';

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      gsap.to(cursorDot, { x: mouse.x, y: mouse.y, duration: 0.05, ease: "power2.out" });
      gsap.to(cursorRing, { x: mouse.x, y: mouse.y, duration: 0.3, ease: "power2.out" });
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
      gsap.to([cursorDot, cursorRing], { opacity: 0, duration: 0.3 });
    });
    window.addEventListener('mouseover', () => {
      gsap.to([cursorDot, cursorRing], { opacity: 1, duration: 0.3 });
    });

    // Hover states for links
    document.querySelectorAll('a, button, .btn').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('hover');
        cursorDot.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('hover');
        cursorDot.classList.remove('hover');
      });
    });

    window.addEventListener('mousedown', () => cursorRing.classList.add('click'));
    window.addEventListener('mouseup', () => cursorRing.classList.remove('click'));
  }
}
