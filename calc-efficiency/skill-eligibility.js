/* Eligibility gates apply to candidate pools; source containers never grant learnability. */
(()=>{
'use strict';
function evaluate(skill,ids=new Set(),jobName=''){
 if(!skill)return 'DENIED';
 if(skill.msmConfirmed || skill.msmDictionaryBase){
  return (ids.has(String(skill.ownerJobID||skill.jobID||'')) || (jobName&&skill.ownerJobName===jobName))?'ALLOWED':'DENIED';
 }
 const e=skill.eligibility;
 if(!e)return 'ALLOWED'; // Non-updated legacy/custom source: existing scope guards still apply.
 if(e.scope==='UNKNOWN')return 'UNKNOWN';
 if(e.scope==='GLOBAL')return 'ALLOWED';
 if(e.scope==='JOB_SET'){
  const names=e.allowedJobNames||[],defs=[...(window.GMSMBattleJobScope?.active||[]),...(window.GMSMBattleJobScope?.validation||[])];
  const hit=(jobName&&names.includes(jobName)) || defs.some(d=>names.includes(d.name)&&(d.jobIDs||[]).some(id=>ids.has(String(id))));
  return hit?'ALLOWED':e.coverage==='partial'?'UNKNOWN':'DENIED';
 }
 return 'ALLOWED';
}
window.GMSMSkillEligibilityV01=Object.freeze({evaluate,allows:(skill,ids,jobName)=>evaluate(skill,ids,jobName)==='ALLOWED'});
})();
