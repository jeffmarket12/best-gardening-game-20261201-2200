import { buildDossier } from './vendor/makefun-game.ts';
import * as fs from 'node:fs';
import * as path from 'node:path';

function main() {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || path.join(import.meta.dirname, 'out');
  const gameDir = path.join(import.meta.dirname, 'game');
  const shotsDir = path.join(import.meta.dirname, 'screenshots');
  const targetGameDir = path.join(outputDir, 'game');
  const targetShotsDir = path.join(outputDir, 'screenshots');

  fs.mkdirSync(targetGameDir, { recursive: true });
  fs.mkdirSync(targetShotsDir, { recursive: true });

  // Copy game files recursively
  function copyRecursive(src, dest) {
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      for (const file of fs.readdirSync(src)) {
        copyRecursive(path.join(src, file), path.join(dest, file));
      }
    } else {
      fs.copyFileSync(src, dest);
    }
  }

  copyRecursive(gameDir, targetGameDir);
  copyRecursive(shotsDir, targetShotsDir);

  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  const dossierPath = path.join(outputDir, 'dossier.json');
  fs.writeFileSync(dossierPath, buildDossier(outputDir, caps));
  console.log('Successfully built dossier at', dossierPath);
}

try {
  main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
