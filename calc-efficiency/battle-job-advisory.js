/* Post-OCR local profession advisory. Never changes OCR/runtime state. */
(function(root){
  'use strict';
  const $=selector=>root.document.querySelector(selector);
  const normalize=value=>String(value||'').normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu,'').toLowerCase();
  const family=value=>normalize(String(value||'').normalize('NFKC').replace(/([\u3400-\u9fff])\s*[IVX]+\s*$/i,'$1').replace(/\s+[IVX]+\s*$/i,''));
  function ownerIndex(scope,profiles){
    const allowed=new Set(),ids=new Map();
    const add=(id,name)=>{id=String(id);if(!ids.has(id))ids.set(id,new Set());ids.get(id).add(name);};
    for(const job of [...(scope?.active||[]),...(scope?.validation||[])]){
      if(job.selectable===false)continue;
      allowed.add(job.name);for(const id of job.jobIDs||[])add(id,job.name);
    }
    for(const profile of profiles||[])if(allowed.has(profile.jobName))for(const id of profile.jobIDs||[])add(id,profile.jobName);
    return {allowed,ids};
  }
  function addSkill(index,owners,skill){
    if(skill.tier!=='PRIMARY' && !skill.global)return;
    const names=[skill.skillName,skill.battleName,skill.canonicalSkillName,...(skill.aliases||[])];
    const jobs=owners.ids.get(String(skill.ownerJobID||skill.jobID||''));
    const job=!skill.global && jobs?.size===1?[...jobs][0]:null;
    const group=family(skill.familyName||skill.canonicalSkillName||skill.skillName);
    for(const name of names){
      const key=normalize(name);if(key.length<4)continue;
      if(!index.has(key))index.set(key,{blocked:false,matches:new Map()});
      const entry=index.get(key);
      if(!job){entry.blocked=true;continue;}
      if(!entry.matches.has(job))entry.matches.set(job,{job,family:group,name:skill.battleName||skill.skillName});
    }
  }
  function rawEvidence(row){
    if(['common','added','other'].includes(row?.manualCategory||row?.category||'class'))return [];
    const found=new Set();
    for(const list of [row?.nameEvidence,row?.dedicatedNameEvidence,row?.paddleNameEvidence,row?.paddleNameAlternatives]){
      for(const item of Array.isArray(list)?list:[]){
        if(/manual|dictionary|canonical|resolver|memory/i.test(String(item?.origin||item?.source||'')))continue;
        const key=normalize(item?.name);if(key.length>=4)found.add(key);
        if(found.size>=12)return [...found];
      }
    }
    return [...found];
  }
  function scoreRow(scores,index,evidence,rowIndex){
    const matches=new Map();
    for(const key of evidence){
      const entry=index.get(key);if(!entry || entry.blocked || entry.matches.size!==1)continue;
      const match=[...entry.matches.values()][0];matches.set(match.job,match);
    }
    if(matches.size!==1)return;
    const match=[...matches.values()][0];
    if(!scores.has(match.job))scores.set(match.job,{job:match.job,families:new Map(),rows:new Set()});
    const score=scores.get(match.job);score.rows.add(rowIndex);
    if(!score.families.has(match.family))score.families.set(match.family,match.name);
  }
  function recommendation(scores,selected){
    if(!selected || scores.get(selected)?.families.size)return null;
    const ranked=[...scores.values()].sort((a,b)=>b.families.size-a.families.size);
    const top=ranked[0],second=ranked[1];
    if(!top || top.job===selected || top.families.size<2 || top.rows.size<2 || top.families.size-(second?.families.size||0)<2)return null;
    return {selected,job:top.job,examples:[...top.families.values()].slice(0,4)};
  }
  let epoch=0,lastKey=null,rowsRef=null,current=null,dismissedKey=null;
  let index=null,owners=null,skills=null,cursor=0;
  const esc=value=>String(value||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function busy(){
    try{return Boolean(root.GMSMOcrOperationPresentationV01?.getOwner?.()||root.__GMSMDebug?.getBattleState?.()?.recognitionRunning||root.__GMSMDebug?.getBattlePairState?.()?.running);}catch(_){return true;}
  }
  function render(result){
    const host=$('#uxBattleCapContext');if(!host)return;
    let panel=$('#uxBattleJobAdvisory');
    if(!panel && result){panel=root.document.createElement('section');panel.id='uxBattleJobAdvisory';panel.className='ux-battle-job-advisory';panel.setAttribute('aria-label','職業核對建議');host.appendChild(panel);}
    if(!panel)return;
    panel.hidden=!result;
    if(!result){
      const body=panel.querySelector('[data-battle-job-content]'),button=panel.querySelector('[data-battle-job-toggle]');
      if(body)body.hidden=true;if(button)button.setAttribute('aria-expanded','false');
      const caption=panel.querySelector('[data-battle-job-toggle-caption]');if(caption)caption.textContent='查看建議';return;
    }
    const markup=`<button type="button" class="ghost ux-battle-job-advisory-trigger" data-battle-job-toggle aria-expanded="false" aria-controls="uxBattleJobAdvisoryContent"><span>職業核對建議：${esc(result.job)}</span><small data-battle-job-toggle-caption>查看建議</small><span class="ux-battle-job-advisory-arrow" aria-hidden="true">⌄</span></button><div id="uxBattleJobAdvisoryContent" class="ux-battle-job-advisory-content" data-battle-job-content hidden><p>目前選擇「${esc(result.selected)}」。以下原始辨識名稱明確符合「${esc(result.job)}」的技能：</p><ul>${result.examples.map(name=>`<li>${esc(name)}</li>`).join('')}</ul><p>這是技能名稱核對建議，不會自動更換職業或修改角色能力。</p><div><button type="button" class="ghost" data-battle-job-review>核對職業</button><button type="button" class="ghost" data-battle-job-dismiss>保留目前職業</button></div></div>`;
    if(panel.dataset.markup!==markup){panel.innerHTML=markup;panel.dataset.markup=markup;}
  }
  function defer(work){
    if(root.requestIdleCallback)root.requestIdleCallback(work,{timeout:2000});
    else root.setTimeout(()=>work(null),32);
  }
  function now(){return root.performance?.now?.()??Date.now();}
  function update(state){
    const selected=$('#jobSelect')?.value||'';
    if(!root.matchMedia?.('(min-width: 701px)').matches || busy() || state?.recognitionRunning || !state?.rows?.length){
      if(lastKey!==null){epoch++;lastKey=null;rowsRef=null;current=null;render(null);}return;
    }
    const key=`${state.datasetRevision}:${state.runSerial}:${state.session?.sessionId||''}:${selected}`;
    if(key===lastKey && rowsRef===state.rows)return;
    epoch++;const ticket=epoch;lastKey=key;rowsRef=state.rows;current=null;render(null);
    if(key===dismissedKey || state.session?.provenance==='MANUAL_CONFIRMED')return;
    root.setTimeout(()=>defer(build),250);
    function valid(){
      if(ticket!==epoch)return false;
      if(!busy())return true;
      epoch++;lastKey=null;rowsRef=null;current=null;render(null);return false;
    }
    function build(deadline){
      if(!valid())return;
      const db=root.GMSMBattleSkillDictionary;if(!db?.skills?.length)return;
      if(skills!==db.skills){skills=db.skills;index=new Map();owners=ownerIndex(root.GMSMBattleJobScope,db.profiles);cursor=0;}
      if(!owners.allowed.has(selected))return;
      const start=now();let processed=0;
      while(cursor<skills.length && processed<80 && now()-start<4 && (!deadline || deadline.didTimeout || deadline.timeRemaining()>1)){addSkill(index,owners,skills[cursor++]);processed++;}
      if(cursor<skills.length){defer(build);return;}
      const scores=new Map();let rowCursor=0;defer(check);
      function check(nextDeadline){
        if(!valid())return;
        const began=now();let count=0;
        while(rowCursor<state.rows.length && count<20 && now()-began<4 && (!nextDeadline || nextDeadline.didTimeout || nextDeadline.timeRemaining()>1)){
          scoreRow(scores,index,rawEvidence(state.rows[rowCursor]),rowCursor);rowCursor++;count++;
        }
        if(rowCursor<state.rows.length){defer(check);return;}
        current=recommendation(scores,selected);render(current);
      }
    }
  }
  function handleClick(event){
    if(busy())return;
    if(event.target.closest?.('[data-battle-job-toggle]')){
      event.preventDefault();const panel=$('#uxBattleJobAdvisory');
      const body=panel?.querySelector('[data-battle-job-content]'),button=panel?.querySelector('[data-battle-job-toggle]');
      if(!body || !button)return;
      body.hidden=!body.hidden;button.setAttribute('aria-expanded',String(!body.hidden));
      const caption=panel.querySelector('[data-battle-job-toggle-caption]');if(caption)caption.textContent=body.hidden?'查看建議':'收合建議';return;
    }
    if(event.target.closest?.('[data-battle-job-dismiss]')){event.preventDefault();dismissedKey=lastKey;current=null;render(null);return;}
    if(event.target.closest?.('[data-battle-job-review]')){
      event.preventDefault();const select=$('#gmsmBattleJobSelect')||$('#jobSelect');select?.scrollIntoView({behavior:'smooth',block:'nearest'});select?.focus({preventScroll:true});
      try{select?.showPicker?.();}catch(_){}
    }
  }
  root.document.addEventListener('click',handleClick);
  root.GMSMBattleJobAdvisoryV01=Object.freeze({update,ownerIndex,addSkill,rawEvidence,scoreRow,recommendation});
})(window);
