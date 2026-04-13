#!/usr/bin/env node
/**
 * build-pdf.cjs
 * Renders the EP4 UTM Tracker lead magnet PDF using the Sovereign-Bunker
 * render pipeline (render_split.py -> render_reportlab.py).
 *
 * Usage:
 *   node build-pdf.cjs
 *
 * Output: public/ep4-utm-tracking-system.pdf
 *
 * The render pipeline lives in the Sovereign-Bunker repo. This script resolves
 * it relative to this repo's expected sibling layout:
 *   /projects/armory-utm-tracker/   <-- this repo
 *   /projects/Sovereign-Bunker/     <-- render scripts + source markdown
 */

'use strict';

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const REPO_ROOT = __dirname;
const BUNKER = path.resolve(REPO_ROOT, '..', 'Sovereign-Bunker');
const RENDER_SCRIPT = path.join(BUNKER, 'scripts', 'render-lead-magnet', 'render_split.py');
const SOURCE_MD = path.join(BUNKER, 'products', 'lead-magnets', 'ep4-utm-tracking-system.md');
const OUTPUT_PDF = path.join(REPO_ROOT, 'public', 'ep4-utm-tracking-system.pdf');

function check(filePath, label) {
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: ${label} not found at ${filePath}`);
    process.exit(1);
  }
}

check(BUNKER, 'Sovereign-Bunker repo');
check(RENDER_SCRIPT, 'render_split.py');
check(SOURCE_MD, 'EP4 source markdown');

console.log('Rendering EP4 UTM Tracker lead magnet PDF...');
console.log(`  Source : ${SOURCE_MD}`);
console.log(`  Output : ${OUTPUT_PDF}`);

try {
  execSync(`python3 "${RENDER_SCRIPT}" "${SOURCE_MD}" "${OUTPUT_PDF}"`, {
    stdio: 'inherit',
    cwd: REPO_ROOT,
  });
} catch (err) {
  console.error('Render failed:', err.message);
  process.exit(1);
}

const stats = fs.statSync(OUTPUT_PDF);
const kb = Math.round(stats.size / 1024);
console.log(`Done. ${OUTPUT_PDF} (${kb} KB)`);
