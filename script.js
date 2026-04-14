/* ============================================
   FixMyNutrition™ — Frontend JavaScript
   Handles animations, form submissions, order logic, and API calls
   ============================================ */

// ============================================
// LENIS SMOOTH SCROLLING SETUP
// ============================================
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth premium curve
  orientation: 'vertical',
  gestureOrientation: 'vertical',
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// ============================================
// CONFIGURATION
// ============================================
const API_BASE = 'http://localhost:3000/api';

// ============================================
// STATE
// ============================================
let selectedFlavor = 'chocolate';
let quantity = 1;
const prices = {
  chocolate: 69,
  coffee: 79
};

// ============================================
// NAVBAR — Scroll Effect
// ============================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ============================================
// MOBILE MENU TOGGLE
// ============================================
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

mobileToggle.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  // Animate hamburger
  const spans = mobileToggle.querySelectorAll('span');
  if (navLinks.classList.contains('active')) {
    spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
});

// Close mobile menu when clicking a link
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    const spans = mobileToggle.querySelectorAll('span');
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  });
});

// ============================================
// SCROLL REVEAL ANIMATIONS
// ============================================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe all elements with reveal classes
document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ============================================
// SCROLL TO TOP BUTTON
// ============================================
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 500) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
});

function scrollToTop() {
  lenis.scrollTo(0, { duration: 1.5 });
}

// ============================================
// ORDER MODAL
// ============================================
function openOrderModal(flavor) {
  const modal = document.getElementById('orderModal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  if (flavor) {
    // Pre-select the flavor
    selectedFlavor = flavor;
    document.querySelectorAll('.order-option').forEach(opt => {
      opt.classList.remove('selected');
      if (opt.dataset.flavor === flavor) {
        opt.classList.add('selected');
      }
    });
    updateTotal();
  }
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.getElementById('orderModal').addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    closeOrderModal();
  }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeOrderModal();
  }
});

// ============================================
// FLAVOR SELECTION
// ============================================
function selectFlavor(element, flavor) {
  selectedFlavor = flavor;
  document.querySelectorAll('.order-option').forEach(opt => {
    opt.classList.remove('selected');
  });
  element.classList.add('selected');
  updateTotal();
}

// ============================================
// QUANTITY CONTROL
// ============================================
function changeQty(delta) {
  quantity = Math.max(1, Math.min(99, quantity + delta));
  document.getElementById('qtyValue').textContent = quantity;
  updateTotal();
}

function updateTotal() {
  const total = prices[selectedFlavor] * quantity;
  document.getElementById('orderTotal').textContent = `Total: ₹${total}`;
}

// ============================================
// FORM HANDLERS — Contact Form
// ============================================
async function handleContactSubmit(event) {
  event.preventDefault();

  const formData = {
    name: document.getElementById('contactName').value.trim(),
    email: document.getElementById('contactEmail').value.trim(),
    phone: document.getElementById('contactPhone').value.trim(),
    message: document.getElementById('contactMessage').value.trim()
  };

  try {
    const response = await fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (response.ok) {
      showSuccess('contactSuccess');
      document.getElementById('contactForm').reset();
    } else {
      const err = await response.json();
      alert('Error: ' + (err.error || 'Something went wrong'));
    }
  } catch (error) {
    // If backend is not running, still show success for demo
    console.log('Backend not available, storing locally:', formData);
    storeLocally('customers', formData);
    showSuccess('contactSuccess');
    document.getElementById('contactForm').reset();
  }
}

// ============================================
// FORM HANDLERS — Order Form
// ============================================
async function handleOrderSubmit(event) {
  event.preventDefault();

  const orderData = {
    name: document.getElementById('orderName').value.trim(),
    email: document.getElementById('orderEmail').value.trim(),
    phone: document.getElementById('orderPhone').value.trim(),
    address: document.getElementById('orderAddress').value.trim(),
    flavor: selectedFlavor,
    quantity: quantity,
    pricePerUnit: prices[selectedFlavor],
    totalPrice: prices[selectedFlavor] * quantity
  };

  try {
    const response = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (response.ok) {
      showSuccess('orderSuccess');
      document.getElementById('orderForm').reset();
      updateCartCount();
    } else {
      const err = await response.json();
      alert('Error: ' + (err.error || 'Something went wrong'));
    }
  } catch (error) {
    // If backend is not running, store locally
    console.log('Backend not available, storing locally:', orderData);
    storeLocally('orders', orderData);
    showSuccess('orderSuccess');
    document.getElementById('orderForm').reset();
    updateCartCount();
  }
}

// ============================================
// LOCAL STORAGE FALLBACK
// ============================================
function storeLocally(key, data) {
  const existing = JSON.parse(localStorage.getItem(`fmn_${key}`) || '[]');
  data.timestamp = new Date().toISOString();
  data.id = Date.now();
  existing.push(data);
  localStorage.setItem(`fmn_${key}`, JSON.stringify(existing));
}

function getLocalData(key) {
  return JSON.parse(localStorage.getItem(`fmn_${key}`) || '[]');
}

// ============================================
// CART COUNT
// ============================================
function updateCartCount() {
  const orders = getLocalData('orders');
  const totalItems = orders.reduce((sum, order) => sum + (order.quantity || 1), 0);
  const cartCount = document.getElementById('cartCount');
  cartCount.textContent = totalItems;
  if (totalItems > 0) {
    cartCount.style.display = 'flex';
  }
}

// Initialize cart count on load
updateCartCount();

// ============================================
// SUCCESS MESSAGE
// ============================================
function showSuccess(id) {
  const el = document.getElementById(id);
  el.classList.add('show');
  setTimeout(() => {
    el.classList.remove('show');
  }, 5000);
}

// ============================================
// SMOOTH SCROLL for anchor links
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId && targetId !== '#') {
      const target = document.querySelector(targetId);
      if (target) {
        lenis.scrollTo(target, { offset: -80, duration: 1.2 });
      }
    }
  });
});

// ============================================
// ACTIVE NAV LINK HIGHLIGHT
// ============================================
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--purple)';
    }
  });
});

// ============================================
// PARALLAX EFFECT on Hero
// ============================================
window.addEventListener('scroll', () => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const scrolled = window.scrollY;
  const heroHeight = hero.offsetHeight;
  if (scrolled < heroHeight) {
    const heroImage = document.querySelector('.hero-image img');
    if (heroImage) {
      heroImage.style.transform = `translateY(${scrolled * 0.1}px)`;
    }
  }
});

// ============================================
// NUMBER COUNTER ANIMATION
// ============================================
function animateCounters() {
  document.querySelectorAll('.stat-number').forEach(counter => {
    const text = counter.textContent;
    // Only animate pure numbers
    const match = text.match(/^(\d+)/);
    if (!match) return;

    const target = parseInt(match[1]);
    const prefix = text.replace(/[\d]+/, '').replace(target.toString(), '');
    let current = 0;
    const increment = target / 30;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        counter.textContent = text;
        clearInterval(timer);
      } else {
        counter.textContent = text.replace(match[1], Math.floor(current).toString());
      }
    }, 40);
  });
}

// Trigger counter animation when hero is in view
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      heroObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const heroSection = document.querySelector('.hero');
if (heroSection) {
  heroObserver.observe(heroSection);
}

console.log('🟣 FixMyNutrition™ — Website loaded successfully');
console.log('💡 Backend API expected at:', API_BASE);
