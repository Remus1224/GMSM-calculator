/*
 * Unified Data shadow model (P2B).
 *
 * This module is observational only.  It receives a snapshot from the legacy
 * app and returns a new object; it never reads or writes calculation state and
 * no calculation consumer imports this module in P2B.
 */
(function(root){
  'use strict';

  const AVAILABILITY=Object.freeze({UNKNOWN:'UNKNOWN',KNOWN:'KNOWN',NOT_APPLICABLE:'NOT_APPLICABLE'});
  const finite=value=>typeof value==='number'&&Number.isFinite(value);
  const text=value=>String(value??'').trim();
  const copy=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
  const known=(value,provenance=[],readiness='READY')=>Object.freeze({availability:AVAILABILITY.KNOWN,value,provenance:copy(provenance),readiness});
  const unknown=(reason='UNKNOWN',provenance=[],readiness='PENDING')=>Object.freeze({availability:AVAILABILITY.UNKNOWN,value:null,reason,provenance:copy(provenance),readiness});
  const notApplicable=(reason,provenance=[])=>Object.freeze({availability:AVAILABILITY.NOT_APPLICABLE,value:null,reason,provenance:copy(provenance),readiness:'NOT_APPLICABLE'});
  const finiteCell=(value,reason,provenance=[])=>finite(value)?known(value,provenance):unknown(reason,provenance);
  const textCell=(value,reason,provenance=[])=>text(value)?known(text(value),provenance):unknown(reason,provenance);
  const safeArray=value=>Array.isArray(value)?value:[];

  function numericEvidence(row,key){
    const direct=row?.numericEvidence?.[key];
    const candidates=row?.numericEvidenceCandidates?.[key];
    return {kind:'BATTLE_NUMERIC_EVIDENCE',field:key,direct:copy(direct||null),candidates:copy(candidates||[])};
  }

  function mapCharacter(input={}){
    const values=input.values||{},recognized=input.recognized||{},activeCells=input.activeCells||{},formalJob=input.formalJob||{};
    const scalarKeys=['physicalAttack','magicAttack','physicalAttackPct','magicAttackPct','physicalDamagePct','magicDamagePct','bossAttackPct','critRate','critDamagePct','finalDamagePct','maxDamage','iedPct'];
    const attack=text(formalJob.attackType).toUpperCase();
    const hasActiveCell=key=>Object.prototype.hasOwnProperty.call(activeCells,key);
    const oppositeAttackField=(key)=>attack==='MAGIC'?key.startsWith('physical'):attack==='PHYSICAL'?key.startsWith('magic'):false;
    const fields={};
    for(const key of scalarKeys){
      if(hasActiveCell(key)){
        const cell=activeCells[key]||{};
        const evidence=[{kind:String(cell.provenance||'UNKNOWN'),sourceId:cell.sourceId||null,previousEvidence:copy(cell.previousEvidence||null),ocrEvidence:copy(cell.ocrEvidence||null),pendingOcrEvidence:copy(cell.pendingOcrEvidence||null)}];
        if(oppositeAttackField(key)) { fields[key]=notApplicable('OPPOSITE_ATTACK_SIDE',evidence); continue; }
        fields[key]=cell.availability==='KNOWN'&&finite(cell.value)
          ?known(cell.value,evidence)
          :unknown(`MISSING_CHARACTER_${key}`,evidence);
        continue;
      }
      const evidence=recognized[key] ? [{kind:'CHARACTER_OCR',...copy(recognized[key])}] : [{kind:'LEGACY_UNTRACKED_CHARACTER_VALUE'}];
      fields[key]=finiteCell(values[key],`MISSING_CHARACTER_${key}`,evidence);
    }
    const canonicalJobId=text(formalJob.internal);
    const attackRecord=formalJob.attackRecord||null;
    const attackProvenance=attackRecord?[{kind:'REVIEWED_CANONICAL_JOB_ATTACK_TYPE',record:copy(attackRecord)}]
      :formalJob.attackTypeProvenance?[{kind:String(formalJob.attackTypeProvenance),sourceId:'manual:attackType'}]
      :[{kind:'FORMAL_ATTACK_TYPE_UNAVAILABLE'}];
    const attackType=(attack==='PHYSICAL'||attack==='MAGIC')
      ?known(attack,attackProvenance)
      :unknown('FORMAL_ATTACK_TYPE_UNKNOWN',attackProvenance);
    const hexaLevels={};
    for(const level of safeArray(input.hexaLevels)){
      const key=text(level?.coreKey); if(!key) continue;
      const cell=level?.currentLevelCell||level?.cell||null;
      if(cell?.state==='KNOWN' && Number.isInteger(cell.value) && cell.value>=1 && cell.value<=30){
        hexaLevels[key]=Object.freeze({...known(cell.value,[{kind:String(cell?.provenance?.kind||'PERSISTED_USER_DATA'),storageKey:level.storageKey||'',raw:cell?.evidence?.raw??null,revision:cell.revision??null}], 'READY'),currentLevelCell:copy(cell)});
      } else {
        const reason=cell?.state==='INVALID'?'CURRENT_HEXA_LEVEL_INVALID':String(cell?.reason||'CURRENT_HEXA_LEVEL_UNKNOWN');
        hexaLevels[key]=Object.freeze({...unknown(reason,[{kind:String(cell?.provenance?.kind||'ABSENT'),storageKey:level.storageKey||'',raw:cell?.evidence?.raw??null,revision:cell?.revision??null}],cell?.state==='INVALID'?'BLOCKED':'PENDING'),currentLevelCell:copy(cell)});
      }
    }
    return Object.freeze({
      canonicalJobId:textCell(canonicalJobId,'FORMAL_JOB_UNKNOWN',formalJob.display?[{kind:'BATTLE_DICTIONARY_PROFILE',display:formalJob.display}]:[]),
      canonicalJobName:textCell(formalJob.display,'FORMAL_JOB_DISPLAY_UNKNOWN'),
      attackType,
      fields:Object.freeze(fields),
      hexaLevels:Object.freeze(hexaLevels)
    });
  }

  function mapContext(input={},character){
    const scenario=input.scenario||{},target=text(scenario.targetType).toUpperCase();
    const targetType=(target==='BOSS'||target==='NORMAL')
      ?known(target,[{kind:'EXPLICIT_SCENARIO_SELECTION',value:target}])
      :unknown('FORMAL_TARGET_TYPE_UNKNOWN',[{kind:'EXPLICIT_SCENARIO_SELECTION',value:target||null}]);
    const battleTime=finite(input.battleTimeSec)
      ?known(input.battleTimeSec,[{kind:'BATTLE_METADATA_TIME',raw:input.battleTimeRaw||null}])
      :unknown('BATTLE_TIME_UNKNOWN',[{kind:'NO_DEFAULT_120_APPLIED'}]);
    const calibration=input.calibration||null;
    const d=finite(input.d)
      ?known(input.d,[{kind:calibration?.source==='battle-auto'?'BATTLE_AUTO_CALIBRATION':calibration?.source==='manual'?'MANUAL_CALIBRATION':'LEGACY_UNTRACKED_D',detail:copy(calibration)}])
      :unknown(calibration?.source==='battle-rejected'?'BATTLE_CALIBRATION_REJECTED':'D_UNKNOWN',[{kind:'CALIBRATION_STATE',detail:copy(calibration)}]);
    const skillFields={};
    for(const [key,value] of Object.entries(input.skillFields||{})) skillFields[key]=finiteCell(value,`MISSING_${key.toUpperCase()}`,[{kind:'LEGACY_SCENARIO_INPUT'}]);
    return Object.freeze({
      contextMode:'FORMAL',
      simulation:Object.freeze({present:false,availability:AVAILABILITY.NOT_APPLICABLE}),
      targetType,
      targetDefense:finiteCell(input.targetDefensePct,'TARGET_DEFENSE_UNKNOWN',[{kind:'EXPLICIT_SCENARIO_INPUT'}]),
      d,
      battleTime,
      formalMaxDamage:character.fields.maxDamage,
      skillFields:Object.freeze(skillFields),
      bossAttackApplicability:target==='NORMAL'
        ?notApplicable('NORMAL_TARGET_EXCLUDES_BOSS_ATTACK',[{kind:'FORMAL_TARGET_TYPE',value:'NORMAL'}])
        :target==='BOSS'?known('APPLICABLE',[{kind:'FORMAL_TARGET_TYPE',value:'BOSS'}])
        :unknown('TARGET_TYPE_UNKNOWN')
    });
  }

  function mapRow(row={},formal={}){
    const rowId=text(row.rowId||formal.sourceId||row.sourceId);
    const active=row.activeCells||{},activeValue=key=>active[key]?.availability==='KNOWN'?active[key].value:undefined;
    const share=activeValue('damageShare')??formal.damageShare??row.damageShare??row.sessionSharePct;
    const min=activeValue('min')??formal.min??row.min,avg=activeValue('avg')??formal.avg??row.avg,max=activeValue('max')??formal.max??row.max;
    const canonical=text(formal.battleCanonicalName||row.battleCanonicalName);
    const identity=canonical?'RESOLVED':'UNRESOLVED';
    const stats={
      damageShare:finiteCell(share,'DAMAGE_SHARE_UNKNOWN',[{kind:'BATTLE_SHARE_EVIDENCE',source:row.damageShareSource||row.sessionShareSource||row.shareSource||null,derived:copy(row.derivedShare||null)}]),
      cumulativeDamage:finiteCell(row.cumulative,'CUMULATIVE_DAMAGE_UNKNOWN',[numericEvidence(row,'cumulative')]),
      min:finiteCell(min,'MIN_UNKNOWN',[numericEvidence(row,'min')]),
      avg:finiteCell(avg,'AVG_UNKNOWN',[numericEvidence(row,'avg')]),
      max:finiteCell(max,'MAX_UNKNOWN',[numericEvidence(row,'max')]),
      hits:finiteCell(activeValue('hits')??formal.hits??row.hits,'HITS_UNKNOWN',[{kind:String(active.hits?.provenance||'BATTLE_OCR')}]),
      uses:finiteCell(activeValue('uses')??formal.uses??row.uses,'USES_UNKNOWN',[{kind:String(active.uses?.provenance||'BATTLE_OCR')}])
    };
    const numericReady=Boolean(rowId)&&['damageShare','min','avg','max'].every(key=>stats[key].availability===AVAILABILITY.KNOWN);
    return Object.freeze({
      rowId:rowId?known(rowId,[{kind:'SESSION_LOCAL_ROW_ID',sourceRefs:copy(row.sourceRefs||[])}]):unknown('ROW_ID_MISSING'),
      rawSkillName:textCell(row.name,'RAW_SKILL_NAME_UNKNOWN',[{kind:'OCR_NAME_EVIDENCE',evidence:copy(row.nameEvidence||row.nameObservations||[])}]),
      displaySkillName:textCell(row.displaySkillName||row.name,'DISPLAY_SKILL_NAME_UNKNOWN'),
      canonicalSkillName:canonical?known(canonical,[{kind:'CANONICAL_DICTIONARY_ACCEPTANCE',accepted:copy(row.dictionaryAccepted||null),resolution:copy(row.nameResolution||null)}]):unknown('CANONICAL_SKILL_UNRESOLVED',[{kind:'NAME_RESOLUTION',resolution:copy(row.nameResolution||null),memoryConflict:copy(row.memoryConflict||null)}]),
      identityState:identity,
      family:textCell(row.skillFamily||row.dictionaryFamilyName,'SKILL_FAMILY_UNKNOWN',[{kind:'DICTIONARY_FAMILY',resolution:copy(row.dictionaryFamilyResolution||null)}]),
      category:textCell(row.category,'CATEGORY_UNKNOWN'),
      stats:Object.freeze(stats),
      numericReadiness:Object.freeze({ready:numericReady,minimum:['rowId','damageShare','min','avg','max']}),
      confidence:Object.freeze({nameResolution:copy(row.nameResolution||null),numericEvidence:copy(row.numericEvidence||{}),memoryConflict:copy(row.memoryConflict||null),manualName:text(row.manualName)||null}),
      // Formal projection is copied only as evidence for the transient P3B
      // bridge; it is never used by P2 shadow consumers or persisted.
      formalProjection:copy(formal),
      legacySource:copy(row)
    });
  }

  function mapBattle(input={}){
    const session=input.session;
    if(!session) return Object.freeze({hexaRole:'UNASSIGNED',availability:unknown('NO_ACTIVE_BATTLE_SESSION'),rows:Object.freeze([]),legacyBaseline:mapLegacyBaseline(input.legacyBaseline)});
    const formalBySource=new Map(safeArray(input.formalRows).map(row=>[text(row?.sourceId),row]));
    const rows=safeArray(input.rows).map(row=>mapRow(row,formalBySource.get(text(row?.sourceId))||{}));
    const numericRows=rows.filter(row=>row.numericReadiness.ready);
    const resolvedRows=rows.filter(row=>row.identityState==='RESOLVED');
    const numericShare=numericRows.reduce((sum,row)=>sum+(row.stats.damageShare.availability===AVAILABILITY.KNOWN?Number(row.stats.damageShare.value):0),0);
    return Object.freeze({
      hexaRole:['UNASSIGNED','FULL_BURST','BASELINE'].includes(text(session.hexaRole))?text(session.hexaRole):'FULL_BURST',
      sessionId:textCell(session.sessionId,'SESSION_ID_UNKNOWN',[{kind:String(session.provenance||'BATTLE_OCR')}]),
      job:textCell(input.formalJob?.internal,'FORMAL_JOB_UNKNOWN'),
      totalDamage:finiteCell(session.headerCells?.totalDamage?.availability==='KNOWN'?session.headerCells.totalDamage.value:session.totalDamage,'TOTAL_DAMAGE_UNKNOWN',[{kind:String(session.headerCells?.totalDamage?.provenance||'BATTLE_SESSION_MERGE')}]),
      battleTime:finiteCell(session.headerCells?.battleTimeSec?.availability==='KNOWN'?session.headerCells.battleTimeSec.value:session.battleTimeSec,'BATTLE_TIME_UNKNOWN',[{kind:String(session.headerCells?.battleTimeSec?.provenance||'BATTLE_METADATA_TIME'),raw:session.battleTime||null}]),
      numericCoverage:finiteCell(session.parsedCoveragePct,'NUMERIC_COVERAGE_UNKNOWN',[{kind:'BATTLE_SESSION_COMPLETENESS',detail:copy(session.completeness||null)}]),
      identityCoverage:known(rows.length?resolvedRows.length/rows.length*100:0,[{kind:'DERIVED_ROW_IDENTITY_COVERAGE',resolvedRows:resolvedRows.length,totalRows:rows.length}]),
      numericUniverseSharePct:known(numericShare,[{kind:'DERIVED_NUMERIC_ROW_UNIVERSE',numericRows:numericRows.length,totalRows:rows.length}]),
      diagnostics:copy({completeness:session.completeness,capSignal:session.capSignal,compatibility:session.compatibility}),
      rows:Object.freeze(rows),
      legacyBaseline:mapLegacyBaseline(input.legacyBaseline)
    });
  }

  function mapLegacyBaseline(baseline){
    if(!baseline) return null;
    return Object.freeze({hexaRole:'BASELINE',normalizationCompleteness:'PARTIAL',legacyPayload:copy(baseline),reason:'LEGACY_BASELINE_LACKS_SOURCE_ID_RAW_IDENTITY_AND_COMPLETE_PROVENANCE'});
  }

  function buildSnapshot(input={}){
    const character=mapCharacter(input.character||{});
    const context=mapContext(input.context||{},character);
    const battle=mapBattle({...(input.battle||{}),formalJob:input.character?.formalJob||{}});
    return Object.freeze({schemaVersion:'v0.1-shadow',mode:'OBSERVATIONAL_NON_CONSUMING',character,calculationContext:context,battle,createdFrom:'LEGACY_PRODUCTION_SNAPSHOT'});
  }

  root.GMSMUnifiedShadowV01=Object.freeze({AVAILABILITY,known,unknown,notApplicable,buildSnapshot});
})(window);
