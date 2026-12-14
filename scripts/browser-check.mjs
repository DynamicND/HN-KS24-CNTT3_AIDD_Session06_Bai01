import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const variant = process.argv[2];
const app = resolve(process.argv[3] || `app-${variant}`);
// Keep repeated verification deterministic without deleting the database file.
if(existsSync(`${app}/server/data.db`)) {
 const resetDb = new DatabaseSync(`${app}/server/data.db`);
 resetDb.exec('DELETE FROM bookings; DELETE FROM rooms;');resetDb.close();
}
const processes=[spawn(process.execPath,['server/index.js'],{cwd:app,stdio:'pipe'}),spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5190','--strictPort'],{cwd:app,stdio:'pipe'})];
process.on('exit',()=>processes.forEach(p=>p.kill()));
for(const p of processes){p.stdout.on('data',d=>process.stdout.write(d));p.stderr.on('data',d=>process.stderr.write(d));}
await new Promise(r=>setTimeout(r,1800));
const dir = process.argv[4] || `evidence/${variant}`;
await mkdir(dir, {recursive:true});
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const context = await browser.newContext({viewport:{width:1100,height:728},locale:'vi-VN',timezoneId:'Asia/Bangkok'});
const page = await context.newPage();
const errors=[]; page.on('pageerror',e=>errors.push(e.message));
const results=[];
const log=(name,detail)=>results.push({name,detail});
const nav=async name=>{await page.locator('nav').getByRole('button',{name,exact:true}).click();await page.waitForTimeout(250);};
const snap=async name=>page.screenshot({path:`${dir}/${name}.png`,fullPage:true});
await page.goto('http://127.0.0.1:5190');
await nav('Phòng họp');
if(variant==='b') await page.getByLabel('Ngày xem lịch phòng').fill('2026-12-14');
await page.locator('article').first().waitFor(); await page.waitForTimeout(300);
if(variant==='b') {
 assert.match(await page.locator('article').first().innerText(),/09:00–10:00/);
 await page.getByLabel('Ngày xem lịch phòng').fill('2026-12-16');
 await page.waitForTimeout(250);
 assert.equal(await page.getByText('Còn trống cả ngày',{exact:true}).count(),3);
 await page.getByLabel('Ngày xem lịch phòng').fill('2026-12-14');
 await page.waitForTimeout(250);
 log('date filter','14/12 has active meetings; 16/12 has three free rooms; switching back reloads API');
}
await snap('rooms');
log('room cards',{count:await page.locator('article').count(),tables:await page.locator('table').count(),activeColor:await page.locator('nav button').filter({hasText:'Phòng họp'}).evaluate(e=>getComputedStyle(e).color)});
for(let i=0;i<3;i++){
 await nav('Phòng họp');await page.getByRole('button',{name:'Đặt phòng này',exact:true}).nth(i).click();
 assert.equal(await page.locator('select').inputValue(),String(i+1));
 if(variant==='b') assert.equal(await page.getByLabel('Ngày',{exact:true}).inputValue(),'14/12/2026');
}
log('all three room buttons','Selected correct room; B also preserved selected date');
await nav('Lịch của tôi');await page.locator('article').first().waitFor();await snap('my-bookings');
assert.equal(await page.locator('article').count(),2);
const firstTitle=await page.locator('article').first().locator('h2,h3').innerText();
page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'Hủy lịch',exact:true}).first().click();
assert.equal(await page.locator('article').count(),2);log('dismiss cancellation','Booking unchanged');
page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Hủy lịch',exact:true}).first().click();
await page.waitForTimeout(350);await snap('after-cancel');
await page.reload();await nav('Lịch của tôi');
const retained=await page.locator('article').filter({hasText:firstTitle}).count();
assert.equal(retained,variant==='b'?1:0);log('cancel + reload',{retained,expected:variant==='b'?'cancelled card preserved':'record deleted'});
await snap('cancel-reload');
await nav('Phòng họp');
if(variant==='b') await page.getByLabel('Ngày xem lịch phòng').fill('2026-12-14');
await page.getByRole('button',{name:'Đặt phòng này',exact:true}).first().click();
if(variant==='b') {
 await page.getByLabel('Nội dung').waitFor();
 await page.getByRole('button',{name:'Đặt phòng',exact:true}).last().click();
 await page.getByRole('status').filter({hasText:'Vui lòng nhập nội dung'}).waitFor();
 await page.getByLabel('Nội dung').fill('Kiểm giờ');
 await page.getByLabel('Từ',{exact:true}).fill('25:00');
 await page.getByRole('button',{name:'Đặt phòng',exact:true}).last().click();
 await page.getByRole('status').filter({hasText:'Vui lòng nhập giờ'}).waitFor();
 await page.getByLabel('Từ',{exact:true}).fill('09:00');
 log('Vietnamese validation','Empty title and invalid 24-hour time produce Vietnamese messages');
}
await page.getByLabel('Nội dung').fill('Kiểm thử đặt lại sau hủy');
if(variant==='b') {
 await page.getByLabel('Ngày',{exact:true}).fill('31/02/2026');
 await page.getByRole('button',{name:'Đặt phòng',exact:true}).last().click();
 await page.getByRole('status').filter({hasText:/ngày/i}).waitFor();
 await page.getByLabel('Ngày',{exact:true}).fill('14/12/2026');
 log('locale independent date/time','Text date dd/mm/yyyy, 24-hour text time; invalid calendar date rejected in Vietnamese');
} else await page.locator('input[type=date]').fill('2026-12-14');
await page.getByRole('button',{name:'Đặt phòng',exact:true}).last().click();
await page.getByRole('status').filter({hasText:'Đã đặt phòng'}).waitFor();log('existing booking form','Rebook cancelled slot succeeded');
await page.getByLabel('Nội dung').fill('Kiểm thử trùng giờ');
await page.getByRole('button',{name:'Đặt phòng',exact:true}).last().click();
await page.getByRole('status').filter({hasText:'Phòng đã có người đặt'}).waitFor();log('conflict','Vietnamese conflict message');await snap('booking-form');
await nav('Lịch của tôi');await page.reload();await nav('Lịch của tôi');
assert.equal(await page.locator('article').filter({hasText:'Kiểm thử đặt lại sau hủy'}).count(),1);log('new booking reload','Persisted');
await page.setViewportSize({width:390,height:844});await nav('Phòng họp');await snap('rooms-mobile');
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await nav('Lịch của tôi');await snap('my-bookings-mobile');
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));log('mobile','No horizontal overflow at 390px');
await page.route('**/api/**',route=>route.abort());await nav('Phòng họp');await page.getByRole('button',{name:'Thử lại',exact:true}).waitFor();await snap('load-error');
await page.unroute('**/api/**');await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.locator('article').first().waitFor();log('retry','Recovered after network failure');
assert.deepEqual(errors,[]);log('browser JS errors',errors);
await writeFile(`${dir}/results.json`,JSON.stringify(results,null,2));
await browser.close();console.log(JSON.stringify(results,null,2));
processes.forEach(p=>p.kill());
process.exit(0);
