/* Character OCR completion navigation; no worker or recognition changes. */
(function(root){
  'use strict';
  const $=selector=>document.querySelector(selector);
  let active=false,anchor=null,interaction=0;
  function holdSource(){
    const source=$('.ux-character-source'),upload=$('.upload-card');
    if(!source || !upload)return false;
    delete source.dataset.reuploadIntent;
    source.dataset.recognitionReview='1';source.dataset.reuploadPending='1';source.open=true;
    upload.classList.add('ux-character-reupload-open');upload.classList.remove('ux-character-source-hidden');
    return true;
  }
  function keepAnchor(){
    if(!anchor)return;
    const saved=anchor,serial=interaction,y=root.scrollY;
    root.requestAnimationFrame(()=>root.requestAnimationFrame(()=>{
      if(interaction!==serial || Math.abs(root.scrollY-y)>2)return;
      const rect=saved.element.getBoundingClientRect();if(!rect.width || !rect.height)return;
      const delta=rect.top-saved.top;
      if(Math.abs(delta)>1)root.scrollBy({top:delta,behavior:'instant'});
    }));
  }
  function start(){
    if(root.GMSMOcrOperationPresentationV01?.getOwner()!=='ability')return;
    const button=$('#recognizeBtn');
    anchor=button?{element:button,top:button.getBoundingClientRect().top}:null;
    active=holdSource();
    keepAnchor();
  }
  function complete(){
    if(!active)return false;
    const rect=$('.upload-card')?.getBoundingClientRect(),serial=interaction;
    const follow=rect && rect.width>0 && rect.height>0 && rect.top<root.innerHeight && rect.bottom>0;
    release();
    const source=$('.ux-character-source');if(source)source.dataset.recognitionCompleted='1';
    const diagnostics=$('.ux-character-diagnostics');if(diagnostics)diagnostics.open=false;
    // Let the normal result presentation move previews into its closed
    // diagnostics, then align only the role summary after the layout settles.
    root.requestAnimationFrame(()=>root.requestAnimationFrame(()=>{
      if(!follow || interaction!==serial || source?.dataset.recognitionCompleted!=='1')return;
      const result=$('#resultSection'),resultRect=result?.getBoundingClientRect();
      if(!resultRect?.width || !resultRect.height)return;
      const delta=resultRect.top-16;
      if(Math.abs(delta)>1)root.scrollBy({top:delta,behavior:'instant'});
    }));
    return true;
  }
  function release(){
    active=false;anchor=null;
    const source=$('.ux-character-source');if(source){delete source.dataset.recognitionReview;delete source.dataset.recognitionCompleted;delete source.dataset.reuploadPending;delete source.dataset.reuploadIntent;}
    $('.upload-card')?.classList.remove('ux-character-reupload-open');
  }
  function reset(keepUploader=false){
    release();
    if(keepUploader){const source=$('.ux-character-source');if(source){source.dataset.reuploadIntent='1';source.dataset.reuploadPending='1';source.open=true;}$('.upload-card')?.classList.add('ux-character-reupload-open');}
  }
  document.addEventListener('gmsm:replacement-end',release);
  document.addEventListener('gmsm-ocr-start',start);
  document.addEventListener('click',event=>{if(event.target.closest?.('#clearBtn,[data-ux-character-reupload]') && !root.GMSMOcrOperationPresentationV01?.getOwner())reset();},true);
  // 上傳、拖曳和貼上共用同一個確認點，取消時保留原本的辨識畫面。
  document.addEventListener('gmsm:character-image-accepted',()=>reset(true));
  document.addEventListener('change',event=>{if(event.target.id==='jobSelect')reset();},true);
  // Do not restore an anchor after the player chooses to move during an update.
  for(const event of ['wheel','touchstart','pointerdown','keydown'])root.addEventListener(event,()=>interaction++,{passive:true});
  root.GMSMCharacterRecognitionPresentationV01=Object.freeze({complete});
})(window);
