// ─── Hunting Mini-Game ────────────────────────────────────────────────────────
// Canvas-based shooting game. Animals move left-to-right across the screen.
// Player clicks/taps to shoot. 30-second timer, max 20 shots.

class HuntingGame {
  constructor(canvas, onEnd) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext("2d");
    this.onEnd  = onEnd;   // callback(shots, hits, foodList)

    this.W = canvas.width;
    this.H = canvas.height;

    this.animals  = [];
    this.shots    = 0;
    this.maxShots = 20;
    this.hits     = 0;
    this.foodList = [];
    this.timeLeft = 30;
    this.running  = false;

    this._tick      = this._tick.bind(this);
    this._onClick   = this._onClick.bind(this);
    this._lastTime  = null;
    this._elapsed   = 0;
    this._spawnAccum = 0;
  }

  start() {
    this.running = true;
    this.canvas.addEventListener("click", this._onClick);
    this._spawnAnimal();
    this._rafId = requestAnimationFrame(this._tick);
  }

  _tick(ts) {
    if (!this.running) return;
    if (this._lastTime === null) this._lastTime = ts;
    const dt = (ts - this._lastTime) / 1000;
    this._lastTime = ts;

    this._elapsed    += dt;
    this._spawnAccum += dt;
    this.timeLeft     = Math.max(0, 30 - this._elapsed);

    // Spawn a new animal roughly every 3-5 seconds
    if (this._spawnAccum >= 3 + Math.random() * 2) {
      this._spawnAccum = 0;
      if (this.animals.length < 4) this._spawnAnimal();
    }

    // Move animals
    for (const a of this.animals) {
      a.x += a.vx * dt;
      a.opacity = Math.min(1, a.opacity + dt * 2);
      if (a.hit) {
        a.hitTimer -= dt;
      }
    }

    // Remove animals that left screen or finished hit animation
    this.animals = this.animals.filter(a => {
      if (a.hit && a.hitTimer <= 0) return false;
      return a.x < this.W + 80;
    });

    this._draw();

    if (this.timeLeft <= 0 || this.shots >= this.maxShots) {
      this._end();
      return;
    }
    this._rafId = requestAnimationFrame(this._tick);
  }

  _spawnAnimal() {
    const proto = HUNT_ANIMALS[Math.floor(Math.random() * HUNT_ANIMALS.length)];
    const y = 60 + Math.random() * (this.H - 120);
    this.animals.push({
      ...proto,
      x: -60,
      y,
      vx: (proto.speed * 50) + Math.random() * 20,
      opacity: 0,
      hit: false,
      hitTimer: 0,
      scale: proto.size,
    });
  }

  _draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    // Sky
    const grad = ctx.createLinearGradient(0, 0, 0, this.H * 0.6);
    grad.addColorStop(0, "#87CEEB");
    grad.addColorStop(1, "#c8e6f5");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.W, this.H * 0.6);

    // Ground
    const groundGrad = ctx.createLinearGradient(0, this.H * 0.6, 0, this.H);
    groundGrad.addColorStop(0, "#8B7355");
    groundGrad.addColorStop(1, "#6B5635");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, this.H * 0.6, this.W, this.H * 0.4);

    // Grass line
    ctx.fillStyle = "#5a8a3a";
    ctx.fillRect(0, this.H * 0.6 - 8, this.W, 16);

    // Mountains in background
    ctx.fillStyle = "#9aaa8a";
    for (let i = 0; i < 5; i++) {
      const bx = (i * this.W) / 4;
      const bh = 60 + i * 20;
      ctx.beginPath();
      ctx.moveTo(bx - 60, this.H * 0.6);
      ctx.lineTo(bx,      this.H * 0.6 - bh);
      ctx.lineTo(bx + 60, this.H * 0.6);
      ctx.fill();
    }

    // Animals
    for (const a of this.animals) {
      ctx.globalAlpha = a.opacity;
      const fontSize = Math.floor(36 * a.scale);
      ctx.font = `${fontSize}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (a.hit) {
        ctx.globalAlpha = a.hitTimer / 0.6;
        ctx.fillStyle = "#ff4444";
        ctx.font = `bold ${fontSize + 4}px serif`;
        ctx.fillText("✕", a.x, a.y);
      } else {
        ctx.fillText(a.emoji, a.x, a.y);
        // Crosshair hint on hover would be done via mousemove, keep simple
      }
      ctx.globalAlpha = 1;
    }

    // HUD
    ctx.globalAlpha = 1;

    // Time bar background
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(10, 10, 200, 18);
    // Time bar fill
    const timePct = this.timeLeft / 30;
    ctx.fillStyle = timePct > 0.4 ? "#4caf50" : timePct > 0.2 ? "#ff9800" : "#f44336";
    ctx.fillRect(10, 10, 200 * timePct, 18);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 200, 18);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px 'Courier Prime', monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`Time: ${Math.ceil(this.timeLeft)}s`, 16, 12);

    // Shots remaining
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(this.W - 130, 10, 120, 18);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "right";
    ctx.fillText(`Shots: ${this.maxShots - this.shots}`, this.W - 14, 12);

    // Crosshair cursor indicator
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.textAlign = "center";
    ctx.font = "11px sans-serif";
    ctx.fillText("CLICK TO SHOOT", this.W / 2, 14);
  }

  _onClick(e) {
    if (!this.running) return;
    if (this.shots >= this.maxShots) return;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.W / rect.width;
    const scaleY = this.H / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top)  * scaleY;

    this.shots++;

    // Check if we hit any animal (hitbox = font size area)
    let gotOne = false;
    for (const a of this.animals) {
      if (a.hit) continue;
      const hitR = 26 * a.scale;
      if (Math.abs(cx - a.x) < hitR && Math.abs(cy - a.y) < hitR) {
        a.hit = true;
        a.hitTimer = 0.6;
        this.hits++;
        this.foodList.push(a.food);
        gotOne = true;
        break;
      }
    }

    // Muzzle flash effect (could add particle here)
    if (this.shots >= this.maxShots) {
      setTimeout(() => this._end(), 400);
    }
  }

  _end() {
    this.running = false;
    cancelAnimationFrame(this._rafId);
    this.canvas.removeEventListener("click", this._onClick);
    this.onEnd(this.shots, this.hits, this.foodList);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this._rafId);
    this.canvas.removeEventListener("click", this._onClick);
  }
}
