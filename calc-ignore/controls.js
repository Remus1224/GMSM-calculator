function decorateIgnorePage(){
 const root=document.getElementById('tab-ignore'),G=window.GMSMGlass;if(!root||!G)return;
 G.decorateChoices(root);
 root.querySelectorAll('.site-radio-option').forEach(n=>n.classList.add('site-choice-film'));
 root.querySelectorAll('.ignore-left-panel,.panel-absolab,.panel-arcane,.equip-card,.ignore-result-surface,.ignore-bug-notice').forEach(n=>{
 G.decorate(n);G.setCardRole(n,n.matches('.equip-card')?'group':n.matches('.ignore-left-panel,.panel-absolab,.panel-arcane')?'input':'info');});
 root.querySelectorAll('.ignore-left-panel,.ignore-bug-notice').forEach(n=>n.classList.add('calculator-section'));
 root.querySelectorAll('.site-card').forEach(n=>{if(n.querySelector('.site-card:not(.site-select-shell)'))n.classList.add('calculator-section');});
 root.querySelectorAll('.equip-card').forEach(n=>n.classList.add('site-tinted-card','site-input-group','site-focus-card'));
 root.querySelectorAll('input:not([type=radio])').forEach(n=>n.classList.add('site-field'));
 root.querySelector('.ignore-result-surface').classList.add('site-summary-card');
 root.querySelectorAll('.btn-clear').forEach(n=>G.decorateAction(n,{kind:'danger'}));
 G.bindWebsiteInteractions(root,{groups:'.equip-card'});
}
