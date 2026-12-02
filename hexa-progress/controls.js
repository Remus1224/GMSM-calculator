function decorateProgressPage(){
 const root=document.getElementById('tab-hexa-prog'),G=window.GMSMGlass;if(!root||!G)return;
 root.querySelectorAll('.prog-bar-bg').forEach(n=>n.classList.add('site-progress-track'));
 root.querySelectorAll('.prog-bar-fill').forEach(n=>n.classList.add('site-progress-fill'));
 G.decorateChoices(root);
 root.querySelectorAll('.hexa-progress-panel,.prog-item,.prog-bar-wrap,.hexa-time-surface').forEach(n=>{G.decorate(n);G.setCardRole(n,n.matches('.prog-item')?'group':n.matches('.hexa-progress-panel')?'input':'info');});
 root.querySelectorAll('.site-card').forEach(n=>{if(n.querySelector('.site-card:not(.site-select-shell)'))n.classList.add('calculator-section');});
 root.querySelectorAll('.hexa-progress-panel').forEach(n=>n.classList.add('calculator-section'));
 root.querySelectorAll('.prog-item').forEach(n=>n.classList.add('site-tinted-card','site-focus-card'));
 root.querySelectorAll('.prog-bar-wrap,.hexa-time-surface').forEach(n=>n.classList.add('site-summary-card'));
 root.querySelectorAll('input:not([type=checkbox]),select').forEach(n=>n.classList.add('site-field'));
 root.querySelectorAll('select').forEach(n=>G.decorateSelect(n,{fitContent:true}));
 root.querySelectorAll('.action-btn').forEach(n=>G.decorateAction(n,{kind:'primary'}));
 G.bindWebsiteInteractions(root,{groups:'.prog-item'});
}
