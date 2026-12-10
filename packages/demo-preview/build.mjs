import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sites } from './sites.mjs';

const base = dirname(fileURLToPath(import.meta.url));
const links = {
  'Saffron Experience':'https://personal-projects-restaurant-the-ceo-s.vercel.app',
  'Beyond Properties':'https://personal-projects-real-estate-the-ceo-s.vercel.app',
  'Urban Experience':'https://personal-projects-ecommerce-the-ceo-s.vercel.app',
  'Health Beyond Limits':'https://personal-projects-healthcare-the-ceo-s.vercel.app',
  'Future Campus':'https://personal-projects-education-the-ceo-s.vercel.app',
  'Escape the Ordinary':'https://personal-projects-hotel-the-ceo-s.vercel.app',
  'Creative Universe':'https://personal-projects-agency-the-ceo-s.vercel.app',
  'AutoVerse':'https://personal-projects-automotive-the-ceo-s.vercel.app',
  'Form & Space':'https://personal-projects-architecture-the-ceo-s.vercel.app',
};

for (const [slug, config] of Object.entries(sites)) {
  const preview = {...config, items:config.items.map((item,index)=>({...item,image:slug==='portfolio'?item.image:`${slug}-${index+1}`}))};
  const output = join(base, 'dist', slug);
  await mkdir(join(output, 'assets'), {recursive:true});
  await cp(join(base, 'app.js'), join(output, 'app.js'));
  await cp(join(base, 'style.css'), join(output, 'style.css'));
  const assets = new Set([preview.hero, ...preview.items.map(item => item.image)]);
  for (const asset of assets) await cp(join(base, 'assets', `${asset}.webp`), join(output, 'assets', `${asset}.webp`));
  await writeFile(join(output, 'site.json'), JSON.stringify({...preview, slug, projectLinks:slug==='portfolio'?links:undefined}));
  await writeFile(join(output, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f8f7f2"><meta name="description" content="Interactive fictional concept preview for ${config.name}. Explore a complete UI with illustrative data and original generated imagery."><title>${config.name} — interactive demo</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="./style.css"><script type="module" src="./app.js"></script></head><body><div id="app"></div></body></html>`);
  console.log(`${slug}: ${assets.size} images, ${config.items.length} items`);
}
