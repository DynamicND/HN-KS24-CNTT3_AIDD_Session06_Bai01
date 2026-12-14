import {chromium} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
for(const screen of ['rooms','my-bookings','cancel-reload','booking-form']){
 const images=await Promise.all(['a','b'].map(async v=>'data:image/png;base64,'+(await readFile(`evidence/${v}/${screen}.png`)).toString('base64')));
 const page=await browser.newPage({viewport:{width:2200,height:1300},deviceScaleFactor:1});
 await page.setContent(`<html><style>body{margin:0;background:#e8edf3;font:24px system-ui}.columns{display:flex;align-items:start}.col{width:1100px}h2{margin:0;padding:16px 24px;background:white;font-size:24px}img{display:block;width:1100px}</style><div class="columns"><div class="col"><h2>A · Không có quy ước</h2><img src="${images[0]}"></div><div class="col"><h2>B · Có quy ước (sau sửa)</h2><img src="${images[1]}"></div></div></html>`);
 await page.locator('img').last().evaluate(e=>e.decode());await page.screenshot({path:`evidence/compare-${screen}.png`,fullPage:true});await page.close();
}
await browser.close();
