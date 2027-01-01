(() => {
  'use strict';
  const normalize=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
  function classify(row){
    if(!row)return {pending:false};
    const accepted=row.dictionaryAccepted;
    const resolution=row.nameResolution;
    // Confirmed global sources bypass the class dictionary resolver. Category
    // alone, a suggested source, or an edited name must not imply confirmation.
    const globalConfirmed=Boolean(
      ['common','added','other'].includes(row.manualCategory||row.category) &&
      ['global-library','global-icon'].includes(resolution?.source) &&
      resolution.level==='high' && resolution.consistency==='confirmed' &&
      normalize(row.name) && !normalize(row.manualName) && !row.pendingGlobalCandidate
    );
    // A suggested candidate or a family-only result is not an accepted skill.
    const paired=Boolean((accepted?.skillName || globalConfirmed) && !row.variantPending && !row.msmOfficialConflict && !row.memoryConflict);
    const manual=normalize(row.manualName);
    const acceptedNames=[accepted?.skillName,accepted?.battleName,accepted?.canonicalSkillName,...(accepted?.aliases||[])].map(normalize).filter(Boolean);
    const edited=Boolean(manual && !acceptedNames.includes(manual));
    return {pending:!paired||edited,reason:row.variantPending?'只確認到技能家族，請核對實際技能版本。':row.msmOfficialConflict||row.memoryConflict?'技能名稱有衝突，請核對原始圖片。':'尚未配對技能資料庫，請選擇正式技能；也可保留自訂名稱。六轉效益需有正確的技能對應。'};
  }
  let reviews=[];
  window.GMSMBattleNameReviewV01=Object.freeze({classify,update(state){reviews=(state?.rows||[]).map(classify);},get(index){return reviews[index]||{pending:false};}});
})();
