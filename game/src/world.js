import { CONFIG } from './config.js';
import { Random } from './random.js';

export class World {
  constructor(seed = 1) {
    this.rng = new Random(seed);
    this.coins = 50;
    this.score = 0;
    this.day = 1;
    this.seasonIndex = 0;
    this.dayTime = 0; // 0 to 1
    this.seeds = { tomato: 3, carrot: 3, pumpkin: 1, sunflower: 2, strawberry: 2 };
    this.harvests = { tomato: 0, carrot: 0, pumpkin: 0, sunflower: 0, strawberry: 0 };
    this.selectedCrop = 'tomato';
    this.selectedTool = 'water'; // hoe, water, seed, basket, weed
    this.shopOpen = false;
    this.paused = false;
    this.gameOver = false;
    this.seasonEndSummary = false;

    this.gardener = {
      x: 200,
      y: 200,
      vx: 0,
      vy: 0,
      speed: 160,
      facing: 'down',
      wateringTimer: 0
    };

    this.beds = [];
    for (let r = 0; r < CONFIG.GRID_ROWS; r++) {
      for (let c = 0; c < CONFIG.GRID_COLS; c++) {
        this.beds.push({
          row: r,
          col: c,
          x: 120 + c * 64,
          y: 180 + r * 64,
          tilled: true,
          crop: null, // { type, stage (0-4), waterCount, health, weeds }
          watered: false,
          weeds: false
        });
      }
    }

    this.butterflies = [
      { x: 150, y: 100, vx: 20, vy: 10, color: '#ff9ff3' },
      { x: 500, y: 350, vx: -15, vy: 12, color: '#feca57' }
    ];
  }

  setupShot(shotType) {
    if (shotType === 'start') {
      this.paused = false;
      this.shopOpen = false;
    } else if (shotType === 'play') {
      // Pre-seed beds with different growth stages
      const cropTypes = Object.keys(CONFIG.CROPS);
      this.beds.forEach((bed, idx) => {
        bed.tilled = true;
        const ctype = cropTypes[idx % cropTypes.length];
        const stage = (idx % 4) + 1; // 1 to 4
        bed.crop = {
          type: ctype,
          stage: stage,
          waterCount: stage,
          weeds: idx % 7 === 0
        };
        bed.watered = idx % 2 === 0;
      });
      this.gardener.x = 250;
      this.gardener.y = 250;
      this.gardener.wateringTimer = 0.5;
      this.coins = 120;
      this.seeds.tomato = 5;
      this.seeds.pumpkin = 2;
    } else if (shotType === 'end') {
      this.seasonEndSummary = true;
      this.score = 850;
      this.coins = 300;
      this.harvests.tomato = 12;
      this.harvests.pumpkin = 5;
    }
  }

  update(dt, input) {
    if (this.paused || this.gameOver || this.seasonEndSummary) return;

    // Day progression
    this.dayTime += dt / CONFIG.DAY_SECONDS;
    if (this.dayTime >= 1) {
      this.dayTime = 0;
      this.advanceDay();
    }

    // Gardener movement
    let dx = 0;
    let dy = 0;
    if (input.keys['KeyW'] || input.keys['ArrowUp']) dy -= 1;
    if (input.keys['KeyS'] || input.keys['ArrowDown']) dy += 1;
    if (input.keys['KeyA'] || input.keys['ArrowLeft']) dx -= 1;
    if (input.keys['KeyD'] || input.keys['ArrowRight']) dx += 1;

    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    this.gardener.vx = dx * this.gardener.speed;
    this.gardener.vy = dy * this.gardener.speed;
    this.gardener.x += this.gardener.vx * dt;
    this.gardener.y += this.gardener.vy * dt;

    // Clamp inside garden bounds
    this.gardener.x = Math.max(80, Math.min(650, this.gardener.x));
    this.gardener.y = Math.max(120, Math.min(480, this.gardener.y));

    if (dx > 0) this.gardener.facing = 'right';
    if (dx < 0) this.gardener.facing = 'left';
    if (dy > 0) this.gardener.facing = 'down';
    if (dy < 0) this.gardener.facing = 'up';

    if (this.gardener.wateringTimer > 0) {
      this.gardener.wateringTimer -= dt;
    }

    // Butterflies
    this.butterflies.forEach(b => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < 50 || b.x > 700) b.vx *= -1;
      if (b.y < 80 || b.y > 520) b.vy *= -1;
    });

    // Handle tool shortcuts 1-5
    if (input.keys['Digit1']) this.selectedTool = 'hoe';
    if (input.keys['Digit2']) this.selectedTool = 'seed';
    if (input.keys['Digit3']) this.selectedTool = 'water';
    if (input.keys['Digit4']) this.selectedTool = 'basket';
    if (input.keys['Digit5']) this.selectedTool = 'weed';
  }

  advanceDay() {
    this.day++;
    if (this.day > CONFIG.DAYS_PER_SEASON) {
      this.day = 1;
      this.seasonIndex++;
      if (this.seasonIndex >= CONFIG.SEASONS.length) {
        this.gameOver = true;
        this.seasonEndSummary = true;
      }
    }

    // Random weed growth
    this.beds.forEach(bed => {
      if (bed.tilled && !bed.crop && this.rng.next() < 0.25) {
        bed.weeds = true;
      }
      // Reset water each day
      bed.watered = false;
    });
  }

  interactBed(bed) {
    if (this.selectedTool === 'hoe') {
      bed.tilled = true;
      bed.weeds = false;
    } else if (this.selectedTool === 'weed') {
      bed.weeds = false;
    } else if (this.selectedTool === 'seed') {
      if (bed.tilled && !bed.crop && this.seeds[this.selectedCrop] > 0) {
        this.seeds[this.selectedCrop]--;
        bed.crop = {
          type: this.selectedCrop,
          stage: 1,
          waterCount: 0,
          weeds: false
        };
      }
    } else if (this.selectedTool === 'water') {
      if (bed.tilled) {
        bed.watered = true;
        this.gardener.wateringTimer = 0.4;
        if (bed.crop && bed.crop.stage < 4 && !bed.weeds) {
          bed.crop.waterCount++;
          const cropConfig = CONFIG.CROPS[bed.crop.type];
          if (bed.crop.waterCount >= cropConfig.waterNeeded) {
            bed.crop.stage++;
            bed.crop.waterCount = 0;
          }
        }
      }
    } else if (this.selectedTool === 'basket') {
      if (bed.crop && bed.crop.stage === 4) {
        const ctype = bed.crop.type;
        this.harvests[ctype]++;
        const val = CONFIG.CROPS[ctype].value;
        this.coins += val;
        this.score += val + 25;
        bed.crop = null;
      }
    }
  }

  buySeed(cropType) {
    const cost = CONFIG.CROPS[cropType].seedCost;
    if (this.coins >= cost) {
      this.coins -= cost;
      this.seeds[cropType]++;
    }
  }

  sellAll() {
    let total = 0;
    for (const ctype in this.harvests) {
      total += this.harvests[ctype] * CONFIG.CROPS[ctype].value;
      this.harvests[ctype] = 0;
    }
    this.coins += total;
  }
}
