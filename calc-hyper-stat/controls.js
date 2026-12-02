// Compose the standalone calculator using the existing shared glass controls.
function decorateHyperPage() {
    const root=document.getElementById('tab-hyper-stat'), G=window.GMSMGlass;
    if(!root||!G)return;
    root.querySelectorAll('.hyper-overview,.hyper-profile-tab').forEach(card=>{
        G.decorate(card);
        G.setCardRole(card,card.matches('.hyper-profile-tab')?'choice':'input');
    });
    root.querySelectorAll('.hyper-overview-item').forEach(card=>card.classList.add('site-summary-inset'));
    root.querySelectorAll('.hyper-bottom-actions button').forEach(button=>G.decorateAction(button,{kind:'danger'}));
    decorateHyperStatControls(root);
    G.bindWebsiteInteractions(root);
}
