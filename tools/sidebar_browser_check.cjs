const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd();const {chromium}=require(path.join(root,'.runtime/browser-test/node_modules/playwright-core'));
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});const checks=[],errors=[];let posts=0;
try{for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const context=await browser.newContext({viewport:{width,height}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/**',route=>{if(route.request().method()==='POST'){posts++;return route.abort()}return route.continue()});
 await page.goto('http://127.0.0.1:8769',{waitUntil:'networkidle'});await page.locator('#view .hero').waitFor();const side=page.locator('#workspace-sidebar'),toggle=page.locator('#sidebar-toggle');assert.equal(await side.isVisible(),name==='desktop');checks.push(name+': appropriate initial visibility');
 if(name==='mobile')await toggle.click();assert(await side.isVisible());await toggle.focus();await page.keyboard.press('Space');assert.equal(await side.isVisible(),false);assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await side.evaluate(n=>n.inert));checks.push(name+': keyboard collapse and accessible state');
 await page.reload({waitUntil:'networkidle'});assert.equal(await side.isVisible(),false);checks.push(name+': collapsed preference survives reload');
 await toggle.click();assert(await side.isVisible());await page.locator('#nav button[data-page="documents"]').click();assert.equal(await page.locator('#page-title').textContent(),'Documents & evidence');checks.push(name+': reopened navigation works');
 await page.reload({waitUntil:'networkidle'});assert(await side.isVisible());checks.push(name+': expanded preference survives reload');
 await toggle.click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks.push(name+': no horizontal overflow when collapsed');
 await page.screenshot({path:path.join(root,'.runtime/sidebar-'+name+'.png'),fullPage:true});await context.close();
}assert.equal(posts,0);assert.deepEqual(errors,[]);const report={checks,passed:checks.length,browser_errors:errors,model_or_effect_posts:posts,model_calls:0};fs.writeFileSync(path.join(root,'docs/evidence/sidebar-toggle-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
