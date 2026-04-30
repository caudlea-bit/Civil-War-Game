// ─── GameState ────────────────────────────────────────────────────────────────
class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.phase = "title";       // title | setup | store | trail | hunt | river | landmark | gameover
    this.date = { month: 3, day: 1, year: 1848 };
    this.milesTraveled = 0;
    this.totalMiles = 2170;
    this.party = [];
    this.occupation = null;
    this.resources = { food: 0, ammo: 0, clothing: 0, wheel: 0, axle: 0, tongue: 0, money: 0 };
    this.pace = "steady";
    this.rations = "filling";
    this.weather = "Clear";
    this.nextLandmarkIndex = 1;
    this.currentLandmark = null;
    this.pendingRiver = null;
    this.messages = [];
    this.travelLog = [];          // last travel period results
    this.gameOverReason = null;
    this.daysOnTrail = 0;
  }

  // ── Setup ──────────────────────────────────────────────────────────────────
  startGame(data) {
    const occ = OCCUPATIONS[data.occupation];
    this.occupation = data.occupation;
    this.resources.money = occ.startingMoney;
    this.date.month = data.startMonth;
    this.party = [
      data.leader,
      data.member2,
      data.member3,
      data.member4,
      data.member5,
    ].map(name => ({ name, health: 5, illness: null, dead: false }));
    this.phase = "store";
  }

  // ── Store ──────────────────────────────────────────────────────────────────
  buySupplies(cart) {
    for (const [id, qty] of Object.entries(cart)) {
      const item = STORE_ITEMS.find(i => i.id === id);
      const mult = this.currentLandmark ? item.fortMultiplier : 1.0;
      const cost = item.price * mult * qty;
      this.resources.money -= cost;
      this.resources[id] = (this.resources[id] || 0) + qty;
    }
    if (!this.currentLandmark) {
      this.addMessage("You depart Independence, Missouri. Good luck!");
    }
    this.phase = "trail";
    this.currentLandmark = null;
  }

  // ── Computed helpers ───────────────────────────────────────────────────────
  living() { return this.party.filter(p => !p.dead); }

  healthLabel(h) {
    if (h <= 0) return "Dead";
    if (h < 1)  return "Very Sick";
    if (h < 2)  return "Poor";
    if (h < 3)  return "Fair";
    if (h < 4)  return "Good";
    return "Excellent";
  }

  healthClass(h) {
    if (h <= 0) return "dead";
    if (h < 1)  return "very-sick";
    if (h < 2)  return "poor";
    if (h < 3)  return "fair";
    return "good";
  }

  getNextLandmark() {
    return LANDMARKS[this.nextLandmarkIndex] || null;
  }

  milesUntilNext() {
    const next = this.getNextLandmark();
    return next ? Math.max(0, next.miles - this.milesTraveled) : 0;
  }

  progressPct() {
    return Math.min(100, (this.milesTraveled / this.totalMiles) * 100);
  }

  dateString() {
    return `${MONTHS[this.date.month - 1]} ${this.date.day}, ${this.date.year}`;
  }

  // ── Travel ─────────────────────────────────────────────────────────────────
  travel(days = 7) {
    const log = [];
    for (let d = 0; d < days; d++) {
      const result = this._advanceDay();
      log.push(result);
      if (this.phase !== "trail") break;
      if (result.stopWorthy) break;
    }
    this.travelLog = log;
    return log;
  }

  _advanceDay() {
    this.daysOnTrail++;
    this._advanceDate(1);
    this._updateWeather();

    const pace = PACE_SETTINGS[this.pace];
    const wx = WEATHER_TYPES.find(w => w.name === this.weather);
    const milesDay = Math.max(1, Math.floor(pace.milesPerDay * (wx ? wx.modifier : 1)));
    this.milesTraveled = Math.min(this.totalMiles, this.milesTraveled + milesDay);

    const messages = [];
    let stopWorthy = false;

    // Consume food
    const ration = RATION_SETTINGS[this.rations];
    const alive = this.living();
    const foodNeeded = ration.lbsPerPersonDay * alive.length;
    if (this.resources.food >= foodNeeded) {
      this.resources.food = Math.max(0, this.resources.food - foodNeeded);
    } else {
      this.resources.food = 0;
      messages.push("You are out of food! The party is starving.");
      for (const p of alive) p.health = Math.max(0, p.health - 0.8);
      stopWorthy = true;
    }

    // Ration health effect
    for (const p of alive) {
      p.health = clamp(p.health + ration.healthDelta, 0, 5);
    }

    // Pace health effect
    if (pace.healthDelta !== 0) {
      for (const p of alive) {
        if (Math.random() < 0.25) {
          p.health = clamp(p.health + pace.healthDelta, 0, 5);
        }
      }
    }

    // Cold weather / clothing check (Oct–Mar)
    const coldMonths = [10, 11, 12, 1, 2, 3];
    if (coldMonths.includes(this.date.month)) {
      const setsAvailable = this.resources.clothing;
      const setsNeeded = alive.length;
      if (setsAvailable < setsNeeded) {
        messages.push("The cold weather is bitter — not everyone has warm clothing.");
        for (const p of alive) {
          if (Math.random() < 0.3) p.health = clamp(p.health - 0.5, 0, 5);
        }
      }
    }

    // Random event
    const event = this._pickEvent();
    if (event) {
      const evResult = this._applyEvent(event);
      messages.push(...evResult.messages);
      if (evResult.stopWorthy) stopWorthy = true;
    }

    // Deaths
    const deaths = this._checkDeaths();
    for (const d of deaths) {
      messages.push(`${d.name} has died. The party mourns their loss.`);
      stopWorthy = true;
    }

    // Reached a landmark?
    const landmark = this._checkLandmark();
    if (landmark) {
      stopWorthy = true;
    }

    // Check game-over conditions
    if (this.milesTraveled >= this.totalMiles) {
      this.phase = "gameover";
      this.gameOverReason = "success";
      stopWorthy = true;
    } else if (this.living().length === 0) {
      this.phase = "gameover";
      this.gameOverReason = "all_dead";
      stopWorthy = true;
    } else if (this._isWinterStranded()) {
      this.phase = "gameover";
      this.gameOverReason = "stranded";
      stopWorthy = true;
    }

    return {
      date: this.dateString(),
      weather: this.weather,
      miles: milesDay,
      messages,
      deaths,
      stopWorthy,
    };
  }

  _advanceDate(days) {
    const dim = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    this.date.day += days;
    while (this.date.day > dim[this.date.month]) {
      this.date.day -= dim[this.date.month];
      this.date.month++;
      if (this.date.month > 12) { this.date.month = 1; this.date.year++; }
    }
  }

  _updateWeather() {
    const weights = WEATHER_TABLE[this.date.month];
    const r = Math.random();
    let cum = 0;
    for (let i = 0; i < weights.length; i++) {
      cum += weights[i];
      if (r < cum) { this.weather = WEATHER_TYPES[i].name; return; }
    }
    this.weather = "Clear";
  }

  _pickEvent() {
    for (const ev of RANDOM_EVENTS) {
      if (Math.random() < ev.chance) return ev;
    }
    return null;
  }

  _applyEvent(ev) {
    const messages = [];
    let stopWorthy = false;
    const alive = this.living();
    if (alive.length === 0) return { messages, stopWorthy };

    const victim = alive[Math.floor(Math.random() * alive.length)];
    const msg = ev.msg.replace("{name}", victim.name);
    messages.push(msg);

    const eff = ev.effect;
    switch (eff.type) {
      case "health":
        if (eff.who === "all") {
          for (const p of alive) p.health = clamp(p.health + eff.amount, 0, 5);
        } else {
          victim.health = clamp(victim.health + eff.amount, 0, 5);
          if (eff.amount <= -3) stopWorthy = true;
        }
        break;
      case "food":
        this.resources.food = Math.max(0, this.resources.food + eff.amount);
        break;
      case "ammo":
        this.resources.ammo = Math.max(0, this.resources.ammo + eff.amount);
        break;
      case "clothing":
        this.resources.clothing = Math.max(0, this.resources.clothing + eff.amount);
        break;
      case "miles":
        this.milesTraveled = Math.max(0, this.milesTraveled + eff.amount);
        break;
      case "days":
        this._advanceDate(eff.amount);
        this.daysOnTrail += eff.amount;
        break;
      case "wagon":
        this._handleWagonBreak(eff.part, messages);
        stopWorthy = true;
        break;
      case "multi":
        if (eff.health !== undefined) {
          victim.health = clamp(victim.health + eff.health, 0, 5);
          if (eff.health <= -3) stopWorthy = true;
        }
        if (eff.food   !== undefined) this.resources.food  = Math.max(0, this.resources.food  + eff.food);
        if (eff.ammo   !== undefined) this.resources.ammo  = Math.max(0, this.resources.ammo  + eff.ammo);
        if (eff.miles  !== undefined) this.milesTraveled   = Math.max(0, this.milesTraveled   + eff.miles);
        break;
    }

    return { messages, stopWorthy };
  }

  _handleWagonBreak(part, messages) {
    if (this.resources[part] > 0) {
      this.resources[part]--;
      messages.push(`You replaced it using a spare ${part}. (${this.resources[part]} remaining)`);
    } else {
      messages.push(`You have no spare ${part}! The party loses 3 days making repairs.`);
      this._advanceDate(3);
      this.daysOnTrail += 3;
    }
  }

  _checkDeaths() {
    const deaths = [];
    for (const p of this.party) {
      if (!p.dead && p.health <= 0) {
        p.dead = true;
        deaths.push(p);
      }
    }
    return deaths;
  }

  _checkLandmark() {
    if (this.nextLandmarkIndex >= LANDMARKS.length) return null;
    const next = LANDMARKS[this.nextLandmarkIndex];
    if (this.milesTraveled >= next.miles) {
      this.nextLandmarkIndex++;
      this.currentLandmark = next;
      if (next.type === "river") {
        this.pendingRiver = next;
        this.phase = "river";
      } else if (next.type === "end") {
        this.phase = "gameover";
        this.gameOverReason = "success";
      } else {
        this.phase = "landmark";
      }
      return next;
    }
    return null;
  }

  _isWinterStranded() {
    const winterStart = this.date.month === 11 && this.date.day >= 1;
    const isWinter = this.date.month === 11 || this.date.month === 12;
    if (!isWinter) return false;
    const pctDone = this.milesTraveled / this.totalMiles;
    return pctDone < 0.80 && this.daysOnTrail > 180;
  }

  // ── Hunt ───────────────────────────────────────────────────────────────────
  startHunt() {
    if (this.resources.ammo < 5) return false;
    this.phase = "hunt";
    return true;
  }

  resolveHunt(shots, hits, foodList) {
    this.resources.ammo = Math.max(0, this.resources.ammo - shots);
    const farmerBonus = this.occupation === "farmer" ? 1.4 : 1.0;
    let food = Math.floor(foodList.reduce((a, b) => a + b, 0) * farmerBonus);
    food = Math.min(food, 2000 - this.resources.food);
    this.resources.food = Math.min(2000, this.resources.food + food);
    this.phase = "trail";
    return food;
  }

  // ── River Crossing ─────────────────────────────────────────────────────────
  crossRiver(method) {
    const messages = [];
    const river = this.pendingRiver;
    const alive = this.living();

    switch (method) {
      case "ford": {
        const roll = Math.random();
        if (roll < 0.25) {
          messages.push(`The current swept through the wagon! You lost supplies crossing ${river.riverName || "the river"}.`);
          this.resources.food  = Math.max(0, this.resources.food  - 80);
          this.resources.ammo  = Math.max(0, this.resources.ammo  - 10);
          this.resources.clothing = Math.max(0, this.resources.clothing - 1);
          if (alive.length > 0) {
            const v = alive[Math.floor(Math.random() * alive.length)];
            v.health = clamp(v.health - 2, 0, 5);
            messages.push(`${v.name} nearly drowned in the crossing.`);
          }
        } else if (roll < 0.50) {
          messages.push(`The ford was tricky but you crossed safely. Some supplies got wet.`);
          this.resources.food = Math.max(0, this.resources.food - 20);
        } else {
          messages.push(`You forded the river without any trouble.`);
        }
        break;
      }
      case "caulk": {
        const roll = Math.random();
        if (roll < 0.20) {
          messages.push("The wagon took on water! Some supplies were ruined.");
          this.resources.food     = Math.max(0, this.resources.food - 40);
          this.resources.clothing = Math.max(0, this.resources.clothing - 1);
        } else {
          messages.push("You caulked the wagon and floated safely across.");
        }
        break;
      }
      case "ferry": {
        const cost = 5;
        if (this.resources.money >= cost) {
          this.resources.money -= cost;
          messages.push(`You paid $${cost} for the ferry and crossed safely.`);
        } else {
          messages.push("You cannot afford the ferry! You must ford the river instead.");
          this.resources.food = Math.max(0, this.resources.food - 30);
        }
        break;
      }
      case "wait": {
        this._advanceDate(4);
        this.daysOnTrail += 4;
        messages.push("You waited 4 days for the water level to drop, then crossed safely.");
        break;
      }
    }

    this.pendingRiver = null;
    this.phase = "trail";
    return messages;
  }

  // ── Rest ───────────────────────────────────────────────────────────────────
  rest(days) {
    const alive = this.living();
    for (let d = 0; d < days; d++) {
      this._advanceDate(1);
      this.daysOnTrail++;
      for (const p of alive) p.health = clamp(p.health + 0.4, 0, 5);
      const ration = RATION_SETTINGS[this.rations];
      this.resources.food = Math.max(0, this.resources.food - ration.lbsPerPersonDay * alive.length);
    }
    this.phase = "trail";
  }

  // ── Message log ────────────────────────────────────────────────────────────
  addMessage(text) {
    this.messages.unshift({ text, date: this.dateString() });
    if (this.messages.length > 60) this.messages.pop();
  }

  // ── Scoring ────────────────────────────────────────────────────────────────
  calcScore() {
    if (this.gameOverReason !== "success") return 0;
    const alive = this.living().length;
    const daysBonus = Math.max(0, 200 - this.daysOnTrail) * 10;
    const moneyBonus = Math.floor(this.resources.money * 0.5);
    const foodBonus  = Math.floor(this.resources.food  * 0.05);
    const partyBonus = alive * 100;
    return daysBonus + moneyBonus + foodBonus + partyBonus;
  }
}

// ─── Utility ──────────────────────────────────────────────────────────────────
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}
