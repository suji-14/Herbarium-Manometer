(() => {
  const canvas = document.getElementById("conservatory-canvas");
  const ctx = canvas.getContext("2d");

  const levelNameEl = document.getElementById("level-name");
  const scoreValueEl = document.getElementById("score-value");
  const balancedTanksCountEl = document.getElementById("balanced-tanks-count");
  const tankPressuresEl = document.getElementById("tank-pressures");
  const hydratedCountEl = document.getElementById("hydrated-count");
  const balanceStatusEl = document.getElementById("balance-status");
  const tideCountdownEl = document.getElementById("tide-countdown");
  const levelTimerEl = document.getElementById("level-timer");
  const contaminationAlertEl = document.getElementById("contamination-alert");
  const moveCountEl = document.getElementById("move-count");
  const victoryBanner = document.getElementById("victory-banner");
  const outcomeIconEl = document.getElementById("outcome-icon");
  const outcomeTitleEl = document.getElementById("outcome-title");
  const victorySummary = document.getElementById("victory-summary");

  const prevLevelBtn = document.getElementById("prev-level-btn");
  const tideBtn = document.getElementById("tide-btn");
  const resetBtn = document.getElementById("reset-btn");
  const nextLevelBtn = document.getElementById("next-level-btn");
  const menuBtn = document.getElementById("menu-btn");
  const mainMenu = document.getElementById("main-menu");
  const startGameBtn = document.getElementById("start-game-btn");
  const continueBtn = document.getElementById("continue-btn");
  const overlayRestartBtn = document.getElementById("overlay-restart-btn");
  const overlayMenuBtn = document.getElementById("overlay-menu-btn");

  // Directions: 0 = North, 1 = East, 2 = South, 3 = West
  const DIRS = [
    { dr: -1, dc: 0, opp: 2 },
    { dr: 0, dc: 1, opp: 3 },
    { dr: 1, dc: 0, opp: 0 },
    { dr: 0, dc: -1, opp: 1 }
  ];

  // Base port masks for each pipe type at rotation 0
  const PIPE_PORTS = {
    straight: [0, 2],       // N-S
    elbow: [0, 1],          // N-E
    tee: [0, 1, 3],         // N-E-W
    cross: [0, 1, 2, 3],    // N-E-S-W
    source: [1],            // E (default, can be overridden per tile)
    tank: [3]               // W (default, can be overridden per tile)
  };

  // Handcrafted conservatory levels
  const LEVELS = [
    {
      name: "Level 1 · Tutorial Room",
      sporesActive: false,
      tideActive: false,
      rows: 4,
      cols: 6,
      grid: [
        [
          { type: "source", fixed: true, ports: [1], targetPsi: 80 },
          { type: "tee", rot: 1 },
          { type: "straight", rot: 1 },
          { type: "tee", rot: 2 },
          { type: "straight", rot: 1 },
          { type: "tank", fixed: true, ports: [3], plant: "orchid", label: "Moon Orchid", targetPsi: 70 }
        ],
        [
          { type: "empty" },
          { type: "straight", rot: 0 },
          { type: "empty" },
          { type: "straight", rot: 0 },
          { type: "empty" },
          { type: "empty" }
        ],
        [
          { type: "empty" },
          { type: "elbow", rot: 0 },
          { type: "straight", rot: 1 },
          { type: "tee", rot: 0 },
          { type: "straight", rot: 1 },
          { type: "tank", fixed: true, ports: [3], plant: "fern", label: "Silver Fern", targetPsi: 50 }
        ],
        [
          { type: "empty" },
          { type: "empty" },
          { type: "empty" },
          { type: "tank", fixed: true, ports: [0], plant: "lotus", label: "Dew Lotus", targetPsi: 60 },
          { type: "empty" },
          { type: "empty" }
        ]
      ]
    },
    {
      name: "Level 2 · Orchid Alcove",
      sporesActive: true,
      tideActive: true,
      rows: 5,
      cols: 6,
      grid: [
        [
          { type: "empty" },
          { type: "empty" },
          { type: "tank", fixed: true, ports: [2], plant: "lotus", label: "Glass Lotus", targetPsi: 75 },
          { type: "empty" },
          { type: "empty" },
          { type: "empty" }
        ],
        [
          { type: "source", fixed: true, ports: [1], targetPsi: 80 },
          { type: "tee", rot: 1 },
          { type: "cross", rot: 0 },
          { type: "straight", rot: 0 },
          { type: "elbow", rot: 2 },
          { type: "empty" }
        ],
        [
          { type: "empty" },
          { type: "straight", rot: 1 },
          { type: "straight", rot: 1 },
          { type: "empty" },
          { type: "tee", rot: 3 },
          { type: "tank", fixed: true, ports: [3], plant: "pitcher", label: "Nepenthes", targetPsi: 40 }
        ],
        [
          { type: "empty" },
          { type: "elbow", rot: 2 },
          { type: "tee", rot: 0 },
          { type: "straight", rot: 0 },
          { type: "elbow", rot: 1 },
          { type: "empty" }
        ],
        [
          { type: "empty" },
          { type: "empty" },
          { type: "tank", fixed: true, ports: [0], plant: "orchid", label: "Velvet Orchid", targetPsi: 65 },
          { type: "empty" },
          { type: "empty" },
          { type: "empty" }
        ]
      ]
    },
    {
      name: "III · Grand Manometer",
      rows: 5,
      cols: 7,
      grid: [
        [
          { type: "empty" },
          { type: "tank", fixed: true, ports: [2], plant: "fern", label: "Maidenhair" },
          { type: "empty" },
          { type: "empty" },
          { type: "empty" },
          { type: "tank", fixed: true, ports: [2], plant: "lotus", label: "Dew Lotus" },
          { type: "empty" }
        ],
        [
          { type: "empty" },
          { type: "elbow", rot: 0 },
          { type: "straight", rot: 0 },
          { type: "tee", rot: 1 },
          { type: "straight", rot: 0 },
          { type: "elbow", rot: 1 },
          { type: "empty" }
        ],
        [
          { type: "source", fixed: true, ports: [1] },
          { type: "tee", rot: 2 },
          { type: "empty" },
          { type: "cross", rot: 0 },
          { type: "empty" },
          { type: "tee", rot: 0 },
          { type: "tank", fixed: true, ports: [3], plant: "pitcher", label: "Royal Pitcher" }
        ],
        [
          { type: "empty" },
          { type: "elbow", rot: 3 },
          { type: "straight", rot: 0 },
          { type: "tee", rot: 3 },
          { type: "straight", rot: 0 },
          { type: "elbow", rot: 2 },
          { type: "empty" }
        ],
        [
          { type: "empty" },
          { type: "empty" },
          { type: "empty" },
          { type: "tank", fixed: true, ports: [0], plant: "orchid", label: "Star Orchid" },
          { type: "empty" },
          { type: "empty" },
          { type: "empty" }
        ]
      ]
    }
  ];

  // Runtime state
  let currentLevelIdx = 0;
  let tiles = [];
  let rows = 0;
  let cols = 0;
  let moves = 0;
  let score = 0;
  let gameStarted = false;
  let levelComplete = false;
  let levelFailed = false;
  let levelTimeRemaining = 90000;
  let hoverCell = null;
  let hoverControl = null; // { r, c, delta: -1 | 1 }
  let selectedTank = null; // { r, c }
  let tideDir = 1; // 1 = Flood (forward), -1 = Ebb (reverse)
  let tideTimer = 0;
  const TIDE_CYCLE_MS = 18000; // 18s per Flood / Ebb cycle (kid-friendly)

  // Layout metrics
  let viewW = 0;
  let viewH = 0;
  let cellSize = 80;
  let gridOriginX = 0;
  let gridOriginY = 0;

  // Ambient particles (pollen/light motes) & spore contamination particles
  const motes = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2.2,
    speedY: 0.00008 + Math.random() * 0.00018,
    drift: Math.random() * Math.PI * 2,
    alpha: 0.18 + Math.random() * 0.35
  }));

  const spores = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 2.5 + Math.random() * 3.0,
    vx: (Math.random() > 0.5 ? 1 : -1) * (0.00045 + Math.random() * 0.00045),
    vy: (Math.random() > 0.5 ? 1 : -1) * (0.00025 + Math.random() * 0.00035),
    phase: Math.random() * Math.PI * 2
  }));

  function loadLevel(idx) {
    currentLevelIdx = (idx + LEVELS.length) % LEVELS.length;
    const def = LEVELS[currentLevelIdx];
    rows = def.rows;
    cols = def.cols;
    moves = 0;
    levelComplete = false;
    levelFailed = false;
    levelTimeRemaining = (150 + currentLevelIdx * 30) * 1000;
    victoryBanner.classList.add("hidden");

    tiles = def.grid.map((row, r) =>
      row.map((cell, c) => ({
        r,
        c,
        type: cell.type,
        fixed: Boolean(cell.fixed),
        rot: cell.rot || 0,
        visualAngle: ((cell.rot || 0) * Math.PI) / 2,
        targetAngle: ((cell.rot || 0) * Math.PI) / 2,
        customPorts: cell.ports || null,
        plant: cell.plant || "fern",
        label: cell.label || "",
        targetPsi: cell.targetPsi || 60,
        powered: false,
        bloom: 0,
        pressure: 0, // normalized 0..1 for gauge needle
        psi: 0,      // live pressure in PSI
        contaminated: 0 // remaining frames of spore contamination
      }))
    );

    levelNameEl.textContent = def.name;
    moveCountEl.textContent = "0";
    selectedTank = findAllTanks()[0] || null;
    recomputeFlow();
  }

  function findAllTanks() {
    const list = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tiles[r][c].type === "source" || tiles[r][c].type === "tank") {
          list.push({ r, c });
        }
      }
    }
    return list;
  }

  function getConnectedTanks(startR, startC) {
    const visited = new Set();
    const queue = [{ r: startR, c: startC }];
    const connected = [];
    visited.add(`${startR},${startC}`);

    while (queue.length > 0) {
      const curr = queue.shift();
      const tile = tiles[curr.r][curr.c];
      if ((tile.type === "tank" || tile.type === "source") && !(curr.r === startR && curr.c === startC)) {
        connected.push(tile);
      }

      const ports = getPorts(tile);
      for (const dir of ports) {
        const { dr, dc, opp } = DIRS[dir];
        const nr = curr.r + dr;
        const nc = curr.c + dc;
        const key = `${nr},${nc}`;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || visited.has(key)) continue;

        const next = tiles[nr][nc];
        if (next.type === "empty") continue;
        if (getPorts(next).includes(opp)) {
          visited.add(key);
          queue.push({ r: nr, c: nc });
        }
      }
    }
    return connected;
  }

  function adjustTankPressure(r, c, delta) {
    const tile = tiles[r][c];
    if (!tile || (tile.type !== "tank" && tile.type !== "source")) return;
    const minPsi = 20;
    const maxPsi = tile.type === "source" ? 100 : 90;
    tile.targetPsi = Math.max(minPsi, Math.min(maxPsi, (tile.targetPsi || 60) + delta));
    selectedTank = { r, c };

    // Propagate pressure change to all tanks connected via pipes
    const neighbors = getConnectedTanks(r, c);
    const sharedDelta = Math.round(delta * 0.6);
    for (const nTile of neighbors) {
      const nMax = nTile.type === "source" ? 100 : 90;
      nTile.targetPsi = Math.max(minPsi, Math.min(nMax, (nTile.targetPsi || 60) + sharedDelta));
    }
    recomputeFlow();
  }

  function getPorts(tile) {
    if (tile.type === "empty") return [];
    if (tile.customPorts) return tile.customPorts;
    const base = PIPE_PORTS[tile.type] || [];
    return base.map((d) => (d + tile.rot) % 4);
  }

  function recomputeFlow() {
    let totalTanks = 0;
    let poweredTanks = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        tiles[r][c].powered = false;
        if (tiles[r][c].type === "tank") totalTanks++;
      }
    }

    const queue = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tiles[r][c].type === "source") {
          tiles[r][c].powered = true;
          queue.push(tiles[r][c]);
        }
      }
    }

    while (queue.length > 0) {
      const curr = queue.shift();
      const ports = getPorts(curr);

      for (const dir of ports) {
        const { dr, dc, opp } = DIRS[dir];
        const nr = curr.r + dr;
        const nc = curr.c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

        const next = tiles[nr][nc];
        if (next.powered || next.type === "empty") continue;

        const nextPorts = getPorts(next);
        if (nextPorts.includes(opp)) {
          next.powered = true;
          queue.push(next);
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tiles[r][c].type === "tank" && tiles[r][c].powered) {
          poweredTanks++;
        }
      }
    }

    hydratedCountEl.textContent = `${poweredTanks} / ${totalTanks}`;

    const allConnected = totalTanks > 0 && poweredTanks === totalTanks;
    const balanced = isPressureBalanced();

    if (allConnected && balanced) {
      balanceStatusEl.textContent = "Balanced ✓";
      balanceStatusEl.className = "stat-value status-balanced";
    } else if (allConnected) {
      balanceStatusEl.textContent = "Unbalanced";
      balanceStatusEl.className = "stat-value status-unbalanced";
    } else {
      balanceStatusEl.textContent = "Disconnected";
      balanceStatusEl.className = "stat-value status-unbalanced";
    }

    if (allConnected && balanced && !levelComplete && !levelFailed) {
      levelComplete = true;
      score += Math.max(100, 500 - moves * 10);
      scoreValueEl.textContent = String(score);
      setTimeout(() => {
        outcomeIconEl.textContent = "🌺";
        outcomeTitleEl.textContent = "Conservatory Flourishing";
        continueBtn.textContent = "Next Conservatory";
        victorySummary.textContent = `${LEVELS[currentLevelIdx].name} — Safe & balanced in ${moves} rotations. Score: ${score}`;
        victoryBanner.classList.remove("hidden");
      }, 450);
    }
  }

  function triggerGameOver(reason) {
    if (levelComplete || levelFailed) return;
    levelFailed = true;
    outcomeIconEl.textContent = "💥";
    outcomeTitleEl.textContent = "Conservatory Compromised";
    continueBtn.textContent = "Retry Conservatory";
    victorySummary.textContent = reason;
    victoryBanner.classList.remove("hidden");
  }

  function isPressureBalanced() {
    const tankPsis = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = tiles[r][c];
        if (t.type === "tank") {
          if (!t.powered) return false;
          const psi = t.targetPsi || 60;
          if (psi < 20 || psi > 85) return false; // Wide, kid-friendly safe pressure
          tankPsis.push(psi);
        }
      }
    }
    if (tankPsis.length === 0) return false;
    const minPsi = Math.min(...tankPsis);
    const maxPsi = Math.max(...tankPsis);
    return maxPsi - minPsi <= 15;
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    viewW = rect.width;
    viewH = rect.height;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padX = 72;
    const padY = 56;
    const maxW = Math.max(200, viewW - padX * 2);
    const maxH = Math.max(200, viewH - padY * 2);
    cellSize = Math.floor(Math.min(maxW / cols, maxH / rows, 118));
    gridOriginX = Math.floor((viewW - cellSize * cols) / 2);
    gridOriginY = Math.floor((viewH - cellSize * rows) / 2);
  }

  function getCellAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const c = Math.floor((x - gridOriginX) / cellSize);
    const r = Math.floor((y - gridOriginY) / cellSize);
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      return { r, c };
    }
    return null;
  }

  function getTankControlCircles(tile) {
    const cx = gridOriginX + tile.c * cellSize + cellSize / 2;
    const cy = gridOriginY + tile.r * cellSize + cellSize / 2;
    const btnR = Math.max(8, cellSize * 0.11);
    const y = cy + cellSize * 0.31;
    const offset = cellSize * 0.22;
    return {
      minus: { x: cx - offset, y, r: btnR },
      plus: { x: cx + offset, y, r: btnR }
    };
  }

  function findControlAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tile = tiles[r][c];
        if (tile.type !== "tank" && tile.type !== "source") continue;
        const ctrls = getTankControlCircles(tile);
        if (Math.hypot(x - ctrls.minus.x, y - ctrls.minus.y) <= ctrls.minus.r + 3) {
          return { r, c, delta: -5 };
        }
        if (Math.hypot(x - ctrls.plus.x, y - ctrls.plus.y) <= ctrls.plus.r + 3) {
          return { r, c, delta: 5 };
        }
      }
    }
    return null;
  }

  canvas.addEventListener("mousemove", (e) => {
    hoverControl = findControlAt(e.clientX, e.clientY);
    hoverCell = hoverControl ? null : getCellAt(e.clientX, e.clientY);
  });

  canvas.addEventListener("mouseleave", () => {
    hoverCell = null;
    hoverControl = null;
  });

  canvas.addEventListener("click", (e) => {
    if (levelComplete) return;

    const ctrl = findControlAt(e.clientX, e.clientY);
    if (ctrl) {
      adjustTankPressure(ctrl.r, ctrl.c, ctrl.delta);
      return;
    }

    const cell = getCellAt(e.clientX, e.clientY);
    if (!cell) return;
    const tile = tiles[cell.r][cell.c];
    if (tile.type === "tank" || tile.type === "source") {
      selectedTank = { r: cell.r, c: cell.c };
      return;
    }
    if (tile.fixed || tile.type === "empty") return;

    tile.rot = (tile.rot + 1) % 4;
    tile.targetAngle += Math.PI / 2;
    moves++;
    moveCountEl.textContent = String(moves);
    recomputeFlow();
  });

  window.addEventListener("keydown", (e) => {
    if (levelComplete) return;
    const allTanks = findAllTanks();
    if (allTanks.length === 0) return;

    if (e.key === "t" || e.key === "T") {
      toggleTideCurrent();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const idx = selectedTank
        ? allTanks.findIndex((t) => t.r === selectedTank.r && t.c === selectedTank.c)
        : -1;
      selectedTank = allTanks[(idx + 1) % allTanks.length];
      return;
    }

    if (e.key >= "1" && e.key <= "9") {
      const idx = parseInt(e.key, 10) - 1;
      if (idx < allTanks.length) {
        selectedTank = allTanks[idx];
      }
      return;
    }

    if (!selectedTank) selectedTank = allTanks[0];

    if (e.key === "ArrowUp" || e.key === "ArrowRight" || e.key === "+" || e.key === "=") {
      e.preventDefault();
      adjustTankPressure(selectedTank.r, selectedTank.c, 5);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "-" || e.key === "_") {
      e.preventDefault();
      adjustTankPressure(selectedTank.r, selectedTank.c, -5);
    }
  });

  function toggleTideCurrent() {
    tideDir = tideDir === 1 ? -1 : 1;
    tideTimer = 0;
    tideBtn.textContent = tideDir === 1 ? "Tide: Flood →" : "Tide: Ebb ←";
    recomputeFlow();
  }

  startGameBtn.addEventListener("click", () => {
    gameStarted = true;
    mainMenu.classList.add("hidden");
    loadLevel(0);
  });
  menuBtn.addEventListener("click", () => {
    gameStarted = false;
    victoryBanner.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  });
  overlayRestartBtn.addEventListener("click", () => loadLevel(currentLevelIdx));
  overlayMenuBtn.addEventListener("click", () => {
    gameStarted = false;
    victoryBanner.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  });
  tideBtn.addEventListener("click", toggleTideCurrent);
  prevLevelBtn.addEventListener("click", () => loadLevel(currentLevelIdx - 1));
  nextLevelBtn.addEventListener("click", () => loadLevel(currentLevelIdx + 1));
  resetBtn.addEventListener("click", () => loadLevel(currentLevelIdx));
  continueBtn.addEventListener("click", () => {
    if (levelFailed) {
      loadLevel(currentLevelIdx);
    } else {
      loadLevel(currentLevelIdx + 1);
    }
  });
  window.addEventListener("resize", resizeCanvas);

  // --- Rendering: Botanical Glass Conservatory ---

  function drawConservatoryBackground(time) {
    // Sky / glasshouse gradient
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, "#173c31");
    sky.addColorStop(0.45, "#0f2921");
    sky.addColorStop(1, "#081611");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // Sunbeams slanting through glass roof
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const beamX = viewW * (0.14 + i * 0.24);
      const grad = ctx.createLinearGradient(beamX, 0, beamX + 140, viewH * 0.85);
      grad.addColorStop(0, "rgba(218, 245, 210, 0.08)");
      grad.addColorStop(1, "rgba(218, 245, 210, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(beamX - 40, 0);
      ctx.lineTo(beamX + 90, 0);
      ctx.lineTo(beamX + 260, viewH);
      ctx.lineTo(beamX + 40, viewH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Victorian iron & glass arches
    ctx.save();
    ctx.strokeStyle = "rgba(180, 210, 190, 0.12)";
    ctx.lineWidth = 2;
    const archCount = Math.max(3, Math.floor(viewW / 240));
    const archW = viewW / archCount;
    for (let i = 0; i <= archCount; i++) {
      const x = i * archW;
      ctx.beginPath();
      ctx.moveTo(x, viewH);
      ctx.lineTo(x, viewH * 0.25);
      ctx.stroke();

      if (i < archCount) {
        ctx.beginPath();
        ctx.arc(x + archW / 2, viewH * 0.25, archW / 2, Math.PI, 0);
        ctx.stroke();
      }
    }
    // Horizontal mullions
    for (let y = viewH * 0.25; y < viewH; y += 95) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }
    ctx.restore();

    // Background botanical silhouettes (ferns & hanging leaves)
    drawBackgroundFoliage(time);

    // Floating pollen / light motes
    ctx.save();
    for (const m of motes) {
      m.y -= m.speedY * 16;
      if (m.y < -0.02) m.y = 1.02;
      const mx = m.x * viewW + Math.sin(time * 0.001 + m.drift) * 14;
      const my = m.y * viewH;
      ctx.fillStyle = `rgba(235, 248, 200, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBackgroundFoliage(time) {
    ctx.save();
    const sway = Math.sin(time * 0.0008) * 6;
    ctx.fillStyle = "rgba(10, 32, 24, 0.65)";

    // Left & right corner palm/fern silhouettes
    for (let side of [-1, 1]) {
      const baseX = side === -1 ? 0 : viewW;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(baseX, viewH);
        const tipX = baseX + side * (-1 * (80 + i * 32)) + sway * 0.5;
        const tipY = viewH - (130 + i * 42);
        ctx.quadraticCurveTo(baseX + side * -40, viewH - 60, tipX, tipY);
        ctx.quadraticCurveTo(baseX + side * -15, viewH - 30, baseX, viewH);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawPuzzleTray() {
    const pad = 16;
    const x = gridOriginX - pad;
    const y = gridOriginY - pad;
    const w = cols * cellSize + pad * 2;
    const h = rows * cellSize + pad * 2;

    ctx.save();
    // Frosted glass backing
    ctx.fillStyle = "rgba(8, 22, 17, 0.55)";
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();

    // Brass frame
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 18);
    ctx.stroke();

    // Subtle grid cells
    ctx.strokeStyle = "rgba(160, 210, 185, 0.08)";
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = gridOriginX + c * cellSize;
        const cy = gridOriginY + r * cellSize;
        ctx.strokeRect(cx + 2, cy + 2, cellSize - 4, cellSize - 4);
      }
    }
    ctx.restore();
  }

  function drawPipeTile(tile, time) {
    const cx = gridOriginX + tile.c * cellSize + cellSize / 2;
    const cy = gridOriginY + tile.r * cellSize + cellSize / 2;
    const isHovered =
      hoverCell && hoverCell.r === tile.r && hoverCell.c === tile.c && !tile.fixed && tile.type !== "empty";

    // Smooth rotation interpolation
    tile.visualAngle += (tile.targetAngle - tile.visualAngle) * 0.24;

    if (isHovered) {
      ctx.save();
      ctx.fillStyle = "rgba(240, 210, 122, 0.09)";
      roundRect(
        ctx,
        gridOriginX + tile.c * cellSize + 4,
        gridOriginY + tile.r * cellSize + 4,
        cellSize - 8,
        cellSize - 8,
        10
      );
      ctx.fill();
      ctx.restore();
    }

    if (tile.type === "empty") return;
    if (tile.type === "source") {
      drawSelectionRing(cx, cy, tile);
      drawSourceCistern(cx, cy, tile, time);
      return;
    }
    if (tile.type === "tank") {
      drawSelectionRing(cx, cy, tile);
      drawBotanicalTank(cx, cy, tile, time);
      if (tile.contaminated > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(196, 113, 237, 0.85)";
        ctx.lineWidth = 2.5;
        roundRect(ctx, cx - cellSize * 0.4, cy - cellSize * 0.4, cellSize * 0.8, cellSize * 0.8, 14);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // Draw rotatable pipe
    const armLen = cellSize * 0.5;
    const pipeW = Math.max(12, cellSize * 0.22);
    const basePorts = PIPE_PORTS[tile.type] || [];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tile.visualAngle);

    // Outer brass casing
    ctx.lineCap = "butt";
    ctx.strokeStyle = "#8a6820";
    ctx.lineWidth = pipeW + 6;
    drawPipePaths(basePorts, armLen);

    // Inner glass tube
    ctx.strokeStyle = tile.powered ? "rgba(42, 168, 124, 0.85)" : "rgba(28, 52, 44, 0.85)";
    ctx.lineWidth = pipeW - 2;
    drawPipePaths(basePorts, armLen);

    // Animated nutrient flow highlight (direction controlled by tideDir)
    if (tile.powered) {
      ctx.strokeStyle = tideDir === 1 ? "rgba(124, 255, 203, 0.78)" : "rgba(130, 215, 255, 0.82)";
      ctx.lineWidth = Math.max(4, pipeW * 0.35);
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -(time * 0.045 * tideDir);
      drawPipePaths(basePorts, armLen);
      ctx.setLineDash([]);
    }

    // Brass center hub
    const hubGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, pipeW * 0.8);
    hubGrad.addColorStop(0, "#f2d57e");
    hubGrad.addColorStop(0.65, "#b38728");
    hubGrad.addColorStop(1, "#664a0f");
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pipeW * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Specular glass highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.beginPath();
    ctx.arc(-pipeW * 0.2, -pipeW * 0.2, pipeW * 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSelectionRing(cx, cy, tile) {
    if (!selectedTank || selectedTank.r !== tile.r || selectedTank.c !== tile.c) return;
    ctx.save();
    ctx.strokeStyle = "rgba(240, 210, 122, 0.75)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    roundRect(
      ctx,
      cx - cellSize * 0.44,
      cy - cellSize * 0.44,
      cellSize * 0.88,
      cellSize * 0.88,
      16
    );
    ctx.stroke();
    ctx.restore();
  }

  function drawPipePaths(ports, armLen) {
    ctx.beginPath();
    for (const dir of ports) {
      const angle = (dir - 1) * (Math.PI / 2); // 0=N(-PI/2), 1=E(0), 2=S(PI/2), 3=W(PI)
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * armLen, Math.sin(angle) * armLen);
    }
    ctx.stroke();
  }

  function drawSourceCistern(cx, cy, tile, time) {
    const r = cellSize * 0.38;
    const ports = getPorts(tile);
    const targetPsi = tile.targetPsi || 80;
    tile.psi += (targetPsi - tile.psi) * 0.05;
    tile.pressure = Math.min(1, tile.psi / 100);

    // Draw outlet stub
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#8a6820";
    ctx.lineWidth = Math.max(14, cellSize * 0.24);
    drawPipePaths(ports, cellSize * 0.5);
    ctx.strokeStyle = "rgba(76, 224, 163, 0.9)";
    ctx.lineWidth = Math.max(8, cellSize * 0.14);
    drawPipePaths(ports, cellSize * 0.5);

    // Glass cistern body
    const tankGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
    tankGrad.addColorStop(0, "rgba(130, 255, 210, 0.85)");
    tankGrad.addColorStop(0.6, "rgba(35, 160, 118, 0.85)");
    tankGrad.addColorStop(1, "rgba(14, 68, 52, 0.95)");
    ctx.fillStyle = tankGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Brass rim
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Manometer dial in center
    ctx.fillStyle = "#f5efe0";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5c16";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Needle oscillating slightly with pressure
    const minAngle = Math.PI * 0.75;
    const maxAngle = Math.PI * 2.1;
    const needleAngle = minAngle + (maxAngle - minAngle) * tile.pressure + Math.sin(time * 0.005) * 0.06;
    ctx.strokeStyle = "#b83227";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(needleAngle) * r * 0.36, Math.sin(needleAngle) * r * 0.36);
    ctx.stroke();

    // PSI readout on cistern
    ctx.fillStyle = "#e8f5ee";
    ctx.font = `600 ${Math.max(9, Math.floor(cellSize * 0.11))}px "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(tile.psi)} PSI`, 0, r + 13);

    ctx.restore();
    drawManometerControls(tile);
  }

  function drawBotanicalTank(cx, cy, tile, time) {
    // Flood pushes pressure into connected tanks; Ebb gently lowers it
    let targetPsi = tile.powered ? (tideDir === 1 ? (tile.targetPsi || 60) : 35) : 0;
    // Spore contamination gently disturbs pressure stability
    if (tile.contaminated > 0) {
      targetPsi = Math.max(20, targetPsi - 10);
    }
    const rate = tile.powered ? (tideDir === 1 ? 0.045 : 0.025) : 0.035;
    tile.psi += (targetPsi - tile.psi) * rate;
    if (!tile.powered && tile.psi < 0.4) tile.psi = 0;

    tile.pressure = Math.min(1, tile.psi / 80);
    tile.bloom += ((tile.powered ? 1 : 0) - tile.bloom) * 0.08;
    const ports = getPorts(tile);
    const w = cellSize * 0.72;
    const h = cellSize * 0.76;

    ctx.save();
    ctx.translate(cx, cy);

    // Inlet stub
    ctx.strokeStyle = "#8a6820";
    ctx.lineWidth = Math.max(12, cellSize * 0.22);
    drawPipePaths(ports, cellSize * 0.5);
    ctx.strokeStyle = tile.powered ? "rgba(76, 224, 163, 0.9)" : "rgba(28, 52, 44, 0.9)";
    ctx.lineWidth = Math.max(6, cellSize * 0.12);
    drawPipePaths(ports, cellSize * 0.5);

    // Glass terrarium vessel
    ctx.fillStyle = tile.powered ? "rgba(38, 120, 92, 0.35)" : "rgba(18, 38, 32, 0.65)";
    roundRect(ctx, -w / 2, -h / 2, w, h, 14);
    ctx.fill();

    // Nutrient water level at bottom
    const waterH = h * (0.22 + tile.bloom * 0.22);
    ctx.fillStyle = tile.powered ? "rgba(76, 224, 163, 0.45)" : "rgba(40, 80, 68, 0.35)";
    roundRect(ctx, -w / 2 + 3, h / 2 - waterH, w - 6, waterH - 3, 10);
    ctx.fill();

    // Botanical specimen inside
    drawPlantSpecimen(tile.plant, tile.bloom, time, cellSize * 0.24);

    // Brass & glass frame
    ctx.strokeStyle = tile.powered ? "#f0d27a" : "#8a6820";
    ctx.lineWidth = 2.5;
    roundRect(ctx, -w / 2, -h / 2, w, h, 14);
    ctx.stroke();

    // Glass reflection
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 7, -h / 2 + 10);
    ctx.lineTo(-w / 2 + 7, h / 2 - 12);
    ctx.stroke();

    // Mounted pressure gauge (manometer) on top-right of each tank
    drawTankPressureGauge(
      w * 0.34,
      -h * 0.34,
      Math.max(11, cellSize * 0.16),
      tile.pressure,
      tile.psi,
      tile.powered,
      time
    );

    ctx.restore();
    drawManometerControls(tile);
  }

  function drawManometerControls(tile) {
    const ctrls = getTankControlCircles(tile);
    const buttons = [
      { ...ctrls.minus, label: "−", delta: -5 },
      { ...ctrls.plus, label: "+", delta: 5 }
    ];

    ctx.save();
    for (const btn of buttons) {
      const isHover =
        hoverControl &&
        hoverControl.r === tile.r &&
        hoverControl.c === tile.c &&
        hoverControl.delta === btn.delta;

      ctx.fillStyle = isHover ? "#d8b24c" : "rgba(18, 42, 34, 0.9)";
      ctx.beginPath();
      ctx.arc(btn.x, btn.y, btn.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isHover ? "#fff2c2" : "#c99e32";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = isHover ? "#0b1914" : "#f0d27a";
      ctx.font = `700 ${Math.max(11, Math.floor(btn.r * 1.35))}px "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btn.label, btn.x, btn.y + 0.5);
    }
    ctx.restore();
  }

  function getPressureWarning(psi, powered) {
    if (psi > 80) return "HIGH";
    if (powered && psi < 30) return "LOW";
    return null;
  }

  function drawTankPressureGauge(gx, gy, radius, pressureRatio, psi, powered, time) {
    const warning = getPressureWarning(psi, powered);
    const pulse = 0.55 + 0.45 * Math.sin(time * 0.01);

    ctx.save();
    ctx.translate(gx, gy);

    // Brass bezel (pulses red when dangerous)
    ctx.fillStyle = warning ? "#fdecea" : "#f5efe0";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = warning ? `rgba(231, 76, 60, ${pulse})` : "#c99e32";
    ctx.lineWidth = warning ? 3 : 2.5;
    ctx.stroke();

    // Pressure arc (danger red, low amber, or safe emerald)
    ctx.strokeStyle = warning ? "#e74c3c" : pressureRatio > 0.35 ? "#2ecc71" : "#f39c12";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    // Animated needle
    const minAngle = Math.PI * 0.75;
    const maxAngle = Math.PI * 2.1;
    const jitter = pressureRatio > 0.15 ? Math.sin(time * 0.008) * 0.04 : 0;
    const angle = minAngle + (maxAngle - minAngle) * pressureRatio + jitter;

    ctx.strokeStyle = warning ? "#c0392b" : "#b83227";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * radius * 0.68, Math.sin(angle) * radius * 0.68);
    ctx.stroke();

    // Center pin
    ctx.fillStyle = "#5a4210";
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    // Live PSI readout below gauge
    ctx.fillStyle = warning ? "#ff7675" : pressureRatio > 0.35 ? "#7cfccb" : "#c8d6ce";
    ctx.font = `600 ${Math.max(8, Math.floor(radius * 0.65))}px "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(psi)}`, 0, radius + 10);

    // Warning badge when pressure is dangerously high or low
    if (warning) {
      ctx.fillStyle = `rgba(231, 76, 60, ${0.8 + 0.2 * pulse})`;
      ctx.font = `700 ${Math.max(8, Math.floor(radius * 0.6))}px "Segoe UI", sans-serif`;
      ctx.fillText(`⚠ ${warning}`, 0, -radius - 4);
    }

    ctx.restore();
  }

  function drawPlantSpecimen(kind, bloom, time, scale) {
    const sway = Math.sin(time * 0.002) * 2 * (0.4 + bloom);
    ctx.save();
    ctx.translate(0, scale * 0.45);

    // Stem
    ctx.strokeStyle = bloom > 0.5 ? "#5ce08a" : "#3a6e52";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 0.5, -scale * 0.7, sway, -scale * (1.1 + bloom * 0.35));
    ctx.stroke();

    // Leaves
    ctx.fillStyle = bloom > 0.5 ? "#48c774" : "#2f5d44";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * scale * 0.35, -scale * 0.45, scale * 0.34, scale * 0.14, dir * -0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flower / Pitcher / Frond crown
    const tipX = sway;
    const tipY = -scale * (1.1 + bloom * 0.35);
    const petalColor =
      kind === "orchid" ? "#f48fb1" : kind === "lotus" ? "#ffe082" : kind === "pitcher" ? "#ff8a65" : "#80cbc4";

    ctx.fillStyle = bloom > 0.3 ? petalColor : "#4b6b5c";
    const petals = kind === "fern" ? 3 : 5;
    const petalR = scale * (0.16 + bloom * 0.16);
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + time * 0.0004;
      ctx.beginPath();
      ctx.arc(tipX + Math.cos(a) * petalR * 0.7, tipY + Math.sin(a) * petalR * 0.7, petalR * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    if (bloom > 0.5) {
      ctx.fillStyle = "#fff8d6";
      ctx.beginPath();
      ctx.arc(tipX, tipY, petalR * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function roundRect(context, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function drawSporeContamination(time) {
    if (LEVELS[currentLevelIdx].sporesActive === false) {
      contaminationAlertEl.textContent = "Inactive";
      contaminationAlertEl.className = "stat-value status-balanced";
      return;
    }

    let anyContaminated = false;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tiles[r][c].contaminated > 0) {
          tiles[r][c].contaminated--;
          anyContaminated = true;
        }
      }
    }

    ctx.save();
    for (const s of spores) {
      s.x += s.vx + Math.sin(time * 0.0012 + s.phase) * 0.00018;
      s.y += s.vy + Math.cos(time * 0.001 + s.phase) * 0.00014;
      if (s.x < -0.02) s.x = 1.02;
      if (s.x > 1.02) s.x = -0.02;
      if (s.y < -0.02) s.y = 1.02;
      if (s.y > 1.02) s.y = -0.02;

      const sx = s.x * viewW;
      const sy = s.y * viewH;

      // Check if spore enters a tank or connected pipe
      const gc = Math.floor((sx - gridOriginX) / cellSize);
      const gr = Math.floor((sy - gridOriginY) / cellSize);
      if (gr >= 0 && gr < rows && gc >= 0 && gc < cols) {
        const hit = tiles[gr][gc];
        if (hit.type === "tank" || (hit.type !== "empty" && hit.powered)) {
          hit.contaminated = 180;
          anyContaminated = true;
        }
      }

      const pulse = 0.65 + 0.35 * Math.sin(time * 0.004 + s.phase);

      // Outer contamination halo
      ctx.fillStyle = `rgba(196, 113, 237, ${0.18 * pulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Inner spore core
      ctx.fillStyle = `rgba(246, 185, 59, ${0.75 * pulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (anyContaminated) {
      contaminationAlertEl.textContent = "⚠ Spore Alert";
      contaminationAlertEl.className = "stat-value status-unbalanced";
    } else {
      contaminationAlertEl.textContent = "Clear";
      contaminationAlertEl.className = "stat-value status-balanced";
    }
  }

  function updateTankHudReadout() {
    const tankList = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tiles[r][c].type === "tank") tankList.push(tiles[r][c]);
      }
    }
    if (tankList.length === 0) return;

    const avgPsi = tankList.reduce((sum, t) => sum + t.psi, 0) / tankList.length;
    let balancedCount = 0;
    const parts = tankList.map((t, i) => {
      if (t.psi >= 98) {
        triggerGameOver(`Tank ${i + 1} (${t.label}) burst from extreme overpressure!`);
      }
      if (t.powered && t.psi >= 20 && t.psi <= 85 && Math.abs(t.psi - avgPsi) <= 15) balancedCount++;
      return `T${i + 1}:${Math.round(t.psi)}`;
    });

    balancedTanksCountEl.textContent = `${balancedCount} / ${tankList.length}`;
    tankPressuresEl.textContent = parts.join(" · ");
  }

  let lastTime = 0;
  function render(time) {
    const dt = lastTime ? time - lastTime : 16;
    lastTime = time;
    if (gameStarted && !levelComplete && !levelFailed) {
      levelTimeRemaining = Math.max(0, levelTimeRemaining - dt);
      levelTimerEl.textContent = `${Math.ceil(levelTimeRemaining / 1000)}s`;
      if (levelTimeRemaining <= 0) {
        triggerGameOver("Time expired before the conservatory pressure could be balanced.");
      }
    }

    if (LEVELS[currentLevelIdx].tideActive !== false) {
      tideTimer += dt;
      if (tideTimer >= TIDE_CYCLE_MS) {
        toggleTideCurrent();
      }
      const remainingSec = Math.max(0, (TIDE_CYCLE_MS - tideTimer) / 1000);
      tideCountdownEl.textContent = `${remainingSec.toFixed(1)}s`;
    } else {
      tideCountdownEl.textContent = "Steady";
    }

    drawConservatoryBackground(time);
    drawPuzzleTray();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        drawPipeTile(tiles[r][c], time);
      }
    }
    drawSporeContamination(time);
    updateTankHudReadout();
    requestAnimationFrame(render);
  }

  // Initialize
  loadLevel(0);
  resizeCanvas();
  requestAnimationFrame(render);
})();
