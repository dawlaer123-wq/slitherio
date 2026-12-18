'use strict';
window.SA = window.SA || {};
(function (S) {
  S.version = 1;
  const referenceNumbers=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
  S.referenceScore=value=>referenceNumbers.format(value);
  S.defaults = {
    skin:'original', primary:'#88c8ed', secondary:'#fff6dd', tertiary:'#83c4e8', head:'#91cce9', eyes:'#ffffff', highlight:'#ffffff', decor:'#e6a028', pattern:'spots', patternSize:1, patternGap:56, skinGlow:.2, material:1,
    visualMode:'default', arena:'stone', floor:'brick', environment:'#24313a', decorations:1, particles:220, lighting:1, glow:1, shadows:.7, absorption:true, collisionEffects:true, quality:'high', adaptiveQuality:true, zoom:1, wheelZoom:true, wheelZoomSpeed:1, killZoom:true, killZoomStrength:1.3, killZoomDuration:2.2, boostGlow:true, boostGlowColor:'#a4efff', boostGlowIntensity:1, density:1,
    background:'', backgroundName:'', backgroundPreset:'custom', backgroundFit:'cover', backgroundScale:1, backgroundOpacity:1, backgroundDarken:.3,
    initialLength:700, initialScore:3000, speed:145, maxSpeed:265, turnRate:3.4, acceleration:350, growth:4, widthGrowth:.012, foodCount:700, foodSize:7, goal:150000, mapSize:4800, foodRate:18, foodValue:240, collision:'classic', playerCollisionAssist:false, playerHeadGrace:90, boosting:true, boostMinScore:1, boostLowBalanceCost:.2, maxLength:4200,
    aiEnabled:true, aiCount:14, aiMin:8, aiMax:24, aiSpeed:125, difficulty:.8, aggression:.25, appetite:1, turnFrequency:.8, aiSize:1, respawn:5, variety:true,
    pickupNumbers:true, pickupNumberScale:1, pickupCurrency:true, numbers:true, uiPosition:'top', uiScale:1, flagOffset:0, textColor:'#b0efa6', progressColor:'#2bfa1b', joystick:'glass', labels:true, labelStyle:'video', labelScale:1, labelOffset:25, labelBackground:'#102b11', labelBorder:'#89ba66', labelText:'#b0efa6', labelShadow:.45, labelCurrency:true, enemyLabelCurrency:true, currency:'ARS', language:'ru', sound:true, pickupSound:'video', pickupVolume:.85, soundVolume:.85
  };
  // Each control has a single source of truth; imported values use the same constraints.
  S.schema = [
    ['skin','Скин','select',['original','venezuela','argentina','bolivia','peru','italy','spain','hungary','romania','colombia','ecuador','costaRica','paraguay','custom','brazil','leopard','jade','ruby']],
    ['primary','Основной цвет','color'],['secondary','Вторичный цвет','color'],['tertiary','Дополнительный цвет','color'],['head','Цвет головы','color'],['eyes','Цвет глаз','color'],['highlight','Цвет бликов','color'],['decor','Цвет декора','color'],
    ['pattern','Форма узора','select',['spots','sun','stars','scales','diamonds','none']],['patternSize','Размер узоров','range',.4,2.5,.1],['patternGap','Расстояние узоров','range',20,140,1],['skinGlow','Свечение материала','range',0,1,.05],['material','Яркость материала','range',.5,1.6,.05],
    ['visualMode','Визуальный режим','select',['default','storybook']],['arena','Арена','select',['stone','mechanical','nature','cavern','moss','volcanic','crystal','abyss','desert']],['floor','Текстура пола','select',['brick','slate','noise']],['environment','Цвет окружения','color'],['decorations','Плотность декора','range',0,2,.1],['particles','Красные частицы','range',0,700,10],['lighting','Освещение','range',.35,1.5,.05],['glow','Свечение золота','range',0,2,.1],['shadows','Глубина теней','range',0,1,.05],['absorption','Эффект поглощения','check'],['collisionEffects','Эффект столкновений','check'],['quality','Качество графики','select',['high','medium','low']],['adaptiveQuality','Автооптимизация при просадках FPS','check'],['zoom','Масштаб камеры','range',.5,1.8,.05],['wheelZoom','Масштабирование колёсиком мыши','check'],['wheelZoomSpeed','Чувствительность колёсика','range',.2,3,.1],['killZoom','Приближение камеры после убийства','check'],['killZoomStrength','Сила приближения после убийства','range',1.05,1.8,.05],['killZoomDuration','Длительность приближения, сек.','range',.8,5,.1],['boostGlow','Свечение игрока при ускорении','check'],['boostGlowColor','Цвет свечения при ускорении','color'],['boostGlowIntensity','Сила свечения при ускорении','range',0,2,.1],['density','Плотность золотых дорожек','range',.3,2,.1],
    ['backgroundPreset','Коллекция фонов из видео','select',['custom','procedural','video1','video2','video3','video4','video5','video6']],
    ['backgroundFit','Отображение фона','select',['cover','contain','stretch','tile']],['backgroundScale','Масштаб изображения (меньше — чётче)','range',.25,2,.05],['backgroundOpacity','Непрозрачность фона','range',0,1,.05],['backgroundDarken','Затемнение фона','range',0,.9,.05],
    ['initialLength','Начальная длина (новый раунд)','range',50,1800,10],['initialScore','Начальные очки (новый раунд)','range',0,30000,1],['speed','Скорость','range',60,260,5],['maxSpeed','Максимальная скорость','range',100,480,5],['turnRate','Скорость поворота (рад/с)','range',1,7,.1],['acceleration','Ускорение','range',50,900,25],['growth','Рост за объект','range',.5,18,.5],['foodCount','Количество еды','range',200,5000,100],['foodSize','Размер еды','range',3,13,.5],['goal','Цель раунда','range',1,500000,1],['mapSize','Размер мира (новый раунд)','range',2400,9000,100],['foodRate','Появление еды (объектов/с)','range',0,80,1],['foodValue','Очки за золотой объект','range',.01,1500,.01],['collision','Правила столкновений','select',['classic','body-only','safe']],['playerCollisionAssist','Мягкие столкновения игрока у головы соперника','check'],['playerHeadGrace','Безопасная зона за головой соперника','range',40,150,5],['boosting','Разрешить ускорение','check'],['boostMinScore','Минимум очков для ускорения','range',0,1000,1],['boostLowBalanceCost','Расход ускорения при балансе меньше 1000','range',.05,1,.05],['maxLength','Максимальная длина','range',1000,8000,100],
    ['aiEnabled','AI-противники','check'],['aiCount','Желаемое количество','range',0,36,1],['aiMin','Минимум противников','range',0,30,1],['aiMax','Максимум противников','range',0,40,1],['aiSpeed','Скорость AI','range',50,260,5],['difficulty','Навык избегания столкновений','range',0,1,.05],['aggression','Агрессивность','range',0,1,.05],['appetite','Активность поиска еды','range',0,2,.1],['turnFrequency','Частота смены направления','range',.2,3,.1],['aiSize','Размеры противников','range',.5,2,.1],['respawn','Задержка возрождения (с)','range',1,20,1],['variety','Разнообразные скины','check'],
    ['pickupNumbers','Всплывающие +суммы (мультяшный режим)','check'],['pickupNumberScale','Размер всплывающих сумм','range',.6,1.8,.1],['pickupCurrency','Показывать название валюты при подборе','check'],['numbers','Числовые показатели','check'],['uiPosition','Расположение HUD','select',['top','bottom']],['uiScale','Размер интерфейса','range',.75,1.35,.05],['flagOffset','Поднять значок флага','range',0,180,5],['textColor','Цвет текста','color'],['progressColor','Цвет прогресс-бара','color'],['joystick','Вид джойстика','select',['glass','solid','minimal']],['labels','Плашки над змеями','check'],['labelStyle','Стиль табличек','select',['video','compact','pill','minimal']],['labelScale','Размер табличек','range',.65,1.7,.05],['labelOffset','Отступ над головой','range',8,70,1],['labelBackground','Фон табличек','color'],['labelBorder','Рамка табличек','color'],['labelText','Цвет текста табличек','color'],['labelShadow','Тень табличек','range',0,1,.05],['labelCurrency','Показывать валюту в табличках игрока','check'],['enemyLabelCurrency','Показывать валюту в табличках врагов','check'],['currency','Название валюты / единиц очков','text',40],['language','Язык игры / Idioma / Lingua','select',['ru','es','it','hu','ro']],['sound','Звуки игры','check'],['pickupSound','Звук подбора монет','select',['video','soft','crystal','bubble','spark','pluck']],['pickupVolume','Громкость подбора монет','range',0,1,.01],['soundVolume','Громкость звука убийства','range',0,1,.01]
  ];
  S.schema.splice(42,0,['widthGrowth','Рост ширины за объект','range',0,.05,.001]);
  S.clone = o => JSON.parse(JSON.stringify(o));
  S.clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  S.sanitize = raw => {
    const r = S.clone(S.defaults);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return r;
    for (const [key,,type,a,b] of S.schema) {
      const v = raw[key];
      if(type==='text' && typeof v==='string') r[key]=v.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,a);
      if (type==='range' && typeof v==='number' && Number.isFinite(v)) r[key]=S.clamp(v,a,b);
      else if (type==='check' && typeof v==='boolean') r[key]=v;
      else if (type==='color' && typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v)) r[key]=v;
      else if (type==='select' && a.includes(v)) r[key]=v;
    }
    if (typeof raw.background==='string' && raw.background.length<=18000000 && /^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(raw.background)) r.background=raw.background;
    if(typeof raw.backgroundName==='string') r.backgroundName=raw.backgroundName.slice(0,120);
    r.aiMax=Math.max(r.aiMin,r.aiMax); r.maxSpeed=Math.max(r.speed,r.maxSpeed);r.maxLength=Math.max(r.initialLength,r.maxLength);
    return r;
  };
  S.palettes = {
    original:{colors:['#83bedc','#fff6df','#87c5e4'],decor:'#dc982f',pattern:'spots',eye:'#ffffff',highlight:'#ffffff'},
    argentina:{colors:['#80c6ed','#fff9e9','#80c6ed'],decor:'#e3ac33',pattern:'sun',eye:'#ffffff',highlight:'#ffffff'},
    venezuela:{colors:['#f7d52b','#133cc5','#e52e42'],decor:'#ffffff',pattern:'stars',eye:'#ffffff',highlight:'#fffde6'},
    italy:{colors:['#009246','#ffffff','#ce2b37'],decor:'#009246',pattern:'none',eye:'#ffffff',highlight:'#ffffff'},
    spain:{colors:['#aa151b','#f1bf00','#aa151b'],bandEdge:.5,decor:'#aa151b',pattern:'none',eye:'#ffffff',highlight:'#fff6d8'},
    peru:{colors:['#d91023','#ffffff','#d91023'],decor:'#d91023',pattern:'none',eye:'#ffffff',highlight:'#ffffff'},
    bolivia:{colors:['#d52b1e','#f9e300','#007934'],decor:'#f9e300',pattern:'none',eye:'#ffffff',highlight:'#fffde6'},
    hungary:{colors:['#ce2939','#ffffff','#477050'],decor:'#ffffff',pattern:'none',eye:'#ffffff',highlight:'#fff7ed'},
    colombia:{colors:['#fcd116','#003893','#ce1126'],bandCuts:[0,.5],decor:'#fcd116',pattern:'none',eye:'#ffffff',highlight:'#fff6c2'},
    ecuador:{colors:['#ffdd00','#034ea2','#ed1c24'],bandCuts:[0,.5],decor:'#dfaf45',pattern:'ecuadorCrest',eye:'#ffffff',highlight:'#fff4c2'},
    costaRica:{colors:['#002b7f','#ffffff','#ce1126'],bandColors:['#002b7f','#ffffff','#ce1126','#ffffff','#002b7f'],bandStops:[-2/3,-1/3,1/3,2/3],decor:'#ffffff',pattern:'none',eye:'#ffffff',highlight:'#fff6df'},
    paraguay:{colors:['#d52b1e','#ffffff','#0038a8'],bandColors:['#d52b1e','#ffffff','#0038a8'],bandStops:[-1/3,1/3],decor:'#d52b1e',pattern:'none',eye:'#ffffff',highlight:'#ffffff'},
    romania:{colors:['#002b7f','#fcd116','#ce1126'],decor:'#fcd116',pattern:'none',eye:'#ffffff',highlight:'#fff6c2'},
    brazil:{colors:['#169852','#e5d137','#17633d'],decor:'#234ed2',pattern:'diamonds',eye:'#ffffff',highlight:'#d1ffb6'},
    jade:{colors:['#00a878','#a6ff00','#087f5b'],decor:'#e8ff46',pattern:'scales',eye:'#f5fff0',highlight:'#caff5e'},
    ruby:{colors:['#9d174d','#ff2f86','#e11d48'],decor:'#ffe1f2',pattern:'crystal',eye:'#ffffff',highlight:'#ffc1e1'},
    leopard:{colors:['#7c2d12','#ffca28','#f59e0b'],decor:'#21130b',pattern:'spots',rosettes:true,eye:'#fff9e9',highlight:'#fff0a6'},
    emerald:{colors:['#047857','#34f5a1','#00a896'],decor:'#e0ff43',pattern:'plates',eye:'#f4fff7',highlight:'#baffdb'},
    moss:{colors:['#3f6212','#c6ff00','#65a30d'],decor:'#f3ff7a',pattern:'glyphs',eye:'#fffbe8',highlight:'#eaff70'},
    teal:{colors:['#064e64','#00e5d4','#087f8c'],decor:'#ff4fd8',pattern:'mosaic',eye:'#efffff',highlight:'#b8fff6'},
    amethyst:{colors:['#581c87','#c026ff','#7c3aed'],decor:'#ffe45e',pattern:'crystal',eye:'#fff3ff',highlight:'#f5c7ff'},
    plum:{colors:['#701a75','#f000b8','#be185d'],decor:'#ffe36e',pattern:'flowers',eye:'#fff4f8',highlight:'#ffc2ec'},
    coral:{colors:['#c2410c','#ff5b5b','#fb7185'],decor:'#19f5ff',pattern:'pearl',eye:'#fff7ed',highlight:'#ffe0be'},
    amber:{colors:['#c2410c','#ffd000','#f97316'],decor:'#fff9c4',pattern:'flame',eye:'#fffbe9',highlight:'#fff0a4'},
    copper:{colors:['#7c2d12','#f97316','#be123c'],decor:'#ffe46b',pattern:'plates',eye:'#fff4e6',highlight:'#ffc89f'},
    snowleopard:{colors:['#334155','#dbeafe','#22d3ee'],decor:'#1e293b',pattern:'spots',rosettes:true,eye:'#f6ffff',highlight:'#ffffff'},
    electric:{colors:['#312e81','#e879ff','#2563eb'],decor:'#baff00',pattern:'lightning',eye:'#f7f1ff',highlight:'#ffffff'},
    glacier:{colors:['#075985','#67e8f9','#2563eb'],decor:'#ffffff',pattern:'hex',eye:'#efffff',highlight:'#d4ffff'},
    rosewire:{colors:['#9d174d','#ffb4e6','#7c3aed'],decor:'#ff3cba',pattern:'flowers',eye:'#fff4fb',highlight:'#ffffff'},
    mintwire:{colors:['#065f46','#a7ffeb','#00bfa6'],decor:'#ff4fd8',pattern:'mosaic',eye:'#f0fffb',highlight:'#ffffff'},
    ivoryspine:{colors:['#475569','#f8fafc','#06b6d4'],decor:'#172554',pattern:'spine',eye:'#ffffff',highlight:'#ffffff'},
    ember:{colors:['#9f1239','#ffb000','#ef3b24'],decor:'#fffbd1',pattern:'flame',eye:'#fff8e8',highlight:'#fff9b0'},
    sunscale:{colors:['#b45309','#fff000','#f97316'],decor:'#402000',pattern:'plates',eye:'#fff9e7',highlight:'#fffbd0'},
    oceanlattice:{colors:['#172554','#00d9ff','#2563eb'],decor:'#efffff',pattern:'mosaic',eye:'#f3fdff',highlight:'#ddfbff'},
    hazard:{colors:['#111827','#ffe500','#374151'],decor:'#f8fafc',pattern:'rings',eye:'#fff6d2',highlight:'#fff0a1'},
    goldscale:{colors:['#78350f','#ffd447','#b45309'],decor:'#fff3a6',pattern:'hex',eye:'#fff3ce',highlight:'#fff1ad'},
    cyanmesh:{colors:['#0e7490','#00f5d4','#2563eb'],decor:'#ff43d0',pattern:'mosaic',eye:'#efffff',highlight:'#dfffff'},
    frostscale:{colors:['#0369a1','#f0fdff','#22d3ee'],decor:'#ffffff',pattern:'pearl',eye:'#ffffff',highlight:'#ffffff'},
    emberwire:{colors:['#450a0a','#ff6b00','#be123c'],decor:'#fff200',pattern:'lightning',eye:'#fff4df',highlight:'#ffe4b0'},
    violetcoil:{colors:['#4c1d95','#d946ef','#312e81'],decor:'#c6ff00',pattern:'lightning',eye:'#fff7ff',highlight:'#ffffff'},
    ivoryspots:{colors:['#f8fafc','#fff1c2','#cbd5e1'],decor:'#be123c',pattern:'spots',rosettes:true,eye:'#ffffff',highlight:'#ffffff'},
    porcelain:{colors:['#cbd5e1','#ffffff','#93c5fd'],decor:'#075985',pattern:'flowers',eye:'#ffffff',highlight:'#ffffff'},
    tiger:{colors:['#f97316','#ffe66d','#facc15'],decor:'#18181b',pattern:'zebra',eye:'#fff4df',highlight:'#fffbd1'},
    prism:{colors:['#4c1d95','#a855f7','#06b6d4'],decor:'#ffecff',pattern:'crystal',eye:'#ffffff',highlight:'#ffffff'},
    patchwork:{colors:['#047857','#4ade80','#db2777'],decor:'#ffe600',pattern:'mosaic',eye:'#ffffff',highlight:'#d9fff0'},
    rosevine:{colors:['#be123c','#ff6fae','#6d28d9'],decor:'#fff06a',pattern:'flowers',eye:'#ffffff',highlight:'#ffe8f4'},
    obsidian:{colors:['#111827','#475569','#0f172a'],decor:'#00efff',pattern:'glyphs',eye:'#f4ffff',highlight:'#c8f7ff'},
    dragon:{colors:['#7f1d1d','#ff4d00','#b91c1c'],decor:'#ffe34d',pattern:'flame',eye:'#fff5d6',highlight:'#fff0a6'},
    pearl:{colors:['#0891b2','#f0fff8','#2dd4bf'],decor:'#ff3d71',pattern:'pearl',eye:'#ffffff',highlight:'#ffffff'},
    goldarmor:{colors:['#78350f','#fbbf24','#92400e'],decor:'#fff5bd',pattern:'plates',eye:'#fff4d0',highlight:'#fff4c4'},
    carnival:{colors:['#701a75','#00e5ff','#7c3aed'],decor:'#fff000',pattern:'mosaic',eye:'#ffffff',highlight:'#ffe8ff'}
  };
  // Country skins are intentionally absent; spawn and settings sync share this list.
  S.botSkins=Object.freeze(['jade','leopard','ruby','emerald','moss','teal','amethyst','plum','coral','amber','copper','snowleopard','electric','glacier','rosewire','mintwire','ivoryspine','ember','sunscale','oceanlattice','hazard','goldscale','cyanmesh','frostscale','emberwire','violetcoil','ivoryspots','porcelain','tiger','prism','patchwork','rosevine','obsidian','dragon','pearl','goldarmor','carnival']);
  for (const key of S.botSkins) {
    S.palettes[key].solidBase=false;
    S.palettes[key].bandEdge=.24;
  }
  S.getPalette = (name,cfg) => name==='custom' ? {colors:[cfg.primary,cfg.secondary,cfg.tertiary],decor:cfg.decor,pattern:cfg.pattern,head:cfg.head,eye:cfg.eyes,highlight:cfg.highlight} : S.palettes[name]||S.palettes.original;
  S.storage={
    get(key,fallback){try{return JSON.parse(localStorage.getItem('serpent.'+key))??fallback;}catch{return fallback;}},
    put(key,value){localStorage.setItem('serpent.'+key,JSON.stringify(value));},
    settings(){const raw=this.get('settings',S.defaults);if(raw&&raw.foodCount===1700){raw.foodCount=700;}try{if(localStorage.getItem('serpent.foodSoundV1')!=='1'){raw.sound=true;localStorage.setItem('serpent.foodSoundV1','1');this.put('settings',raw);}}catch{}return S.sanitize(raw);}
  };
  // Large images live in IndexedDB, not in the small synchronous LocalStorage quota.
  let assetDB,saveQueue=Promise.resolve(),storedBackground;
  function database(){
    return assetDB||(assetDB=new Promise((resolve,reject)=>{
      const req=indexedDB.open('serpent-assets',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('images');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>{assetDB=null;reject(req.error);};
      req.onblocked=()=>{assetDB=null;reject(Error('Хранилище фонов заблокировано другой вкладкой'));};
    }));
  }
  S.storage.saveSettings=function(cfg){
    const snapshot={...cfg};
    saveQueue=saveQueue.catch(()=>{}).then(async()=>{
      if(snapshot.background.length>64000){
        if(storedBackground!==snapshot.background){
          const db=await database();
          await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put(snapshot.background,'arena');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
          storedBackground=snapshot.background;
        }
        this.put('settings',{...snapshot,background:'',backgroundStored:true});
      }else this.put('settings',snapshot);
    });
    return saveQueue;
  };
  S.storage.restoreBackground=async function(cfg){
    const saved=this.get('settings',{});if(!saved.backgroundStored||cfg.background)return;
    const name=cfg.backgroundName,db=await database();
    const data=await new Promise((resolve,reject)=>{const req=db.transaction('images').objectStore('images').get('arena');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
    if(!cfg.background&&cfg.backgroundName===name&&typeof data==='string'){
      const valid=S.sanitize({background:data}).background;if(valid){cfg.background=valid;storedBackground=valid;}
    }
  };
})(window.SA);
