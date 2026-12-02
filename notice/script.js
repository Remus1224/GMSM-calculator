document.addEventListener('DOMContentLoaded',()=>{
 const root=document.getElementById('tab-notice'),G=window.GMSMGlass;
 root.querySelectorAll('.notice-hero,.notice-timeline-panel,.notice-release,.notice-hero-icon,.notice-info-card > summary,.notice-info-body,.notice-older > summary').forEach(n=>{
 n.classList.add('site-notice-surface');if(n.matches('.notice-hero,.notice-timeline-panel,.notice-info-body'))n.classList.add('calculator-section');G.decorate(n);G.setCardRole(n,n.matches('summary')?'toggle':'info');});
 const top=document.getElementById('mobile-back-to-top');top.classList.add('glass-action');G.decorate(top);G.setInteraction(top,'action');
 G.bindWebsiteInteractions(root);markNoticeAsRead();window.GMSMAnalytics?.viewMain('notice');
});
