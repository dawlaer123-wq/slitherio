'use strict';
(async()=>{
 const frame=document.getElementById('subject'),results=document.getElementById('results'),report=[];let w,app,S;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 async function test(name,fn){const li=document.createElement('li');try{await fn();li.textContent='PASS · '+name;report.push({name,pass:true});}catch(e){li.className='fail';li.textContent='FAIL · '+name+' — '+e.message;report.push({name,pass:false,error:e.message});console.error(e);}results.append(li);}
 function bind(){w=frame.contentWindow;S=w.SA;app=S.app;app.paused=true;}
 function tab(name){app.admin.showTab(name);}
 function change(key,value){const el=w.document.getElementById('setting-'+key);assert(el,'Missing control '+key);if(el.type==='checkbox')el.checked=value;else el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));}
 function click(id){w.document.getElementById(id).click();}
 if(!frame.contentWindow.SA?.app)await new Promise(r=>frame.onload=r);bind();
 const savedSettings=localStorage.getItem('serpent.settings'),savedSkins=localStorage.getItem('serpent.skins');
 await test('Browser boot, canvas rendered, no external resources',()=>{assert(app.world.snakes.length>=1,'No world');app.renderer.render(app.world,1/60);const pixel=app.renderer.ctx.getImageData(640,360,1,1).data;assert(pixel[3]===255,'Blank canvas');assert(![...w.document.querySelectorAll('script[src],link[href]')].some(e=>/^https?:/.test(e.getAttribute('src')||e.getAttribute('href'))),'External resources');});
 await test('Storybook mode preserves player and enemy skin palettes',()=>{tab('visual');const mode=w.document.getElementById('setting-visualMode');assert(mode,'Missing visual mode control');mode.value='storybook';mode.dispatchEvent(new w.Event('input',{bubbles:true}));assert(w.document.body.dataset.visualmode==='storybook','Theme not applied');assert(app.renderer.floorKey.includes('storybook'),'Storybook floor was not rebuilt');const coin=app.renderer.foodSprite('gold');assert(coin.texture.width===96,'Cartoon gold texture missing');app.renderer.render(app.world,1/60);assert(app.world.player._material?.key.includes('storybook'),'Cartoon player material not rendered');const originalSkin=app.cfg.skin;for(const skin of ['venezuela','argentina','bolivia','peru','italy','spain','hungary','romania','colombia','ecuador']){app.admin.chooseSkin(skin);const colors=S.palettes[skin].colors;assert(colors.every(color=>app.renderer.floorKey.includes(color)),`Flag colors missing from storybook floor for ${skin}`);const points=Array.from({length:24},(_,i)=>({x:180-i*6,y:40+Math.sin(i*.22)*14})),preview={alive:true,player:false,id:90,skin,radius:10,angle:0,spawnTime:-20,points:()=>points};app.renderer.snake(app.renderer.ctx,preview,1,true);assert(colors.some(color=>preview._material.key.includes(color)),`Flag skin preview was replaced for ${skin}`);}const enemySkins=S.botSkins.slice(0,8);const enemyMaterials=enemySkins.map((skin,id)=>{const points=Array.from({length:24},(_,i)=>({x:180-i*6,y:40+Math.sin(i*.22)*14})),enemy={alive:true,player:false,id:id+1,skin,radius:10,angle:0,spawnTime:-20,points:()=>points};app.renderer.snake(app.renderer.ctx,enemy,1);return enemy._material.key;});assert(new Set(enemyMaterials).size===enemyMaterials.length,'Storybook enemies share a forced material');app.admin.chooseSkin(originalSkin);tab('skin');const cardColors=['original','venezuela','romania'].map(skin=>{const data=w.document.querySelector(`.skin-card[data-skin=${skin}] canvas`).getContext('2d').getImageData(0,0,240,126).data;return [...data].filter((_,i)=>i%97===0).join(',');});assert(new Set(cardColors).size===cardColors.length,'Skin gallery cards render identically');tab('ui');assert(w.document.getElementById('setting-soundVolume').type==='range','Sound volume control missing');assert(w.document.getElementById('score').style.color,'HUD score missing');mode.value='default';mode.dispatchEvent(new w.Event('input',{bubbles:true}));});
 await test('Cartoon snake keeps ribbon width, thin ink outline and reference score badge',()=>{const oldMode=app.cfg.visualMode,ctx=app.renderer.ctx,oldStroke=ctx.stroke,oldFillText=ctx.fillText,strokes=[];app.cfg.visualMode='storybook';ctx.stroke=function(...args){strokes.push(this.strokeStyle);return oldStroke.apply(this,args);};let textStyle;ctx.fillText=function(...args){textStyle={font:this.font,color:this.fillStyle};return oldFillText.apply(this,args);};try{const points=Array.from({length:35},(_,i)=>({x:260-i*7,y:180+Math.sin(i*.18)*18})),snake={alive:true,player:false,id:901,skin:'argentina',radius:14,displayRadius:14,angle:0,spawnTime:-20,x:points[0].x,y:points[0].y,score:32000,displayScore:32000,points:()=>points};app.renderer.snake(ctx,snake,3,true);assert(snake._renderGeometry.radii[0]>snake.radius,'Cartoon body was not widened');assert(strokes.includes('#101b20'),'Thin cartoon outline missing');app.renderer.label(ctx,snake,1);assert(textStyle?.font.includes('Arial Black')&&textStyle.color==='#d8ffe3','Cartoon score badge typography missing');}finally{ctx.stroke=oldStroke;ctx.fillText=oldFillText;app.cfg.visualMode=oldMode;}});
 await test('Storybook currency pickup floats a readable +amount using the custom currency',()=>{const oldMode=app.cfg.visualMode,oldCurrency=app.cfg.currency,oldPickupNumbers=app.cfg.pickupNumbers,ctx=app.renderer.ctx,oldFillText=ctx.fillText,drawn=[];const reward={type:'reward',value:.25,x:app.world.player.x,y:app.world.player.y,age:0,duration:1.05};app.cfg.visualMode='storybook';app.cfg.currency='Tokens';app.cfg.pickupNumbers=true;app.world.effects.push(reward);ctx.fillText=function(text,...args){drawn.push(String(text));return oldFillText.call(this,text,...args);};try{app.renderer.render(app.world,0);assert(drawn.includes('+0,25 Tokens'),'Floating reward did not preserve fraction/custom currency');tab('ui');assert(w.document.getElementById('setting-pickupNumbers'),'Missing floating reward toggle');assert(w.document.getElementById('setting-pickupNumberScale'),'Missing reward size setting');}finally{ctx.fillText=oldFillText;app.world.effects=app.world.effects.filter(e=>e!==reward);app.cfg.visualMode=oldMode;app.cfg.currency=oldCurrency;app.cfg.pickupNumbers=oldPickupNumbers;app.admin.changed();}});
 await test('AI gallery previews vivid multiband non-flag variants',()=>{tab('ai');assert(w.document.querySelectorAll('.bot-skin-card').length===37,'AI preview gallery does not match spawn pool');for(const name of ['porcelain','tiger','prism','patchwork','rosevine','obsidian','dragon','pearl','goldarmor','carnival'])assert(S.botSkins.includes(name)&&S.palettes[name].solidBase===false,`Missing multiband AI skin ${name}`);assert(w.document.querySelector('.bot-skin-card canvas').getContext('2d').getImageData(90,36,1,1).data[3]===255,'AI preview did not render');assert(w.document.querySelectorAll('.bot-skin-card').length===S.botSkins.length,'Gallery/pool mismatch');});
 await test('Bolivia skin switches live and remains exclusive to player',()=>{app.admin.chooseSkin('bolivia');assert(app.cfg.skin==='bolivia'&&app.world.player.skin==='bolivia','Skin did not apply');assert(w.document.querySelector('.skin-card[data-skin=bolivia]'),'Missing Bolivia card');assert(w.document.querySelector('#menuSkins button[title=BOLIVIA]'),'Missing menu skin');assert(S.palettes.bolivia.colors.join(',')==='#d52b1e,#f9e300,#007934','Wrong flag bands');assert(app.world.snakes.filter(s=>!s.player).every(s=>S.botSkins.includes(s.skin)),'AI flag');app.renderer.render(app.world,0);});
 await test('Hungary and Romania skins plus Hungarian/Romanian UI',()=>{app.admin.chooseSkin('hungary');assert(app.world.player.skin==='hungary','Hungary skin did not apply');assert(w.document.querySelector('.skin-card[data-skin=hungary]'),'Hungary admin preview missing');assert(w.document.querySelector('#menuSkins button[title=HUNGARY]'),'Hungary menu option missing');app.admin.chooseSkin('romania');assert(app.world.player.skin==='romania','Romania skin did not apply');assert(w.document.querySelector('.skin-card[data-skin=romania]'),'Romania admin preview missing');assert(S.palettes.romania.colors.join(',')==='#002b7f,#fcd116,#ce1126','Wrong Romania bands');app.admin.showTab('ui');change('language','hu');assert(w.document.getElementById('restart').textContent==='ÚJ KÖR','Hungarian UI missing');change('language','ro');assert(w.document.getElementById('restart').textContent==='RUNDU NOU','Romanian UI missing');change('language','ru');assert(app.world.snakes.filter(s=>!s.player).every(s=>S.botSkins.includes(s.skin)),'Flag skin assigned to AI');});
 await test('Colombia and Ecuador apply live, render distinct country floors and survive saved settings',()=>{
   const original=S.clone(app.cfg);tab('visual');change('visualMode','storybook');
   let colombiaPixels;
   for(const skin of ['colombia','ecuador']){
     tab('skin');assert(w.document.querySelector(`.skin-card[data-skin=${skin}]`),'Missing country card');assert(w.document.querySelector(`#menuSkins button[title=${skin.toUpperCase()}]`),'Missing menu country');
     app.admin.chooseSkin(skin);assert(app.world.player.skin===skin,'Country did not apply');assert(S.sanitize(JSON.parse(JSON.stringify(app.cfg))).skin===skin,'Country does not persist');app.renderer.render(app.world,0);
     assert(app.world.player._material.key.includes(S.palettes[skin].colors[0]),'Country material missing');
     const pixels=app.renderer.floor.getContext('2d').getImageData(0,0,960,960).data;const sample=Array.from(pixels).filter((_,i)=>i%997===0).join(',');
     if(skin==='colombia')colombiaPixels=sample;else assert(sample!==colombiaPixels,'Both country floors are identical');
     const badge=w.document.createElement('canvas');badge.width=100;badge.height=100;app.renderer.badge(badge.getContext('2d'),skin,50,50,45);assert(badge.getContext('2d').getImageData(50,30,1,1).data[3]>0,'Blank badge');
     assert(app.world.snakes.filter(s=>!s.player).every(s=>!['colombia','ecuador'].includes(s.skin)),'Country assigned to enemy');
   }
   Object.assign(app.cfg,original);app.changed();
 });
 await test('Tail sway is visual-only and does not mutate collision trail',()=>{const p=app.world.player;p.skin='original';p.alive=true;const source=p.points().map(v=>[v.x,v.y]);app.renderer.snake(app.renderer.ctx,p,1.25);const unchanged=p.points();assert(unchanged.every((v,i)=>v.x===source[i][0]&&v.y===source[i][1]),'Renderer changed physical body points');assert(p._renderGeometry.pts.some((v,i)=>i>8&&Math.hypot(v.x-source[Math.min(i*3,source.length-1)][0],v.y-source[Math.min(i*3,source.length-1)][1])>.05),'Tail has no visible sway');});
 await test('Wheel zoom clamps, is smooth and respects panel, pause and toggle',()=>{const cv=w.document.getElementById('game');const wheel=(y,mode=0)=>{const e=new w.WheelEvent('wheel',{deltaY:y,deltaMode:mode,cancelable:true});cv.dispatchEvent(e);return e;};app.admin.close();app.playing=true;app.paused=false;app.cfg.wheelZoom=true;app.cfg.zoom=1;const scale=app.renderer.camera.scale;assert(wheel(100).defaultPrevented,'Wheel not consumed');assert(app.cfg.zoom<1,'No zoom out');assert(app.renderer.camera.scale===scale,'Camera snapped');wheel(-100);assert(Math.abs(app.cfg.zoom-1)<1e-8,'No zoom in');wheel(1e6);assert(app.cfg.zoom>=.5,'Below minimum');app.cfg.zoom=1;wheel(3,1);assert(app.cfg.zoom<1,'Line delta ignored');app.cfg.wheelZoom=false;const z=app.cfg.zoom;assert(!wheel(100).defaultPrevented&&app.cfg.zoom===z,'Disabled wheel handled');app.cfg.wheelZoom=true;app.paused=true;wheel(100);assert(app.cfg.zoom===z,'Paused wheel handled');app.admin.open('visual');wheel(100);assert(app.cfg.zoom===z,'Panel wheel handled');change('wheelZoomSpeed',2);assert(app.cfg.wheelZoomSpeed===2,'Missing sensitivity');clearTimeout(app.wheelSaveTimer);app.admin.close();app.paused=true;app.cfg.zoom=1;});
 await test('Kill camera zoom uses actual kills, has live controls and never zooms out on food',()=>{
   const original=S.clone(app.cfg);app.admin.open('visual');change('killZoom',true);change('killZoomStrength',1.4);change('killZoomDuration',2);
   assert(app.cfg.killZoom&&app.cfg.killZoomStrength===1.4&&app.cfg.killZoomDuration===2,'Camera controls not wired');
   const scene=new S.World(Object.assign(S.clone(app.cfg),{aiEnabled:true,aiCount:2,aiMin:0}),123);scene.demo=false;
   app.renderer.render(scene,0);const base=app.renderer.camera.scale;
   scene.collect(scene.player,{alive:true,x:scene.player.x,y:scene.player.y,value:5,size:1});scene.player.displayRadius=scene.player.radius;app.renderer.render(scene,1/60);assert(app.renderer.camera.scale===base,'Food changed camera scale');
   scene.kill(scene.snakes[1],scene.player);app.renderer.render(scene,0);scene.time+=.5;app.renderer.render(scene,1/60);assert(Math.abs(app.renderer.camera.scale-base*1.4)<1e-8,'Kill did not zoom actual renderer');
   change('killZoom',false);app.renderer.render(scene,1/60);assert(app.renderer.camera.scale===base,'Disable did not clear kill zoom');
   change('killZoom',true);app.renderer.render(scene,0);scene.time+=.5;app.renderer.render(scene,1/60);assert(app.renderer.camera.scale===base,'Toggle replayed kill');
   assert(S.sanitize(JSON.parse(JSON.stringify(app.cfg))).killZoomStrength===1.4,'Zoom settings do not serialize');Object.assign(app.cfg,original);app.changed();app.renderer.render(app.world,0);app.admin.close();app.paused=true;
 });
 await test('Boost glow fades, uses actual boost rules, and has working controls',()=>{app.admin.open('visual');change('boostGlow',true);change('boostGlowColor','#ff8800');change('boostGlowIntensity',1.5);const p=app.world.player;p.score=3000;p.alive=true;p.boost=true;p.boostGlowAmount=0;app.cfg.boosting=true;app.animateIndicators(1/60);assert(p.boostGlowAmount>0&&p.boostGlowAmount<1,'No fade in');const first=p.boostGlowAmount;for(let i=0;i<30;i++)app.animateIndicators(1/60);assert(p.boostGlowAmount>first,'Glow not growing');app.renderer.render(app.world,0);app.renderer.preview(w.document.getElementById('preview'),10);p.boost=false;const before=p.boostGlowAmount;app.animateIndicators(1/60);assert(p.boostGlowAmount<before,'No fade out');p.boost=true;p.score=0;app.animateIndicators(1/60);assert(p.boostGlowAmount<before,'Glows below minimum score');const low=p.boostGlowAmount;p.score=app.cfg.boostMinScore;app.animateIndicators(1/60);assert(p.boostGlowAmount>low,'Low-balance boost glow missing');change('boostGlow',false);assert(app.cfg.boostGlow===false,'Missing toggle');app.admin.close();app.paused=true;app.cfg.boostGlow=true;});
 await test('Six video backgrounds load, switch, cache and persist',async()=>{
   const original=S.clone(app.cfg);assert(S.backgrounds.length===6,'Six backgrounds missing');tab('background');assert(w.document.querySelectorAll('.background-card').length===6,'Missing cards');
   for(const bg of S.backgrounds){app.admin.chooseBackground(bg.id);app.renderer.syncBackground();for(let i=0;i<100&&!app.renderer.background;i++)await wait(20);assert(app.renderer.background?.width===1024,'Background failed: '+bg.id);assert(app.cfg.backgroundFit==='tile','Preset is not tiled');app.renderer.render(app.world,0);const cache=app.renderer.backgroundLevels;app.renderer.render(app.world,0);assert(cache===app.renderer.backgroundLevels,'Cache rebuilt');assert(S.sanitize(app.cfg).backgroundPreset===bg.id,'Preset not serializable');}
   await app.admin.save(false);assert(JSON.parse(localStorage.getItem('serpent.settings')).backgroundPreset==='video6','Preset not saved');
   app.admin.chooseBackground('procedural');app.renderer.syncBackground();assert(!app.renderer.background,'Procedural mode still has image');Object.assign(app.cfg,original);app.changed();
 });
 await test('All 38 range controls match displayed settings',()=>{let count=0;for(const name of ['skin','visual','background','gameplay','ai','ui']){tab(name);for(const el of w.document.querySelectorAll('#panel input[type=range]')){const key=el.dataset.key;assert(Math.abs(Number(el.value)-app.cfg[key])<.051,key+' slider mismatch');count++;}}assert(count>=38,'Not all ranges visited');});
 await test('Venezuela / Argentina apply to player without resetting physics',()=>{const p=app.world.player,x=p.x,length=p.length;app.admin.chooseSkin('venezuela');assert(p.skin==='venezuela','Skin not applied');assert(p.x===x&&p.length===length,'Physics reset');app.admin.chooseSkin('argentina');assert(p.skin==='argentina','Argentina not applied');const pal=S.getPalette('argentina',app.cfg);assert(pal.pattern==='sun','No sun motif');});
 await test('CUSTOM colors, patterns, collection save and apply',()=>{tab('skin');change('primary','#ff66aa');change('pattern','stars');assert(app.cfg.skin==='custom'&&app.world.player.skin==='custom','No custom switch');const name=w.document.querySelector('.custom-row input');name.value='Integration test skin';w.document.querySelector('.custom-row button').click();assert(app.admin.customs.some(s=>s.name==='Integration test skin'),'Skin not saved');app.admin.chooseSkin('original');tab('skin');const fields=[...w.document.querySelectorAll('.field')];const box=fields.find(e=>e.textContent.includes('Integration test skin'));box.querySelector('button').click();assert(app.cfg.primary==='#ff66aa'&&app.cfg.pattern==='stars','Collection apply failed');});
 await test('Food quantity and trail density change the world immediately',()=>{tab('gameplay');change('foodCount',2400);assert(app.world.food.length===2400,'Food count not applied');tab('visual');change('density',1.7);assert(app.world.food.length===2400,'Density rebuild failed');});
 await test('AI switch, count limits, speed settings are wired',()=>{tab('ai');change('aiEnabled',false);assert(app.world.snakes.length===1,'AI not disabled');change('aiEnabled',true);change('aiMin',0);change('aiCount',4);change('aiSpeed',170);app.world.respawnClock=app.cfg.respawn;app.world.update(1/60,{});assert(app.world.snakes.filter(s=>!s.player&&s.alive).length===4,'AI not restored');assert(app.cfg.aiSpeed===170,'AI speed failed');});
 await test('All three procedural arenas build distinct textures',()=>{tab('visual');const urls=[];for(const arena of ['stone','mechanical','nature']){change('arena',arena);app.renderer.render(app.world,1/60);urls.push(app.renderer.floor.toDataURL());}assert(new Set(urls).size===3,'Identical arena textures');});
 async function imageFile(name,kind){const c=w.document.createElement('canvas');c.width=96;c.height=64;const g=c.getContext('2d');g.fillStyle='#e55ab1';g.fillRect(0,0,96,64);g.fillStyle='#80dd91';g.fillRect(10,10,40,20);const blob=await new Promise(r=>c.toBlob(r,kind));return new w.File([blob],name,{type:''});}
 await test('PNG, JPG and JFIF decode by signature (empty MIME)',async()=>{for(const [name,mime]of [['arena.png','image/png'],['arena.jpg','image/jpeg'],['arena.jfif','image/jpeg']]){const f=await imageFile(name,mime);await app.admin.upload(f);assert(app.cfg.backgroundName===name,name+' not loaded');assert(app.cfg.background.startsWith('data:image/'),'Background absent');}await wait(50);assert(app.renderer.background,'Image not decoded');});
 await test('Background modes, opacity and darken survive JSON serialization',()=>{tab('background');for(const mode of ['cover','contain','stretch','tile']){change('backgroundFit',mode);app.renderer.render(app.world,1/60);}change('backgroundOpacity',.65);change('backgroundDarken',.4);const back=S.sanitize(JSON.parse(JSON.stringify(app.cfg)));assert(back.background===app.cfg.background&&back.backgroundFit==='tile','Background export loss');assert(back.backgroundOpacity===.65,'Opacity lost');});
 await test('Bad extensions, signature and oversized uploads rejected',async()=>{const old=app.cfg.background;await app.admin.upload(new w.File(['not an image'],'bad.jfif'));assert(app.cfg.background===old,'Bad signature accepted');await app.admin.upload(new w.File(['fake'],'fake.svg'));assert(app.cfg.background===old,'SVG accepted');await app.admin.upload({name:'large.jpg',size:13*1024*1024});assert(app.cfg.background===old,'Oversize accepted');});
 await test('JSON import rejects invalid values and restores valid settings',async()=>{await app.admin.import(new w.File([JSON.stringify({app:'serpent-arena',version:1,settings:{...app.cfg,speed:999999,primary:'#123456'},skins:app.admin.customs})],'settings.json'));assert(app.cfg.speed===260,'Range clamp failed');assert(app.cfg.primary==='#123456','Import failed');assert(app.cfg.backgroundName==='arena.jfif','Background metadata lost');});
 await test('Floating joystick and boost support independent touches',()=>{app.start();app.paused=true;const joy=w.document.getElementById('joystick'),game=w.document.getElementById('game'),boost=w.document.getElementById('boost');game.setPointerCapture=()=>{};joy.setPointerCapture=()=>{};boost.setPointerCapture=()=>{};game.dispatchEvent(new w.PointerEvent('pointerdown',{pointerId:7,pointerType:'touch',clientX:180,clientY:260,bubbles:true}));assert(joy.classList.contains('floating'),'Joystick did not float');assert(Math.abs(parseFloat(joy.style.left)-180)<1,'Joystick did not appear at touch point');game.dispatchEvent(new w.PointerEvent('pointermove',{pointerId:7,pointerType:'touch',clientX:230,clientY:260,bubbles:true}));app.direction();assert(Math.abs(app.input.angle)<.05,'Floating joystick direction failed');boost.dispatchEvent(new w.PointerEvent('pointerdown',{pointerId:8,pointerType:'touch',bubbles:true}));app.direction();assert(app.input.boost,'Boost second touch failed');game.dispatchEvent(new w.PointerEvent('pointercancel',{pointerId:7,bubbles:true}));boost.dispatchEvent(new w.PointerEvent('pointercancel',{pointerId:8,bubbles:true}));app.direction();assert(!joy.classList.contains('floating')&&!app.input.boost,'Pointer cancellation failed');});
 await test('WASD, arrow keys and blur cleanup',()=>{w.document.body.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}));app.direction();assert(Math.abs(app.input.angle+Math.PI/2)<1e-5,'WASD failed');w.document.body.dispatchEvent(new w.KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}));w.document.body.dispatchEvent(new w.KeyboardEvent('keydown',{code:'ArrowLeft',key:'ArrowLeft',bubbles:true}));app.direction();assert(Math.abs(Math.abs(app.input.angle)-Math.PI)<1e-5,'Arrow failed');w.document.body.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyC',key:'c',bubbles:true}));app.direction();assert(app.input.boost,'C boost failed');w.document.body.dispatchEvent(new w.KeyboardEvent('keyup',{code:'KeyC',key:'c',bubbles:true}));w.dispatchEvent(new w.Event('blur'));assert(app.keys.size===0,'Blur cleanup failed');});
 await test('Goal/result, restart and pause screens work',()=>{app.cfg.goal=app.world.player.score+1;app.world.addFood(app.world.player.x,app.world.player.y,1);app.world.update(1/60,{});assert(w.document.getElementById('result').classList.contains('hidden'),'Goal stopped the round');assert(app.world.player.alive,'Goal killed player');app.cfg.collision='classic';app.world.player.x=-10;app.world.player.y=100;app.world.update(1/60,{});assert(!w.document.getElementById('result').classList.contains('hidden'),'No result screen');click('restart');assert(app.world.player.alive&&app.playing&&!app.world.goalReached,'Restart failed');app.paused=false;app.pause();assert(!w.document.getElementById('pause').classList.contains('hidden'),'Pause screen absent');app.pause();assert(!app.paused,'Resume failed');app.paused=true;});
 await test('Skin/body preview renders pixels and uses same renderer',()=>{app.admin.open('skin');app.renderer.preview(w.document.getElementById('preview'),2,'venezuela');const c=w.document.getElementById('preview'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let saturated=0;for(let i=0;i<data.length;i+=40)if(data[i]>100&&data[i+2]<100)saturated++;assert(saturated>5,'No rendered Venezuela material');});
 await test('Saved settings and skin collection survive actual page reload',async()=>{app.cfg.speed=155;app.cfg.skin='argentina';await app.admin.save(false);frame.src='../index.html?admin=1&integration-reload=1';await new Promise(r=>frame.onload=r);bind();await app.ready;assert(app.cfg.speed===155&&app.cfg.skin==='argentina','Settings not persisted');assert(app.cfg.backgroundName==='arena.jfif','Background did not persist');assert(app.admin.customs.some(s=>s.name==='Integration test skin'),'Skin collection lost');assert(app.admin.visible,'?admin=1 failed');});
 await test('Mobile 390×844 layout: no horizontal overflow or clipped admin',async()=>{frame.style.width='390px';frame.style.height='844px';await wait(100);app.renderer.resize();const d=w.document.documentElement;assert(d.scrollWidth<=390,'Horizontal overflow');const panel=w.document.querySelector('.admin').getBoundingClientRect();assert(panel.width<=390&&panel.height<=844,'Admin out of bounds');tab('background');assert(w.document.getElementById('panel').querySelector('input[type=file]'),'No mobile file picker');});
 await test('Smoothed indicators share values, progress and stable label widths',()=>{
   const p=app.world.player,old=p.score;p.displayScore=old;p.displayRadius=p.radius;p.score=old+8400;
   app.animateIndicators(1/60);app.hud();const first=p.displayScore;
   assert(first>old&&first<p.score,'Score jumped instead of interpolating');
   assert(w.document.getElementById('score').textContent===S.formatScore(first)+' '+app.cfg.currency,'HUD uses raw score');
   const ratio=Number(w.document.getElementById('progress').style.transform.match(/scaleX\(([^)]+)\)/)[1]);
   assert(Math.abs(ratio-S.clamp(first/app.cfg.goal,0,1))<1e-6,'Progress not synchronized');
   const ctx=app.renderer.ctx,oldFill=ctx.fillText,oldRect=ctx.fillRect,texts=[],widths=[];
   try{ctx.fillText=function(t,...args){texts.push(t);return oldFill.call(this,t,...args);};ctx.fillRect=function(x,y,width,height){if(height===19)widths.push(width);return oldRect.call(this,x,y,width,height);};app.renderer.label(ctx,p,1);app.animateIndicators(1/60);app.renderer.label(ctx,p,1);}finally{ctx.fillText=oldFill;ctx.fillRect=oldRect;}
   assert(texts[0]===S.formatScore(first)+' '+app.cfg.currency,'Head label disagrees with HUD');
   assert(widths[0]===widths[1],'Label width jitters');
   for(let i=0;i<180;i++)app.animateIndicators(1/60);assert(p.displayScore===p.score,'Animation never reaches exact score');
   app.start();app.paused=true;assert(app.world.player.displayScore===app.cfg.initialScore,'New round animates from previous score');
 });
 await test('Result shows only exact numeric amount and two buttons after win or loss',()=>{
   for(const win of [true,false]){app.world.player.score=23625.78;app.finish(win);const el=w.document.getElementById('resultScore');assert(el.textContent===S.formatScore(23625.78),'Final total missing or estimated');assert(!/[a-zа-я]/i.test(el.textContent),'Result has currency or labels');}
   assert(w.document.getElementById('result').querySelectorAll('button').length===2,'Result actions changed');
   app.start();app.paused=true;assert(w.document.getElementById('resultScore').textContent==='','Stale amount on restart');
 });
 await test('Currency is free text, Spanish buttons and result contain no stats',()=>{
   tab('ui');change('currency','Mis monedas ✦');change('language','es');
   assert(w.document.getElementById('score').textContent.includes('Mis monedas ✦'),'Currency not applied');
   assert(w.document.getElementById('restart').textContent==='NUEVA RONDA','Spanish restart absent');
   assert(w.document.getElementById('toMenu').textContent==='Menú principal','Spanish menu absent');
   const result=w.document.getElementById('result');
   assert(result.querySelectorAll('button').length===2,'Result must have two buttons');
   assert(!/PTS|столкновение|объектов|соперников/i.test(result.textContent),'Result still has stats');
   assert(!w.document.getElementById('stats'),'Old FPS/length/player statistics remain');
 });
 await test('Currency labels can be hidden independently for pickups and enemies',()=>{
   tab('ui');
   change('currency','Tokens');
   change('pickupCurrency',false);
   change('enemyLabelCurrency',false);
   app.cfg.visualMode='storybook';
   app.cfg.pickupNumbers=true;
   app.cfg.numbers=true;
   const ctx=app.renderer.ctx,oldFill=ctx.fillText,oldStroke=ctx.strokeText,texts=[];
   try{
     ctx.fillText=function(text,...args){texts.push(String(text));return oldFill.call(this,text,...args);};
     ctx.strokeText=function(text,...args){return oldStroke.call(this,text,...args);};
     app.world.effects=[{type:'reward',age:0,duration:1,value:0.25,x:0,y:0}];
     app.renderer.render(app.world,1/60);
     assert(texts.includes('+0,25'),'Pickup amount did not hide currency');
     assert(!texts.includes('+0,25 Tokens'),'Pickup currency was still visible');
     texts.length=0;
     const enemy=app.world.snakes.find(s=>!s.player);
     assert(enemy,'No enemy available for label test');
     enemy.displayScore=20;enemy.score=20;
     app.renderer.label(ctx,enemy,1);
     assert(texts.includes('20'),'Enemy numeric label missing');
     assert(!texts.includes('20 Tokens'),'Enemy currency was not hidden');
     texts.length=0;
     app.renderer.label(ctx,app.world.player,1);
     assert(texts.includes(S.referenceScore(app.world.player.displayScore??app.world.player.score)+' Tokens'),'Player currency should remain visible');
   }finally{ctx.fillText=oldFill;ctx.strokeText=oldStroke;}
   change('pickupCurrency',true);
   change('enemyLabelCurrency',true);
 });
 await test('Coin pickup presets and supplied kill MP3 play only on their own events',()=>{
   tab('ui');
   assert(w.document.getElementById('setting-pickupSound'),'Pickup sound selector missing');
   assert(w.document.getElementById('setting-soundVolume'),'Sound volume control missing');
   assert(w.document.querySelector('button')&&[...w.document.querySelectorAll('#panel button')].some(b=>b.textContent==='Прослушать звук подбора'),'Pickup preview missing');
   const previous={context:app.audioContext,killAudio:app.killAudio,pickupAudio:app.videoPickupAudio,sound:app.cfg.sound,volume:app.cfg.soundVolume,pickupVolume:app.cfg.pickupVolume,pickup:app.cfg.pickupSound};
   let oscillatorCount=0;const makeNode=()=>({frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){},type:''});
   app.audioContext={state:'running',currentTime:2,destination:{},createOscillator(){oscillatorCount++;return makeNode();},createGain(){return makeNode();}};
   app.videoPickupAudio={cloneNode(){return{volume:0,play(){played.push({src:'assets/audio/video-pickup.mp3',volume:this.volume});return Promise.resolve();}};}};
   const played=[];app.killAudio={cloneNode(){return{volume:0,play(){played.push({src:app.killAudio.src,volume:this.volume});return Promise.resolve();}};},src:'assets/audio/sword-swing-sound.mp3'};
   app.cfg.sound=true;app.cfg.soundVolume=.63;app.cfg.pickupVolume=.41;app.cfg.pickupSound='video';
   try{
     app.world.onEat({});assert(oscillatorCount===0&&played.at(-1).src==='assets/audio/video-pickup.mp3'&&played.at(-1).volume===.41,'Video pickup sound did not use its own volume');
     app.soundPreview();assert(played.length===2,'Pickup preview did not play the video sound');
     app.cfg.pickupSound='crystal';app.world.onEat({});assert(oscillatorCount===2,'Coin pickup did not use the selected synthesized preset');
     app.world.onKill({});assert(played.length===3&&played.at(-1).src==='assets/audio/sword-swing-sound.mp3','Kill event did not play the supplied MP3');
     assert(played.at(-1).volume===.63,'Kill sound volume setting not applied');
     app.cfg.sound=false;app.world.onEat({});app.world.onKill({});assert(oscillatorCount===2&&played.length===3,'Disabled sound effects still played');
   }finally{app.audioContext=previous.context;app.killAudio=previous.killAudio;app.videoPickupAudio=previous.pickupAudio;app.cfg.sound=previous.sound;app.cfg.soundVolume=previous.volume;app.cfg.pickupVolume=previous.pickupVolume;app.cfg.pickupSound=previous.pickup;}
 });
 await test('High-resolution PNG keeps exact source bytes and persists via IndexedDB',async()=>{
   const c=w.document.createElement('canvas');c.width=2400;c.height=700;const ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height);
   let seed=123456;for(let i=0;i<data.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data.data[i]=seed>>>24;data.data[i+1]=seed>>>16&255;data.data[i+2]=seed>>>8&255;data.data[i+3]=255;}ctx.putImageData(data,0,0);
   const source=c.toDataURL('image/png'),blob=await new Promise(r=>c.toBlob(r,'image/png'));
   await app.admin.upload(new w.File([blob],'high-resolution.png'));
   assert(app.cfg.background===source,'Source image was recompressed or reduced');
   const saved=JSON.parse(localStorage.getItem('serpent.settings'));
   assert(saved.backgroundStored===true&&saved.background==='','Large image still occupies LocalStorage');
   assert(S.sanitize({background:source}).background===source,'High-resolution JSON import loses image');
   clearTimeout(app.admin.timer);frame.src='../index.html?admin=1&highres-reload=1';await new Promise(r=>frame.onload=r);bind();await app.ready;
   assert(app.cfg.background===source,'IndexedDB background lost on reload');
   await wait(100);assert(app.renderer.background?.width===2400,'Image did not preserve resolution');
 });
 await test('Background draw reuses patterns, caches zoom levels and crops visible source',()=>{
   const r=app.renderer,c=r.ctx;app.cfg.backgroundFit='tile';app.cfg.backgroundScale=1;r.camera.scale=1;r.render(app.world,0);
   const pattern=r.backgroundPattern;r.render(app.world,0);assert(r.backgroundPattern===pattern,'Tile pattern recreated every frame');
   r.camera.scale=.25;r.dpr=1;r.drawBackground(c,0,0,600,400);assert(r.repeatCache?.texture,'Missing viewport background cache');
   const cachedTexture=r.repeatCache.texture;r.drawBackground(c,0,0,600,400);assert(r.repeatCache.texture===cachedTexture,'Viewport texture regenerated');
   for(const fit of ['cover','contain','stretch']){app.cfg.backgroundFit=fit;r.drawBackground(c,100,100,600,400);const b=r.backgroundCache;r.drawBackground(c,100,100,600,400);assert(b===r.backgroundCache,'Background layout not cached');assert(!b.getContext,'Map-sized background canvas allocated');}
   app.cfg.backgroundScale=.5;r.drawBackground(c,100,100,600,400);assert(r.backgroundCache.w>0,'Scale ignored in stretch mode');r.resize();
 });
 await test('Custom tile cache survives capped high-DPI viewport without reload',()=>{
   const r=app.renderer,c=r.ctx,old=S.clone(app.cfg),dpr=r.dpr,scale=r.camera.scale;
   app.cfg.backgroundFit='tile';app.cfg.backgroundScale=1;app.cfg.backgroundPreset='custom';
   r.camera.scale=1;r.dpr=2;r.repeatCache=null;
   r.drawBackground(c,0,0,3200,1800);const tex=r.repeatCache.texture,builds=r.backgroundCacheBuilds;
   assert(tex.width<=4096&&tex.height<=4096,'Unbounded cache allocation');
   for(let i=0;i<90;i++)r.drawBackground(c,i*2,i,3200,1800);
   assert(r.repeatCache.texture===tex&&r.backgroundCacheBuilds===builds,'Capped cache rebuilt every frame');
   r.preview(w.document.getElementById('preview'),0);const preview=r.previewBackgroundCache?.texture;
   r.preview(w.document.getElementById('preview'),1);assert(preview&&r.previewBackgroundCache.texture===preview,'Preview tile redrawn every frame');
   app.cfg.backgroundFit='cover';r.drawBackground(c,0,0,600,400);app.cfg.backgroundFit='tile';r.drawBackground(c,0,0,600,400);
   assert(r.repeatCache.image===r.background,'Switch needs reload');
   Object.assign(app.cfg,old);r.dpr=dpr;r.camera.scale=scale;
 });
 await test('Repeated texture follows moving camera without raster rebuild or quality loss',()=>{
   const r=app.renderer,c=r.ctx,old=S.clone(app.cfg),scale=r.camera.scale,dpr=r.dpr;
   Object.assign(app.cfg,{backgroundPreset:'custom',backgroundFit:'tile',backgroundScale:1});r.camera.scale=1;r.dpr=2;r.repeatCache=null;
   r.drawBackground(c,0,0,1280,720);const texture=r.repeatCache.texture,builds=r.backgroundCacheBuilds;
   assert(texture===r.background,'Native source resolution was reduced at 1:1 scale');
   for(let i=0;i<120;i++)r.drawBackground(c,i*70-3000,i*31-1000,1280,720);
   assert(r.repeatCache.texture===texture&&r.backgroundCacheBuilds===builds,'Moving camera re-rasterized background');
   Object.assign(app.cfg,old);r.camera.scale=scale;r.dpr=dpr;
 });
 await test('Micro-tile upload is batched; changing source/zoom remains valid',()=>{
   const r=app.renderer,old=r.background,levels=r.backgroundLevels,fit=app.cfg.backgroundFit;
   const tex=w.document.createElement('canvas');tex.width=tex.height=1;tex.getContext('2d').fillRect(0,0,1,1);
   r.background=tex;r.backgroundLevels=[tex];r.repeatCache=null;r.backgroundCacheKey='';app.cfg.backgroundFit='tile';r.backgroundLayout();
   r.drawRepeatedBackground(r.ctx,0,0,1280,720,r.backgroundLayout());assert(r.repeatCache.tw>=128&&r.repeatCache.th>=128,'1px source not batched');
   assert(r.repeatCache.texture.width<=4096,'Tile allocation unbounded');r.background=old;r.backgroundLevels=levels;r.repeatCache=null;r.backgroundCacheKey='';app.cfg.backgroundFit=fit;
 });
 await test('Canvas resize and sprite caches are stable between settings changes',()=>{
   const r=app.renderer,c=r.ctx;c.fillStyle='#345678';r.resize();assert(c.fillStyle==='#345678','Unchanged resize clears the canvas');
   const food=r.foodSprite(),eyes=r.eyeSprite('#ffffff');assert(r.foodSprite()===food&&r.eyeSprite('#ffffff')===eyes,'Sprites rebuilt');
   const old=app.cfg.glow;app.cfg.glow=old===1?.5:1;assert(r.foodSprite()!==food,'Glow control not applied');app.cfg.glow=old;
 });
 await test('Adaptive resolution is bounded, optional and preserves gameplay settings',()=>{
   const r=app.renderer,original=S.clone(app.cfg),descriptor=Object.getOwnPropertyDescriptor(w,'devicePixelRatio');
   try{
     Object.defineProperty(w,'devicePixelRatio',{value:2,configurable:true});Object.assign(app.cfg,{quality:'high',adaptiveQuality:true});r.adaptiveDpr=null;r.resize();r.frameAverage=0;r.adaptCooldown=0;r.slowTime=0;
     for(let i=0;i<300;i++)r.adaptFrame(.04,true);
     assert(r.dpr>=1&&r.dpr<2,'Slow frames do not lower bounded resolution');assert(app.cfg.foodCount===original.foodCount&&app.cfg.aiCount===original.aiCount&&app.cfg.speed===original.speed,'Adaptive mode changes gameplay');
     app.cfg.adaptiveQuality=false;r.adaptFrame(1/60,true);assert(r.dpr===2,'Cannot disable adaptive resolution');
   }finally{Object.defineProperty(w,'devicePixelRatio',descriptor);Object.assign(app.cfg,original);r.adaptiveDpr=null;r.resize();}
 });
 await test('High-resolution tiled background stays within render budget',async()=>{
   app.cfg.backgroundFit='tile';app.cfg.backgroundScale=1;app.cfg.skin='original';app.cfg.quality='high';
   frame.style.width='1280px';frame.style.height='720px';await wait(50);app.renderer.resize();
   for(let i=0;i<8;i++)app.renderer.render(app.world,0);
   const timings=[];for(let i=0;i<60;i++){const t=performance.now();app.renderer.render(app.world,0);timings.push(performance.now()-t);if(i%10===9)await wait(0);}
   timings.sort((a,b)=>a-b);const median=timings[30],p95=timings[57];
   results.append(Object.assign(document.createElement('p'),{textContent:'Tiled 2400px render: median '+median.toFixed(2)+' ms; p95 '+p95.toFixed(2)+' ms'}));
   assert(median<33.4,'Median CPU rendering exceeds 30 FPS budget: '+median.toFixed(2)+' ms');
 });
 clearTimeout(app.admin.timer);await app.admin.save(false);if(savedSettings!==null)localStorage.setItem('serpent.settings',savedSettings);else localStorage.removeItem('serpent.settings');if(savedSkins!==null)localStorage.setItem('serpent.skins',savedSkins);else localStorage.removeItem('serpent.skins');
 const passed=report.filter(t=>t.pass).length;document.getElementById('status').textContent=`${passed}/${report.length} passed`;document.body.dataset.done='true';document.body.dataset.passed=String(passed);window.testReport=report;app.paused=true;
})();

