// Run with Node's test runner and Playwright. No persistent user profile.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = 'http://127.0.0.1:53030/calc-efficiency/';
const characterEditor = '.ux-character-summary .ux-character-inline-input:visible:not([readonly])';
const physical = {
  physicalAttack:129270, physicalAttackPct:393.2, physicalDamagePct:382.8,
  finalDamagePct:205.9, bossAttackPct:468.6, iedPct:65.75, maxDamage:800927699, critDamagePct:871.16
};
const magic = {
  magicAttack:89218, magicAttackPct:398.84, magicDamagePct:248.26,
  finalDamagePct:127.3, bossAttackPct:299.46, iedPct:47.77, maxDamage:318232699, critDamagePct:629.68
};
const legacy = {
  skillMagicDamage:50, skillFinalDamage:100, skillIED:50, targetType:'normal',
  uncappedMiddle:5000, maxDamageSimulationEnabled:true, maxDamageSimulationValue:100000000,
  hexaMaxDamageSimulationEnabled:true, hexaMaxDamageSimulationValue:200000000
};
const widths = [390,440,1440];
const requested = process.env.EFFICIENCY_WIDTH;
if(requested && !widths.includes(Number(requested))) throw Error('Invalid EFFICIENCY_WIDTH');
for (const width of requested ? [Number(requested)] : widths) test('Efficiency / '+width+'px', async t => {
  const browser = await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const p = await browser.newPage({viewport:{width,height:900},isMobile:width<760,hasTouch:width<760});
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('dialog',d=>d.type()==='prompt'?d.accept('角色 B'):d.dismiss());
  const ready = async()=>{
    await p.evaluate(()=>window.GMSMPlayerStorageV01.whenReady());
    await p.click('button[data-gmsm-view=compare]');
    await p.waitForFunction(()=>GMSMPlayerStorageV01.isReady());
  };
  const set = (selector,value)=>p.evaluate(([selector,value])=>{
    const el=document.querySelector(selector);
    if(typeof value==='boolean') el.checked=value;
    else el.value=value;
    for(const type of ['input','change']) el.dispatchEvent(new Event(type,{bubbles:true}));
  },[selector,value]);
  const panel = async(type,values)=>{
    await p.selectOption('#attackTypeSelect',type,{force:true});
    await p.locator('[data-gmsm-action=manual-character]:visible').click();
    for(const [key,value] of Object.entries(values)) await set('input[data-field='+key+']',value);
  };
  const snapshot = ()=>p.evaluate(()=>window.GMSMPlayerStateBridgeV01.exportState().state);
  const restore = async state=>{
    await p.evaluate(s=>window.GMSMPlayerStateBridgeV01.importState(s),state);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  };
  const results = ()=>p.evaluate(()=>{
    const text=id=>document.getElementById(id).textContent.trim().replace(/\s+/g,' ');
    return {
      quick:[...document.querySelectorAll('#quickEfficiencyGrid [data-quick-key]')].map(e=>Number(e.dataset.quickGain).toFixed(6)),
      gains:['equipmentUncappedGain','equipmentCapGain','equipmentStableGain'].map(text),
      hidden:document.getElementById('equipmentCompareMetrics').hidden,
      cap:text('equipmentCapNote'),bossCap:text('gmsmBossCapResults'),
      max:text('gmsmAdvancedMaxDamageResult'),ied:text('gmsmAdvancedIedResult'),
      advice:text('equipmentStableBoundary'),boss:[text('equipmentBossValue'),text('gmsmBossPickerValue')]
    };
  });
  const profile = async()=>{
    const {attackType,inputs,quickBossPotion,quickDeltas,equipment,trialSettings}=await snapshot();
    return {attackType,skill:inputs.skillDamage.value,boss:inputs.targetDefense.value,
      quickBossPotion,quickDeltas,equipment,trialSettings,max:await p.evaluate(()=>GMSMPlayerStateBridgeV01.panelValue('maxDamage'))};
  };
  const chooseBoss = n=>p.evaluate(n=>document.querySelector('#equipmentBoss [data-defense="'+n+'"]').click(),n);
  const checkCap = async expected=>{
    const actual=await p.evaluate(()=>{
      const card=document.querySelector('[data-ux-character-field-edit=maxDamage]').closest('.ux-character-stat');
      return [GMSMPlayerStateBridgeV01.panelValue('maxDamage'),card.querySelector('b').textContent,
        document.querySelector('input[data-field=maxDamage]').value];
    });
    assert.deepEqual(actual,[expected,expected===null?'—':expected.toLocaleString('en-US'),expected===null?'':String(expected)]);
  };
  await t.test('首頁入口、圖示與試算頁資源',async()=>{
    p.on('response',r=>{
      if(r.url().startsWith(url) && r.status()>=400) errors.push(r.status()+' '+r.url());
    });
    await p.goto(new URL('../',url).href);
    const entry=p.locator('a[href="calc-efficiency/#compare"]');
    assert.equal(await entry.count(),1);
    await entry.locator('img').evaluate(img=>img.decode());
    await entry.click();
    await p.waitForURL(url+'#compare');
    await p.waitForLoadState('load');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  });
  if(width!==440) await t.test('本機繁中及英文 OCR 模型與辨識核心', {timeout:60000}, async()=>{
    const digits=await p.evaluate(async auto=>{
      const path=s=>new URL('vendor/tesseract/'+s,document.baseURI).href;
      const worker=await Tesseract.createWorker(['chi_tra','eng'],1,{
        workerPath:path('runtime/worker.min.js'),langPath:path('lang/'),cacheMethod:'none',
        corePath:path(auto?'core/':'core/tesseract-core-lstm.wasm.js')
      });
      try{
        const canvas=document.createElement('canvas');
        canvas.width=560;canvas.height=120;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='white';ctx.fillRect(0,0,560,120);
        ctx.fillStyle='black';ctx.font='bold 52px sans-serif';
        ctx.fillText('800,927,699',40,80);
        return (await worker.recognize(canvas)).data.text.replace(/\D/g,'');
      }finally{await worker.terminate();}
    },width===390);
    assert.equal(digits,'800927699');
  });
  await ready();
  const checkSetup=visible=>p.locator('#gmsmDirectCompareIntro').waitFor({state:visible?'visible':'hidden',timeout:4000});
  await checkSetup(true);
  await panel('physical',physical);
  await checkSetup(false);
  await set('#equipmentStableEnabled',true);
  await set('#equipmentStableShareNumber',68.99);
  await set('#skillDamage',190);
  await chooseBoss(50);
  await p.click('#equipmentConditions .site-toggle-control');
  for(const [side,key,value] of [['A','physicalAttackPct','5'],['B','maxDamage','50000000']]){
    await p.selectOption('#equipment'+side+'Rows select',key,{force:true});
    await p.fill('#equipment'+side+'Rows input.gmsm-equipment-value',value);
  }
  await set('#gmsmAdvancedIedOld',2);
  await set('#gmsmAdvancedIedDelta',5);
  await p.waitForFunction(()=>document.querySelector('#equipmentStableGain').innerText==='+4.1948%');
  const base=await snapshot(), A=await profile(), reference=await results();
  assert.deepEqual(reference.gains,['-0.3614%','+6.2428%','+4.1948%']);
  assert.equal(reference.cap,'698,408,954 → 742,008,954');
  assert.equal(reference.hidden,false);
  assert.equal(reference.quick.length,7);
  assert.match(reference.max,/0\.8614%/);
  assert.match(reference.ied,/0\.4014%/);
  const dirty=(source,overrides=legacy)=>{
    const s=structuredClone(source);
    for(const [key,value] of Object.entries(overrides)){
      if(typeof value==='boolean') s.inputs[key].checked=value;
      else s.inputs[key].value=String(value);
    }
    return s;
  };

  await t.test('單一自動存檔保留數值與試算，移除管理選單',async()=>{
    assert.equal(await p.locator('.player-storage-bar,.player-storage-management').count(),0);
    await p.reload();await ready();
    assert.deepEqual(await profile(),A);
    assert.deepEqual(await results(),reference);
  });
  await t.test('隱藏加成、空白模擬、HEXA 及混合舊設定',async()=>{
    for(const changes of [...Object.entries(legacy).map(([k,v])=>({[k]:v})),legacy]){
      await restore(dirty(base,changes));
      assert.deepEqual(await results(),reference,JSON.stringify(changes));
    }
    await restore(dirty(base,{targetDefense:65}));
    assert.deepEqual((await results()).boss,['尚未設定','尚未設定']);
    assert.equal(await p.locator('#gmsmBossCapResults').evaluate(e=>e.hidden),true);
    const visible=dirty(base,{targetDefense:80});
    Object.assign(visible.trialSettings,{armor:false,gmsmBossCapSkillIed:'15'});
    await restore(visible);
    assert.deepEqual((await results()).boss,['80%','80%']);
    assert.equal(await p.isChecked('#equipmentArmor'),false);
    assert.equal(await p.inputValue('#equipmentSkillIed'),'15');
    assert.notEqual((await results()).bossCap,reference.bossCap);
  });
  await t.test('分界點附近的換裝建議不翻轉',async()=>{
    const edge=structuredClone(base);
    edge.equipment={A:[{key:'finalDamagePct',value:1}],B:[{key:'maxDamage',value:1000000}]};
    for(const s of [edge,dirty(edge)]){
      await restore(s);
      const r=await results();
      assert.equal(r.hidden,false);
      assert.equal(r.gains[2],'-0.0152%');
      assert.match(r.advice,/保留裝備 A/);
    }
  });

  await t.test('缺少設定欄位、明確零值與空白',async()=>{
    const old=structuredClone(base);
    for(const key of ['inputs','quickBossPotion','quickDeltas','trialSettings','equipment']) delete old[key];
    await restore(dirty(base));await restore(old);
    const empty=await profile();
    assert.deepEqual([empty.skill,empty.boss,empty.quickBossPotion,empty.quickDeltas],['','',false,[]]);
    assert.deepEqual(empty.equipment,{A:[{key:'',value:''}],B:[{key:'',value:''}]});
    assert.deepEqual(empty.trialSettings,{manualSkillDamage:'',manualSkillFinal:'',equipmentStableShareNumber:'',quickSkillShare:'',gmsmBossCapSkillIed:'',
      gmsmAdvancedIedOld:'',gmsmAdvancedIedDelta:'',gmsmAdvancedMaxDamageDelta:'10000000',
      whole:false,armor:false,add:false,job:'',skill:'',level:''});
    old.inputs={skillDamage:{value:'190'},hexaMaxDamageSimulationEnabled:{value:'on'}};
    old.trialSettings={whole:true,equipmentStableShareNumber:'0',gmsmAdvancedMaxDamageDelta:'0'};
    await restore(dirty(base));await restore(old);
    const partial=await profile();
    assert.deepEqual([partial.skill,partial.boss,partial.trialSettings.equipmentStableShareNumber,partial.trialSettings.gmsmAdvancedMaxDamageDelta],['190','','0','0']);
    assert.equal((await snapshot()).inputs.hexaMaxDamageSimulationEnabled.checked,false);
  });

  const missing=structuredClone(base);
  delete missing.activeCharacterCells.maxDamage;
  missing.recognized.maxDamage={value:'800,927,699',confidence:95};
  await t.test('部分缺欄與純辨識紀錄補值',async()=>{
    const only=structuredClone(missing);
    for(const [key,cell] of Object.entries(only.activeCharacterCells)){
      if(cell.availability==='KNOWN')only.recognized[key]={value:cell.value};
    }
    delete only.activeCharacterCells;delete only.characterShown;
    for(const s of [missing,only]){
      await restore(s);await checkCap(800927699);
      assert.deepEqual(await results(),reference);
      assert.equal((await snapshot()).activeCharacterCells.maxDamage.provenance,'CHARACTER_OCR');
    }
    const zero=structuredClone(missing);
    zero.activeCharacterCells.iedPct.value=0;
    await restore(zero);
    assert.equal(await p.evaluate(()=>GMSMPlayerStateBridgeV01.panelValue('iedPct')),0);
    assert.equal((await results()).cap,'500,579,812 → 531,829,812');
  });
  await t.test('衝突、無效數字與刻意清空不得補回',async()=>{
    for(const value of ['8,00,999',null,'',0,-1,12.5,'9007199254740992','review','cleared']){
      const s=structuredClone(missing);
      if(value==='review'){
        s.recognized.maxDamage.reviewValues=[800927699,800927698];
        s.activeCharacterCells.maxDamage={availability:'KNOWN',value:800927699,provenance:'CHARACTER_OCR'};
      }else if(value==='cleared')s.activeCharacterCells.maxDamage={availability:'UNKNOWN',previousEvidence:{value:800927699}};
      else s.recognized.maxDamage.value=value;
      await restore(s);await checkCap(null);
      assert.equal((await results()).hidden,true);
      assert.match(await p.innerText('#equipmentCompareOutput'),/缺少有效的「最大傷害」/);
    }
    await restore(missing);
    await set('input[data-field=maxDamage]','');
    await restore(await snapshot());await checkCap(null);
  });
  await t.test('手動修改優先，存檔重載後數值與結果一致',async()=>{
    await restore(missing);
    const edit='[data-ux-character-field-edit=maxDamage]';
    await p.click(edit);await p.fill(characterEditor,'900000000');await p.click(edit);
    await p.waitForFunction(()=>document.querySelector('#equipmentStableGain').innerText==='+3.7207%');
    await checkCap(900000000);
    const manual=await snapshot();
    assert.equal(manual.activeCharacterCells.maxDamage.provenance,'MANUAL_CONFIRMED');
    await p.evaluate(()=>GMSMPlayerStorageV01.flush());
    await p.reload();await ready();await checkCap(900000000);
    assert.equal((await results()).gains[2],'+3.7207%');
    assert.equal((await results()).cap,'784,800,000 → 828,400,000');
    assert.match((await results()).max,/900,000,000 → 910,000,000/);
  });
  await t.test('裝備比較區分爆傷、無視的缺值與零值',async()=>{
    await restore(base);
    const field=k=>'input[data-field='+k+']';
    const blocked=async label=>{
      await p.waitForFunction(label=>document.querySelector('#equipmentCompareMetrics').hidden &&
        document.querySelector('#equipmentCompareOutput').textContent.includes(label),label);
      for(const id of ['Base','Cap','Whole'])assert.equal(await p.textContent('#equipmentMath'+id),'');
      assert.equal(await p.isVisible('#equipmentBoundaryRow'),false);
    };
    const shown=async gain=>p.waitForFunction(gain=>!document.querySelector('#equipmentCompareMetrics').hidden &&
      document.querySelector('#equipmentStableGain').textContent===gain,gain);
    await set('#equipmentBRows select','critDamagePct');
    await set('#equipmentBRows input.gmsm-equipment-value',2);
    await shown('-0.0497%');
    await set(field('critDamagePct'),'');
    await blocked('致命攻擊傷害');
    await set(field('critDamagePct'),0);
    await shown('+0.4029%');
    await set(field('critDamagePct'),'');
    await set('#equipmentARows select','critDamagePct');
    await set('#equipmentARows input.gmsm-equipment-value',2);
    await shown('0.0000%');
    await restore(base);
    await set(field('critDamagePct'),'');
    await shown('+4.1948%');
    await set(field('iedPct'),'');
    await set('#equipmentBRows select','iedSourcePct');
    await set('#equipmentBRows input.gmsm-equipment-value',5);
    await blocked('無視防禦率');
    await set(field('iedPct'),0);
    await p.waitForFunction(()=>!document.querySelector('#equipmentCompareMetrics').hidden);
    await set(field('bossAttackPct'),'');
    await blocked('BOSS');
  });
  await t.test('裝備 A 扣除上限、重複欄位與正常負增幅',async()=>{
    const row=(key,value)=>({key,value});
    const swap=async(A,B=base.equipment.B,potion=false)=>{
      await restore({...base,equipment:{A,B},quickBossPotion:potion});
      // Wait past the 280 ms equipment input debounce.
      await p.waitForTimeout(350);
      return results();
    };
    const reject=async(...args)=>{
      const r=await swap(...args);
      const reason=await p.innerText('#equipmentCompareOutput');
      assert.equal(r.hidden,true,JSON.stringify(args));
      assert.match(reason,/超過角色面板/);
      assert.equal(await p.textContent('#equipmentMathBase'),'');
      assert.equal(await p.isVisible('#equipmentBoundaryRow'),false);
      return reason;
    };
    const f=n=>row('finalDamagePct',n);
    assert.match(await reject([f(400)]),/400%.*205\.9%/);
    await reject([f(400)],[f(450)]);
    await reject([f(100),f(106)]);
    await reject([row('bossAttackPct',470)],base.equipment.B,true);
    for(const [key,v] of Object.entries(physical)){
      await reject([row(key==='iedPct'?'iedSourcePct':key,v+1)]);
    }
    assert.equal((await swap([f(205.9)])).hidden,false);
    assert.equal((await swap([row('physicalAttack',129270)])).hidden,true);
    assert.equal((await swap([row('maxDamage',800927699)],[f(1)])).hidden,true);
    const valid=await swap(base.equipment.A);
    assert.equal(valid.hidden,false);
    assert.deepEqual(valid.gains,reference.gains);
  });

  // Each conflict scenario shares one temporary IndexedDB across its own tabs.
  const flush=page=>page.evaluate(()=>GMSMPlayerStorageV01.flush());
  const state=page=>page.evaluate(()=>[
    GMSMPlayerStorageV01.getActiveSlot(),GMSMPlayerStateBridgeV01.panelValue('maxDamage'),
    document.querySelector('#equipmentStableShareNumber').value
  ]);
  const change=(page,value)=>page.evaluate(value=>{
    const el=document.querySelector('#equipmentStableShareNumber');
    el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  async function tabs(testCase){
    const context=await browser.newContext({viewport:{width,height:900},isMobile:width<760,hasTouch:width<760});
    testCase.after(()=>context.close());
    const open=async()=>{
      const page=await context.newPage();
      page.setDefaultTimeout(7000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      await page.evaluate(()=>GMSMPlayerStorageV01.whenReady());
      await page.click('button[data-gmsm-view=compare]');
      return page;
    };
    const first=await open();
    const [id]=await state(first);
    await first.evaluate(s=>GMSMPlayerStateBridgeV01.importState(s),{...base,characterSlotId:id});
    await flush(first);
    const second=await open();
    assert.deepEqual(await state(second),[id,800927699,'68.99']);
    return {first,second,open,id};
  }
  await t.test('首次三頁同時初始化共用一份存檔，後續修改仍檢查版本',async tc=>{
    const context=await browser.newContext({viewport:{width,height:900},isMobile:width<760,hasTouch:width<760});
    tc.after(()=>context.close());
    // Hold only delivery of the three initial empty reads. Real read/write
    // transactions still run in the browser with their normal serialization.
    let release,arrivals=0;
    const barrier=new Promise(resolve=>{release=resolve});
    await context.exposeFunction('firstReadBarrier',()=>{
      if(++arrivals===3)release();
      return barrier;
    });
    await context.addInitScript(()=>{
      window.firstWrites=0;
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){
        if(this.name==='slots'&&args[0].id==='single-profile-v1')window.firstWrites++;
        return put.apply(this,args);
      };
      const get=IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get=function(key){
        const req=get.call(this,key);
        if(this.name!=='slots'||key!=='single-profile-v1'||this.transaction.mode!=='readonly')return req;
        const delayed={get result(){return req.result},get error(){return req.error}};
        req.onsuccess=async()=>{
          if(!req.result)await window.firstReadBarrier();
          delayed.onsuccess();
        };
        req.onerror=()=>delayed.onerror();
        return delayed;
      };
    });
    const pages=await Promise.all([1,2,3].map(()=>context.newPage()));
    await Promise.all(pages.map(async q=>{
      q.on('pageerror',e=>errors.push(e.message));
      await q.goto(url);
      await q.waitForFunction(()=>window.GMSMPlayerStorageV01?.isReady(),null,{timeout:12000});
      assert.equal(await q.textContent('.player-storage-status'),'');
      await flush(q);
    }));
    assert.equal(arrivals,3);
    const writes=await Promise.all(pages.map(q=>q.evaluate(()=>window.firstWrites)));
    assert.equal(writes.reduce((a,b)=>a+b,0),1,'相同初始資料只能寫入一次');
    await change(pages[2],37.25);await flush(pages[2]);
    for(const q of pages.slice(0,2)){
      await change(q,60);
      await assert.rejects(flush(q),/其他分頁/);
    }
    await pages[2].reload();await pages[2].evaluate(()=>GMSMPlayerStorageV01.whenReady());
    assert.equal((await state(pages[2]))[2],'37.25');
  });
  await t.test('其他分頁有較新修改時停止覆寫',async tc=>{
    const {first,second,open,id}=await tabs(tc);
    await change(first,45);await flush(first);
    await change(second,70);await assert.rejects(flush(second),/其他分頁/);
    assert.equal(await second.isVisible('.player-storage-status'),true);
    assert.deepEqual(await state(await open()),[id,800927699,'45']);
  });
  await t.test('同時寫入只有一頁成功',async tc=>{
    const {first,second,open}=await tabs(tc);
    const writes=await Promise.allSettled([first,second].map(async(page,i)=>{await change(page,10+i);await flush(page)}));
    assert.equal(writes.filter(r=>r.status==='fulfilled').length,1);
    assert.equal((await state(await open()))[2],String(10+writes.findIndex(r=>r.status==='fulfilled')));
  });
  const wait=()=>p.waitForTimeout(400);
  // Equipment input debounce is 280 ms.
  await t.test('物魔雙向對應、共用欄位及重載後換裝建議',async()=>{
    const switchTo=async type=>{
      await p.selectOption('#attackTypeSelect',type,{force:true});
      await wait();
    };
    const check=async()=>{
      await wait();
      const r=await results();
      assert.equal(r.hidden,false);
      assert.deepEqual(r.gains,['-0.6871%','+6.2428%','-0.2020%']);
      assert.match(r.advice,/保留裝備 A/);
    };
    await restore({...base,equipment:{...base.equipment,A:[{key:'physicalAttackPct',value:5},{key:'finalDamagePct',value:1}]}});
    await set('#equipmentStableShareNumber',7);
    await check();
    await switchTo('magic');
    assert.equal((await profile()).equipment.A[0].key,'magicAttackPct');
    await switchTo('physical');
    await check();
    await flush(p);
    await p.reload();
    await ready();
    await check();
    const rows=['physicalAttack','physicalAttackPct','physicalDamagePct','bossAttackPct','finalDamagePct','maxDamage'].map((key,i)=>({key,value:String(i+1)}));
    await restore({...base,equipment:{A:rows,B:rows}});
    await switchTo('magic');
    for(const side of ['A','B'])assert.deepEqual((await profile()).equipment[side],rows.map(r=>({...r,key:r.key.replace('physical','magic')})));
    await switchTo('physical');
    assert.deepEqual((await profile()).equipment,{A:rows,B:rows});
  });
  await t.test('裝備 A、B 半填欄位阻擋、零值與全空列',async()=>{
    for(const side of ['A','B']){
      const eq={...base.equipment,[side]:[...base.equipment[side],{key:'finalDamagePct',value:''}]};
      await restore({...base,equipment:eq});
      await wait();
      const blocked=async()=>{
        assert.equal((await results()).hidden,true);
        assert.ok((await p.innerText('#equipmentCompareOutput')).includes('裝備 '+side+' 第 2 列'));
        assert.equal(await p.textContent('#equipmentMathBase'),'');
      };
      await blocked();
      const row='#equipment'+side+'Rows .gmsm-equipment-row:last-child ';
      await set(row+'input',0);
      await wait();
      assert.equal((await results()).hidden,false);
      assert.deepEqual((await results()).gains,reference.gains);
      await set(row+'select','');
      await wait();
      await blocked();
      await set(row+'input','');
      await wait();
      assert.equal((await results()).hidden,false);
    }
  });
  const stable='#equipmentStableShareNumber',skill='#quickSkillShare';
  const inspect=()=>p.evaluate(()=>({
    rank:[...document.querySelectorAll('#gainRankList li')].map(x=>x.textContent),
    best:document.querySelectorAll('#quickEfficiencyGrid .is-best').length,
    out:document.querySelector('[data-quick-key=skillDamage] [data-quick-whole-value]').textContent,
    invalid:document.querySelector('#quickSkillShare').getAttribute('aria-invalid'),
    stableInvalid:document.querySelector('#equipmentStableShareNumber').getAttribute('aria-invalid'),
    hidden:document.querySelector('#equipmentStableOutcome').hidden
  }));
  await t.test('技能占比精度、剩餘上限與重載後排名',async()=>{
    await restore(base);
    const checkInvalid=async()=>{
      const r=await inspect();
      assert.equal(r.invalid,'true');
      assert.equal(r.rank.length,6);
      assert.ok(!r.rank.some(v=>v.includes('技能傷害')));
      assert.match(r.out,/占比超出|占比無效/);
    };
    for(const v of ['0','12.34','31.01']){
      await set(skill,v);
      const r=await inspect();
      assert.equal(r.rank.length,7);
      assert.equal(r.invalid,'false');
      if(v==='31.01')assert.equal(r.out,'+0.2688%');
    }
    for(const v of ['31.02','-1','101','12.340','1e1','12.345']){
      await set(skill,v);
      await checkInvalid();
    }
    await flush(p);
    await p.reload();
    await ready();
    await checkInvalid();
    await set(skill,'');
    assert.equal((await inspect()).invalid,'false');
    assert.equal((await inspect()).rank.length,6);
  });
  await t.test('穩頂占比無效時停止整場排名、修正及關閉後恢復',async()=>{
    await restore(base);
    await set(skill,31.01);
    for(const v of ['','-1','100.01','68.990','68.999','1e1']){
      await set(stable,v);
      const r=await inspect();
      assert.equal(r.stableInvalid,'true');
      assert.equal(r.best,0);
      assert.equal(r.rank.length,0);
      assert.ok(r.hidden);
      assert.equal((await results()).gains[2],'—');
      assert.ok(await p.isDisabled(skill));
      assert.doesNotMatch((await results()).max,/預估整場/);
      const finalDamageCard = p.locator('[data-quick-key="finalDamagePct"]');
      assert.equal(await finalDamageCard.locator('.gmsm-quick-result').isVisible(), false);
      assert.equal(await finalDamageCard.locator('.gmsm-quick-whole-result').innerText(), '請填穩頂占比');
    }
    await set(stable,0);
    assert.equal((await results()).gains[2],'-0.3614%');
    await set(stable,100);
    assert.equal((await inspect()).invalid,'true');
    await set(skill,0);
    assert.equal((await results()).gains[2],'+6.2428%');
    await set(stable,68.99);
    await set(skill,31.01);
    assert.equal((await inspect()).rank.length,7);
    assert.equal((await results()).gains[2],'+4.1948%');
    await set(stable,'68.999');
    await set('#equipmentStableEnabled',false);
    assert.equal((await inspect()).rank.length,7);
  });
  const input='#equipmentBRows input.gmsm-equipment-value';
  const tab=async name=>p.locator('button[data-gmsm-view='+name+']:visible').first().click();

  await t.test('換裝及無視來源同步限制範圍與兩位小數',async()=>{
    await restore(base);
    await wait();
    await set('#equipmentARows select','iedSourcePct');
    await set('#equipmentBRows select','iedSourcePct');
    await set('#equipmentARows input.gmsm-equipment-value',2);
    for(const [n,msg] of [['5.123','最多兩位小數'],['101','0～100%'],['-1','0～100%'],['5.120','最多兩位小數'],['5.12','']]){
      await set(input,n);
      await set('#gmsmAdvancedIedDelta',n);
      await wait();
      const r=await results();
      assert.equal(r.hidden,!!msg);
      if(msg){
        assert.ok(r.ied.includes(msg),r.ied);
        assert.ok((await p.innerText('#equipmentCompareOutput')).includes(msg));
      }else{
        assert.equal(r.gains[2],'+0.4587%');
        assert.ok(r.ied.includes('+0.4587%'))
      }
    }
  });

  await t.test('技能無視跨分頁阻擋無效值、修正後同步及裝備百分比精度',async()=>{
    await restore(base);
    await wait();
    await set('#equipmentSkillIed','15.555');
    await wait();
    assert.ok((await results()).hidden);
    assert.ok(await p.isHidden('#gmsmBossCapResults'));
    assert.match(await p.textContent('#gmsmBossCapStatus'),/最多兩位/);
    await set('#equipmentSkillIed','');
    await p.focus('#equipmentSkillIed');
    await p.keyboard.press('-');
    await wait();
    assert.ok((await results()).hidden);
    assert.match(await p.textContent('#gmsmBossCapStatus'),/有效數字/);
    await set('#gmsmBossCapSkillIed',15);
    await wait();
    assert.equal((await results()).hidden,false);
    await set('#equipmentSkillIed',50);
    assert.equal(await p.inputValue('#gmsmBossCapSkillIed'),'50');
    await set('#equipmentBRows select','finalDamagePct');
    await set(input,'1.234');
    await wait();
    assert.ok((await results()).hidden);
    await set(input,'1.23');
    await wait();
    assert.equal((await results()).hidden,false);
  });

  await t.test('攻擊力、最大傷害與技能倍率限整數',async()=>{
    await restore(base);
    await wait();
    await set('#equipmentBRows select','physicalAttack');
    await set(input,0.5);
    await wait();
    assert.ok((await results()).hidden);
    assert.match(await p.innerText('#equipmentCompareOutput'),/整數/);
    await set('#gmsmAdvancedMaxDamageDelta','1.5');
    assert.match((await results()).max,/整數/);
    await restore(base);
    await set('#skillDamage','123.5');
    await wait();
    assert.ok((await results()).hidden);
    assert.match(await p.innerText('#equipmentCompareOutput'),/整數/);
    await set('#skillDamage',190);
    await wait();
    assert.deepEqual((await results()).gains,reference.gains);
  });

  await t.test('角色修改及自訂攻擊力拒絕小數、修正後恢復排名',async()=>{
    await restore(base);
    await wait();
    const edit='[data-ux-character-field-edit=physicalAttack]';
    await p.click(edit);
    await p.fill(characterEditor,'129270.5');
    await p.click(edit);
    assert.match(await p.locator(characterEditor).evaluate(e=>e.validationMessage),/整數/);
    await p.fill(characterEditor,'129270');
    await p.click(edit);
    await p.click('[data-quick-edit=physicalAttack]');
    await p.fill('[data-quick-delta=physicalAttack]','0.5');
    assert.equal(await p.locator('#gainRankList li').count(),5);
    await p.fill('[data-quick-delta=physicalAttack]','100');
    assert.equal(await p.locator('#gainRankList li').count(),6);
  });

  await t.test('技能無視無效仍可切換增加及替換，保留來源並停止試算',async()=>{
    await restore(base);
    await wait();
    await tab('ied');
    for(const v of ['120','-1','15.555']){
     await p.fill('#gmsmBossCapSkillIed',v);
     for(const add of [true,false]){
      await p.click('label[for='+(add?'gmsmIedAdd':'gmsmIedReplace')+']');
      assert.equal(await p.isVisible('#gmsmAdvancedIedOldField'),!add);
      assert.equal(await p.innerText('#gmsmAdvancedIedNewLabel'),add?'新增來源':'新的來源');
      assert.match((await results()).ied,/請檢查技能額外無視/);
      assert.equal(await p.isVisible('#gmsmBossCapResults'),false);
      assert.equal(await p.inputValue('#gmsmAdvancedIedOld'),'2');
      assert.equal(await p.inputValue('#gmsmAdvancedIedDelta'),'5');
     }
    }
    await p.fill('#gmsmBossCapSkillIed','0');
    assert.equal((await results()).ied,reference.ied);
    await tab('compare');
  });

  await t.test('裝備比較魔王秘藥狀態與增幅、重載及關閉',async()=>{
    await restore(base);
    await wait();
    const potion=async on=>{
     assert.equal(await p.isChecked('#quickBossPotion'),on);
     assert.equal(await p.isChecked('#equipmentBossPotion'),on);
     const changes=await p.innerText('#equipmentComparisonChanges');
     assert.ok(changes.endsWith(on?'魔王秘藥已啟用':'魔王秘藥未啟用'),changes);
     assert.deepEqual((await results()).gains,on?['-0.3382%','+6.2428%','+4.2020%']:reference.gains);
    };
    await potion(false);
    await tab('compare');
    await p.locator('label:has(#equipmentBossPotion)').click();
    await potion(true);
    await p.evaluate(()=>GMSMPlayerStorageV01.flush());
    await p.reload();
    await ready();
    await p.waitForTimeout(400);
    await potion(true);
    await set('#quickBossPotion',false);
    await potion(false);
    await set('#quickBossPotion',true);
    await potion(true);
    await p.locator('label:has(#equipmentBossPotion)').click();
    await potion(false);
  });

  await t.test('自訂能力只儲存按下完成的項目，無效及未確認輸入不覆蓋存檔',async()=>{
    await restore(base);
    await wait();
    const edit='[data-quick-edit=physicalAttack]', field='[data-quick-delta=physicalAttack]';
    const saved=async()=>Object.fromEntries((await snapshot()).quickDeltas);
    await p.click(edit);
    await p.fill(field,'250');
    assert.deepEqual(await saved(),{});
    await p.click(edit);
    assert.deepEqual(await saved(),{physicalAttack:250});
    const focusedOnOpen=await p.locator(edit).evaluate(button=>{
      button.click();
      return document.activeElement?.dataset.quickDelta;
    });
    assert.equal(focusedOnOpen,'physicalAttack');
    await p.fill(field,'');
    await p.locator(field).pressSequentially('123.5');
    await p.click(edit);
    assert.equal(await p.inputValue(field),'123.5');
    assert.equal(await p.locator('#gainRankList li').count(),5);
    await p.waitForTimeout(850);
    await p.reload();
    await ready();
    await wait();
    assert.deepEqual(await saved(),{physicalAttack:250});
    await p.click(edit);
    assert.equal(await p.inputValue(field),'250');
    await p.fill(field,'300');
    await p.press(field,'Enter');
    await p.click('[data-quick-edit=finalDamagePct]');
    await p.fill('[data-quick-delta=finalDamagePct]','2.25');
    await p.click('[data-quick-edit=finalDamagePct]');
    assert.equal(await p.inputValue(field),'300');
    await flush(p);
    await p.reload();
    await ready();
    await wait();
    assert.deepEqual(await saved(),{physicalAttack:250,finalDamagePct:2.25});
    await p.click('#resetQuickDeltas');
    assert.deepEqual(await saved(),{});
  });
  await t.test('技能額外無視保留未完成文字，重載、跨頁清除與修正雙向同步',async()=>{
    await restore(base);
    await wait();
    const a='#equipmentSkillIed',b='#gmsmBossCapSkillIed';
    const check=async(value,invalid)=>{
      await wait();
      for(const selector of [a,b]){
        assert.equal(await p.inputValue(selector),value);
        assert.equal(await p.getAttribute(selector,'aria-invalid'),String(invalid));
        assert.equal(await p.$eval(selector,e=>e.validity.valid),!invalid);
      }
      assert.equal((await results()).hidden,invalid);
      assert.equal(await p.$eval('#gmsmBossCapResults',e=>e.hidden),invalid);
    };
    await p.fill(a,'-');
    await check('-',true);
    await flush(p);
    await p.reload();
    await ready();
    await tab('ied');
    await check('-',true);
    await p.press(b,'End');
    await p.press(b,'Backspace');
    await check('',false);
    assert.deepEqual((await results()).gains,reference.gains);
    for(const value of ['101','15.555','abc']){
      await p.fill(b,value);
      await check(value,true);
    }
    await tab('compare');
    await p.fill(a,'15.25');
    await check('15.25',false);
    await p.fill(a,'0');
    await check('0',false);
    assert.deepEqual((await results()).gains,reference.gains);
  });
  await t.test('極小增減保留方向及上限數字，零差異仍顯示相同',async()=>{
    const max=value=>[{key:'maxDamage',value}];
    for(const [a,b,label] of [[0,100,'增幅'],[100,0,'降幅'],[100,100,'']]){
      await restore({...base,equipment:{A:max(a),B:max(b)}});
      await wait();
      const r=await results();
      assert.equal(r.hidden,false);
      const expected=label?label+' < 0.0001%':'0.0000%';
      assert.deepEqual(r.gains,['0.0000%',expected,expected]);
      assert.match(r.advice,label?/極為接近/:/效益相同/);
      assert.match(r.cap,label?/→/:/上限相同/);
      assert.ok((await p.textContent('#equipmentMathCap')).includes(expected));
    }
    await set('#gmsmAdvancedMaxDamageDelta',100);
    assert.ok((await results()).max.includes('增幅 < 0.0001%'));
  });
  await t.test('裝備合計與換裝後數值安全範圍、超限後修正',async()=>{
    const limit=Number.MAX_SAFE_INTEGER;
    const swap=async(key,a,b)=>{
      const rows=values=>values.map(value=>({key,value:String(value)}));
      await restore({...base,equipment:{A:rows(a),B:rows(b)}});
      await wait();
      return (await results()).hidden;
    };
    for(const key of ['physicalAttack','maxDamage']){
      assert.ok(await swap(key,[0],[limit,1]));
      assert.match(await p.innerText('#equipmentCompareOutput'),/裝備 B.*合計超出安全/);
      assert.ok(await swap(key,[0],[limit-physical[key]+1]));
      assert.match(await p.innerText('#equipmentCompareOutput'),/換裝後數值超出安全/);
      assert.equal(await p.textContent('#equipmentMathCap'),'');
      assert.equal(await swap(key,[0],[limit-physical[key]]),false);
    }
    assert.ok(await swap('finalDamagePct',[2**45,2**45],[1]));
    assert.match(await p.innerText('#equipmentCompareOutput'),/裝備 A.*合計超出安全/);
    await restore(base);
    await wait();
    assert.deepEqual((await results()).gains,reference.gains);
  });
  await t.test('未儲存角色能力提示、重新整理和正式儲存',async()=>{
    await restore(base);
    await wait();
    const edit='[data-ux-character-field-edit=maxDamage]',field=characterEditor;
    const status=()=>p.textContent('.player-storage-status');
    const dialogs=[];
    let accept=false;
    p.removeAllListeners('dialog');
    p.on('dialog',async d=>{
      dialogs.push(d.type());
      if(accept)await d.accept();else await d.dismiss();
    });
    await p.click(edit);
    await p.fill(field,'900000000');
    await p.waitForTimeout(900);
    assert.match(await status(),/角色能力尚未儲存/);
    accept=true;
    await p.reload();
    await ready();
    assert.deepEqual(dialogs,['beforeunload']);
    assert.equal((await profile()).max,800927699);
    await p.click(edit);
    await p.fill(field,'900000000');
    await p.click(edit);
    await flush(p);
    assert.doesNotMatch(await status(),/尚未儲存/);
    await p.reload();
    await ready();
    assert.equal((await profile()).max,900000000);
    assert.equal(dialogs.length,1);
  });
  await t.test('主要攻擊類型切換時保護角色能力草稿',async()=>{
    await restore(base);
    await wait();
    const edit='[data-ux-character-field-edit=maxDamage]',field=characterEditor;
    const type='#attackTypeSelect', menu='details:has(> #attackTypeSelect)';
    let accept=false;const prompts=[];
    p.removeAllListeners('dialog');
    p.on('dialog',async d=>{prompts.push(d.message());await (accept?d.accept():d.dismiss())});
    await p.click(edit);
    await p.fill(field,'900000000');
    if(await p.isVisible(menu+' > summary')){
      await p.click(menu+' > summary');
      await p.locator(menu+' [role=option]').filter({hasText:'魔法'}).click();
    } else {
      await p.selectOption(type,'magic',{force:true});
    }
    await p.waitForTimeout(400);
    assert.equal(await p.inputValue(type),'physical');
    assert.equal(await p.inputValue(field),'900000000');
    assert.equal((await profile()).max,800927699);
    assert.match(await p.textContent(menu+' summary'),/物理/);
    assert.equal(prompts.length,1);
    assert.match(prompts[0],/主要攻擊類型/);
    await p.selectOption(type,'',{force:true});
    assert.equal(await p.inputValue(type),'physical');
    assert.equal(await p.inputValue(field),'900000000');
    assert.equal(prompts.length,2);
    accept=true;
    await p.selectOption(type,'magic',{force:true});
    await p.waitForTimeout(300);
    assert.equal(await p.locator(field).count(),0);
    assert.equal((await profile()).max,800927699);
    assert.equal(await p.inputValue(type),'magic');
    await p.click(edit);await p.fill(field,'900000000');await p.click(edit);
    await p.selectOption(type,'physical',{force:true});
    await p.evaluate(()=>GMSMPlayerStorageV01.flush());
    await p.reload();await ready();
    assert.equal((await profile()).max,900000000);
    assert.equal(await p.inputValue(type),'physical');
    assert.equal(prompts.length,3);
    assert.deepEqual(errors,[]);
  });
  await t.test('重新辨識及清除前保護未儲存角色能力',async()=>{
    const edit='[data-ux-character-field-edit=maxDamage]',field=characterEditor;
    const prompts=[];let accept=false;
    p.removeAllListeners('dialog');
    p.on('dialog',async d=>{prompts.push(d.message());await (accept?d.accept():d.dismiss())});
    for(const selector of ['[data-ux-character-reupload]','#clearBtn']){
      await restore(base);await wait();
      const button=p.locator(selector).first();
      assert.ok(await button.isEnabled(),selector);
      const click=async()=>{if(await button.isVisible())await button.click();else await button.evaluate(el=>el.click())};
      await p.click(edit);await p.fill(field,'900000000');
      const n=prompts.length;
      accept=false;await click();await wait();
      assert.equal(prompts.length,n+1);
      assert.match(prompts[n],selector==='#clearBtn'?/清除角色資料/:/重新辨識角色能力/);
      assert.equal(await p.inputValue(field),'900000000');
      assert.equal((await profile()).max,800927699);
      assert.equal((await profile()).skill,base.inputs.skillDamage.value);
      accept=true;await click();await wait();
      assert.equal(prompts.length,n+2);
      assert.equal(await p.locator(field).count(),0);
      assert.equal((await profile()).max,null);
      await restore(base);await wait();
      await p.click(edit);await p.fill(field,'900000000');await p.click(edit);
      assert.equal((await profile()).max,900000000);
      await click();await wait();
      assert.equal(prompts.length,n+(selector==='#clearBtn'?3:2));
      assert.equal((await profile()).max,null);
    }
  });
  await t.test('上傳、拖曳及貼上圖片前保留角色草稿與原圖',async()=>{
    const edit='[data-ux-character-field-edit=maxDamage]',field=characterEditor;
    let accept=false;
    const dialogs=[];
    p.removeAllListeners('dialog');
    p.on('dialog',async d=>{dialogs.push(d.message());await (accept?d.accept():d.dismiss())});
    const source=()=>p.getAttribute('#characterOriginalImageLink','href');
    const prepare=async()=>{
      await p.evaluate(async state=>{
        const blob=await (await fetch('assets/battle-share-example.png')).blob();
        const img=new Image();img.src=URL.createObjectURL(blob);await img.decode();
        await GMSMPlayerStateBridgeV01.importState(state,{ability:{id:'original',blob,img}});
        URL.revokeObjectURL(img.src);
      },base);
      await wait();
      await p.click(edit);await p.fill(field,'900000000');
    };
    const checkPending=async()=>{
      await wait();
      assert.ok(await source());
      assert.equal(await p.isEnabled('#recognizeBtn'),true);
      const state=await snapshot();
      assert.equal(state.characterShown,false);
      assert.deepEqual(state.recognized,{});
      assert.equal((await profile()).max,null);
      assert.deepEqual(state.manualAttackTypeCell,base.manualAttackTypeCell);
      assert.deepEqual(state.trialSettings,base.trialSettings);
      assert.deepEqual(state.equipment,base.equipment);
      assert.deepEqual(state.quickDeltas,base.quickDeltas);
      assert.equal(state.inputs.skillDamage.value,base.inputs.skillDamage.value);
      assert.equal(state.inputs.targetDefense.value,base.inputs.targetDefense.value);
      assert.equal(await p.locator('#quickEfficiencyGrid [data-quick-key]').count(),0);
      assert.equal(await p.evaluate(()=>document.querySelector('#equipmentCompareMetrics').hidden),true);
      await p.click('button[data-gmsm-view=ied]');
      assert.equal(await p.innerText('#gmsmAdvancedMaxCurrent'),'—');
      assert.equal(await p.innerText('#gmsmAdvancedIedCurrent'),'—');
      assert.equal(await p.isVisible('#gmsmBossCapResults'),false);
      await p.click('button[data-gmsm-view=compare]');
    };
    const send=async kind=>kind==='upload'?p.setInputFiles('#fileInput',{name:'new.png',mimeType:'image/png',buffer:await (await p.request.get(new URL('assets/battle-stable-example.png',url).href)).body()}):p.evaluate(async kind=>{
      const data=new DataTransfer();
      const blob=await (await fetch('assets/battle-stable-example.png')).blob();
      data.items.add(new File([blob],'new.png',{type:'image/png'}));
      if(kind==='drop'){
        document.querySelector('#dropZone').dispatchEvent(new DragEvent('drop',{dataTransfer:data,bubbles:true,cancelable:true}));
      }else document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
    },kind);
    await prepare();
    const original=await source();
    await p.evaluate(()=>{
      const data=new DataTransfer();data.setData('text/plain','123');
      document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
    });
    await p.setInputFiles('#fileInput',{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('invalid')});
    await wait();
    assert.equal(dialogs.length,0);
    assert.equal(await source(),original);
    assert.equal(await p.inputValue(field),'900000000');
    for(const kind of ['upload','drop','paste']){
      if(kind!=='upload')await prepare();
      const old=await source();assert.ok(old);
      const n=dialogs.length;accept=false;
      await send(kind);await wait();
      assert.equal(dialogs.length,n+1,kind);
      assert.match(dialogs[n],/新的角色截圖/);
      assert.equal(await source(),old);
      assert.equal(await p.inputValue('#fileInput'),'');
      assert.match(await p.innerText('.player-storage-status'),/尚未儲存/);
      assert.equal(await p.inputValue(field),'900000000');
      assert.equal((await profile()).max,800927699);
      assert.ok(await p.isVisible(field));
      accept=true;await send(kind);
      await p.waitForFunction(old=>document.querySelector('#characterOriginalImageLink').href!==old,old);
      assert.equal(await p.locator(field).count(),0);
      assert.equal(dialogs.length,n+2);
      await checkPending();
      await prepare();await p.click(edit);
      const saved=await source();await send(kind);
      await p.waitForFunction(old=>document.querySelector('#characterOriginalImageLink').href!==old,saved);
      assert.equal(dialogs.length,n+2);
      await checkPending();
    }
    await p.locator('[data-gmsm-action=manual-character]:visible').click();
    await checkCap(null);
    for(const [key,value] of Object.entries({...physical,maxDamage:318232699,iedPct:47.77}))await set('input[data-field='+key+']',value);
    await wait();
    await checkCap(318232699);
    assert.equal((await results()).hidden,false);
    await p.click('button[data-gmsm-view=ied]');
    assert.equal(await p.innerText('#gmsmAdvancedIedCurrent'),'47.77%');
    assert.equal(await p.innerText('#gmsmAdvancedMaxCurrent'),'318,232,699');
    assert.equal(await p.isVisible('#gmsmBossCapResults'),true);
  });
  const checkTrialLock=async paused=>{
    assert.equal(await p.locator('#equipmentBossPotion').evaluate(el=>!!el.closest('[inert]')),paused);
    for(const selector of ['#equipmentStableCard','#quickEfficiencySection','#equipmentCompareSection',
      '#gmsmBossPicker','#gmsmBossCapSkillIed','#gmsmIedReplace','#gmsmIedAdd',
      '#gmsmAdvancedIedOld','#gmsmAdvancedIedDelta','#iedArmorBreak','#gmsmAdvancedMaxDamageDelta']){
      assert.equal(await p.locator(selector).evaluate(el=>!!el.closest('[inert]')),paused,selector);
    }
    assert.equal(await p.locator('.gmsm-boss-setting-heading .site-tool-notice').count(),Number(paused));
  };
  await t.test('重新辨識時跨頁暫停試算，取消後恢復編輯及自動存檔',async()=>{
    await p.reload();await ready();await restore(base);await flush(p);
    await p.click('[data-ux-character-reupload]');
    await checkTrialLock(true);
    assert.match(await p.innerText('.character-replacement'),/試算設定暫停/);
    const tab=name=>p.click('button[data-gmsm-view='+name+']');
    await tab('ied');
    const note=p.locator('.gmsm-boss-setting-heading .site-tool-notice');
    assert.ok(await note.isVisible());assert.match(await note.innerText(),/能力比較/);
    const inputs=['#gmsmBossCapSkillIed','#gmsmAdvancedMaxDamageDelta'];
    const values=()=>Promise.all(inputs.map(id=>p.inputValue(id)));
    const original=await values();
    for(const id of inputs){
      assert.ok(await p.isVisible(id));
      await p.focus(id);
      assert.equal(await p.evaluate(id=>document.activeElement===document.querySelector(id),id),false);
    }
    await tab('compare');await p.click('#cancelCharacterReplacement');
    await checkTrialLock(false);await tab('ied');assert.deepEqual(await values(),original);
    await p.fill(inputs[0],'23.45');await p.fill(inputs[1],'555555');await p.keyboard.press('Tab');
    await flush(p);await p.reload();await ready();await tab('ied');
    assert.deepEqual(await values(),['23.45','555555']);
    await tab('compare');await restore(base);await flush(p);
  });
  await t.test('換圖待辨識、取消與失敗保留原存檔，手動完成才取代',async()=>{
    await p.click('button[data-gmsm-view=compare]');
    await restore(base);await flush(p);
    const send=()=>p.setInputFiles('#fileInput',{name:'new.png',mimeType:'image/png',buffer:png});
    const png=await (await p.request.get(new URL('assets/battle-stable-example.png',url).href)).body();
    await send();await p.waitForSelector('#recognizeBtn:enabled');
    await flush(p);
    const read=()=>p.evaluate(async()=>{
      const db=await new Promise(r=>{const q=indexedDB.open('gmsm-player-slots-v1');q.onsuccess=()=>r(q.result)});
      const rows=await new Promise(r=>{const q=db.transaction('slots').objectStore('slots').getAll();q.onsuccess=()=>r(q.result)});db.close();
      return [rows.length,Object.keys(rows[0]).sort(),rows[0].state.characterShown];
    });
    assert.deepEqual(await read(),[1,['id','saveToken','state'],true]);
    assert.equal((await results()).hidden,true);
    await p.reload();await ready();
    assert.equal((await profile()).max,800927699);
    assert.equal((await profile()).skill,'190');
    assert.deepEqual((await profile()).trialSettings,A.trialSettings);
    assert.equal(await p.isEnabled('#recognizeBtn'),false);
    assert.equal((await results()).hidden,false);
    const start=async()=>{await p.click('[data-ux-character-reupload]');await p.waitForSelector('#cancelCharacterReplacement:visible')};
    await start();await p.click('#cancelCharacterReplacement');await checkCap(800927699);
    await start();await send();await p.waitForSelector('#recognizeBtn:enabled');
    await p.evaluate(()=>{window.Tesseract=null});
    await p.click('#recognizeBtn');await p.waitForSelector('#replacementError');
    await checkTrialLock(false);
    await checkCap(800927699);
    assert.deepEqual((await results()).gains,reference.gains);
    await start();
    await p.click('[data-gmsm-action=manual-character]:visible');
    await set('input[data-field=maxDamage]',123456789);
    await flush(p);await p.reload();await ready();await checkCap(800927699);
    await start();await send();await p.waitForSelector('#recognizeBtn:enabled');
    await p.locator('[data-gmsm-action=manual-character]:visible').click();
    for(const [key,value] of Object.entries({...physical,maxDamage:900000000}))await set('input[data-field='+key+']',value);
    await p.click('#finishCharacterReplacement');await p.waitForSelector('#finishCharacterReplacement',{state:'hidden'});
    await checkTrialLock(false);
    assert.deepEqual(await read(),[1,['id','saveToken','state'],true]);
    await p.reload();await ready();await checkCap(900000000);
    assert.equal(await p.evaluate(()=>GMSMPlayerStateBridgeV01.exportState().media.ability),null);
    assert.equal(await p.isVisible('[data-ux-character-edit]'),false);
    assert.equal(await p.isVisible('[data-ux-character-reupload]'),true);
    p.removeAllListeners('dialog');
    p.once('dialog',d=>d.accept());
    await p.click('.ux-character-ready-actions [data-reset-character]');
    await p.reload();await ready();
    assert.equal((await profile()).max,null);
    assert.equal((await profile()).trialSettings.whole,false);
  });
  await t.test('連續修改立即重載保留最後輸入',async()=>{
    await restore(base);await flush(p);
    await change(p,21);
    await change(p,37.25);
    await p.reload();await ready();
    assert.equal((await state(p))[2],'37.25');
    await checkCap(800927699);
  });
  await t.test('首次轉入僅取上次角色的數值，舊圖與隱藏能力不沿用',async()=>{
    for(const shown of [true,false]){
      const q=await browser.newPage();
      try{
        await q.route(url,route=>route.fulfill({contentType:'text/html',body:'<html></html>'}),{times:1});
        await q.goto(url);
        await q.evaluate(async state=>{
          const db=await new Promise(r=>{
            const req=indexedDB.open('gmsm-player-slots-v1',1);
            req.onupgradeneeded=()=>req.result.createObjectStore('slots',{keyPath:'id'});
            req.onsuccess=()=>r(req.result);
          });
          const tx=db.transaction('slots','readwrite');
          const store=tx.objectStore('slots');
          store.put({id:'a',state:{...state,characterShown:false}});
          store.put({id:'b',state,media:{ability:{id:'old',blob:new Blob(['old'])}}});
          await new Promise(r=>tx.oncomplete=r);db.close();
          localStorage.setItem('gmsm-player-active-slot-v1','b');
        },{...base,characterShown:shown});
        for(let pass=0;pass<2;pass++){
          await q.reload();await q.evaluate(()=>GMSMPlayerStorageV01.whenReady());
          assert.deepEqual(await q.evaluate(()=>[GMSMPlayerStateBridgeV01.panelValue('maxDamage'),
            GMSMPlayerStateBridgeV01.exportState().media.ability,document.querySelector('#skillDamage').value]),
            [shown?800927699:null,null,'190']);
        }
      }finally{await q.close()}
    }
  });
  await t.test('所有清除入口僅確認一次，取消保留、確認重置且重載不復活',async()=>{
    p.removeAllListeners('dialog');
    let accept=false,count=0;
    p.on('dialog',async d=>{count++;await (accept?d.accept():d.dismiss())});
    const press=async(selector,yes)=>{
      accept=yes;const old=count;
      const button=p.locator(selector);
      assert.ok(await button.isVisible());assert.ok(await button.isEnabled());
      assert.ok(await button.evaluate(b=>b.classList.contains('glass-action-danger')));
      await button.click();assert.equal(count,old+1);
    };
    const reset=async selector=>{
      const before=await profile();
      await press(selector,false);assert.deepEqual(await profile(),before);
      await press(selector,true);await p.reload();await ready();
      await checkSetup(true);
      const current=await profile();
      assert.deepEqual([current.max,current.skill,current.boss,current.attackType,current.quickBossPotion,current.quickDeltas],[null,'','','',false,[]]);
      assert.deepEqual(current.trialSettings,{...A.trialSettings,whole:false,armor:false,add:false,job:'',skill:'',level:'',
        equipmentStableShareNumber:'',quickSkillShare:'',gmsmBossCapSkillIed:'',gmsmAdvancedIedOld:'',gmsmAdvancedIedDelta:'',gmsmAdvancedMaxDamageDelta:'10000000'});
      for(const side of ['A','B'])assert.deepEqual(current.equipment[side],[{key:'',value:''}]);
      assert.equal((await results()).hidden,true);
      assert.equal(await p.isVisible('#cancelCharacterReplacement'),false);
    };
    await restore(base);await wait();await reset('.ux-character-ready-actions [data-reset-character]');
    await set('#gmsmAdvancedMaxDamageDelta',30000000);await flush(p);
    await p.reload();await ready();await reset('#clearBtn');
    await restore(base);await wait();await tab('ied');
    await reset('#gmsmAdvancedDirect [data-reset-character]');
    await restore(base);await wait();await p.click('[data-ux-character-reupload]');
    await checkSetup(true);await p.locator('#clearBtn').waitFor({state:'visible',timeout:4000});
    await press('#clearBtn',false);await p.click('#cancelCharacterReplacement');await checkCap(800927699);
    await p.click('[data-ux-character-reupload]');
    await checkSetup(true);await p.locator('#clearBtn').waitFor({state:'visible',timeout:4000});
    await reset('#clearBtn');
    await checkTrialLock(false);
  });
  // Inject only the worker's text. Use the production parser, UI and IndexedDB.
  const samplePng=await (await p.request.get(new URL('assets/battle-stable-example.png',url).href)).body();
  const startReplacement=async()=>{
    await p.reload();await ready();await restore(base);await flush(p);
    await checkSetup(false);
    await p.click('[data-ux-character-reupload]');
    await checkSetup(true);
    await p.setInputFiles('#fileInput',{name:'next.png',mimeType:'image/png',buffer:samplePng});
    await p.waitForSelector('#recognizeBtn:enabled');
  };
  const recognizeFixture=async mode=>{
    await p.evaluate(mode=>{
      const lines=['物理攻擊力 129,270','物理攻擊力(%) 393.2%','物理傷害(%) 382.8%',
        'BOSS攻擊力(%) 468.6%','致命攻擊傷害(%) 871.16%','最終傷害(%) 205.9%','無視防禦率(%) 47.77%'];
      if(mode!=='partial')lines.push('最大傷害 318,232,699');
      let hold=mode==='pause';
      window.Tesseract={createWorker:async()=>({
        setParameters:async()=>{},terminate:async()=>{},
        recognize:async()=>{
          if(hold){hold=false;await new Promise(resolve=>{window.resumeFixture=resolve})}
          return {data:{blocks:[],text:lines.join('\n')}};
        }
      })};
    },mode);
    await p.click('#recognizeBtn');
  };
  const checkOriginal=async()=>{
    await checkSetup(false);
    await checkCap(800927699);
    assert.deepEqual((await results()).gains,reference.gains);
    assert.deepEqual((await profile()).trialSettings,A.trialSettings);
    assert.equal(await p.evaluate(()=>GMSMOcrOperationPresentationV01.getOwner()),null);
  };
  await t.test('辨識中鎖定清除，取消後忽略遲到的辨識結果',async()=>{
    await startReplacement();await recognizeFixture('pause');
    await p.waitForFunction(()=>!!window.resumeFixture);
    await checkTrialLock(true);
    assert.equal(await p.isDisabled('#clearBtn'),true);
    await p.click('#cancelCharacterReplacement');
    await p.evaluate(()=>window.resumeFixture());
    await p.waitForSelector('#cancelCharacterReplacement',{state:'hidden'});
    await checkTrialLock(false);
    await checkOriginal();await p.reload();await ready();await checkOriginal();
  });
  await t.test('部分辨識不得覆蓋舊值，完整辨識取代並重載',async()=>{
    await startReplacement();await recognizeFixture('partial');
    await p.waitForSelector('#finishCharacterReplacement:visible');
    await checkTrialLock(true);
    assert.equal((await profile()).max,null);
    await flush(p);await p.reload();await ready();await checkOriginal();
    await startReplacement();await recognizeFixture('complete');
    await p.waitForSelector('#cancelCharacterReplacement',{state:'hidden'});
    await checkSetup(false);
    await checkCap(318232699);
    await checkTrialLock(false);
    assert.equal(await p.isVisible('[data-ux-character-edit]'),true);
    await p.reload();await ready();await checkCap(318232699);
    await checkSetup(false);
    assert.equal(await p.isVisible('[data-ux-character-edit]'),false);
    assert.equal(await p.evaluate(()=>GMSMPlayerStateBridgeV01.panelValue('iedPct')),47.77);
  });
  await t.test('新角色寫入交易中斷，復原原能力與計算結果',async()=>{
    await startReplacement();
    await p.click('[data-gmsm-action=manual-character]:visible');
    for(const [key,value] of Object.entries({...physical,maxDamage:333333333}))await set('input[data-field='+key+']',value);
    await p.evaluate(()=>{
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){
        const req=put.apply(this,args);
        if(this.name==='slots'&&args[0].state?.activeCharacterCells?.maxDamage?.value===333333333){
          IDBObjectStore.prototype.put=put;
          req.addEventListener('success',()=>req.transaction.abort());
        }
        return req;
      };
    });
    await p.click('#finishCharacterReplacement');
    await p.waitForSelector('#replacementError');assert.match(await p.innerText('#replacementError'),/未能儲存/);
    await checkTrialLock(false);
    await checkOriginal();await flush(p);await p.reload();await ready();await checkOriginal();
  });
  await t.test('待辨識圖片取消清除保留原圖，確認後清空且不復活',async()=>{
    await startReplacement();
    const src=()=>p.getAttribute('#characterOriginalImageLink','href');
    const old=await src();assert.ok(old);
    p.removeAllListeners('dialog');
    const dialogs=[];
    p.on('dialog',async d=>{dialogs.push(d.message());await (dialogs.length===1?d.dismiss():d.accept())});
    await p.click('#clearBtn');assert.equal(await src(),old);
    assert.equal(await p.isEnabled('#recognizeBtn'),true);
    await p.click('#clearBtn');assert.equal(dialogs.length,2);
    assert.ok(dialogs.every(message=>message.includes('清除角色資料及試算設定')));
    assert.equal(await src(),null);assert.equal(await p.inputValue('#fileInput'),'');
    await p.reload();await ready();
    assert.equal((await profile()).max,null);assert.equal((await profile()).skill,'');
    assert.equal(await p.isEnabled('#recognizeBtn'),false);
  });
  await t.test('技能額外加成：施亞能力排序、公式、換裝、存檔與重置',async()=>{
    await panel('magic',{magicAttack:82119,magicAttackPct:367.84,magicDamagePct:198.92,
      bossAttackPct:258.86,critDamagePct:600.45,finalDamagePct:95.5,iedPct:43.74,maxDamage:222337399});
    const damage='#manualSkillDamage',final='#manualSkillFinal';
    const values=()=>Promise.all([damage,final].map(id=>p.inputValue(id)));
    const card=key=>p.locator('[data-quick-key="'+key+'"]');
    const checkGain=async(key,expected)=>{
      const actual=Number(await card(key).getAttribute('data-quick-gain'));
      assert.ok(Math.abs(actual-expected)<1e-7,key+' '+actual+' vs '+expected);
    };
    const choose=async(id,value)=>p.selectOption('#skillMultiplier'+id,value,{force:true});
    await choose('Job',{label:'施亞'});
    await choose('Skill','hexa-0115-261:primary');
    await choose('Level','15');
    assert.equal(await p.inputValue('#skillDamage'),'275');
    await p.click('#manualSkillBonus > summary');
    assert.match(await p.innerText('#manualDamageLabel'),/魔法傷害/);
    assert.deepEqual(await values(),['','']);
    await checkGain('finalDamagePct',1/1.955);
    await checkGain('magicDamagePct',1/2.9892);
    await p.fill(damage,'10');await p.fill(final,'120');
    await checkGain('magicDamagePct',1/3.0892);
    await checkGain('finalDamagePct',1/3.155);
    await p.click('#manualBonusGuide > summary');
    await p.waitForFunction(()=>document.querySelector('#manualBonusGuide img').naturalWidth>0);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.click('#manualSkillBonus > summary');
    assert.match(await p.innerText('#manualBonusSummary'),/10%.*120%/);
    for(const [key,term] of [['magicDamagePct','3.0892'],['finalDamagePct','3.155']]){
      await p.click('[data-quick-formula="'+key+'"]');
      assert.ok((await p.innerText('#quickEfficiencyFormula')).includes(term));
    }
    await p.click('[data-quick-edit=finalDamagePct]');
    await p.fill('[data-quick-delta=finalDamagePct]','5');
    await p.click('[data-quick-edit=finalDamagePct]');
    await checkGain('finalDamagePct',5/3.155);
    assert.match(await p.innerText('#gearSearchPriority'),/1\.5848%/);
    for(const [side,key] of [['A','finalDamagePct'],['B','magicDamagePct']]){
      await set('#equipment'+side+'Rows select',key);
      await set('#equipment'+side+'Rows input.gmsm-equipment-value',1);
    }
    const swapped=((3.0992/3.0892)*(3.145/3.155)-1)*100;
    const verifySwap=async()=>{
      await p.waitForFunction(()=>document.querySelector('#equipmentUncappedGain').textContent==='+0.0057%');
      assert.equal((await results()).gains[0],'+'+swapped.toFixed(4)+'%');
      assert.match(await p.textContent('#equipmentMathBase'),/魔法傷害 \+10%.*最終傷害 \+120%/);
    };
    await verifySwap();
    await set('#equipmentStableEnabled',true);await set('#equipmentStableShareNumber',50);
    await wait();
    assert.equal((await results()).gains[2],'+'+(swapped/2).toFixed(4)+'%');
    await tab('ied');await tab('compare');await flush(p);await p.reload();await ready();
    assert.deepEqual(await values(),['10','120']);
    await verifySwap();await checkGain('finalDamagePct',5/3.155);
    await p.click('#manualSkillBonus:not([open]) > summary');
    for(const [id,bad,good] of [[damage,'-1','10'],[final,'120.001','120']]){
      await p.fill(id,bad);
      assert.equal(await p.getAttribute(id,'aria-invalid'),'true');
      assert.equal(await card('finalDamagePct').count(),0);
      assert.equal((await results()).hidden,true);
      assert.equal(await p.isVisible('#gearSearchPriority'),false);
      await p.fill(id,good);await verifySwap();
    }
    await choose('Level','16');assert.deepEqual(await values(),['10','120']);
    await choose('Skill',{index:2});assert.deepEqual(await values(),['','']);
    await set(final,120);await choose('Job',{index:0});assert.deepEqual(await values(),['','']);
    await set(damage,10);await set(final,120);
    p.removeAllListeners('dialog');p.once('dialog',d=>d.accept());
    await p.click('.ux-character-ready-actions [data-reset-character]');
    await checkSetup(true);await p.reload();await ready();
    assert.deepEqual(await values(),['','']);
  });
  assert.deepEqual(errors,[]);
});
