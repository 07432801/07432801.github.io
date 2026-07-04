/**
 * Kimi no Na wa (君の名は) — Shinkai × Apple Canvas
 *
 * 新海誠の空気感 × Apple の滑らかさ
 * Bokeh · God rays · Clouds · Sparkles · Shooting stars · Film grain
 */
(function () {
  'use strict';

  // ============================================================
  //  DYNAMIC FAVICON — animated comet on the browser tab
  // ============================================================
  const faviconEl = document.getElementById('dynamic-favicon');
  if (faviconEl) {
    const favCanvas = document.createElement('canvas');
    favCanvas.width = 64;
    favCanvas.height = 64;
    const fctx = favCanvas.getContext('2d');
    let favTime = 0;

    function drawFavicon() {
      favTime++;
      fctx.clearRect(0, 0, 64, 64);

      // Comet position — gentle elliptical orbit
      const cx = 44 + Math.sin(favTime * 0.028) * 4;
      const cy = 16 + Math.cos(favTime * 0.032) * 5;

      // Trail — Shinkai gold-to-purple gradient
      const grad = fctx.createLinearGradient(cx, cy, cx - 42, cy + 26);
      grad.addColorStop(0.0, 'rgba(255, 250, 240, 0.95)');
      grad.addColorStop(0.2, 'rgba(255, 210, 100, 0.7)');
      grad.addColorStop(0.5, 'rgba(175, 82, 222, 0.25)');
      grad.addColorStop(1.0, 'rgba(90, 70, 200, 0)');

      fctx.strokeStyle = grad;
      fctx.lineWidth = 2.8;
      fctx.beginPath();
      fctx.moveTo(cx, cy);
      fctx.quadraticCurveTo(cx - 18, cy + 10, cx - 42, cy + 26);
      fctx.stroke();

      // Secondary split trail
      fctx.strokeStyle = 'rgba(232, 145, 156, 0.25)';
      fctx.lineWidth = 1;
      fctx.beginPath();
      fctx.moveTo(cx - 2, cy + 3);
      fctx.quadraticCurveTo(cx - 18, cy + 16, cx - 36, cy + 32);
      fctx.stroke();

      // Soft outer glow
      const glow = fctx.createRadialGradient(cx, cy, 0, cx, cy, 14);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      glow.addColorStop(0.35, 'rgba(255, 232, 192, 0.4)');
      glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
      fctx.fillStyle = glow;
      fctx.beginPath();
      fctx.arc(cx, cy, 14, 0, Math.PI * 2);
      fctx.fill();

      // Bright core
      fctx.fillStyle = '#fff';
      fctx.beginPath();
      fctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      fctx.fill();

      // Sparkle
      const spAlpha = 0.2 + Math.sin(favTime * 0.12) * 0.3;
      fctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.05, spAlpha)})`;
      fctx.beginPath();
      fctx.arc(cx - 8, cy - 1, 0.7, 0, Math.PI * 2);
      fctx.fill();

      faviconEl.href = favCanvas.toDataURL('image/png');
    }

    // Update at ~10fps
    let favCounter = 0;
    window._faviconTick = function () {
      favCounter++;
      if (favCounter >= 6) {
        favCounter = 0;
        drawFavicon();
      }
    };
  }

  // ============================================================
  //  MAIN CANVAS
  // ============================================================
  const canvas = document.getElementById('starry-sky');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let time = 0;

  // Resize
  function resize() {
    width  = window.innerWidth;
    height = window.innerHeight;
    canvas.width  = width;
    canvas.height = height;
  }
  window.addEventListener('resize', resize);
  resize();

  // ============================================================
  //  HELPERS
  // ============================================================
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(min, max) { return Math.random() * (max - min) + min; }
  function randInt(min, max) { return Math.floor(rand(min, max + 1)); }

  // ============================================================
  //  1. BOKEH CIRCLE — out-of-focus light discs (Shinkai lens)
  // ============================================================
  class BokehCircle {
    constructor() { this.reset(true); }

    reset(init) {
      this.x      = rand(0, width);
      this.y      = init ? rand(0, height) : rand(0, height);
      this.radius = rand(18, 64);
      this.baseAlpha = rand(0.02, 0.07);
      this.speedY = rand(-0.35, 0.35);
      this.speedX = rand(-0.25, 0.25);
      this.pulseSpeed = rand(0.003, 0.008);
      this.pulseOffset = rand(0, Math.PI * 2);
      // Shinkai palette: warm white, gold, blush pink, lavender, cyan
      const r = Math.random();
      if (r < 0.35)      this.color = [255, 248, 235]; // warm white
      else if (r < 0.55) this.color = [255, 235, 210]; // golden
      else if (r < 0.70) this.color = [255, 225, 230]; // blush pink
      else if (r < 0.85) this.color = [230, 220, 255]; // pale lavender
      else               this.color = [200, 235, 255]; // icy cyan
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(time * 0.003 + this.pulseOffset) * 0.15;
      if (this.y > height + this.radius) { this.y = -this.radius; this.x = rand(0, width); }
      if (this.y < -this.radius)         { this.y = height + this.radius; this.x = rand(0, width); }
      if (this.x > width + this.radius)  { this.x = -this.radius; }
      if (this.x < -this.radius)         { this.x = width + this.radius; }
    }

    draw() {
      const pulse = 1 + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.3;
      const alpha = this.baseAlpha * pulse;

      const grad = ctx.createRadialGradient(
        this.x, this.y, this.radius * 0.7,
        this.x, this.y, this.radius
      );
      grad.addColorStop(0,   `rgba(${this.color.join(',')}, 0)`);
      grad.addColorStop(0.7, `rgba(${this.color.join(',')}, ${alpha * 0.5})`);
      grad.addColorStop(0.88,`rgba(${this.color.join(',')}, ${alpha})`);
      grad.addColorStop(1,   `rgba(${this.color.join(',')}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ============================================================
  //  2. GOD RAY — sweeping diagonal light beams
  // ============================================================
  class GodRay {
    constructor() { this.reset(); }

    reset() {
      if (Math.random() < 0.5) {
        this.x1 = rand(0, width);
        this.y1 = -60;
        this.x2 = this.x1 + rand(-0.2, 0.5) * width;
        this.y2 = height + 60;
      } else {
        this.x1 = -60;
        this.y1 = rand(0, height * 0.35);
        this.x2 = width + 60;
        this.y2 = this.y1 + rand(0.2, 0.6) * height;
      }
      this.width  = rand(25, 90);
      this.drift  = rand(-0.35, 0.35);
      this.opacity = rand(0.015, 0.045);
      this.pulseSpeed = rand(0.002, 0.006);
      this.pulseOffset = rand(0, Math.PI * 2);
    }

    update() {
      this.x1 += this.drift;
      this.x2 += this.drift;
      if (this.x1 > width + 200 || this.x2 < -200) this.reset();
    }

    draw() {
      const pulse = 1 + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.3;
      const alpha = this.opacity * pulse;

      const grad = ctx.createLinearGradient(this.x1, this.y1, this.x2, this.y2);
      grad.addColorStop(0,   `rgba(255, 248, 235, 0)`);
      grad.addColorStop(0.35,`rgba(255, 248, 235, ${alpha * 1.4})`);
      grad.addColorStop(0.5, `rgba(255, 240, 220, ${alpha * 1.2})`);
      grad.addColorStop(0.65,`rgba(255, 248, 235, ${alpha * 1.0})`);
      grad.addColorStop(1,   `rgba(255, 248, 235, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = this.width;
      ctx.beginPath();
      ctx.moveTo(this.x1, this.y1);
      ctx.lineTo(this.x2, this.y2);
      ctx.stroke();
    }
  }

  // ============================================================
  //  3. CLOUD WISP — soft horizontal cloud bands
  // ============================================================
  class CloudWisp {
    constructor() {
      this.x = rand(0, width);
      this.reset();
    }

    reset() {
      this.y      = rand(height * 0.05, height * 0.55);
      this.length = rand(140, 320);
      this.ht     = rand(18, 55);
      this.speed  = rand(-0.45, 0.45);
      this.alpha  = rand(0.015, 0.055);
      this.wobble = rand(1.5, 3.5);
    }

    update() {
      this.x += this.speed;
      if (this.x > width + this.length)  this.x = -this.length;
      if (this.x < -this.length)         this.x = width + this.length;
    }

    draw() {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      const steps = Math.floor(this.length / 35);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = this.x + t * this.length;
        const cy = this.y + Math.sin(t * this.wobble * 3 + time * 0.002) * this.ht * 0.35;
        const rx = this.length / steps * 1.2;
        const ry = this.ht * (0.4 + Math.sin(t * this.wobble) * 0.35);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ============================================================
  //  4. SPARKLE — sunlight on atmospheric dust
  // ============================================================
  class Sparkle {
    constructor() { this.reset(true); }

    reset(init) {
      this.x      = rand(0, width);
      this.y      = init ? rand(0, height) : rand(0, height);
      this.size   = rand(0.6, 2.2);
      this.baseAlpha = rand(0.15, 0.6);
      this.flicker = rand(0.02, 0.06);
      this.offset  = rand(0, Math.PI * 2);
      const r = Math.random();
      if (r < 0.45)      this.color = [255, 250, 230]; // warm white
      else if (r < 0.70) this.color = [255, 235, 190]; // gold
      else if (r < 0.85) this.color = [230, 220, 255]; // lavender
      else               this.color = [200, 235, 255]; // cyan
    }

    update() {
      this.y -= rand(0.05, 0.3);
      this.x += rand(-0.15, 0.15);
      if (this.y < -10) { this.y = height + 10; this.x = rand(0, width); }
    }

    draw() {
      const alpha = Math.max(0.05, Math.min(1,
        this.baseAlpha + Math.sin(time * this.flicker + this.offset) * 0.35
      ));

      // Glow halo
      const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 8);
      glow.addColorStop(0, `rgba(${this.color.join(',')}, ${alpha * 0.5})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 8, 0, Math.PI * 2);
      ctx.fill();

      // Core
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ============================================================
  //  5. SHOOTING STAR — Shinkai's signature meteor trail
  // ============================================================
  class ShootingStar {
    constructor() { this.reset(true); }

    reset(init) {
      this.active = false;
      this.x = 0;
      this.y = 0;
      this.life = 0;
      if (!init) {
        // Random cooldown before next star
        this.cooldown = randInt(180, 600);
      } else {
        this.cooldown = randInt(100, 400);
      }
      this.maxLife = randInt(40, 80);
      this.speed = rand(4, 10);
      this.trailLen = rand(60, 140);
      this.hue = randInt(20, 50); // gold-orange range
    }

    trigger() {
      this.active = true;
      this.life = 0;
      // Spawn from upper portion of the sky
      this.x = rand(width * 0.1, width * 0.9);
      this.y = rand(-20, height * 0.35);
      // Angle: mostly downward and slightly left or right
      this.angle = rand(Math.PI * 0.35, Math.PI * 0.65);
      this.speed = rand(5, 12);
      this.trailLen = rand(70, 160);
    }

    update() {
      if (this.active) {
        this.life++;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;

        if (this.life > this.maxLife || this.x > width + 50 || this.x < -50 || this.y > height + 50) {
          this.active = false;
          this.cooldown = randInt(200, 700);
        }
      } else {
        this.cooldown--;
        if (this.cooldown <= 0) this.trigger();
      }
    }

    draw() {
      if (!this.active) return;

      const progress = this.life / this.maxLife;
      const alpha = progress < 0.15
        ? progress / 0.15  // fade in
        : 1 - (progress - 0.15) / 0.85; // fade out

      if (alpha <= 0) return;

      const tx = this.x - Math.cos(this.angle) * this.trailLen;
      const ty = this.y - Math.sin(this.angle) * this.trailLen;

      // Trail gradient — gold → purple → transparent
      const grad = ctx.createLinearGradient(this.x, this.y, tx, ty);
      grad.addColorStop(0.0, `rgba(255, 255, 245, ${alpha * 0.95})`);
      grad.addColorStop(0.15, `rgba(255, 220, 120, ${alpha * 0.7})`);
      grad.addColorStop(0.4, `rgba(200, 150, 200, ${alpha * 0.35})`);
      grad.addColorStop(0.7, `rgba(130, 100, 200, ${alpha * 0.15})`);
      grad.addColorStop(1.0, `rgba(100, 80, 180, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = rand(1.5, 2.5);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Second, thinner split trail
      const splitOff = 4;
      ctx.strokeStyle = `rgba(232, 145, 156, ${alpha * 0.2})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(this.x - 1, this.y + splitOff);
      ctx.lineTo(tx + 8, ty + splitOff + 10);
      ctx.stroke();
    }
  }

  // ============================================================
  //  6. LENS FLARE BURST — rare bright flash
  // ============================================================
  class LensFlare {
    constructor() {
      this.reset();
      this.life = 999;
    }

    reset() {
      this.x          = rand(width * 0.15, width * 0.85);
      this.y          = rand(height * 0.03, height * 0.45);
      this.intensity  = 0;
      this.life       = 0;
      this.maxLife    = randInt(120, 210);
      this.cooldown   = randInt(400, 900);
      this.color = Math.random() < 0.55
        ? [255, 248, 235] // warm
        : [255, 235, 225]; // pink-warm
    }

    update() {
      if (this.life > this.maxLife + this.cooldown) { this.reset(); return; }
      this.life++;

      if (this.life < 18) {
        this.intensity = this.life / 18;
      } else if (this.life < 35) {
        this.intensity = 1;
      } else if (this.life < this.maxLife) {
        this.intensity = Math.max(0, (this.maxLife - this.life) / (this.maxLife - 35));
      } else {
        this.intensity = 0;
      }
    }

    draw() {
      if (this.intensity < 0.02) return;

      const [r, g, b] = this.color;
      const I = this.intensity;

      // Bright center
      const core = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 90 * I);
      core.addColorStop(0,   `rgba(255, 255, 255, ${I * 0.22})`);
      core.addColorStop(0.2, `rgba(${r}, ${g}, ${b}, ${I * 0.1})`);
      core.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 90 * I, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal streak (anamorphic flare)
      const streak = ctx.createLinearGradient(this.x - 350, this.y, this.x + 350, this.y);
      streak.addColorStop(0,    'rgba(0,0,0,0)');
      streak.addColorStop(0.47, `rgba(${r}, ${g}, ${b}, ${I * 0.05})`);
      streak.addColorStop(0.5,  `rgba(255, 255, 255, ${I * 0.08})`);
      streak.addColorStop(0.53, `rgba(${r}, ${g}, ${b}, ${I * 0.05})`);
      streak.addColorStop(1,    'rgba(0,0,0,0)');
      ctx.fillStyle = streak;
      ctx.fillRect(this.x - 350, this.y - 6, 700, 12);
    }
  }

  // ============================================================
  //  7. FILM GRAIN — subtle cinematic texture
  // ============================================================
  class FilmGrain {
    constructor() {
      this.opacity = 0.015;
      this.size = 1.2;
    }

    draw() {
      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i]     = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = this.opacity * 255;
      }
      ctx.putImageData(imageData, 0, 0);
    }
  }

  // ============================================================
  //  INIT
  // ============================================================
  const bokehCount   = Math.min(16, Math.floor(width / 80));
  const rayCount     = Math.min(7, Math.floor(width / 160));
  const cloudCount   = Math.min(5, Math.floor(width / 200));
  const sparkleCount = Math.min(100, Math.floor(width / 12));
  const starCount    = Math.min(3, Math.max(1, Math.floor(width / 500)));

  const bokehs   = Array.from({ length: bokehCount },   () => new BokehCircle());
  const godRays  = Array.from({ length: rayCount },      () => new GodRay());
  const clouds   = Array.from({ length: cloudCount },    () => new CloudWisp());
  const sparkles = Array.from({ length: sparkleCount },  () => new Sparkle());
  const meteors  = Array.from({ length: starCount },     () => new ShootingStar());
  const flares   = Array.from({ length: 2 },             () => new LensFlare());
  const grain    = new FilmGrain();

  // ============================================================
  //  MAIN LOOP
  // ============================================================
  function animate() {
    time++;
    ctx.clearRect(0, 0, width, height);

    // Draw back-to-front
    for (const r of godRays)   { r.update(); r.draw(); }
    for (const c of clouds)    { c.update(); c.draw(); }
    for (const b of bokehs)    { b.update(); b.draw(); }
    for (const m of meteors)   { m.update(); m.draw(); }
    for (const f of flares)    { f.update(); f.draw(); }
    for (const s of sparkles)  { s.update(); s.draw(); }

    // Subtle film grain overlay (skip every other frame for perf)
    if (time % 2 === 0) grain.draw();

    // Favicon tick (~10fps)
    if (window._faviconTick) window._faviconTick();

    requestAnimationFrame(animate);
  }
  animate();

  // ============================================================
  //  WECHAT QR CODE POPUP
  // ============================================================
  const wechatBtn = document.getElementById('wechat-share-btn');
  const qrPopup   = document.getElementById('wechat-qr-popup');
  const qrImg     = document.getElementById('wechat-qr-img');
  const qrClose   = document.getElementById('wechat-qr-close');

  if (wechatBtn && qrPopup && qrImg && qrClose) {
    wechatBtn.addEventListener('click', () => {
      const url = wechatBtn.getAttribute('data-share-url') || window.location.href;
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
      qrPopup.classList.add('active');
    });

    qrClose.addEventListener('click', () => qrPopup.classList.remove('active'));
    qrPopup.addEventListener('click', (e) => {
      if (e.target === qrPopup) qrPopup.classList.remove('active');
    });
  }

  // ============================================================
  //  COPY LINK BUTTON
  // ============================================================
  const copyBtn = document.getElementById('copy-link-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const url = copyBtn.getAttribute('data-share-url') || window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          copyBtn.textContent = '已复制 ✓';
          copyBtn.classList.add('copied');
          setTimeout(() => {
            copyBtn.textContent = '复制链接';
            copyBtn.classList.remove('copied');
          }, 2000);
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyBtn.textContent = '已复制 ✓';
        copyBtn.classList.add('copied');
        setTimeout(() => {
          copyBtn.textContent = '复制链接';
          copyBtn.classList.remove('copied');
        }, 2000);
      }
    });
  }

  // ============================================================
  //  MOBILE NAV TOGGLE
  // ============================================================
  const toggle = document.getElementById('mobile-nav-toggle');
  const nav    = document.getElementById('mobile-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const active = nav.classList.toggle('active');
      toggle.setAttribute('aria-expanded', active);

      const bars = toggle.querySelectorAll('.toggle-bar');
      if (active) {
        bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        bars[1].style.opacity = '0';
        bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        bars[0].style.transform = 'none';
        bars[1].style.opacity = '1';
        bars[2].style.transform = 'none';
      }
    });

    nav.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        const bars = toggle.querySelectorAll('.toggle-bar');
        bars[0].style.transform = 'none';
        bars[1].style.opacity = '1';
        bars[2].style.transform = 'none';
      });
    });
  }
})();
