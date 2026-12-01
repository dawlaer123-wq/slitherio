'use strict';
window.SA = window.SA || {};
(function (S) {
  S.version = 1;
  S.defaults = {
    skin:'original', primary:'#88c8ed', secondary:'#fff6dd', tertiary:'#83c4e8', head:'#91cce9', eyes:'#ffffff', highlight:'#ffffff', decor:'#e6a028', pattern:'spots', patternSize:1, patternGap:56, skinGlow:.2, material:1,
    arena:'stone', floor:'brick', environment:'#24313a', decorations:1, particles:220, lighting:1, glow:1, shadows:.7, absorption:true, collisionEffects:true, quality:'high', adaptiveQuality:true, zoom:1, wheelZoom:true, wheelZoomSpeed:1, boostGlow:true, boostGlowColor:'#a4efff', boostGlowIntensity:1, density:1,
    background:'', backgroundName:'', backgroundPreset:'custom', backgroundFit:'cover', backgroundScale:1, backgroundOpacity:1, backgroundDarken:.3,
    initialLength:700, initialScore:3000, speed:145, maxSpeed:265, turnRate:3.4, acceleration:350, growth:4, widthGrowth:.012, foodCount:700, foodSize:7, goal:150000, mapSize:4800, foodRate:18, foodValue:240, collision:'classic', playerCollisionAssist:false, playerHeadGrace:90, boosting:true, boostMinScore:1, boostLowBalanceCost:.2, maxLength:4200,
    aiEnabled:true, aiCount:14, aiMin:8, aiMax:24, aiSpeed:125, difficulty:.8, aggression:.25, appetite:1, turnFrequency:.8, aiSize:1, respawn:5, variety:true,
    numbers:true, uiPosition:'top', uiScale:1, flagOffset:0, textColor:'#b0efa6', progressColor:'#2bfa1b', joystick:'glass', labels:true, labelStyle:'video', labelScale:1, labelOffset:25, labelBackground:'#102b11', labelBorder:'#89ba66', labelText:'#b0efa6', labelShadow:.45, labelCurrency:true, currency:'ARS', language:'ru', sound:true, pickupSound:'soft'
  };
  // Each control has a single source of truth; imported values use the same constraints.
  S.schema = [
    ['skin','Скин','select',['original','venezuela','argentina','bolivia','peru','italy','spain','hungary','romania','custom','brazil','leopard','jade','ruby']],
    ['primary','Основной цвет','color'],['secondary','Вторичный цвет','color'],['tertiary','Дополнительный цвет','color'],['head','Цвет головы','color'],['eyes','Цвет глаз','color'],['highlight','Цвет бликов','color'],['decor','Цвет декора','color'],
    ['pattern','Форма узора','select',['spots','sun','stars','scales','diamonds','none']],['patternSize','Размер узоров','range',.4,2.5,.1],['patternGap','Расстояние узоров','range',20,140,1],['skinGlow','Свечение материала','range',0,1,.05],['material','Яркость материала','range',.5,1.6,.05],
    ['arena','Арена','select',['stone','mechanical','nature','cavern','moss','volcanic','crystal','abyss','desert']],['floor','Текстура пола','select',['brick','slate','noise']],['environment','Цвет окружения','color'],['decorations','Плотность декора','range',0,2,.1],['particles','Красные частицы','range',0,700,10],['lighting','Освещение','range',.35,1.5,.05],['glow','Свечение золота','range',0,2,.1],['shadows','Глубина теней','range',0,1,.05],['absorption','Эффект поглощения','check'],['collisionEffects','Эффект столкновений','check'],['quality','Качество графики','select',['high','medium','low']],['adaptiveQuality','Автооптимизация при просадках FPS','check'],['zoom','Масштаб камеры','range',.5,1.8,.05],['wheelZoom','Масштабирование колёсиком мыши','check'],['wheelZoomSpeed','Чувствительность колёсика','range',.2,3,.1],['boostGlow','Свечение игрока при ускорении','check'],['boostGlowColor','Цвет свечения при ускорении','color'],['boostGlowIntensity','Сила свечения при ускорении','range',0,2,.1],['density','Плотность золотых дорожек','range',.3,2,.1],
    ['backgroundPreset','Коллекция фонов из видео','select',['custom','procedural','video1','video2','video3','video4','video5','video6']],
    ['backgroundFit','Отображение фона','select',['cover','contain','stretch','tile']],['backgroundScale','Масштаб изображения (меньше — чётче)','range',.25,2,.05],['backgroundOpacity','Непрозрачность фона','range',0,1,.05],['backgroundDarken','Затемнение фона','range',0,.9,.05],
    ['initialLength','Начальная длина (новый раунд)','range',180,1800,10],['initialScore','Начальные очки (новый раунд)','range',0,30000,1],['speed','Скорость','range',60,260,5],['maxSpeed','Максимальная скорость','range',100,480,5],['turnRate','Скорость поворота (рад/с)','range',1,7,.1],['acceleration','Ускорение','range',50,900,25],['growth','Рост за объект','range',.5,18,.5],['foodCount','Количество еды','range',200,5000,100],['foodSize','Размер еды','range',3,13,.5],['goal','Цель раунда','range',1,500000,1],['mapSize','Размер мира (новый раунд)','range',2400,9000,100],['foodRate','Появление еды (объектов/с)','range',0,80,1],['foodValue','Очки за золотой объект','range',1,1500,1],['collision','Правила столкновений','select',['classic','body-only','safe']],['playerCollisionAssist','Мягкие столкновения игрока у головы соперника','check'],['playerHeadGrace','Безопасная зона за головой соперника','range',40,150,5],['boosting','Разрешить ускорение','check'],['boostMinScore','Минимум очков для ускорения','range',0,1000,1],['boostLowBalanceCost','Расход ускорения при балансе меньше 1000','range',.05,1,.05],['maxLength','Максимальная длина','range',1000,8000,100],
    ['aiEnabled','AI-противники','check'],['aiCount','Желаемое количество','range',0,36,1],['aiMin','Минимум противников','range',0,30,1],['aiMax','Максимум противников','range',0,40,1],['aiSpeed','Скорость AI','range',50,260,5],['difficulty','Навык избегания столкновений','range',0,1,.05],['aggression','Агрессивность','range',0,1,.05],['appetite','Активность поиска еды','range',0,2,.1],['turnFrequency','Частота смены направления','range',.2,3,.1],['aiSize','Размеры противников','range',.5,2,.1],['respawn','Задержка возрождения (с)','range',1,20,1],['variety','Разнообразные скины','check'],
    ['numbers','Числовые показатели','check'],['uiPosition','Расположение HUD','select',['top','bottom']],['uiScale','Размер интерфейса','range',.75,1.35,.05],['flagOffset','Поднять значок флага','range',0,180,5],['textColor','Цвет текста','color'],['progressColor','Цвет прогресс-бара','color'],['joystick','Вид джойстика','select',['glass','solid','minimal']],['labels','Плашки над змеями','check'],['labelStyle','Стиль табличек','select',['video','compact','pill','minimal']],['labelScale','Размер табличек','range',.65,1.7,.05],['labelOffset','Отступ над головой','range',8,70,1],['labelBackground','Фон табличек','color'],['labelBorder','Рамка табличек','color'],['labelText','Цвет текста табличек','color'],['labelShadow','Тень табличек','range',0,1,.05],['labelCurrency','Показывать валюту в табличках','check'],['currency','Название валюты / единиц очков','text',40],['language','Язык игры / Idioma / Lingua','select',['ru','es','it','hu','ro']],['sound','Звук сбора','check'],['pickupSound','Вариант звука подбора','select',['soft','crystal','bubble','spark','pluck']]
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
    romania:{colors:['#002b7f','#fcd116','#ce1126'],decor:'#fcd116',pattern:'none',eye:'#ffffff',highlight:'#fff6c2'},
    brazil:{colors:['#169852','#e5d137','#17633d'],decor:'#234ed2',pattern:'diamonds',eye:'#ffffff',highlight:'#d1ffb6'},
    jade:{colors:['#226c45','#67b361','#205d3c'],decor:'#a4c96a',pattern:'scales',eye:'#f5f7e4',highlight:'#c6ffc7'},
    ruby:{colors:['#63203e','#cf3b82','#841f48'],decor:'#f6a5db',pattern:'crystal',eye:'#ffffff',highlight:'#ffbad7',solidBase:true},
    leopard:{colors:['#9b5520','#eab750','#b37725'],decor:'#4a2d1b',pattern:'spots',rosettes:true,eye:'#fff9e9',highlight:'#ffe7b6'},
    emerald:{colors:['#174e40','#45a780','#226956'],decor:'#a3d2a2',pattern:'plates',eye:'#f4fff7',highlight:'#a9efd2',solidBase:true},
    moss:{colors:['#354932','#83995b','#4b6040'],decor:'#d7e39b',pattern:'glyphs',eye:'#fffbe8',highlight:'#d6e5b8',solidBase:true},
    teal:{colors:['#194c56','#4b9eaa','#21616c'],decor:'#a0d1c7',pattern:'mosaic',eye:'#efffff',highlight:'#bceef1',solidBase:true},
    amethyst:{colors:['#40315e','#9977b8','#58446f'],decor:'#f4c5ff',pattern:'crystal',eye:'#fff3ff',highlight:'#e5caff',solidBase:true},
    plum:{colors:['#4d263e','#a05b86','#653551'],decor:'#ffd2df',pattern:'flowers',eye:'#fff4f8',highlight:'#f4c1d9',solidBase:true},
    coral:{colors:['#713d3d','#c47b77','#90504c'],decor:'#ffe0c4',pattern:'pearl',eye:'#fff7ed',highlight:'#ffd6c5',solidBase:true},
    amber:{colors:['#845727','#d5a757','#a77739'],decor:'#fff0a0',pattern:'flame',eye:'#fffbe9',highlight:'#ffe0a4',solidBase:true},
    copper:{colors:['#653b2c','#b97950','#824a32'],decor:'#f4d098',pattern:'plates',eye:'#fff4e6',highlight:'#eec7a1',solidBase:true},
    snowleopard:{colors:['#596871','#b0bab8','#74858a'],decor:'#38454d',pattern:'spots',rosettes:true,eye:'#f6ffff',highlight:'#e1edf0'},
    electric:{colors:['#39267c','#b18bff','#453592'],decor:'#d8c2ff',pattern:'lightning',eye:'#f7f1ff',highlight:'#e7d7ff'},
    glacier:{colors:['#14718b','#a4f5ff','#318fa7'],decor:'#e3ffff',pattern:'hex',eye:'#efffff',highlight:'#d4ffff',solidBase:true},
    rosewire:{colors:['#784b6c','#f0c9dc','#966783'],decor:'#bd769e',pattern:'flowers',eye:'#fff4fb',highlight:'#ffe5f3',solidBase:true},
    mintwire:{colors:['#176c68','#b7fff0','#278d80'],decor:'#4dd4bf',pattern:'mosaic',eye:'#f0fffb',highlight:'#d5fff7',solidBase:true},
    ivoryspine:{colors:['#637078','#e5e9df','#8c9894'],decor:'#39464c',pattern:'spine',eye:'#ffffff',highlight:'#ffffff'},
    ember:{colors:['#7d261d','#ffc760','#bd4828'],decor:'#fff0a3',pattern:'flame',eye:'#fff8e8',highlight:'#fff0b6',solidBase:true},
    sunscale:{colors:['#80521d','#f3cf6e','#a8782d'],decor:'#5c3a1c',pattern:'plates',eye:'#fff9e7',highlight:'#ffedb7',solidBase:true},
    oceanlattice:{colors:['#174b78','#70d8ed','#326d9c'],decor:'#b3f4ff',pattern:'mosaic',eye:'#f3fdff',highlight:'#ddfbff',solidBase:true},
    hazard:{colors:['#17191a','#f2c42e','#292b2d'],decor:'#101214',pattern:'rings',eye:'#fff6d2',highlight:'#fff0a1'},
    goldscale:{colors:['#70471b','#dfad49','#926321'],decor:'#ffdc83',pattern:'hex',eye:'#fff3ce',highlight:'#ffe5a0'},
    cyanmesh:{colors:['#075c60','#47d5c5','#13888a'],decor:'#9dfff2',pattern:'mosaic',eye:'#efffff',highlight:'#c4fff5',solidBase:true},
    frostscale:{colors:['#66899b','#d7f4f7','#8eb9c6'],decor:'#efffff',pattern:'pearl',eye:'#ffffff',highlight:'#ffffff',solidBase:true},
    emberwire:{colors:['#642017','#e87030','#281b24'],decor:'#ffc36b',pattern:'lightning',eye:'#fff4df',highlight:'#ffe4b0'},
    violetcoil:{colors:['#342256','#ac78e8','#513c85'],decor:'#f0c7ff',pattern:'lightning',eye:'#fff7ff',highlight:'#f5ddff'},
    ivoryspots:{colors:['#e9ddc6','#f8f0dc','#d5c3a1'],decor:'#a93a26',pattern:'spots',rosettes:true,eye:'#ffffff',highlight:'#ffffff',solidBase:true},
    porcelain:{colors:['#f1eadb','#fff9eb','#ded4c0'],decor:'#2678a5',pattern:'flowers',solidBase:true,eye:'#ffffff',highlight:'#ffffff'},
    tiger:{colors:['#f2d5a3','#f8e4b9','#d6a875'],decor:'#2b1712',pattern:'zebra',solidBase:true,eye:'#fff4df',highlight:'#fff3d7'},
    prism:{colors:['#37356f','#6256b8','#393d8b'],decor:'#f1c7ff',pattern:'crystal',solidBase:true,eye:'#ffffff',highlight:'#e7d8ff'},
    patchwork:{colors:['#117f70','#21a98b','#08685f'],decor:'#ffd34f',pattern:'mosaic',solidBase:true,eye:'#ffffff',highlight:'#c8fff0'},
    rosevine:{colors:['#a83957','#d95b78','#732b63'],decor:'#ffe2a5',pattern:'flowers',solidBase:true,eye:'#ffffff',highlight:'#ffd7e5'},
    obsidian:{colors:['#25283c','#41465d','#202433'],decor:'#91e9ff',pattern:'glyphs',solidBase:true,eye:'#f4ffff',highlight:'#c8f7ff'},
    dragon:{colors:['#8b2c19','#c64a20','#611d23'],decor:'#ffc34e',pattern:'flame',solidBase:true,eye:'#fff5d6',highlight:'#ffd487'},
    pearl:{colors:['#d5e9e6','#f6fff1','#a7d2cd'],decor:'#df4e40',pattern:'pearl',solidBase:true,eye:'#ffffff',highlight:'#ffffff'},
    goldarmor:{colors:['#76501e','#bd8730','#5c3c1b'],decor:'#ffe29a',pattern:'plates',solidBase:true,eye:'#fff4d0',highlight:'#ffe9ae'},
    carnival:{colors:['#513078','#7952a8','#3b376f'],decor:'#ffdb50',pattern:'mosaic',solidBase:true,eye:'#ffffff',highlight:'#f2d8ff'}
  };
  // Country skins are intentionally absent; spawn and settings sync share this list.
  S.botSkins=Object.freeze(['jade','leopard','ruby','emerald','moss','teal','amethyst','plum','coral','amber','copper','snowleopard','electric','glacier','rosewire','mintwire','ivoryspine','ember','sunscale','oceanlattice','hazard','goldscale','cyanmesh','frostscale','emberwire','violetcoil','ivoryspots','porcelain','tiger','prism','patchwork','rosevine','obsidian','dragon','pearl','goldarmor','carnival']);
  for (const key of S.botSkins) S.palettes[key].solidBase=true;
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
