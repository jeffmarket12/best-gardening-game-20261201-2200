import { CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(world, queryShot) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 800, 600);

    // Season palettes & backgrounds
    const season = CONFIG.SEASONS[world.seasonIndex];
    let bgGradient = ctx.createLinearGradient(0, 0, 0, 600);
    if (season === 'Spring') {
      bgGradient.addColorStop(0, '#74b9ff');
      bgGradient.addColorStop(1, '#55efc4');
    } else if (season === 'Summer') {
      bgGradient.addColorStop(0, '#0984e3');
      bgGradient.addColorStop(1, '#00b894');
    } else if (season === 'Autumn') {
      bgGradient.addColorStop(0, '#fab1a0');
      bgGradient.addColorStop(1, '#e17055');
    } else {
      bgGradient.addColorStop(0, '#dfe6e9');
      bgGradient.addColorStop(1, '#b2bec3');
    }
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 800, 600);

    // Grass garden area
    ctx.fillStyle = season === 'Winter' ? '#dfe6e9' : '#27ae60';
    ctx.fillRect(60, 100, 620, 420);

    // Pond
    ctx.fillStyle = '#0984e3';
    ctx.beginPath();
    ctx.ellipse(620, 440, 50, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#74b9ff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Beds
    world.beds.forEach(bed => {
      // Hover check
      const hovered = Math.abs(world.input?.mouse.x - (bed.x + 28)) < 28 &&
                      Math.abs(world.input?.mouse.y - (bed.y + 28)) < 28;

      ctx.fillStyle = bed.tilled ? (bed.watered ? '#5a3d28' : '#8B4513') : '#27ae60';
      if (hovered) ctx.fillStyle = '#e17055';
      ctx.fillRect(bed.x, bed.y, 56, 56);
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 2;
      ctx.strokeRect(bed.x, bed.y, 56, 56);

      // Crop rendering
      if (bed.crop) {
        this.renderCrop(ctx, bed.x + 28, bed.y + 28, bed.crop);
      }

      // Weeds
      if (bed.weeds) {
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(bed.x + 8, bed.y + 8, 12, 12);
        ctx.fillRect(bed.x + 36, bed.y + 36, 14, 14);
      }
    });

    // Butterflies
    world.butterflies.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gardener
    this.renderGardener(ctx, world.gardener);

    // Top UI Bar
    this.renderUI(ctx, world, season);

    // Bottom Tool Bar & Shop toggle
    this.renderToolbar(ctx, world);

    // Shop modal
    if (world.shopOpen) {
      this.renderShop(ctx, world);
    }

    // Title screen overlay (unless query shot is play)
    if (queryShot === 'start' || (!queryShot && world.day === 1 && world.seasonIndex === 0 && !world.shopOpen && !world.seasonEndSummary && world.coins === 50 && world.score === 0)) {
      this.renderTitleScreen(ctx);
    }

    // Season summary overlay
    if (world.seasonEndSummary) {
      this.renderSummaryScreen(ctx, world);
    }
  }

  renderCrop(ctx, x, y, crop) {
    const stage = crop.stage;
    if (stage === 1) {
      // Seed / Sprout
      ctx.fillStyle = '#ffeaa7';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 2) {
      // Small plant
      ctx.fillStyle = '#00b894';
      ctx.fillRect(x - 4, y - 6, 8, 12);
    } else if (stage === 3) {
      // Bush / Flowering
      ctx.fillStyle = CONFIG.CROPS[crop.type].color;
      ctx.beginPath();
      ctx.arc(x, y - 4, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 4) {
      // Ripe crop with sparkle
      ctx.fillStyle = CONFIG.CROPS[crop.type].color;
      ctx.beginPath();
      ctx.arc(x, y - 4, 16, 0, Math.PI * 2);
      ctx.fill();
      // Sparkle
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 8, y - 16, 4, 4);
      ctx.fillRect(x - 12, y + 4, 4, 4);
    }
  }

  renderGardener(ctx, g) {
    ctx.save();
    ctx.translate(g.x, g.y);

    // Body
    ctx.fillStyle = '#0984e3';
    ctx.fillRect(-12, -16, 24, 28);

    // Head
    ctx.fillStyle = '#fab1a0';
    ctx.beginPath();
    ctx.arc(0, -24, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hat
    ctx.fillStyle = '#e17055';
    ctx.fillRect(-14, -32, 28, 6);

    // Watering can (always in hand)
    ctx.fillStyle = '#b2bec3';
    ctx.fillRect(10, -10, 16, 10);
    ctx.fillStyle = '#636e72';
    ctx.fillRect(24, -14, 4, 14);

    // Water stream animation when watering
    if (g.wateringTimer > 0) {
      ctx.fillStyle = '#74b9ff';
      ctx.fillRect(28, 2, 4, 16);
      ctx.fillRect(34, 10, 3, 12);
    }

    ctx.restore();
  }

  renderUI(ctx, world, season) {
    // Top banner
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, 800, 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Coins: ${world.coins}`, 20, 20);
    ctx.fillText(`Score: ${world.score}`, 140, 20);
    ctx.fillText(`Season: ${season} (Day ${world.day}/10)`, 280, 20);

    // Inventory row
    ctx.font = '12px sans-serif';
    const seedsStr = Object.entries(world.seeds).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)} ${v}`).join(', ');
    const harvestStr = Object.entries(world.harvests).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)} ${v}`).join(', ');
    ctx.fillText(`Seeds: ${seedsStr}`, 20, 42);
    ctx.fillText(`Harvest: ${harvestStr}`, 400, 42);

    // Sun/Moon dial
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    const dialX = 650 + Math.cos(world.dayTime * Math.PI * 2) * 20;
    const dialY = 25 + Math.sin(world.dayTime * Math.PI * 2) * 15;
    ctx.arc(dialX, dialY, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  renderToolbar(ctx, world) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 540, 800, 60);

    const tools = [
      { id: 'hoe', label: '[1] Hoe' },
      { id: 'seed', label: `[2] Seed (${world.selectedCrop})` },
      { id: 'water', label: '[3] Water' },
      { id: 'basket', label: '[4] Harvest' },
      { id: 'weed', label: '[5] Weed' }
    ];

    tools.forEach((t, i) => {
      ctx.fillStyle = world.selectedTool === t.id ? '#00b894' : '#636e72';
      ctx.fillRect(20 + i * 110, 550, 100, 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = '13px sans-serif';
      ctx.fillText(t.label, 30 + i * 110, 575);
    });

    // Shop button
    ctx.fillStyle = '#e17055';
    ctx.fillRect(580, 550, 90, 40);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('[B] Shop', 600, 575);

    // Sell button
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(685, 550, 95, 40);
    ctx.fillStyle = '#2d3436';
    ctx.fillText('Sell Crops', 700, 575);
  }

  renderShop(ctx, world) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(150, 100, 500, 400);

    ctx.strokeStyle = '#00b894';
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 100, 500, 400);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Seed & Crop Shop (Press B to Close)', 180, 140);

    let i = 0;
    for (const ctype in CONFIG.CROPS) {
      const crop = CONFIG.CROPS[ctype];
      ctx.font = '16px sans-serif';
      ctx.fillText(`${crop.name} - Cost: ${crop.seedCost}c (Have: ${world.seeds[ctype]})`, 180, 200 + i * 50);
      ctx.fillStyle = '#00b894';
      ctx.fillRect(520, 180 + i * 50, 100, 30);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Buy Seed', 535, 200 + i * 50);
      i++;
    }
  }

  renderTitleScreen(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = '#00b894';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('VERDANT ACRES', 230, 180);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText('The Ultimate Gardening Experience', 260, 230);

    ctx.fillStyle = '#f1c40f';
    ctx.font = '16px sans-serif';
    ctx.fillText('Objective: Cultivate crops, harvest ripe yields, and earn max coins!', 160, 290);
    ctx.fillText('Controls: WASD to walk, Mouse click to till/seed/water/harvest', 160, 330);
    ctx.fillText('Tools: [1] Hoe [2] Seeds [3] Watering Can [4] Harvest [5] Weeds [B] Shop', 140, 370);

    ctx.fillStyle = '#74b9ff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Click anywhere or press any key to start playing!', 190, 460);
  }

  renderSummaryScreen(ctx, world) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('YEAR COMPLETED!', 240, 150);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Final Score: ${world.score}`, 320, 230);
    ctx.fillText(`Total Coins: ${world.coins}`, 320, 270);

    ctx.fillText('Harvest Summary:', 320, 330);
    let i = 0;
    for (const ctype in world.harvests) {
      ctx.fillText(`${CONFIG.CROPS[ctype].name}: ${world.harvests[ctype]}`, 320, 370 + i * 30);
      i++;
    }

    ctx.fillStyle = '#00b894';
    ctx.fillText('Press R to Restart Game', 290, 520);
  }
}
