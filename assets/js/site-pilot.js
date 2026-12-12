/* Website decoration allowlist: no game scene or modal decoration. */
document.addEventListener('DOMContentLoaded', () => {
 const G=window.GMSMGlass;
 document.querySelectorAll('#tab-home .app-card').forEach(card=>{
  card.classList.add('site-entry','site-menu-entry');
  card.classList.toggle('site-menu-entry-has-badge',card.classList.contains('app-card-has-badge'));
  card.classList.toggle('site-menu-entry-banner',card.matches('.app-card-notice,.app-card-directory'));
  card.querySelector('.app-info')?.classList.add('site-entry-copy');
  card.querySelector('.app-icon')?.classList.add('site-entry-icon');
  card.querySelector('.app-title')?.classList.add('site-entry-title');
  card.querySelector('.app-info p')?.classList.add('site-entry-caption');
  G.decorate(card,'.app-status-badge');G.setCardRole(card,'entry');
 });
 G.decorateAll(document.querySelectorAll('#tab-home .data-backup-panel,#tab-home .memo-card'));
 document.querySelectorAll('#tab-home .data-backup-panel,#tab-home .memo-card').forEach(card=>G.setCardRole(card,card.querySelector('input,select,textarea')?'input':'info'));
 document.querySelectorAll('#tab-home .data-backup-btn').forEach(button=>{
  G.decorateAction(button,{kind:button.classList.contains('data-backup-clear')?'danger':'primary'});
 });
 const top=document.getElementById('mobile-back-to-top');
 if(top){top.classList.add('glass-action');G.decorate(top);G.setInteraction(top,'action');}
 G.bindWebsiteInteractions(document.getElementById('tab-home'));
 const initial=new URL(location.href).searchParams.get('tab');
 if(['notice','hexa-visual','hyper-stat','ignore','rune','hexa-prog','liberation','hexa-lazy','hexa-reset','hexa-sim','transcend','craft','acc-enhance','emb-enhance','will'].includes(initial)) switchTab(initial);
 else document.getElementById('site-navigation').classList.add('is-home');
});

