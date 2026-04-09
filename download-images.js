// Run once: node download-images.js
const https = require('https');
const fs = require('fs');
const path = require('path');

const images = [
  { file: 'hero-main.jpg',       url: 'https://image.pollinations.ai/prompt/futuristic%20technology%20laboratory%20holographic%20displays%20dark%20cyberpunk%20neon%20blue%20purple%20glowing%20circuits%20ultra%20wide?width=1400&height=480&seed=7742&nologo=true&model=flux' },
  { file: 'bento-network.jpg',   url: 'https://image.pollinations.ai/prompt/abstract%20technology%20network%20nodes%20dark%20background%20neon%20cyan%20lines%20connecting%20minimal?width=700&height=400&seed=9921&nologo=true&model=flux' },
  { file: 'bento-server.jpg',    url: 'https://image.pollinations.ai/prompt/futuristic%20server%20room%20data%20center%20holographic%20blue%20neon%20dark%20cyberpunk%20wide%20panoramic?width=900&height=280&seed=3318&nologo=true&model=flux' },
  { file: 'svc-workflow.jpg',    url: 'https://image.pollinations.ai/prompt/abstract%20workflow%20flowchart%20glowing%20neon%20nodes%20dark%20background%20connected%20data%20streams?width=700&height=525&seed=1101&nologo=true&model=flux' },
  { file: 'svc-apps.jpg',        url: 'https://image.pollinations.ai/prompt/software%20code%20terminal%20screen%20glowing%20blue%20neon%20dark%20cyberpunk%20programming%20aesthetic%20wide?width=700&height=525&seed=4455&nologo=true&model=flux' },
  { file: 'svc-intelligence.jpg',url: 'https://image.pollinations.ai/prompt/artificial%20intelligence%20neural%20network%20visualization%20glowing%20purple%20cyan%20dark%20background%20abstract%20brain?width=700&height=525&seed=8832&nologo=true&model=flux' },
  { file: 'svc-consulting.jpg',  url: 'https://image.pollinations.ai/prompt/strategic%20planning%20holographic%20data%20visualization%20dark%20office%20neon%20screens%20cyberpunk%20boardroom?width=700&height=525&seed=2290&nologo=true&model=flux' },
  { file: 'svc-ux.jpg',          url: 'https://image.pollinations.ai/prompt/UI%20design%20interface%20holographic%20screens%20floating%20panels%20dark%20neon%20futuristic%20designer%20workspace%20blue?width=700&height=525&seed=6641&nologo=true&model=flux' },
  { file: 'svc-integration.jpg', url: 'https://image.pollinations.ai/prompt/server%20infrastructure%20interconnected%20nodes%20glowing%20network%20dark%20neon%20green%20cyberpunk%20technology?width=700&height=525&seed=5509&nologo=true&model=flux' },
  { file: 'about-hero.jpg',      url: 'https://image.pollinations.ai/prompt/futuristic%20technology%20team%20working%20dark%20lab%20holographic%20interfaces%20neon%20blue%20collaboration%20cinematic?width=1400&height=520&seed=2241&nologo=true&model=flux' },
  { file: 'team-kael.jpg',       url: 'https://image.pollinations.ai/prompt/professional%20portrait%20futuristic%20studio%20dark%20background%20neon%20blue%20dramatic%20lighting%20person%20engineer%20male?width=400&height=520&seed=1001&nologo=true&model=flux' },
  { file: 'team-sasha.jpg',      url: 'https://image.pollinations.ai/prompt/professional%20portrait%20futuristic%20studio%20dark%20background%20neon%20purple%20dramatic%20lighting%20person%20designer%20female?width=400&height=520&seed=2002&nologo=true&model=flux' },
  { file: 'team-dex.jpg',        url: 'https://image.pollinations.ai/prompt/professional%20portrait%20futuristic%20studio%20dark%20background%20neon%20green%20dramatic%20lighting%20person%20engineer%20male?width=400&height=520&seed=3003&nologo=true&model=flux' },
  { file: 'team-mira.jpg',       url: 'https://image.pollinations.ai/prompt/professional%20portrait%20futuristic%20studio%20dark%20background%20cyan%20blue%20dramatic%20lighting%20person%20strategist%20female?width=400&height=520&seed=4004&nologo=true&model=flux' },
];

const outDir = path.join(__dirname, 'images');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

const sleep = ms => new Promise(r => setTimeout(r, ms));

function download(file, url) {
  return new Promise((resolve, reject) => {
    const dest = path.join(outDir, file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
      console.log(`  skip (exists): ${file}`);
      resolve(true);
      return;
    }
    const out = fs.createWriteStream(dest);
    function get(u) {
      https.get(u, res => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          out.close();
          get(res.headers.location);
          return;
        }
        res.pipe(out);
        out.on('finish', () => {
          out.close();
          const size = fs.statSync(dest).size;
          if (size < 5000) {
            const txt = fs.readFileSync(dest, 'utf8').slice(0, 60);
            console.log(`  ✗ ${file} (${size}B) — ${txt}`);
            fs.unlinkSync(dest);
            resolve(false);
          } else {
            console.log(`  ✓ ${file} (${(size/1024).toFixed(0)}KB)`);
            resolve(true);
          }
        });
      }).on('error', err => {
        fs.existsSync(dest) && fs.unlinkSync(dest);
        reject(err);
      });
    }
    get(url);
  });
}

(async () => {
  const failed = [];
  for (const img of images) {
    const ok = await download(img.file, img.url);
    if (!ok) failed.push(img);
    await sleep(4000); // 4s between requests — well under rate limit
  }

  if (failed.length > 0) {
    console.log(`\nRetrying ${failed.length} failed images (extra delay)...`);
    for (const img of failed) {
      await sleep(8000);
      await download(img.file, img.url);
    }
  }

  const final = fs.readdirSync(outDir).filter(f => f.endsWith('.jpg'));
  console.log(`\nDone. ${final.length}/${images.length} images saved.`);
})();
