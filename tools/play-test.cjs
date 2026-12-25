// Plays the web build with a simulated finger. Needs Google Chrome.
// npm run play-test             all parts at once, about half a minute
// node tools/play-test.cjs nine one part (after a first full run)
// Pictures are saved in dist/shots.
const { chromium } = require('playwright-core');
const http=require('http'),fs=require('fs'),path=require('path');const DIST=path.join(__dirname,'../dist'),R=path.join(DIST,'web'),SHOTS=path.join(DIST,'shots');
const T={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.ogg':'audio/ogg'};
const open=async(opt={})=>{const srv=http.createServer((q,r)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||''});r.end(d)})}).listen(0);
const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:opt.size||{width:390,height:844},deviceScaleFactor:opt.dpr||1.5,hasTouch:true,isMobile:true,reducedMotion:opt.calm?'reduce':'no-preference'});
const p=await c.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!m.text().includes('404'))console.log(m.type(),m.text().slice(0,300))});
if(opt.now)await p.clock.install({time:opt.now});if(opt.save)await p.addInitScript(s=>{if(!localStorage.getItem('bridge-repair.family'))localStorage.setItem('bridge-repair.family',s)},JSON.stringify(opt.save));
await p.goto(`http://localhost:${srv.address().port}/`);p.close2=async()=>{await b.close();srv.close()};p.shot=n=>p.screenshot({path:`${SHOTS}/${n}.png`});p.tapL=l=>p.locator(`[aria-label="${l}"]`).first().click();
p.saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bridge-repair.family')));return p;};
const {makeBridges,keyOf,turn,middle,U,DECK_X,DECK_Y}=require('../dist/puzzle.cjs');
const mode=process.argv[2],log=(...a)=>console.log(`[${mode}]`,...a);
const NOW=new Date(2026,11,25,10,0,0);
const lab=(p,l)=>p.locator(`[aria-label^="${l}"]`).first();
async function finger(p){const c=await p.context().newCDPSession(p);const t=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 return{tap:async(x,y)=>{await t('touchStart',x,y);await p.waitForTimeout(30);await t('touchEnd');},drag:async(a,b,n=8)=>{await t('touchStart',...a);for(let i=1;i<=n;i++){await t('touchMove',a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);await p.waitForTimeout(16);}await t('touchEnd');}};}
const scale=p=>{const{width:w,height:h}=p.viewportSize(),k=Math.min(w/400,h/760);return{k,at:(x,y)=>[w/2+(x-200)*k,h/2+(y-380)*k]};};
const centre=async(p,i)=>{const b=await lab(p,`Piece ${i+1}`).boundingBox();return[b.x+b.width/2,b.y+b.height/2];};
async function solve(p,f,date,level,round,slow){const plan=makeBridges(date,level)[round],{at}=scale(p),free=new Set(plan.shapes.keys());
 for(let i=0;i<plan.shapes.length;i++){let n=plan.turns[i];
  if(level===2)while(true){const key=keyOf(turn(plan.shapes[i],n));if([...free].some(j=>keyOf(plan.shapes[j])===key))break;await f.tap(...await centre(p,i));n++;await p.waitForTimeout(slow?300:200);}
  const key=keyOf(turn(plan.shapes[i],n)),j=[...free].find(j=>keyOf(plan.shapes[j])===key);free.delete(j);const[mx,my]=middle(plan.shapes[j]);
  await f.drag(await centre(p,i),at(DECK_X+(plan.left+mx)*U,DECK_Y+my*U));await p.waitForTimeout(slow?250:200);}}
const next=async(p,l='Next puzzle')=>{await p.locator(`[aria-label="${l}"]`).waitFor({timeout:9000});await p.waitForTimeout(260);await p.tapL(l);await p.waitForTimeout(450);};
const child=(c,m,x={})=>({c,m,stars:{},day:'',done:[],solved:[9,9,9],...x});
const week=Math.floor((Date.UTC(2026,11,25)/864e5+3)/7);
const M={
 async nine(){const p=await open({calm:true,now:NOW,save:{who:0,sound:true,children:[child(4,0,{stars:{[week-1]:12,[week-2]:20,[week-3]:9,[week-4]:3}})]}});await p.waitForTimeout(700);const f=await finger(p);await lab(p,'Child 1').click();await p.waitForTimeout(400);
  for(let i=0;i<9;i++){const l=Math.floor(i/3);if(i===6)await p.shot('hard');await solve(p,f,NOW,l,i%3);if(i===4){await p.locator('[aria-label="Next puzzle"]').waitFor();await p.shot('solved');}await next(p,i<8?'Next puzzle':'See the leader board');}
  const s=(await p.saved()).children[0];log('done',s.done.join(''),'stars',s.stars[week],'solved',s.solved.join());log(await p.locator('[data-testid=place]').getAttribute('aria-label'));await p.shot('nine-board');
  await p.tapL('Back to the game');await p.waitForTimeout(400);await solve(p,f,NOW,0,0);await p.locator('[aria-label="Next puzzle"]').waitFor();log('stars after replay',(await p.saved()).children[0].stars[week]);
  await p.reload();await p.waitForTimeout(900);await lab(p,'Child 1').click();await p.waitForTimeout(400);await p.tapL('Leader board');await p.waitForTimeout(300);log('after reopening:',await p.locator('[data-testid=place]').getAttribute('aria-label'));await p.close2();},
 async normal(){const p=await open({now:NOW,save:{who:0,sound:true,children:[child(1,4,{solved:[0,0,0]}),child(3,2)]}});await p.waitForTimeout(700);const f=await finger(p);await lab(p,'Child 1').click();await p.waitForTimeout(900);
  for(let i=0;i<3;i++){await solve(p,f,NOW,0,i,true);if(i===0){await p.waitForTimeout(1300);await p.shot('cart');await p.locator('[aria-label="Next puzzle"]').waitFor();await p.shot('win');}await next(p);}
  await p.waitForTimeout(400);await p.shot('medium');log('three easy done, stars',(await p.saved()).children[0].stars[week]);await p.close2();},
 async touch(){const p=await open({now:NOW,save:{who:0,sound:true,children:[child(1,4)]}});await p.waitForTimeout(700);const f=await finger(p),{at}=scale(p);await lab(p,'Child 1').click();await p.waitForTimeout(700);
  const plan=makeBridges(NOW,0)[0],hole=j=>{const[mx,my]=middle(plan.shapes[j]);return at(DECK_X+(plan.left+mx)*U,DECK_Y+my*U);};const j=plan.shapes.findIndex(s=>keyOf(s)!==keyOf(plan.shapes[0]));
  const home=await centre(p,0);const same=async t=>{const c=await centre(p,0);log(t,Math.hypot(c[0]-home[0],c[1]-home[1])<2?'back on the bench':'MOVED '+c);};
  await f.drag(home,hole(j));await p.waitForTimeout(1300);await same('wrong gap:');
  await f.drag(home,[200,150]);await p.waitForTimeout(500);await same('dropped in the sky:');
  await f.tap(...home);await p.waitForTimeout(200);log('tap selects:',await lab(p,'Piece 1').locator('polygon').count()===4);await f.tap(...hole(0));await p.waitForTimeout(500);const c=await centre(p,0),h=hole(0);log('tap piece then gap:',Math.hypot(c[0]-h[0],c[1]-h[1])<3?'placed':'NOT placed '+c+' '+h);
  await p.tapL('Start this puzzle again');await p.waitForTimeout(400);await same('restart:');
  await p.tapL('Show me how');await p.waitForTimeout(900);await p.shot('dot');await f.tap(200,60*1+250);await p.waitForTimeout(100);await p.close2();},
 async family(){const p=await open({now:NOW,save:{who:0,sound:true,children:[child(4,0,{stars:{[week]:7},day:'2026-12-25',done:[0,1,2,3,4]}),child(3,2)]}});await p.waitForTimeout(700);const f=await finger(p);
  await p.shot('two');await lab(p,'Child 1').click();await p.waitForTimeout(700);await solve(p,f,NOW,1,2,true);await p.locator('[aria-label="Next puzzle"]').waitFor();let s=await p.saved();log('child 1 went on at puzzle 6:',s.children[0].done.join(''),'stars',s.children[0].stars[week],'| child 2',s.children[1].done.length);
  await p.tapL('Leader board');await p.waitForTimeout(400);await p.tapL('Children on this phone');await p.waitForTimeout(500);await p.shot('home2');await p.tapL('Change child');await p.waitForTimeout(300);await lab(p,'Child 2').click();await p.waitForTimeout(600);await p.tapL('Change child');await p.waitForTimeout(300);
  await p.tapL('For parents');await p.waitForTimeout(300);const sum=async ok=>{const[a,b]=(await p.locator('[data-testid=sum]').textContent()).match(/\d+/g).map(Number);for(const d of String(ok?a*b:a*b===11?12:11))await p.tapL(d);await p.waitForTimeout(200);};
  await sum(false);log('wrong sum:',await p.locator('[aria-live="polite"]').first().textContent());await sum(true);await p.tapL('Sounds');await p.tapL('Erase child 1');await p.waitForTimeout(150);await p.shot('erase');await p.locator('[aria-label="Erase"]').first().click();await p.waitForTimeout(200);s=await p.saved();log('after erasing child 1:',s.children.map(c=>c.c+'-'+c.m).join(),'who',s.who,'sound',s.sound);
  await p.locator('[aria-label="Erase everything"]').click();await p.locator('[aria-label="Erase"]').last().click();await p.waitForTimeout(200);log('after erasing all:',(await p.saved()).children.length);await p.tapL('Back');await p.waitForTimeout(400);log('opens badge maker:',await p.locator('[aria-label="Use this badge"]').count()===1,'with no Back:',await p.locator('[aria-label="Back"]').count()===0);await p.close2();},
 async midnight(){const late=new Date(2026,11,27,23,58);const p=await open({calm:true,now:late,save:{who:0,sound:true,children:[child(4,0,{stars:{[week]:3},day:'2026-12-27',done:[0,1,2]})]}});await p.waitForTimeout(700);const f=await finger(p);await lab(p,'Child 1').click();await p.waitForTimeout(400);
  await solve(p,f,late,1,0);await p.locator('[aria-label="Next puzzle"]').waitFor();const a=(await p.saved()).children[0];log('Sunday 23:58 puzzle 4:',a.day,a.done.join(''),JSON.stringify(a.stars));
  const monday=new Date(2026,11,28,0,5);await p.clock.setSystemTime(monday);await next(p);await solve(p,f,monday,0,0);await p.locator('[aria-label="Next puzzle"]').waitFor();const b=(await p.saved()).children[0];log('Monday 00:05 starts a new day and week:',b.day,b.done.join(''),JSON.stringify(b.stars));await p.close2();},
 async sizes(){for(const[n,w,h]of[['small',360,640],['tall',360,800],['tablet',800,1280]]){const p=await open({now:NOW,size:{width:w,height:h},dpr:1,save:{who:0,sound:true,children:[child(4,0,{stars:{[week]:7}}),child(3,2)]}});await p.waitForTimeout(700);await p.shot(n+'-players');await lab(p,'Child 1').click();await p.waitForTimeout(700);await p.shot(n+'-play');await p.close2();}log('ok');}
};
// With no part named, each one runs in its own process, side by side
if(mode)M[mode]().catch(e=>{log('FAILED',e.message.split('\n')[0]);process.exit(1);});
else{fs.mkdirSync(SHOTS,{recursive:true});for(const m of Object.keys(M))require('child_process').spawn(process.execPath,[__filename,m],{stdio:'inherit'}).on('exit',c=>{if(c)process.exitCode=1;});}

