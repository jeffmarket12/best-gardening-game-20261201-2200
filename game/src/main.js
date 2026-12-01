import { World } from './world.js';
import { Renderer } from './render.js';
import { Input } from './input.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const urlParams = new URLSearchParams(window.location.search);
const queryShot = urlParams.get('shot');
const seedParam = parseInt(urlParams.get('seed') || '1', 10);

const world = new World(seedParam);
const input = new Input(canvas);
const renderer = new Renderer(ctx);

world.input = input;

if (queryShot) {
  world.setupShot(queryShot);
}

// Click handling for beds, shop, and toolbar
canvas.addEventListener('click', e => {
  const clickPos = input.consumeClick();
  if (!clickPos) return;

  if (queryShot === 'start') {
    // Start game on click
    window.location.search = '?shot=play';
    return;
  }

  // Check title screen dismissal
  if (!queryShot && world.day === 1 && world.seasonIndex === 0 && !world.shopOpen && !world.seasonEndSummary && world.coins === 50 && world.score === 0 && clickPos.y > 100) {
    world.coins = 50; // just dismiss
    return;
  }

  // Check shop click
  if (world.shopOpen) {
    if (clickPos.x >= 520 && clickPos.x <= 620) {
      let idx = Math.floor((clickPos.y - 180) / 50);
      const cropTypes = ['tomato', 'carrot', 'pumpkin', 'sunflower', 'strawberry'];
      if (idx >= 0 && idx < cropTypes.length) {
        world.buySeed(cropTypes[idx]);
      }
    }
    if (clickPos.x >= 150 && clickPos.x <= 650 && clickPos.y >= 100 && clickPos.y <= 500) {
      // inside shop modal
    } else {
      world.shopOpen = false;
    }
    return;
  }

  // Check toolbar clicks
  if (clickPos.y >= 540) {
    if (clickPos.x >= 20 && clickPos.x <= 120) world.selectedTool = 'hoe';
    if (clickPos.x >= 130 && clickPos.x <= 230) world.selectedTool = 'seed';
    if (clickPos.x >= 240 && clickPos.x <= 340) world.selectedTool = 'water';
    if (clickPos.x >= 350 && clickPos.x <= 450) world.selectedTool = 'basket';
    if (clickPos.x >= 460 && clickPos.x <= 560) world.selectedTool = 'weed';
    if (clickPos.x >= 580 && clickPos.x <= 670) world.shopOpen = !world.shopOpen;
    if (clickPos.x >= 685 && clickPos.x <= 780) world.sellAll();
    return;
  }

  // Check bed clicks
  world.beds.forEach(bed => {
    if (clickPos.x >= bed.x && clickPos.x <= bed.x + 56 &&
        clickPos.y >= bed.y && clickPos.y <= bed.y + 56) {
      world.interactBed(bed);
    }
  });
});

window.addEventListener('keydown', e => {
  if (queryShot === 'start') {
    window.location.search = '?shot=play';
    return;
  }
  if (e.code === 'KeyP') world.paused = !world.paused;
  if (e.code === 'KeyR') {
    if (world.seasonEndSummary) {
      window.location.reload();
    }
  }
  if (e.code === 'KeyB') world.shopOpen = !world.shopOpen;
  if (e.code === 'KeyN') world.advanceDay();
});

let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  world.update(dt, input);
  renderer.render(world, queryShot);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
