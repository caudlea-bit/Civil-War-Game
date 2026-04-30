// ─── UI Controller ────────────────────────────────────────────────────────────
class UI {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById("app");
    this.huntingGame = null;
  }

  render() {
    switch (this.game.phase) {
      case "title":    this._renderTitle();    break;
      case "setup":    this._renderSetup();    break;
      case "store":    this._renderStore();    break;
      case "trail":    this._renderTrail();    break;
      case "hunt":     this._renderHunt();     break;
      case "river":    this._renderRiver();    break;
      case "landmark": this._renderLandmark(); break;
      case "gameover": this._renderGameOver(); break;
    }
  }

  // ── Title Screen ──────────────────────────────────────────────────────────
  _renderTitle() {
    this.root.innerHTML = `
      <div class="screen title-screen">
        <div class="title-art">
          <div class="wagon-scene">🌄</div>
        </div>
        <h1 class="game-title">THE OREGON TRAIL</h1>
        <p class="subtitle">The year is 1848. Can you make it to Oregon City?</p>
        <div class="title-menu">
          <button class="btn btn-primary" id="btn-new-game">Begin Your Journey</button>
          <button class="btn btn-secondary" id="btn-how-to-play">How To Play</button>
        </div>
        <div id="how-to-play" class="how-to-play hidden">
          <h3>How To Play</h3>
          <ul>
            <li>Choose your occupation and name your party of five.</li>
            <li>Buy supplies in Independence, Missouri before departing.</li>
            <li>Travel 2,170 miles west to Oregon City.</li>
            <li>Manage food, ammunition, clothing, and wagon parts.</li>
            <li>Set your <strong>pace</strong> (speed) and <strong>rations</strong> (food per day).</li>
            <li>Hunt for food, rest to heal, and buy supplies at forts.</li>
            <li>Survive illness, injuries, harsh weather, and river crossings.</li>
            <li>Reach Oregon before winter traps you in the mountains!</li>
          </ul>
        </div>
        <footer class="title-footer">Independence, Missouri → Oregon City &nbsp;|&nbsp; 2,170 miles</footer>
      </div>`;

    document.getElementById("btn-new-game").onclick = () => {
      this.game.reset();
      this.game.phase = "setup";
      this.render();
    };
    document.getElementById("btn-how-to-play").onclick = () => {
      document.getElementById("how-to-play").classList.toggle("hidden");
    };
  }

  // ── Setup Screen ──────────────────────────────────────────────────────────
  _renderSetup() {
    const monthOptions = [3,4,5,6,7].map(m =>
      `<option value="${m}" ${m===3?"selected":""}>${MONTHS[m-1]}</option>`).join("");

    const occOptions = Object.entries(OCCUPATIONS).map(([id, occ]) => `
      <label class="occ-option">
        <input type="radio" name="occupation" value="${id}" ${id==="carpenter"?"checked":""}>
        <div class="occ-card">
          <strong>${occ.name}</strong>
          <p>${occ.description}</p>
          <span class="occ-money">Starting money: $${occ.startingMoney.toLocaleString()}</span>
        </div>
      </label>`).join("");

    this.root.innerHTML = `
      <div class="screen setup-screen">
        <h2>Outfit Your Wagon</h2>

        <section class="setup-section">
          <h3>Choose Your Occupation</h3>
          <div class="occ-grid">${occOptions}</div>
        </section>

        <section class="setup-section">
          <h3>Name Your Party</h3>
          <div class="name-grid">
            <div class="name-field">
              <label>Your Name (Leader)</label>
              <input type="text" id="name-0" placeholder="e.g. John Smith" maxlength="20" value="John Smith">
            </div>
            <div class="name-field">
              <label>Party Member 2</label>
              <input type="text" id="name-1" placeholder="e.g. Mary Smith" maxlength="20" value="Mary Smith">
            </div>
            <div class="name-field">
              <label>Party Member 3</label>
              <input type="text" id="name-2" placeholder="e.g. Tom Smith" maxlength="20" value="Tom Smith">
            </div>
            <div class="name-field">
              <label>Party Member 4</label>
              <input type="text" id="name-3" placeholder="e.g. Sarah Smith" maxlength="20" value="Sarah Smith">
            </div>
            <div class="name-field">
              <label>Party Member 5</label>
              <input type="text" id="name-4" placeholder="e.g. Billy Smith" maxlength="20" value="Billy Smith">
            </div>
          </div>
        </section>

        <section class="setup-section">
          <h3>Choose Departure Month</h3>
          <p class="tip">Leaving too early risks harsh spring weather. Leaving too late risks winter in the mountains.</p>
          <select id="start-month" class="month-select">${monthOptions}</select>
        </section>

        <div class="setup-actions">
          <button class="btn btn-secondary" id="btn-back-title">← Back</button>
          <button class="btn btn-primary" id="btn-to-store">Head to the Store →</button>
        </div>
        <div id="setup-error" class="error-msg hidden"></div>
      </div>`;

    document.getElementById("btn-back-title").onclick = () => {
      this.game.phase = "title";
      this.render();
    };
    document.getElementById("btn-to-store").onclick = () => {
      const names = [0,1,2,3,4].map(i => document.getElementById(`name-${i}`).value.trim());
      const err = document.getElementById("setup-error");
      if (names.some(n => !n)) {
        err.textContent = "All party members must have names.";
        err.classList.remove("hidden");
        return;
      }
      const occ = document.querySelector('input[name="occupation"]:checked').value;
      this.game.startGame({
        occupation: occ,
        startMonth: parseInt(document.getElementById("start-month").value),
        leader: names[0], member2: names[1], member3: names[2],
        member4: names[3], member5: names[4],
      });
      this.render();
    };
  }

  // ── Store Screen ──────────────────────────────────────────────────────────
  _renderStore() {
    const g = this.game;
    const isFort = !!g.currentLandmark;
    const title  = isFort ? `${g.currentLandmark.name} — Trading Post` : "Independence, Missouri — General Store";
    const note   = isFort ? "(Fort prices are higher than Independence)" : "Buy what you need for the long journey ahead.";

    const rows = STORE_ITEMS.map(item => {
      const mult  = isFort ? item.fortMultiplier : 1.0;
      const price = (item.price * mult).toFixed(2);
      const cur   = g.resources[item.id] || 0;
      return `
        <tr class="store-row">
          <td class="item-name">${item.name}</td>
          <td class="item-unit">${item.unit}</td>
          <td class="item-price">$${price} each</td>
          <td class="item-have">Have: ${cur}</td>
          <td class="item-qty">
            <input type="number" class="qty-input" id="qty-${item.id}"
                   min="0" max="9999" value="0" data-price="${price}">
          </td>
        </tr>`;
    }).join("");

    this.root.innerHTML = `
      <div class="screen store-screen">
        <h2>${title}</h2>
        <p class="store-note">${note}</p>

        <div class="store-layout">
          <table class="store-table">
            <thead>
              <tr>
                <th>Item</th><th>Unit</th><th>Price</th><th>On Hand</th><th>Buy Qty</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>

          <div class="store-summary">
            <div class="money-display">
              <span>Cash Available</span>
              <strong id="cash-display">$${g.resources.money.toFixed(2)}</strong>
            </div>
            <div class="money-display">
              <span>Cart Total</span>
              <strong id="total-display">$0.00</strong>
            </div>
            <div class="money-display remaining">
              <span>Remaining</span>
              <strong id="remain-display">$${g.resources.money.toFixed(2)}</strong>
            </div>
            <div id="store-error" class="error-msg hidden">Not enough money!</div>
            <button class="btn btn-primary" id="btn-buy">
              ${isFort ? "Buy & Continue Trail →" : "Buy Supplies & Depart →"}
            </button>
            <button class="btn btn-secondary" id="btn-skip-store">
              ${isFort ? "Leave Without Buying" : "Depart With Current Supplies"}
            </button>
          </div>
        </div>
      </div>`;

    // Live total calculation
    const inputs = document.querySelectorAll(".qty-input");
    const updateTotal = () => {
      let total = 0;
      inputs.forEach(inp => {
        total += parseFloat(inp.dataset.price) * (parseInt(inp.value) || 0);
      });
      document.getElementById("total-display").textContent = `$${total.toFixed(2)}`;
      const rem = g.resources.money - total;
      const remEl = document.getElementById("remain-display");
      remEl.textContent = `$${rem.toFixed(2)}`;
      remEl.style.color = rem < 0 ? "#c0392b" : "";
    };
    inputs.forEach(inp => inp.addEventListener("input", updateTotal));

    const buy = (skip) => {
      if (skip) { g.buySupplies({}); this.render(); return; }
      const cart = {};
      let total = 0;
      inputs.forEach(inp => {
        const qty = parseInt(inp.value) || 0;
        if (qty > 0) {
          cart[inp.id.replace("qty-", "")] = qty;
          total += parseFloat(inp.dataset.price) * qty;
        }
      });
      if (total > g.resources.money) {
        document.getElementById("store-error").classList.remove("hidden");
        return;
      }
      g.buySupplies(cart);
      this.render();
    };
    document.getElementById("btn-buy").onclick       = () => buy(false);
    document.getElementById("btn-skip-store").onclick = () => buy(true);
  }

  // ── Trail Screen ──────────────────────────────────────────────────────────
  _renderTrail() {
    const g = this.game;
    const next = g.getNextLandmark();
    const milesLeft = g.milesUntilNext();
    const pct = g.progressPct();

    // Build party status
    const partyHTML = g.party.map(p => `
      <div class="party-member ${g.healthClass(p.health)} ${p.dead ? "dead" : ""}">
        <span class="member-name">${p.name}</span>
        <span class="member-health">${g.healthLabel(p.health)}</span>
        <div class="health-bar">
          <div class="health-fill" style="width:${Math.max(0,p.health/5*100)}%"></div>
        </div>
      </div>`).join("");

    // Build resource list
    const res = g.resources;
    const resHTML = `
      <div class="resource-row"><span>🌽 Food</span><strong>${Math.floor(res.food)} lbs</strong></div>
      <div class="resource-row"><span>🎯 Ammunition</span><strong>${res.ammo} boxes</strong></div>
      <div class="resource-row"><span>🧥 Clothing</span><strong>${res.clothing} sets</strong></div>
      <div class="resource-row"><span>🔧 Spare Wheels</span><strong>${res.wheel}</strong></div>
      <div class="resource-row"><span>⚙️ Spare Axles</span><strong>${res.axle}</strong></div>
      <div class="resource-row"><span>🪵 Spare Tongues</span><strong>${res.tongue}</strong></div>
      <div class="resource-row"><span>💵 Money</span><strong>$${res.money.toFixed(2)}</strong></div>`;

    // Progress bar with landmark markers
    const markerHTML = LANDMARKS.slice(1).map(lm => {
      const lmpct = (lm.miles / g.totalMiles) * 100;
      const passed = g.milesTraveled >= lm.miles;
      return `<div class="trail-marker ${passed?"passed":""}" style="left:${lmpct}%" title="${lm.name}">▲</div>`;
    }).join("");

    // Event log (last travel period)
    let logHTML = "";
    if (g.travelLog && g.travelLog.length) {
      const msgs = g.travelLog.flatMap(d => d.messages.map(m => `<li>${d.date} — ${m}</li>`));
      logHTML = msgs.length ? `<ul class="event-log">${msgs.join("")}</ul>` : "";
    }

    // Pace & ration controls
    const paceOpts  = Object.entries(PACE_SETTINGS).map(([k,v]) =>
      `<option value="${k}" ${g.pace===k?"selected":""}>${v.name} (${v.milesPerDay} mi/day)</option>`).join("");
    const rationOpts = Object.entries(RATION_SETTINGS).map(([k,v]) =>
      `<option value="${k}" ${g.rations===k?"selected":""}>${v.name} (${v.lbsPerPersonDay} lbs/person/day)</option>`).join("");

    const wx = WEATHER_TYPES.find(w => w.name === g.weather) || WEATHER_TYPES[0];

    this.root.innerHTML = `
      <div class="screen trail-screen">

        <header class="trail-header">
          <div class="header-cell">
            <span class="header-label">Date</span>
            <span class="header-value">${g.dateString()}</span>
          </div>
          <div class="header-cell">
            <span class="header-label">Weather</span>
            <span class="header-value">${wx.icon} ${g.weather}</span>
          </div>
          <div class="header-cell">
            <span class="header-label">Miles Traveled</span>
            <span class="header-value">${Math.floor(g.milesTraveled).toLocaleString()} / ${g.totalMiles.toLocaleString()}</span>
          </div>
          <div class="header-cell">
            <span class="header-label">Next Stop</span>
            <span class="header-value">${next ? `${next.name} (${Math.floor(milesLeft)} mi)` : "Oregon City!"}</span>
          </div>
        </header>

        <div class="trail-progress-wrap">
          <div class="trail-bar">
            <div class="trail-fill" style="width:${pct}%"></div>
            <div class="wagon-icon" style="left:calc(${pct}% - 16px)">🐂</div>
            ${markerHTML}
          </div>
          <div class="trail-labels">
            <span>Independence, MO</span>
            <span>${pct.toFixed(1)}% complete</span>
            <span>Oregon City</span>
          </div>
        </div>

        <div class="trail-body">
          <aside class="trail-sidebar left-sidebar">
            <h3>Your Party</h3>
            ${partyHTML}
          </aside>

          <main class="trail-main">
            <div class="controls-section">
              <div class="control-row">
                <label>Travel Pace</label>
                <select id="sel-pace">${paceOpts}</select>
              </div>
              <div class="control-row">
                <label>Daily Rations</label>
                <select id="sel-rations">${rationOpts}</select>
              </div>
            </div>

            <div class="action-buttons">
              <button class="btn btn-primary large" id="btn-travel">Continue on Trail →</button>
              <button class="btn btn-action" id="btn-hunt">🎯 Hunt for Food</button>
              <button class="btn btn-action" id="btn-rest">🛏 Rest (3 days)</button>
            </div>

            ${logHTML ? `<div class="log-section"><h4>Trail Log</h4>${logHTML}</div>` : ""}
          </main>

          <aside class="trail-sidebar right-sidebar">
            <h3>Supplies</h3>
            ${resHTML}
          </aside>
        </div>
      </div>`;

    document.getElementById("sel-pace").onchange = e => { g.pace = e.target.value; };
    document.getElementById("sel-rations").onchange = e => { g.rations = e.target.value; };

    document.getElementById("btn-travel").onclick = () => {
      g.travelLog = [];
      g.travel(7);
      this.render();
    };

    document.getElementById("btn-hunt").onclick = () => {
      if (!g.startHunt()) {
        this._showModal("Not Enough Ammunition", "You need at least 5 boxes of ammunition to go hunting.", [
          { label: "OK", action: () => this.render() }
        ]);
        return;
      }
      this.render();
    };

    document.getElementById("btn-rest").onclick = () => {
      g.rest(3);
      g.travelLog = [{ date: g.dateString(), messages: ["You rested for 3 days. The party's health improved."] }];
      this.render();
    };
  }

  // ── Hunt Screen ───────────────────────────────────────────────────────────
  _renderHunt() {
    this.root.innerHTML = `
      <div class="screen hunt-screen">
        <h2>🎯 Hunting</h2>
        <p class="hunt-desc">Click on animals to shoot them! You have 30 seconds and 20 shots.</p>
        <canvas id="hunt-canvas" width="700" height="380"></canvas>
        <div id="hunt-result" class="hunt-result hidden"></div>
      </div>`;

    const canvas = document.getElementById("hunt-canvas");
    this.huntingGame = new HuntingGame(canvas, (shots, hits, foodList) => {
      this.huntingGame = null;
      const food = this.game.resolveHunt(shots, hits, foodList);
      const res = document.getElementById("hunt-result");
      if (res) {
        res.classList.remove("hidden");
        res.innerHTML = `
          <p>Shots fired: <strong>${shots}</strong> &nbsp;|&nbsp; Animals hit: <strong>${hits}</strong></p>
          <p>Food gathered: <strong>${food} pounds</strong></p>
          <button class="btn btn-primary" id="btn-after-hunt">Return to Trail →</button>`;
        document.getElementById("btn-after-hunt").onclick = () => this.render();
      }
    });
    this.huntingGame.start();
  }

  // ── River Crossing Screen ─────────────────────────────────────────────────
  _renderRiver() {
    const g = this.game;
    const river = g.pendingRiver;
    const res = g.resources;

    this.root.innerHTML = `
      <div class="screen river-screen">
        <h2>🌊 ${river.name}</h2>
        <p class="river-desc">${river.description}</p>

        <div class="river-visual">
          <div class="river-bank left-bank">🌾 WEST BANK</div>
          <div class="river-water">〰〰〰〰〰〰〰〰〰〰<br>〰〰〰〰〰〰〰〰〰〰<br>〰〰〰〰〰〰〰〰〰〰</div>
          <div class="river-bank right-bank">🌾 EAST BANK</div>
        </div>

        <p class="crossing-prompt">How do you wish to cross?</p>

        <div class="crossing-options">
          <button class="btn crossing-btn" id="cross-ford">
            <span class="cross-icon">🐎</span>
            <strong>Ford the River</strong>
            <span class="cross-desc">Drive through the river directly. Fast but risky — the current could be dangerous.</span>
            <span class="cross-cost">Free</span>
          </button>

          <button class="btn crossing-btn" id="cross-caulk">
            <span class="cross-icon">🛶</span>
            <strong>Caulk the Wagon</strong>
            <span class="cross-desc">Seal the wagon and float across. Safer than fording but supplies may get wet.</span>
            <span class="cross-cost">Free (time: 1 day)</span>
          </button>

          <button class="btn crossing-btn ${res.money < 5 ? "disabled-option" : ""}" id="cross-ferry">
            <span class="cross-icon">⛵</span>
            <strong>Take the Ferry</strong>
            <span class="cross-desc">Pay to use the ferry. The safest option — no risk to wagon or supplies.</span>
            <span class="cross-cost">Cost: $5.00 ${res.money < 5 ? "(insufficient funds)" : ""}</span>
          </button>

          <button class="btn crossing-btn" id="cross-wait">
            <span class="cross-icon">⏳</span>
            <strong>Wait for River to Lower</strong>
            <span class="cross-desc">Lose 4 days waiting, but the river level will drop for a safe crossing.</span>
            <span class="cross-cost">Cost: 4 days</span>
          </button>
        </div>
      </div>`;

    const cross = (method) => {
      const msgs = g.crossRiver(method);
      g.travelLog = [{ date: g.dateString(), messages: msgs }];
      this.render();
    };
    document.getElementById("cross-ford").onclick  = () => cross("ford");
    document.getElementById("cross-caulk").onclick = () => cross("caulk");
    document.getElementById("cross-ferry").onclick = () => cross("ferry");
    document.getElementById("cross-wait").onclick  = () => cross("wait");
  }

  // ── Landmark Screen ───────────────────────────────────────────────────────
  _renderLandmark() {
    const g = this.game;
    const lm = g.currentLandmark;
    const isFort = lm.hasFort;
    const alive = g.living().length;
    const injured = g.party.filter(p => !p.dead && p.health < 3).length;

    // July 4 tip at Independence Rock
    let tip = "";
    if (lm.name === "Independence Rock") {
      const onTime = g.date.month <= 7 && (g.date.month < 7 || g.date.day <= 4);
      tip = onTime
        ? `<p class="tip success">You reached Independence Rock by July 4th — you're on a good pace!</p>`
        : `<p class="tip warning">You're behind schedule at Independence Rock. Push hard to beat the mountain snows!</p>`;
    }

    this.root.innerHTML = `
      <div class="screen landmark-screen">
        <div class="landmark-header">
          <h2>${lm.name}</h2>
          <p class="landmark-desc">${lm.description}</p>
          ${tip}
        </div>

        <div class="landmark-status">
          <div class="lm-stat"><span>Date</span><strong>${g.dateString()}</strong></div>
          <div class="lm-stat"><span>Miles Traveled</span><strong>${Math.floor(g.milesTraveled).toLocaleString()}</strong></div>
          <div class="lm-stat"><span>Party Alive</span><strong>${alive} / ${g.party.length}</strong></div>
          <div class="lm-stat"><span>Food</span><strong>${Math.floor(g.resources.food)} lbs</strong></div>
        </div>

        ${injured > 0 ? `<p class="tip warning">${injured} party member${injured>1?"s are":" is"} in poor health. Consider resting.</p>` : ""}

        <div class="landmark-actions">
          <button class="btn btn-primary" id="btn-lm-continue">Continue West →</button>
          <button class="btn btn-action" id="btn-lm-rest">Rest Here (3 days)</button>
          ${isFort ? `<button class="btn btn-action" id="btn-lm-store">🏪 Visit Trading Post</button>` : ""}
        </div>

        <div class="landmark-map">
          ${this._buildLandmarkMap()}
        </div>
      </div>`;

    document.getElementById("btn-lm-continue").onclick = () => {
      g.continueFromLandmark();
      this.render();
    };
    document.getElementById("btn-lm-rest").onclick = () => {
      g.rest(3);
      g.travelLog = [{ date: g.dateString(), messages: [`You rested for 3 days at ${lm.name}.`] }];
      g.continueFromLandmark();
      this.render();
    };
    if (isFort) {
      document.getElementById("btn-lm-store").onclick = () => {
        this._renderStore();
      };
    }
  }

  _buildLandmarkMap() {
    const g = this.game;
    return `<div class="mini-map">
      ${LANDMARKS.map((lm, i) => {
        const passed  = g.milesTraveled >= lm.miles;
        const current = lm.name === (g.currentLandmark || {}).name;
        return `<div class="mini-lm ${passed?"passed":""} ${current?"current":""}" title="${lm.name}">
          ${current ? "📍" : passed ? "✓" : "○"} ${lm.name}
        </div>`;
      }).join("")}
    </div>`;
  }

  // ── Game Over Screen ──────────────────────────────────────────────────────
  _renderGameOver() {
    const g = this.game;
    const success = g.gameOverReason === "success";
    const alive   = g.living();
    const dead    = g.party.filter(p => p.dead);
    const score   = g.calcScore();

    let headline, subtitle;
    switch (g.gameOverReason) {
      case "success":
        headline = "You Reached Oregon City!";
        subtitle = `After ${g.daysOnTrail} days on the trail, your wagon rolls into the Willamette Valley.`;
        break;
      case "all_dead":
        headline = "Your Party Has Perished";
        subtitle = "The Oregon Trail claimed another group of hopeful emigrants.";
        break;
      case "stranded":
        headline = "Stranded in the Mountains";
        subtitle = "Winter came early and your party was trapped in the mountains. You did not make it to Oregon.";
        break;
      default:
        headline = "Your Journey Has Ended";
        subtitle = "";
    }

    const aliveList = alive.map(p => `<li class="survivor good">${p.name} — survived</li>`).join("");
    const deadList  = dead.map(p => `<li class="survivor dead">${p.name} — died on the trail</li>`).join("");

    this.root.innerHTML = `
      <div class="screen gameover-screen ${success ? "success" : "failure"}">
        <div class="go-title">${success ? "🎉" : "💀"}</div>
        <h2>${headline}</h2>
        <p class="go-subtitle">${subtitle}</p>

        <div class="go-stats">
          <div class="go-stat"><span>Days on Trail</span><strong>${g.daysOnTrail}</strong></div>
          <div class="go-stat"><span>Miles Traveled</span><strong>${Math.floor(g.milesTraveled).toLocaleString()}</strong></div>
          <div class="go-stat"><span>Survivors</span><strong>${alive.length} / ${g.party.length}</strong></div>
          ${success ? `<div class="go-stat score"><span>Final Score</span><strong>${score.toLocaleString()}</strong></div>` : ""}
        </div>

        <div class="party-fate">
          <h3>Your Party</h3>
          <ul>${aliveList}${deadList}</ul>
        </div>

        ${g.gameOverReason === "success" ? this._scoreComment(score) : ""}

        <div class="go-actions">
          <button class="btn btn-primary" id="btn-play-again">Play Again</button>
        </div>
      </div>`;

    document.getElementById("btn-play-again").onclick = () => {
      this.game.reset();
      this.render();
    };
  }

  _scoreComment(score) {
    let comment;
    if (score >= 2000) comment = "Outstanding! You completed one of the fastest, healthiest crossings ever recorded.";
    else if (score >= 1200) comment = "Well done! You proved yourself a capable trail boss.";
    else if (score >= 600)  comment = "A respectable crossing. Many wagons never make it this far.";
    else comment = "You survived, and that's what matters. Oregon is yours!";
    return `<p class="score-comment">${comment}</p>`;
  }

  // ── Modal Helper ──────────────────────────────────────────────────────────
  _showModal(title, body, buttons) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    const btnHTML = buttons.map((b, i) =>
      `<button class="btn ${b.primary !== false ? "btn-primary" : "btn-secondary"}" data-i="${i}">${b.label}</button>`
    ).join("");
    modal.innerHTML = `
      <div class="modal-box">
        <h3>${title}</h3>
        <p>${body}</p>
        <div class="modal-buttons">${btnHTML}</div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        document.body.removeChild(modal);
        buttons[parseInt(btn.dataset.i)].action();
      };
    });
  }
}

// GameState needs this continuation method
GameState.prototype.continueFromLandmark = function() {
  this.currentLandmark = null;
  this.phase = "trail";
};
