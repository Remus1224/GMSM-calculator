function decorateResetPage(){
 const root=document.getElementById('tab-hexa-reset'),G=window.GMSMGlass;if(!root||!G)return;
 G.decorateChoices(root);
 root.querySelectorAll('.hexa-website-panel').forEach(n=>{G.decorate(n);G.setCardRole(n,'info');n.classList.add('calculator-section');if(n.classList.contains('hexa-website-result'))n.classList.add('site-summary-card');});
 root.querySelectorAll('.hexa-inputs > div').forEach(n=>{const input=n.querySelector('input'),label=n.querySelector('label');if(input&&label)label.htmlFor=input.id;});
 root.querySelectorAll('.action-btn').forEach(n=>G.decorateAction(n,{kind:n.classList.contains('clear-btn')?'danger':'primary'}));
 G.bindWebsiteInteractions(root);
}
