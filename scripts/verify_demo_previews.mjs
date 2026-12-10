import http from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const root=resolve('packages/demo-preview/dist');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    let file=resolve(root,`.${decodeURIComponent(url.pathname)}`);
    if(!file.startsWith(root))throw Error('invalid path');
    if((await stat(file)).isDirectory())file=join(file,'index.html');
    res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(resolve=>server.listen(4175,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const slugs=['restaurant','real-estate','ecommerce','healthcare','education','hotel','agency','automotive','architecture','portfolio'];
let failures=0;
await mkdir('test-results/demo',{recursive:true});
for(const slug of slugs){
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(`http://127.0.0.1:4175/${slug}/`,{waitUntil:'networkidle'});
  const cards=await page.locator('.card').count();
  await page.locator('.story-image').scrollIntoViewIfNeeded();
  await page.locator('.cards').scrollIntoViewIfNeeded();
  const brokenImages=await page.locator('img').evaluateAll(images=>images.filter(image=>image.complete&&image.naturalWidth===0).map(image=>image.src));
  await page.locator('.card-title').first().click();
  const detail=await page.locator('#detail').evaluate(dialog=>dialog.open);
  if(slug==='ecommerce'){
    await page.locator('#detail-add').click();
    if(!(await page.locator('#bag-content').textContent()).includes('Arc Lounge Chair'))errors.push('Bag did not include selected object');
    await page.locator('#bag-dialog .dialog-close').click();
  }else if(slug==='automotive'){
    await page.locator('#detail-compare').click();
    if(!(await page.locator('#bag-content').textContent()).includes('Astra GT'))errors.push('Comparison did not include selected vehicle');
    await page.locator('#bag-dialog .dialog-close').click();
  }else if(slug==='portfolio'){
    const href=await page.locator('#detail-content a').getAttribute('href');
    if(!href?.includes('personal-projects-restaurant'))errors.push('Portfolio project link missing');
    await page.locator('#detail .dialog-close').click();
  }else{
    await page.locator('#detail .dialog-close').click();
  }
  await page.locator('[data-save]').nth(slug==='automotive'?1:0).click();
  await page.locator('#saved-toggle').click();
  const savedCount=await page.locator('.card').count();
  await page.locator('#saved-toggle').click();
  await page.locator('#search').fill('zzz-no-match');
  const empty=await page.locator('.empty').count();
  await page.locator('#search').fill('');
  await page.locator('#item-select').selectOption({index:1});
  await page.locator('input[name="name"]').fill('Alex Demo');
  await page.locator('input[name="email"]').fill('alex@example.com');
  for(const input of await page.locator('#action-form input[type="date"]').all()){const date=new Date();date.setDate(date.getDate()+7+(await input.getAttribute('name')==='checkOut'?2:0));await input.fill(date.toISOString().slice(0,10));}
  for(const input of await page.locator('#action-form input[type="time"]').all())await input.fill('19:00');
  for(const select of await page.locator('#action-form select').all()){if(await select.inputValue()==='')await select.selectOption({index:1});}
  await page.locator('#action-form button[type="submit"]').click();
  const submitted=(await page.locator('#form-status').textContent()).includes('saved for this demo');
  const desktopOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  await page.setViewportSize({width:390,height:844});
  const mobileOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  if(['restaurant','automotive','portfolio'].includes(slug))await page.screenshot({path:`test-results/demo/${slug}.png`,fullPage:true});
  const ok=cards>=6&&brokenImages.length===0&&detail&&savedCount===(slug==='automotive'?2:1)&&empty===1&&submitted&&!desktopOverflow&&!mobileOverflow&&errors.length===0;
  console.log(`${ok?'PASS':'FAIL'} ${slug} cards=${cards} images=${brokenImages.length} detail=${detail} saved=${savedCount} empty=${empty} submitted=${submitted} overflow=${desktopOverflow}/${mobileOverflow} errors=${JSON.stringify(errors)}`);
  if(!ok)failures++;
  await page.close();
}
await browser.close();
server.close();
if(failures)process.exitCode=1;
