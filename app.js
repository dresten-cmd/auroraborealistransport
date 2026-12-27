// Aurora Borealis Transport - Shared JavaScript (Aurora Canvas + Interactive Controls)
(function () {
  // 1. Animated Northern Lights Canvas
  const canvas = document.getElementById('aurora-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height, time = 0;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Stars
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.75,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.25,
      speed: Math.random() * 0.02 + 0.005
    }));

    // Aurora ribbons
    const ribbons = [
      { yBase: 0.22, amp: 45, freq: 0.0022, speed: 0.008, color: 'rgba(56, 239, 125, 0.22)', height: 220 },
      { yBase: 0.30, amp: 55, freq: 0.0018, speed: -0.006, color: 'rgba(0, 242, 254, 0.18)', height: 260 },
      { yBase: 0.26, amp: 65, freq: 0.0015, speed: 0.005, color: 'rgba(168, 85, 247, 0.16)', height: 240 }
    ];

    function draw() {
      ctx.fillStyle = '#040814';
      ctx.fillRect(0, 0, width, height);

      // Draw twinkling stars
      stars.forEach((s) => {
        const twinkle = Math.sin(time * 2 + s.x * 50) * 0.25 + 0.75;
        ctx.fillStyle = `rgba(226, 232, 240, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw aurora waves
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ribbons.forEach((r, idx) => {
        ctx.beginPath();
        const step = 24;
        for (let x = 0; x <= width + step; x += step) {
          const y =
            r.yBase * height +
            Math.sin(x * r.freq + time * r.speed * 60 + idx) * r.amp +
            Math.cos(x * r.freq * 0.6 - time * r.speed * 40) * (r.amp * 0.5);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height * 0.85);
        ctx.lineTo(0, height * 0.85);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, r.yBase * height - r.amp, 0, r.yBase * height + r.height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.25, r.color);
        grad.addColorStop(0.7, 'rgba(16, 185, 129, 0.03)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.fill();
      });
      ctx.restore();

      time += 0.015;
      requestAnimationFrame(draw);
    }
    draw();
  }

  // 2. Mobile Navigation Toggle
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 3. Fleet Filtering (fleet.html)
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const fleetCards = document.querySelectorAll('[data-category]');
  if (filterButtons.length && fleetCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        fleetCards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 4. Convoy RSVP Buttons with localStorage persistence (convoys.html)
  const rsvpButtons = document.querySelectorAll('.btn-rsvp[data-convoy-id]');
  if (rsvpButtons.length) {
    rsvpButtons.forEach((btn) => {
      const id = btn.getAttribute('data-convoy-id');
      const countEl = document.getElementById(`count-${id}`);
      const key = `abt_rsvp_${id}`;
      let baseCount = countEl ? parseInt(countEl.textContent, 10) : 0;

      if (localStorage.getItem(key) === '1') {
        btn.classList.add('joined');
        btn.textContent = '✓ Slot Reserved';
        if (countEl) countEl.textContent = baseCount + 1;
      }

      btn.addEventListener('click', () => {
        const joined = btn.classList.toggle('joined');
        if (joined) {
          localStorage.setItem(key, '1');
          btn.textContent = '✓ Slot Reserved';
          if (countEl) countEl.textContent = baseCount + 1;
        } else {
          localStorage.removeItem(key);
          btn.textContent = 'RSVP to Convoy';
          if (countEl) countEl.textContent = baseCount;
        }
      });
    });
  }

  // 5. Driver Application Form (apply.html)
  const appForm = document.getElementById('driver-application-form');
  const statusBanner = document.getElementById('application-status');
  if (appForm && statusBanner) {
    appForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('driver-name').value.trim();
      const sim = document.getElementById('primary-sim').value;
      statusBanner.style.display = 'block';
      statusBanner.textContent = `Application received! Welcome aboard the queue, ${name}. Our ${sim} recruiting team will follow up via Discord within 24 hours.`;
      appForm.reset();
    });
  }
})();
