/* ============================================
   RYLEM TALENT INDEX — Scripts
   ============================================ */

// Multi-step form
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('qualifyForm');
  if (!form) return;

  const steps = form.querySelectorAll('.form-step');
  const progressFill = document.querySelector('.progress-fill');
  let current = 0;

  function showStep(idx) {
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === idx);
    });
    current = idx;
    if (progressFill) {
      progressFill.style.width = ((idx + 1) / steps.length * 100) + '%';
    }
  }

  // Next/Back buttons
  form.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-next')) {
      e.preventDefault();
      // Validate current step
      const currentStep = steps[current];
      const required = currentStep.querySelectorAll('[required]');
      let valid = true;
      required.forEach(input => {
        if (!input.value.trim()) {
          input.style.borderColor = '#ef4444';
          valid = false;
        } else {
          input.style.borderColor = '';
        }
      });
      if (valid && current < steps.length - 1) {
        showStep(current + 1);
        window.scrollTo({ top: form.offsetTop - 100, behavior: 'smooth' });
      }
    }
    if (e.target.classList.contains('btn-back')) {
      e.preventDefault();
      if (current > 0) showStep(current - 1);
    }
  });

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const submitBtn = form.querySelector('.btn-submit');
    if (submitBtn) {
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;
    }

    try {
      // Send to webhook (configure your endpoint)
      const webhookUrl = form.dataset.webhook;
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...data,
            source: window.location.pathname,
            submitted_at: new Date().toISOString()
          })
        });
      }

      // Send email notification via mailto fallback
      // Show confirmation
      showStep(steps.length - 1);
    } catch (err) {
      // Still show confirmation — we'll capture via GA event
      showStep(steps.length - 1);
    }

    // Track conversion in GA4
    if (typeof gtag === 'function') {
      gtag('event', 'generate_lead', {
        event_category: 'qualification',
        event_label: data.target_role || 'unknown',
        value: 1
      });
    }
  });

  showStep(0);
});

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.querySelector('.nav-hamburger');
  const links = document.querySelector('.nav-links');
  if (hamburger && links) {
    hamburger.addEventListener('click', () => {
      links.classList.toggle('nav-open');
    });
  }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
