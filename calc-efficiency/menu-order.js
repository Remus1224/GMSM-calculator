/* Presentation order only; never adds candidates, jobs or HEXA associations. */
(() => {
  'use strict';
  const jobGroups=[
    ['冒險家',['英雄','聖騎士','黑騎士','主教','大魔導士(冰、雷)','大魔導士(火、毒)','箭神','神射手','開拓者','夜使者','暗影神偷','影武者','槍神','拳霸','重砲指揮官']],
    ['皇家騎士團',['聖魂劍士','烈焰巫師','破風使者','暗夜行者','閃雷悍將','米哈逸']],
    ['英雄團',['狂狼勇士','龍魔導士','夜光','精靈遊俠','幻影俠盜','隱月']],
    ['末日反抗軍',['爆拳槍神','煉獄巫師','狂豹獵人','機甲戰神','傑諾','惡魔殺手','惡魔復仇者']],
    ['超新星',['凱撒','凱殷','卡蒂娜','天使破壞者']],
    ['雷普族',['阿戴爾','伊利恩','卡莉','亞克']],
    ['阿尼瑪',['蓮','菈菈','虎影']],
    ['朋友世界',['凱內西斯']],
    ['超越者',['神之子']],
    ['海外職業',['琳恩','劍豪','陰陽師','墨玄']],
    ['星之守護者',['葉里萊特','葉里','施亞','艾伊爾']]
  ];
  const labels=['起源技能','精通技能','強化技能','職業技能','星座技能','共通技能','極限屬性'];
  const norm=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
  function skillGroups(skills,job){
    const data=window.GMSMHexaCalculatorDataV1,jobCode=data?.jobAliases?.[job]||job;
    const types=new Map(),rank={HEXA_ORIGIN:0,HEXA_MASTERY:1,HEXA_ENHANCEMENT:2};
    for(const component of data?.calculatorReadyComponents||[]){
      if(component.job!==jobCode || rank[component.hexaType]===undefined)continue;
      for(const name of component.battleCanonicalNames||[]){const key=norm(name),value=rank[component.hexaType];types.set(key,Math.min(types.get(key)??3,value));}
    }
    for(const origin of window.GMSMHexaOriginCoreMapV01?.records||[]){if(origin.jobName===job||origin.jobCode===jobCode)types.set(norm(origin.runtimeSkillName),0);}
    const groups=labels.map(label=>({label,names:[]})),seen=new Set();
    for(const skill of skills||[]){
      const name=String(skill.skillName||'').trim();if(!name||seen.has(name))continue;seen.add(name);
      const category=skill.skillCategory;
      let index=3;
      if(category==='HYPER_STAT'||name==='攻擊時追加技能傷害')index=6;
      else if(category==='CONSTELLATION_CORE')index=4;
      else if(category==='GLOBAL_COMMON'||skill.eligibility?.scope==='GLOBAL'||skill.global===true||String(skill.jobID)==='000')index=5;
      else{
        const keys=[name,skill.canonicalSkillName,skill.battleName,...(skill.aliases||[])].map(norm);
        index=Math.min(3,...keys.map(key=>types.get(key)??3));
      }
      groups[index].names.push(name);
    }
    return groups.filter(group=>group.names.length);
  }
  function groupJobSelect(select){
    if(!select)return;
    const selected=select.value,options=Array.from(select.options),used=new Set(),fragment=document.createDocumentFragment();
    const name=option=>option.value.startsWith('canonical:')?option.value.slice(10):option.value;
    // Move only existing selectable options: hidden professions remain absent.
    for(const option of options){if(!option.value||option.value.startsWith('__')){fragment.appendChild(option);used.add(option);}}
    for(const [label,names] of jobGroups){
      const group=document.createElement('optgroup');group.label=label;
      for(const job of names){for(const option of options){if(!used.has(option)&&name(option)===job){if(['jobSelect','skillMultiplierJob'].includes(select.id)&&job==='葉里')option.textContent='葉里萊特';group.appendChild(option);used.add(option);}}}
      if(group.children.length)fragment.appendChild(group);
    }
    const other=document.createElement('optgroup');other.label='海外職業';
    for(const option of options){if(!used.has(option))other.appendChild(option);}
    if(other.children.length)fragment.appendChild(other);
    select.replaceChildren(fragment);select.value=selected;
  }
  window.GMSMMenuOrderV01=Object.freeze({skillGroups,jobGroups});
  const boot=()=>{groupJobSelect(document.querySelector('#jobSelect'));groupJobSelect(document.querySelector('#skillMultiplierJob'));groupJobSelect(document.querySelector('#battleDictionaryJob'));};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
