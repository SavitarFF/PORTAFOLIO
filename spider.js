/**
 * spider.js — Interactive Spider Web Canvas
 * A reactive web that responds to mouse movement,
 * repairs broken strands, and casts red glows.
 */

(function() {
  'use strict';

  const canvas = document.getElementById('webCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, mouse = { x: -9999, y: -9999 }, animId;
  let nodes = [], threads = [], sparks = [];

  /* ─── CONFIG ─── */
  const CFG = {
    nodeCount:      120,
    connectDist:    200,
    mouseRepel:     180,
    mouseRepelStr:  2.5,
    nodeSpeed:      0.35,
    threadColor:    'rgba(190, 190, 210, VAL)',
    nodeColor:      'rgba(220, 220, 240, VAL)',
    bgColor:        '#050507',
    glowRadius:     300,
    spiderCount:    3,   // mini spiders crawling the web
  };

  /* ─── RESIZE ─── */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', () => { resize(); buildWeb(); });
  resize();

  /* ─── NODE ─── */
  class Node {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.ox = this.x;
      this.oy = this.y;
      this.vx = (Math.random() - 0.5) * CFG.nodeSpeed;
      this.vy = (Math.random() - 0.5) * CFG.nodeSpeed;
      this.r  = Math.random() * 2 + 1;
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = (Math.random() * 0.5 + 0.3) * 0.04;
      this.anchored = Math.random() < 0.15; // 15% anchored nodes
    }
    update() {
      if (this.anchored) { this.pulse += this.pulseSpeed; return; }
      // Mouse repel
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < CFG.mouseRepel && d > 0) {
        const force = (CFG.mouseRepel - d) / CFG.mouseRepel;
        this.vx += (dx / d) * force * CFG.mouseRepelStr * 0.12;
        this.vy += (dy / d) * force * CFG.mouseRepelStr * 0.12;
      }
      // Return to origin (spring)
      const ox = this.ox - this.x, oy = this.oy - this.y;
      this.vx += ox * 0.008;
      this.vy += oy * 0.008;
      // Damping
      this.vx *= 0.92;
      this.vy *= 0.92;
      // Cap speed
      const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (spd > 4) { this.vx = (this.vx / spd) * 4; this.vy = (this.vy / spd) * 4; }
      this.x += this.vx;
      this.y += this.vy;
      // Boundary bounce
      if (this.x < 0 || this.x > W) { this.vx *= -1; this.ox = this.x; }
      if (this.y < 0 || this.y > H) { this.vy *= -1; this.oy = this.y; }
      this.pulse += this.pulseSpeed;
    }
    draw() {
      const opacity = (Math.sin(this.pulse) * 0.3 + 0.5) * 0.7;
      const radius  = this.r + Math.sin(this.pulse) * 0.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = CFG.nodeColor.replace('VAL', opacity.toFixed(2));
      ctx.fill();
      // Node glow
      if (opacity > 0.5) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 3, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius * 3);
        g.addColorStop(0, `rgba(200,200,220,${(opacity * 0.3).toFixed(2)})`);
        g.addColorStop(1, 'rgba(200,200,220,0)');
        ctx.fillStyle = g;
        ctx.fill();
      }
    }
  }

  /* ─── SPARK (web break effect) ─── */
  class Spark {
    constructor(x, y) {
      this.x  = x; this.y = y;
      this.vx = (Math.random() - 0.5) * 5;
      this.vy = (Math.random() - 0.5) * 5;
      this.life = 1;
      this.decay = Math.random() * 0.04 + 0.02;
      this.r = Math.random() * 2 + 1;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      this.vx *= 0.94; this.vy *= 0.94;
      this.life -= this.decay;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * this.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,200,220,${this.life.toFixed(2)})`;
      ctx.fill();
    }
    get dead() { return this.life <= 0; }
  }

  /* ─── MINI SPIDER ─── */
  class MiniSpider {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.targetIdx = Math.floor(Math.random() * nodes.length);
      this.speed = Math.random() * 0.8 + 0.4;
      this.opacity = Math.random() * 0.3 + 0.15;
      this.size = Math.random() * 2.5 + 1.5;
    }
    update() {
      if (!nodes[this.targetIdx]) { this.reset(); return; }
      const t  = nodes[this.targetIdx];
      const dx = t.x - this.x, dy = t.y - this.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 5) {
        // Pick a new connected node
        const candidates = [];
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const ex = n.x - t.x, ey = n.y - t.y;
          if (Math.sqrt(ex*ex+ey*ey) < CFG.connectDist && i !== this.targetIdx) {
            candidates.push(i);
          }
        }
        this.targetIdx = candidates.length ? candidates[Math.floor(Math.random()*candidates.length)] : Math.floor(Math.random()*nodes.length);
      } else {
        this.x += (dx / d) * this.speed;
        this.y += (dy / d) * this.speed;
      }
    }
    draw() {
      const s = this.size;
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle   = 'rgba(220,220,240,0.9)';
      // Body
      ctx.beginPath(); ctx.ellipse(this.x, this.y, s, s*1.3, 0, 0, Math.PI*2); ctx.fill();
      // Legs
      ctx.strokeStyle = 'rgba(180,180,200,0.8)'; ctx.lineWidth = 0.5;
      const legs = [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1],[-0.5,-1.3],[0.5,-1.3]];
      legs.forEach(([lx, ly]) => {
        ctx.beginPath();
        ctx.moveTo(this.x + lx*s*0.5, this.y + ly*s*0.5);
        ctx.lineTo(this.x + lx*s*2.5, this.y + ly*s*2.5);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  /* ─── WEB GEOMETRY ─── */
  function buildWeb() {
    nodes   = Array.from({ length: CFG.nodeCount }, () => new Node());
    sparks  = [];
    spiders = Array.from({ length: CFG.spiderCount }, () => new MiniSpider());
  }

  /* ─── DRAW THREAD ─── */
  function drawThread(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const d  = Math.sqrt(dx * dx + dy * dy);
    if (d > CFG.connectDist) return;

    const opacity = (1 - d / CFG.connectDist);
    const mDx = (a.x + b.x) / 2 - mouse.x;
    const mDy = (a.y + b.y) / 2 - mouse.y;
    const mD  = Math.sqrt(mDx*mDx + mDy*mDy);
    const highlight = mD < 200 ? (1 - mD / 200) * 0.6 : 0;
    const finalOp   = (opacity * 0.35 + highlight).toFixed(3);

    // Draw thread with subtle curve (catenary effect)
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2 + Math.min(d * 0.05, 12);

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.strokeStyle = CFG.threadColor.replace('VAL', finalOp);
    ctx.lineWidth   = opacity * 0.8 + 0.2;
    ctx.stroke();

    // Glow thread if near mouse
    if (highlight > 0.2) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      ctx.strokeStyle = `rgba(230,230,255,${(highlight * 0.5).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  /* ─── MOUSE GLOW AREA ─── */
  function drawMouseGlow() {
    if (mouse.x < 0) return;
    const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, CFG.glowRadius);
    g.addColorStop(0,   'rgba(190,190,215,0.05)');
    g.addColorStop(0.5, 'rgba(190,190,215,0.015)');
    g.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* ─── DRAW HEX OVERLAY (subtle) ─── */
  function drawHexGrid() {
    const sz = 80, cols = Math.ceil(W / sz) + 1, rows = Math.ceil(H / sz) + 1;
    ctx.strokeStyle = 'rgba(160,160,190,0.025)';
    ctx.lineWidth   = 0.5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * sz * 0.866 + (r % 2) * sz * 0.433;
        const y = r * sz * 0.75;
        hexPath(x, y, sz * 0.45);
        ctx.stroke();
      }
    }
  }
  function hexPath(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i - Math.PI / 6;
      i === 0 ? ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a))
              : ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    ctx.closePath();
  }

  /* ─── MAIN LOOP ─── */
  let spiders = [];
  let frame   = 0;

  function animate() {
    animId = requestAnimationFrame(animate);
    frame++;

    ctx.clearRect(0, 0, W, H);
    drawHexGrid();
    drawMouseGlow();

    // Update & draw threads
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        drawThread(nodes[i], nodes[j]);
      }
    }

    // Update & draw nodes
    nodes.forEach(n => { n.update(); n.draw(); });

    // Update & draw mini spiders
    spiders.forEach(s => { s.update(); s.draw(); });

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].update();
      sparks[i].draw();
      if (sparks[i].dead) sparks.splice(i, 1);
    }

    // Occasionally emit spark near mouse
    if (frame % 8 === 0 && mouse.x > 0 && mouse.x < W) {
      const near = nodes.find(n => {
        const dx = n.x - mouse.x, dy = n.y - mouse.y;
        return Math.sqrt(dx*dx+dy*dy) < CFG.mouseRepel * 0.6;
      });
      if (near && Math.random() < 0.2) {
        sparks.push(new Spark(near.x, near.y));
      }
    }
  }

  /* ─── MOUSE EVENTS ─── */
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    // Emit sparks on fast movement
    if (Math.random() < 0.05) {
      sparks.push(new Spark(e.clientX + (Math.random()-0.5)*20, e.clientY + (Math.random()-0.5)*20));
    }
  });
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  /* ─── CLICK RIPPLE ─── */
  window.addEventListener('click', e => {
    for (let i = 0; i < 12; i++) {
      sparks.push(new Spark(e.clientX, e.clientY));
    }
  });

  /* ─── START ─── */
  buildWeb();
  animate();

})();
