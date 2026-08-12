#!/usr/bin/env node
/**
 * generate-video-thumb.cjs
 *
 * Pulls the YouTube thumbnail for the walkthrough video (from theme.config.js)
 * and composites a play button overlay via Pillow. Same thumbnail source as
 * campaign.metadata.youtube.thumbnail in the content engine.
 *
 * Output: public/imageforge/assets/video-thumbnail.png
 *
 * Usage:
 *   npm run video-thumb
 *   node scripts/generate-video-thumb.cjs
 *   node scripts/generate-video-thumb.cjs -- dQw4w9WcXgQ   # override video ID
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const THEME_PATH = path.join(ROOT, 'theme.config.js');
const OUTPUT_DIR = path.join(ROOT, 'public', 'imageforge', 'assets');
const OUTPUT_PATH = path.join(OUTPUT_DIR, 'video-thumbnail.png');
const TEMP_THUMB = path.join(OUTPUT_DIR, '_yt-thumb-raw.jpg');

// ── Read video ID ──────────────────────────────────────────

function getVideoId() {
    // CLI override: node script.cjs -- VIDEO_ID
    const dashIdx = process.argv.indexOf('--');
    if (dashIdx !== -1 && process.argv[dashIdx + 1]) {
        return process.argv[dashIdx + 1].trim();
    }

    // Read from theme.config.js
    const src = fs.readFileSync(THEME_PATH, 'utf-8');
    const match = src.match(/walkthroughVideoId\s*:\s*['"]([^'"]+)['"]/);
    if (!match || !match[1] || match[1] === 'YOUR_VIDEO_ID') {
        return null;
    }
    return match[1];
}

// ── Download file ──────────────────────────────────────────

function download(url, dest) {
    return new Promise((resolve, reject) => {
        const follow = (u) => {
            https.get(u, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    follow(res.headers.location);
                    return;
                }
                if (res.statusCode !== 200) {
                    reject(new Error(`HTTP ${res.statusCode} for ${u}`));
                    return;
                }
                const ws = fs.createWriteStream(dest);
                res.pipe(ws);
                ws.on('finish', () => ws.close(resolve));
                ws.on('error', reject);
            }).on('error', reject);
        };
        follow(url);
    });
}

// ── Pillow overlay script ──────────────────────────────────

const PILLOW_SCRIPT = `
import sys
from PIL import Image, ImageDraw

input_path = sys.argv[1]
output_path = sys.argv[2]

img = Image.open(input_path).convert('RGBA')
w, h = img.size

# Create overlay
overlay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
draw = ImageDraw.Draw(overlay)

# Semi-transparent dark scrim (subtle, not heavy)
draw.rectangle([(0, 0), (w, h)], fill=(0, 0, 0, 50))

# Play button circle
cx, cy = w // 2, h // 2
radius = min(w, h) // 8
# Circle shadow
draw.ellipse(
    [cx - radius - 2, cy - radius - 2, cx + radius + 2, cy + radius + 2],
    fill=(0, 0, 0, 100)
)
# Circle fill
draw.ellipse(
    [cx - radius, cy - radius, cx + radius, cy + radius],
    fill=(24, 181, 240, 220)
)

# Play triangle (pointing right)
tri_size = radius * 0.55
offset = tri_size * 0.15  # slight right offset so it looks centered
points = [
    (cx - tri_size * 0.4 + offset, cy - tri_size),
    (cx - tri_size * 0.4 + offset, cy + tri_size),
    (cx + tri_size * 0.8 + offset, cy),
]
draw.polygon(points, fill=(255, 255, 255, 240))

# Composite
result = Image.alpha_composite(img, overlay)
result = result.convert('RGB')
result.save(output_path, 'PNG', quality=95)
print(f'OK: {w}x{h}')
`;

// ── Main ───────────────────────────────────────────────────

async function main() {
    const videoId = getVideoId();

    if (!videoId) {
        console.log('Video Thumbnail Generator');
        console.log('=========================');
        console.log('');
        console.log('No video ID configured.');
        console.log('');
        console.log('Set it in theme.config.js:');
        console.log('  walkthroughVideoId: \'your-youtube-video-id\'');
        console.log('');
        console.log('Or pass it directly:');
        console.log('  node scripts/generate-video-thumb.cjs -- dQw4w9WcXgQ');
        process.exit(1);
    }

    console.log(`Video ID: ${videoId}`);

    // Try maxresdefault first, fall back to hqdefault
    const thumbUrls = [
        `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    ];

    let downloaded = false;
    for (const url of thumbUrls) {
        try {
            console.log(`Downloading: ${url}`);
            await download(url, TEMP_THUMB);
            // Check file isn't the default gray placeholder (very small file)
            const stat = fs.statSync(TEMP_THUMB);
            if (stat.size > 5000) {
                downloaded = true;
                break;
            }
        } catch {
            continue;
        }
    }

    if (!downloaded) {
        console.error('Failed to download YouTube thumbnail. Check the video ID.');
        process.exit(1);
    }

    // Write inline Python script to temp file
    const pyScript = path.join(OUTPUT_DIR, '_overlay.py');
    fs.writeFileSync(pyScript, PILLOW_SCRIPT);

    try {
        // Find Python
        let python = 'python3';
        try {
            execSync(`${python} --version`, { stdio: 'ignore' });
        } catch {
            python = 'python';
        }

        console.log('Compositing play button overlay...');
        const result = execSync(
            `${python} "${pyScript}" "${TEMP_THUMB}" "${OUTPUT_PATH}"`,
            { encoding: 'utf-8' }
        );
        console.log(`Generated: ${result.trim()}`);
        console.log(`Output: ${path.relative(ROOT, OUTPUT_PATH)}`);
        console.log('');
        console.log(`YouTube link: https://youtube.com/watch?v=${videoId}`);
    } finally {
        // Clean up temp files
        try { fs.unlinkSync(pyScript); } catch {}
        try { fs.unlinkSync(TEMP_THUMB); } catch {}
    }
}

main().catch(err => {
    console.error(err.message);
    process.exit(1);
});
