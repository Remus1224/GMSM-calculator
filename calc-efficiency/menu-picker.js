/* BOSS-style menu presentation; the original select owns values and change handlers. */
(() => {
  'use strict';
  const pickers=new WeakMap();let serial=0,opened=null;
  const busy=select=>select.disabled||Boolean(window.GMSMOcrOperationPresentationV01?.getOwner?.());
  const text=(element,value)=>{if(element.textContent!==value)element.textContent=value;};
  function enhance(select, label){
    if(!select?.parentElement)return;
    if(pickers.has(select)){pickers.get(select)();return;}
    const kind=label||(select.closest('.ux-battle-manual-skill-picker')?'技能':'職業');
    const simple=select.matches('.gmsm-equipment-field,#attackTypeSelect,.player-storage-bar select');
    const picker=document.createElement('details');picker.className='gmsm-menu-picker';picker.classList.add(kind==='職業'?'gmsm-job-picker':'gmsm-skill-picker');
    const summary=document.createElement('summary');summary.setAttribute('role','combobox');summary.setAttribute('aria-haspopup','listbox');summary.setAttribute('aria-label',`選擇${kind}`);
    summary.innerHTML='<span><small></small><strong></strong></span><span aria-hidden="true">⌄</span>';
    const panel=document.createElement('div');panel.className='gmsm-menu-panel';
    const topLayer=typeof panel.showPopover==='function';if(topLayer)panel.setAttribute('popover','manual');
    const search=document.createElement('input');search.type='search';search.placeholder=`搜尋${kind}`;search.setAttribute('aria-label',`搜尋${kind}`);search.autocomplete='off';
    const list=document.createElement('div');list.className='gmsm-menu-options';list.id=`gmsm-menu-list-${++serial}`;list.setAttribute('role','listbox');list.setAttribute('aria-label',`${kind}選項`);
    const empty=document.createElement('p');empty.textContent='沒有符合的選項';empty.hidden=true;
    summary.setAttribute('aria-controls',list.id);if(simple)panel.append(list);else panel.append(search,list,empty);picker.append(summary,panel);
    select.before(picker);picker.append(select);select.classList.add('gmsm-native-menu');select.setAttribute('aria-hidden','true');select.tabIndex=-1;
    const shared=select.hasAttribute('data-site-search') && topLayer && window.GMSMGlass &&
      CSS.supports('appearance','base-select') && matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)').matches;
    if(shared){
      picker.className='site-search-select';
      summary.className='site-select-shell';
      const arrow=summary.lastElementChild;
      arrow.remove();
      arrow.className='site-select-affordance';
      arrow.textContent='';
      GMSMGlass.decorate(summary);
      GMSMGlass.setInteraction(summary,'field');
      summary.append(arrow);
      panel.className='site-search-panel';
      search.className='site-field site-glass-field';
      list.className='site-search-list';
      select.hidden=true;
    }
    let signature=null,items=[];
    function filter(){
      const query=search.value.trim().toLocaleLowerCase();let count=0;
      for(const item of items){item.button.hidden=Boolean(query&&!item.text.toLocaleLowerCase().includes(query));if(!item.button.hidden)count++;}
      for(const group of list.querySelectorAll('[role="group"]'))group.hidden=!Array.from(group.querySelectorAll('[role="option"]')).some(button=>!button.hidden);
      empty.hidden=count!==0;
    }
    function refresh(){
      const disabled=busy(select);picker.classList.toggle('is-disabled',disabled);summary.setAttribute('aria-disabled',String(disabled));summary.tabIndex=disabled?-1:0;
      if(disabled)picker.open=false;
      const chosen=select.selectedOptions[0];text(summary.querySelector('strong'),chosen?.textContent||`請選擇${kind}`);
      text(summary.querySelector('small'),chosen?.parentElement?.tagName==='OPTGROUP'?chosen.parentElement.label:`${kind}選擇`);
      const markup=select.innerHTML;
      if(signature!==markup){
        signature=markup;list.replaceChildren();items=[];
        for(const child of select.children){
          const grouped=child.tagName==='OPTGROUP',container=grouped?document.createElement('div'):list;
          if(grouped){container.setAttribute('role','group');container.setAttribute('aria-label',child.label);const heading=document.createElement('b');heading.className='gmsm-menu-group-title';heading.textContent=child.label;container.append(heading);list.append(container);}
          for(const option of grouped?child.children:[child]){
            if(option.tagName!=='OPTION'||((kind==='技能'||kind==='BOSS')&&option.value===''))continue;
            const button=document.createElement(shared?'div':'button');
            if(shared) button.tabIndex=-1;
            else button.type='button';
            if(simple)button.setAttribute('aria-label',option.textContent);
            button.setAttribute('role','option');button.textContent=option.textContent;button.dataset.placeholder=String(option.value==='');button.dataset.custom=String(option.value==='__custom__');button.disabled=option.disabled||Boolean(grouped&&child.disabled);
            if(shared&&button.disabled)button.setAttribute('aria-disabled','true');
            const item={button,value:option.value,text:`${grouped?child.label:''} ${option.textContent}`};items.push(item);container.append(button);
            button.addEventListener('click',event=>{
              event.preventDefault();event.stopPropagation();if(busy(select)||button.disabled)return;
              if(select.value!==item.value){select.value=item.value;select.dispatchEvent(new Event('change',{bubbles:true}));}
              picker.open=false;refresh();summary.focus({preventScroll:true});
            });
          }
        }
        filter();
      }
      for(const item of items)item.button.setAttribute('aria-selected',String(item.value===select.value));
      summary.setAttribute('aria-expanded',String(picker.open));
    }
    search.addEventListener('input',filter);
    summary.addEventListener('click',event=>{if(busy(select))event.preventDefault();});
    picker.addEventListener('toggle',event=>{
      if(event.target!==picker)return;
      refresh();if(!picker.open){if(topLayer&&panel.matches(':popover-open'))panel.hidePopover();return;}
      if(opened&&opened!==picker)opened.open=false;opened=picker;search.value='';filter();
      const rect=summary.getBoundingClientRect();
      if(topLayer){
        const width=select.closest('.player-storage-bar')
          ?Math.min(Math.max(220,rect.width),window.innerWidth-24)
          :Math.min(260,Math.max(220,rect.width),window.innerWidth-24);
        panel.style.width=width+'px';panel.style.left=Math.max(12,Math.min(rect.left,window.innerWidth-width-12))+'px';panel.style.top=(rect.bottom+6)+'px';
        panel.showPopover();
        const height=panel.getBoundingClientRect().height;
        const top=rect.bottom+6+height<=window.innerHeight-12?rect.bottom+6:Math.max(12,rect.top-height-6);
        panel.style.top=Math.min(top,Math.max(12,window.innerHeight-height-12))+'px';
      }else panel.classList.toggle('align-right',rect.left+Math.max(260,rect.width)>window.innerWidth-12);
      const focusTarget=simple?(list.querySelector('[aria-selected=true]:enabled')||list.querySelector(':enabled')):search;
      focusTarget?.focus({preventScroll:true});
    });
    picker.addEventListener('keydown',event=>{
      if(event.isComposing)return;
      if(shared&&event.target.matches('[role=option]')&&['Enter',' '].includes(event.key)){
        event.preventDefault();event.target.click();return;
      }
      if(event.key==='Escape'){event.preventDefault();picker.open=false;summary.focus({preventScroll:true});return;}
      if(event.key==='ArrowDown'&&event.target===summary){event.preventDefault();picker.open=true;return;}
      if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)||!picker.open)return;
      const options=items.filter(item=>!item.button.hidden&&!item.button.disabled).map(item=>item.button);if(!options.length)return;
      const index=options.indexOf(document.activeElement);let next=event.key==='Home'?0:event.key==='End'?options.length-1:event.key==='ArrowDown'?Math.min(index+1,options.length-1):Math.max(index-1,0);
      if(event.target===search&&['Home','End'].includes(event.key))return;
      event.preventDefault();options[next].focus();
    });
    select.addEventListener('change',refresh);new MutationObserver(refresh).observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    pickers.set(select,refresh);refresh();
  }
  document.addEventListener('click',event=>{if(opened&&!opened.contains(event.target))opened.open=false;},true);
  window.addEventListener('resize',()=>{if(opened)opened.open=false;});
  window.addEventListener('scroll',()=>{if(opened)opened.open=false;});
  const mobileSkills=matchMedia('(max-width: 760px)');
  function enableSkillMenus(){
    if(!mobileSkills.matches)return;
    for(const id of ['skillMultiplierSkill','skillMultiplierLevel']){
      const select=document.getElementById(id);
      const shell=select?.closest('.site-select-shell');
      if(shell && !pickers.has(select)) shell.replaceWith(select);
    }
    enhance(document.getElementById('skillMultiplierSkill'),'技能');
    enhance(document.getElementById('skillMultiplierLevel'),'技能等級');
  }
  mobileSkills.addEventListener('change',enableSkillMenus);
  enableSkillMenus();
  window.GMSMMenuPickerV01=Object.freeze({enhance,refresh:select=>pickers.get(select)?.()});
  const boot=()=>{enhance(document.querySelector('#jobSelect'));enhance(document.querySelector('#skillMultiplierJob'));};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
