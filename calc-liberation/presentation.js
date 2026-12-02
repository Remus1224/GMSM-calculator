/* Genesis presentation only. Forecasts and persisted controls stay in script.js. */
(() => {
 let root,nav,viewSwitch,frame;
 const text=(id,value)=>{const node=document.getElementById(id);if(node&&node.textContent!==value)node.textContent=value;};
 function update(){
  if(!root)return;
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   viewSwitch?.refresh();
   for(const [prefix,getReward] of [['liberation',liberationGetBossReward],['genesis-alchemy',genesisAlchemyGetBossReward],['genesis-stone',genesisStoneGetBossReward]]){
    let weekly=0,monthly=0,tickets=0;
    for(const boss of liberationBosses){const reward=getReward(boss),base=reward.baseTraces??reward.base;boss.monthly?monthly+=base:weekly+=base;tickets+=reward.customTicketTraces??reward.tickets;}
    text(prefix+'-weekly-income',liberationFormatNumber(weekly));text(prefix+'-monthly-income',liberationFormatNumber(monthly));text(prefix+'-ticket-income',liberationFormatNumber(tickets));
   }
   const {currentLevel:alchemyCurrent,targetLevel:alchemyTarget}=genesisAlchemySelection();
   text('genesis-alchemy-current-stage-label',alchemyCurrent?'第'+alchemyCurrent+'階':'尚未鍊成');text('genesis-alchemy-target-stage-label','第'+alchemyTarget+'階');
   const selectedIndex=liberationGetSelectedStageIndex(),stage=liberationStages[selectedIndex];
   text('genesis-stage-description',stage.phase+' · '+stage.name);
   if(document.getElementById('liberation-current-stage')?.textContent!=='已完成解放')text('liberation-current-stage',stage.phase+' · '+stage.name);
   root.querySelectorAll('.liberation-stage-card').forEach(card=>{
    const copy=card.querySelector('.liberation-stage-copy');if(!copy)return;
    let status=copy.querySelector('.genesis-stage-status');
    if(!status){status=document.createElement('span');status.className='genesis-stage-status';copy.append(status);}
    const current=card.classList.contains('is-current'),complete=card.classList.contains('is-complete');
    const label=current?(complete?'目前 · 完成':'目前'):complete?'✓ 完成':'';
    if(status.textContent!==label)status.textContent=label;
   });
  });
 }
 window.GMSMGenesisLayout=Object.freeze({update});
 document.addEventListener('DOMContentLoaded',()=>{
  root=document.getElementById('tab-liberation');nav=root?.querySelector('.genesis-subtabs');if(!nav)return;
  const notice=root.querySelector('.site-tool-notice[data-severity=critical] .site-note-text');
  if(notice && root.dataset.passNotice){const line=document.createElement('span');line.className='site-note-phrase liberation-pass-note';line.textContent=root.dataset.passNotice;notice.append(document.createElement('br'),line);}
  viewSwitch=window.GMSMViewSwitch.mount(nav);
  new ResizeObserver(update).observe(nav);
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']});
  update();
 });
})();
