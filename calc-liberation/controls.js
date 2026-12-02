function decorateLiberationPage(){
 const root=document.getElementById('tab-liberation'),G=window.GMSMGlass;if(!root||!G)return;
 root.querySelectorAll('.genesis-panel').forEach(n=>n.classList.add('site-panel-enter'));
 root.querySelectorAll('.liberation-overall-progress > div,.genesis-stone-progress-track').forEach(n=>n.classList.add('site-progress-track'));
 root.querySelectorAll('.liberation-overall-progress i,.genesis-stone-progress-track i').forEach(n=>n.classList.add('site-progress-fill'));
 root.querySelectorAll('.genesis-alchemy-data-table').forEach(n=>n.classList.add('site-table-hover'));
 G.decorateChoices(root);
 root.querySelectorAll('.genesis-subtabs,.liberation-journey-panel,.liberation-panel').forEach(n=>{G.decorate(n);G.setCardRole(n,n.matches('.liberation-panel')?'input':'info');});
 root.querySelectorAll('.liberation-custom-toggle,.genesis-stone-status-option,.liberation-stage-card,.liberation-boss-card').forEach(n=>{
 n.classList.add('site-glass-compact');if(n.matches('.liberation-custom-toggle,.genesis-stone-status-option'))n.classList.add('site-glass-toggle');
 G.decorate(n);if(!n.matches('.site-glass-toggle'))G.setCardRole(n,n.matches('.liberation-stage-card')?'choice':n.matches('button,[role=button]')?'entry':n.querySelector('input,select,textarea')?'input':'info');});
 root.querySelectorAll('.liberation-stage-section > .liberation-section-heading,.genesis-stage-description,.genesis-reward-help,.genesis-income-summary,.liberation-total-summary,.liberation-forecast-stat,.genesis-forecast,.genesis-resource,.genesis-alchemy-rules,.genesis-stone-exchange-rule').forEach(n=>{
 n.classList.remove('site-summary-inset');n.classList.add('genesis-info-surface','site-summary-card');G.decorate(n);G.setCardRole(n,'info');});
 root.querySelectorAll('.genesis-resource > .liquid-surface-content').forEach(n=>n.classList.add('site-stat-content'));
 root.querySelectorAll('.genesis-resource strong').forEach(n=>n.classList.add('site-stat-value'));
 root.querySelectorAll('.genesis-alchemy-table-panel').forEach(n=>G.setCardRole(n,'info'));
 root.querySelectorAll('.site-card').forEach(n=>{if(n.querySelector('.site-card:not(.site-select-shell)'))n.classList.add('calculator-section');});
 root.querySelectorAll('.liberation-panel').forEach(n=>n.classList.add('calculator-section'));
 root.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select').forEach(n=>{
 n.classList.add('site-field');if(n.matches('.liberation-boss-custom-traces'))n.classList.add('site-glass-field');
 const shell=n.closest('.site-select-shell,.genesis-editor,.liberation-ticket-stepper');n.classList.toggle('site-field-inner',Boolean(shell));
 if(shell)shell.classList.add('site-field-shell');if(shell?.matches('.genesis-editor,.liberation-ticket-stepper')){shell.classList.add('site-value-control');G.decorate(shell);}});
 root.querySelectorAll('select:not([hidden])').forEach(n=>{
 if(!n.labels.length&&!n.hasAttribute('aria-label')){const boss=n.closest('.liberation-boss-card')?.querySelector('header strong')?.textContent.trim();if(boss)n.setAttribute('aria-label',boss+'難度');}
 const shell=G.decorateSelect(n,{fitContent:true});if(shell&&(n.matches('.liberation-boss-difficulty')||n.closest('#genesis-panel-alchemy .genesis-alchemy-settings')))shell.classList.add('site-select-centered');});
 root.querySelectorAll('.action-btn,.liberation-reset-btn').forEach(n=>G.decorateAction(n,{kind:n.matches('.clear-btn,.liberation-reset-btn')?'danger':'primary'}));
 G.bindWebsiteInteractions(root,{groups:'.liberation-boss-card'});
}
