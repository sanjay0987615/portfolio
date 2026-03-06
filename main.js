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
