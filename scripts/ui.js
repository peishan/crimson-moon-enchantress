/* =====================================================================
   THE CRIMSON MOON'S ENCHANTRESS — UI (tabs, journal, party, wilds, battle, items, gates)
   ===================================================================== */
const TABS = [['journal','📖 Journal'],['rewards','🎁 Rewards'],['base','🏠 Bases'],['party','👥 Party'],['sage','🧙 Sage'],['allies','🤝 Allies'],['gates','🔓 Gates'],['wilds','🌲 Wilds'],['skirmish','🎲 Skirmish'],['inns','🍵 Inns & Rest'],['herbal','🌿 Herbalism'],['board','📋 Quest Board'],['bounties','📜 Bounties'],['confidants','💬 Confidants'],['seal','🔎 Seal & Sites'],['temple','🏯 Temple'],['cast','🎴 Cast'],['deeds','🏆 Deeds'],['training','🎯 Simulation'],
              ['inventory','🎒 Items'],['bestiary','📕 Bestiary'],['save','💾 Save'],['dev','🛠️ Dev']];
const NPC_NAMES = {lanxi:'🌸 Lanxi 兰溪', suyuan:'🗡️ Su Yuan 苏渊', suqingyun:'🌸 Su Qingyun 苏清云', suyu:'🌙 Su Yu', jingzhaoheng:'👑 Jing Zhaoheng 景昭衡', suchengjun:'👑 Su Chengjun 苏承钧', chenwanyi:'👑 Chen Wanyi 陈婉仪', yuelan:'🌸 Shangguan Yuelan', yihai:'🚢 Zhan Yihai', mingyue:'🌸 Ming Yue', yunhe:'🌿 Yun He', yunlong:'🌿 Yun Long'};
let tab = 'journal', sel = 'xiyu', openCh = null, origin = 'journal', trSel = 0, trLv = 5, itemHero = 'xiyu', flash = [], castOpen = null;
const STAT_SCALE = {hp:420,mp:200,atk:130,mag:130,def:100,spd:90};
const STAT_NAME = {hp:'HP',mp:'MP',atk:'ATK',mag:'MAG',def:'DEF',spd:'SPD'};
const bar = (v,m,cls) => `<div class="bar ${cls||''}"><i style="width:${clamp(100*v/m,0,100)}%"></i></div>`;
const SHORT = {xiyu:'Xiyu', dongyue:'Dongyue', yaxing:'Ya\'Xing', xiaotian:'Xiao Tian', yan:'Yan', cangyuan:'Cangyuan', xining:'Xining'};
const first = id => SHORT[id] || CHARACTERS[id].n;
const ritualPanel = () => G.ritual && G.ritual.left!==null ? `<div class="panel ${G.ritual.done?'good':'bad'}"><b>⏳ The soul-bond ritual</b><div class="sm">${G.ritual.done?'Completed. The deadline no longer applies.':G.ritual.left+' day'+(G.ritual.left===1?'':'s')+' left before the receiver dies. Story-driven: it only changes at the chapters that say so, never with real time or a reload.'}</div></div>` : '';

function toast(t){ const e=$('toast'); e.textContent=t; e.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>e.classList.remove('on'),2200); }
function showTab(t){ tab=t; render(); window.scrollTo(0,0); const m=$('main'); if(m) m.scrollTop=0; }
const act = fn => { const r = fn(); flash = [].concat(r||[]); save(); render(); };
const flashHtml = () => { const f = flash; flash = []; return f.length ? `<div class="panel good">${f.map(m=>`<div>${m}</div>`).join('')}</div>` : ''; };

function render(){
  if(typeof drawHerbModal === 'function') drawHerbModal();
  $('hgold').textContent = '💰 '+G.gold;
  $('hch').textContent = G.ch===0 ? 'Start' : chShort(G.ch)+' ✓';
  $('hday').textContent = timeLabel().split(' ')[0]+' Day '+G.day+' · '+timeLabel().split(' ')[1];
  if(typeof renderTracker === 'function') renderTracker();
  const hr = $('hrit'); if(hr){ hr.style.display = ritualActive() ? '' : 'none'; hr.textContent = '⏳ '+(G.ritual.left)+(G.ritual.left===1?' day':' days'); }
  $('nav').innerHTML = (B?`<button class="${tab==='battle'?'on':''}" onclick="showTab('battle')">⚔️ Battle</button>`:'') +
     TABS.filter(([k]) => (k!=='allies' || (typeof alliesOpen==='function' && alliesOpen())) && (k!=='sage' || (typeof sageOpen==='function' && sageOpen())) && (k!=='temple' || templeOpen()) && (k!=='base' || baseOpen()) && (k!=='bounties' || (bountyBoardOpen() && !baseOpen())) && (k!=='confidants' || relationsOpen()) && (k!=='board' || (boardOpen() && !baseOpen())) && (k!=='herbal' || herbalOpen()) && (k!=='seal' || sealOpen())).map(([k,l]) => `<button class="${tab===k?'on':''}" onclick="showTab('${k}')">${l}${k==='rewards' && rewardsReady() ? ' 🔴' : ''}</button>`).join('');
  const R = { allies:rAllies, sage:rSage, skirmish:rSkirmish, deeds:rDeedsTab, journal:rJournal, rewards:rRewards, base:rBase, party:rParty, gates:rGates, wilds:rWilds, inns:rInns, herbal:rHerbalism, board:rBoard, bounties:rBounties, confidants:rConfidants, temple:rTemple, seal:rSeal, cast:rCast, training:rTraining, battle:rBattle, inventory:rInventory, bestiary:rBestiary, save:() => rSave() + (typeof rMusicPanel==='function' ? rMusicPanel() : ''), dev:rDev }[tab] || rJournal;
  $('main').innerHTML = R();
}

/* ---------------- PARTY ---------------- */
function gateLine(id){
  const j = JOIN_CH[id];
  if(isRecruited(id)) return `<span class="gate open">✔ In the party</span>`;
  if(j===undefined) return `<span class="gate shut">🔒 ${NO_JOIN_YET[id]||'Join chapter not decided'}</span>`;
  const g = chapterGate(j);
  return `<span class="gate shut">🔒 Joins when ${chName(j).toLowerCase()} is completed${g?' (needs average party Lv '+g.lv+')':''}</span>`;
}
function rParty(){
  const slots = Array.from({length:Math.min(activeSlots(), Math.max(G.active.length,4))}, (_,i) => i).map(i => { const id = G.active[i];
    return id ? `<div class="slot on" onclick="sel='${id}';render()"><img src="${portrait(id)}"><b>${first(id)}</b><span class="sm">Lv${U(id).lv}</span></div>` : `<div class="slot"><span class="sm">empty</span></div>`; }).join('');
  const roster = ROSTER.filter(id => !CHARACTERS[id].vol2 || isRecruited(id) || profileKnown(id)).map(id => {
    const c = CHARACTERS[id], rec = isRecruited(id), known = profileKnown(id);
    return `<div class="rc ${sel===id?'sel':''} ${rec||known?'':'lock'}" onclick="sel='${id}';render()"><img src="${portrait(id)}"><div><b>${known?first(id):'???'}</b><div class="sm">${rec?'Lv'+U(id).lv:known?'Not in party':'Unknown'}</div></div></div>`; }).join('');
  return `<h2>Party</h2>${flashHtml()}${diffHtml()}<div class="sm">Active (${activeCount()}${activeSlots()>=99?'':'/'+activeSlots()}) — everyone ticked as active fights; there is no seat limit after the four protagonists travel together.</div><div class="slots">${slots}</div><div class="rcs">${roster}</div>${rSheet(sel)}`;
}
function bondsHtml(){
  const dongyue = hook('dongyue_vows_lifelong_devotion'), cang = G.party.includes('cangyuan'), L = resLv();
  const row = (a,b) => `<div class="sm" style="display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid rgba(212,168,67,.1)"><span>${a}</span><span>${b}</span></div>`;
  const dy = G.ch>=20 ? row('Ancient bond-spell (ch20)','cast · she feels his emotions')+row('Life-saving ritual','complete (ch32)')+row('Everlasting union / permanent soul bond','<b>not established</b>')+row('Muxue wedding ceremony',dongyue?(G.ch>=40?'ceremonial only: no papers filed':'held (ch35)'):'—')+(G.ch>=70 ? row('Romance', G.ch>=78 ? 'not an option: friend, crewmate and ally' : 'ended honestly (ch70)') : '')
         : '<div class="sm">Not yet.</div>';
  const cg = !cang ? '<div class="sm">Not met as a companion yet.</div>' : row('Crimson Thread Resonance',L+'/'+RES_MAX)+row('Relationship option', dualCultivationOpen() ? 'open (her choice)' : 'opens when Xiyu chooses him (end of Volume 2)')+row('Permanent soul bond / marriage','none');
  const syn = relationshipOpen() && cang ? `<div class="sm" style="margin-top:4px">🌹 Bond of Choice: when Xiyu and Cangyuan fight together both gain +${Math.round((4+2*L))}% to ATK, MAG, DEF and SPD (+4%, and +2% per Resonance level).</div>` : '';
  const benefits = L>0 ? `<div class="sm" style="margin-top:4px">With Cangyuan beside her: paired techniques cost ${5*L}% less MP · her heat gain −${Math.round((.25+.05*L)*100)}% · his Steady cools +${5*L} more · she deals +${8*L}% to barriers, layers and linked foes${L>=2?' · senses severe disturbances':''}${L>=3?' · Thread-Breaker Formation':''}.</div>` : '';
  const btn = cang ? `<button ${dualCultivationOpen() && G.bondDay.dual!==G.day ? '' : 'disabled'} onclick="act(doDualCultivation)">🌹 Relationship bonding (by her choice)</button>${G.bondDay.dual===G.day?`<img class="pg" src="assets/events/relationship_cangyuan.webp" alt="Xiyu and Cangyuan beneath the crimson moon" onerror="this.style.display='none'">`:''}` : '';
  return `<h4>Bonds</h4><div class="sm" style="font-style:italic;color:var(--gold)">Sharing one's spiritual energy does not mean surrendering one's soul. Sharing intimacy does not mean surrendering one's future.</div>
   <div class="sm" style="margin:6px 0 2px"><b>Zhan Dongyue</b></div>${dy}<div class="sm" style="margin:8px 0 2px"><b>Shen Cangyuan</b></div>${cg}${benefits}
   ${syn}${cang?`<div class="sm" style="margin-top:4px">The resonance cannot force either to stay, make anyone faithful, reveal thoughts or secrets, cure her corruption, or stop either from leaving.</div>`:''}${btn}`;
}
function curseHtml(){
  const h = G.heat||0, L = attuneLv(), cos = G.party.filter(id => id!=='xiyu');
  const done = G.bondDay.quiet === G.day;
  const btns = cos.map(id => `<button ${quietTimeReady(id)?'':'disabled'} onclick="act(()=>doQuietTime('${id}'))">🍵 ${first(id)}</button>`).join('');
  return `<h4>The Curse · Moon-Heat</h4><div class="sm">🔥 ${heatLabel(h)} (${Math.round(h)}/100)${h>40?' · magic dulled '+Math.round((1-heatMult(h))*100)+'%':''}. Casting builds heat; resting at the inn cools 40.</div>${bar(h,100,'e')}
   <div class="sm">🌙 Attunement ${L}/${ATTUNE_MAX}: +${2*L}% MAG, +${3*L}% MP, −${5*L}% heat gain${G.afterglow>0?' · ✨ Settled ('+G.afterglow+' battles)':''}. It grows as her bonds with her companions deepen.</div>${bar(L,ATTUNE_MAX,'bond')}
   <div class="sm" style="margin:4px 0">${cos.length ? (done ? 'She has spent quiet time with someone today. It can be repeated after the next day passes.' : 'Once a day Xiyu can spend quiet time with a companion: her heat settles by 30 and they grow closer.') : 'Quiet time with a companion opens once someone travels with her.'}</div>${btns}`;
}
function rSheet(id){
  const c = CHARACTERS[id], rec = isRecruited(id);
  if(!profileKnown(id)) return `<div class="panel"><h3>???</h3><div class="sm">Not met yet.</div><div style="margin-top:6px">${gateLine(id)}</div></div>`;
  const skills = skillsOf(id).map(s => `<div class="sk ${s.ok?'':'lk'}"><span class="si">${s.icon}</span><div class="fl"><b>${s.n}</b> ${s.sig?'<em class="tag">cast sheet</em>':''}<div class="sm">${s.desc}</div></div><div class="mp">${s.mp?s.mp+' MP':''}<div class="gate ${s.ok?'open':'shut'}">${s.ok?'✔ open':'🔒 '+s.why}</div></div></div>`).join('');
  if(!rec) return `<div class="panel"><div class="sh"><img src="${portrait(id)}"><div><h3>${c.icon} ${c.n} <span class="sm">${c.zh}</span></h3><div>${c.title}</div><div class="sm">${c.cls}</div><div class="sm">${c.role}</div></div></div>
    <div class="sm" style="margin:8px 0">${c.identity}</div><div>${gateLine(id)}</div><h4>Skills &amp; level gates</h4>${skills}</div>`;
  const u = U(id), st = statsOf(id), bl = bondLevel(id), nextB = BOND_LEVELS[bl+1], inAct = G.active.includes(id);
  const stats = STATS.map(s => `<div class="st"><span>${STAT_NAME[s]}</span>${bar(st[s],STAT_SCALE[s],s)}<b>${st[s]}</b></div>`).join('');
  return `<div class="panel sheet"><div class="sh"><img src="${portrait(id)}"><div><h3>${c.icon} ${c.n} <span class="sm">${c.zh}</span></h3><div>${c.title}</div><div class="sm">${c.cls}</div><div class="sm">${c.role}</div>
    <div class="sm">Lv ${u.lv}</div>${bar(u.xp,xpToNext(u.lv,id),'xp')}<div class="sm">XP ${u.xp}/${xpToNext(u.lv,id)}</div></div></div>
   <div class="sm" style="margin:6px 0">${c.identity}</div><div class="sm" style="font-style:italic;color:var(--gold)">“${c.quote}”</div>
   ${c.magicRes ? `<div class="sm" style="margin-top:6px">🛡️ ${c.magicRes}</div>` : ''}
   <div class="sm" style="margin-top:6px">${gateLine(id)} · Elements: ${c.elements}</div>
   ${id!=='xiyu'?`<div class="sm" style="margin-top:6px">💞 Bond with Xiyu: ${bl}/5 ${nextB?`(${u.bp}/${nextB})`:'(max)'} · +${bl*2}% stats</div>${bar(u.bp,nextB||u.bp||1,'bond')}`
     :`<div class="sm" style="margin-top:6px">💞 Party bond: ${bl}/5 (average companion bond)</div>`}
   ${isAway(id)?`<div class="panel bad"><b>⚓ Staying behind</b><div class="sm">${G.away[id]}</div>${id==='yaxing'&&yxResting()?`<div class="sm" style="margin-top:4px">He needs a day's rest before he can travel (a game day: it passes with the next chapter, or now).</div><button class="pri" onclick="act(()=>yxRest())">🛏️ Let him rest a day</button>`:''}</div>`:id==='xiyu'?'<div class="sm">Xiyu always leads the party.</div>':`<button ${inAct&&partyLocked(id)?'disabled':''} onclick="toggleActive('${id}');render()">${inAct?'Remove from active party':'Add to active party'}</button>${inAct&&partyLocked(id)?`<div class="sm">🔒 ${lockReason(id)}</div>`:''}`}
   ${id==='xiyu'?curseHtml()+bondsHtml():''}${(id==='yaxing'||id==='qiumin') && typeof yqHtml==='function' ? yqHtml() : ''}
   <h4>Condition</h4><div class="sm">❤️ HP ${curHp(id)}/${st.hp} · 🔷 MP ${curMp(id)}/${st.mp}</div>${bar(curHp(id),st.hp,'hp')}${bar(curMp(id),st.mp,'mpb')}
   <h4>Stats</h4><div class="stg">${stats}</div>${equipHtml(id)}${id==='yanwatcher' && typeof ledgerHtml==='function' ? ledgerHtml() : ''}
   <h4>Skills &amp; level gates</h4>${skills}</div>`;
}

/* ---------------- GATES (party join gates + chapter level gates + skill gates) ---------------- */
function rGates(){
  const joinRows = ROSTER.map(id => { const j = JOIN_CH[id], g = j!==undefined ? chapterGate(j) : null;
    return `<tr><td><b>${first(id)}</b><div class="sm">${CHARACTERS[id].title}</div></td><td>${j===undefined?'—':chShort(j)}</td><td>${INTRO_CH[id]!==undefined?'Ch.'+INTRO_CH[id]:'—'}</td>
      <td>${g?'Avg Lv '+g.lv:j===undefined?'':'none'}</td><td>${isRecruited(id)?'<span class="gate open">✔ joined</span>':j===undefined?'<span class="gate shut">'+(CHARACTERS[id].vol2?'Volume 2 · TBD':'not written')+'</span>':G.ch>=j?'ready':'<span class="gate shut">locked</span>'}</td></tr>`; }).join('');
  const chRows = GATE_CHAPTERS.map(n => { const g = chapterGate(n), why = chapterLevelLock(n);
    const joins = recruitsAtChapter(n).filter(id=>id!=='xiyu').map(first), extra = n===13?'battle':n===20?'milestone':n===39?'Volume 1 finale':'';
    return `<tr><td><b>${chShort(n)}</b><div class="sm">${CHAPTERS[n-1]?CHAPTERS[n-1].title:'not scripted yet'}</div></td><td>Avg Lv ${g.lv}</td><td>${[joins.length?'joins: '+joins.join(', '):'',extra].filter(Boolean).join(' · ')}</td><td>${n<=G.ch?'<span class="gate open">✔ done</span>':why?'<span class="gate shut">'+why+'</span>':'<span class="gate open">open</span>'}</td></tr>`; }).join('');
  const btRows = CHAPTERS.filter(c => (c.battle || c.lead) && !c.removed).map(c => { const n = c.n, lv = battleLevel(n), why = chapterLevelLock(n);
    return `<tr><td><b>${chShort(n)}</b><div class="sm">${c.title}</div></td><td>Lv ${lv}</td><td>${(c.battle||[]).map(f => ENEMIES[f.key].icon+' '+ENEMIES[f.key].n).join(', ')}</td><td>${n<=G.ch?'<span class="gate open">✔ done</span>':why?'<span class="gate shut">'+why+'</span>':'<span class="gate open">open</span>'}</td></tr>`; }).join('');
  const skRows = ROSTER.map(id => `<tr><td><b>${first(id)}</b></td><td>${skillsOf(id).map(s => `${s.icon} ${s.n.replace(/ \(.*/,'')} <span class="gate ${s.ok?'open':'shut'}">${s.req.lvl?'Lv'+s.req.lvl:''}${s.req.flag?'+story':''}</span>`).join('<br>')}</td></tr>`).join('');
  return `<h2>Level gates</h2><div class="sm">Where each party member is gated, from the chapter breakdown. Details: docs/CHAPTER_GATES.md. Your party average is <b>Lv ${gateLv()}</b>.</div>
   <h4>Party members</h4><div class="panel"><table class="gtbl"><tr><th>Hero</th><th>Joins</th><th>Profile</th><th>Gate</th><th></th></tr>${joinRows}</table>
     <div class="sm" style="margin-top:6px">A new member arrives at (party average − 1). Muxue Yan does not join in Volume 1 (he stays at the Ice Temple); Ya'Xing stays behind after ch39.</div></div>
   <h4>Chapter level gates</h4><div class="panel"><table class="gtbl"><tr><th>Chapter</th><th>Needs</th><th>Why</th><th></th></tr>${chRows}</table>
     <div class="sm" style="margin-top:6px">Gated chapters stay locked until the average level of the party is reached. Wilds fights and training give the XP to catch up.</div></div>
   <h4>Battle chapters (fixed enemy levels)</h4><div class="panel"><div class="sm">Story enemies no longer follow your level. Each battle chapter has a fixed enemy level and needs your party average to reach it; out-levelling a boss makes it easier.</div><table class="gtbl"><tr><th>Chapter</th><th>Enemy level and gate</th><th>Enemies</th><th></th></tr>${btRows}</table></div>
   <h4>Skill gates</h4><div class="panel"><table class="gtbl">${skRows}</table></div>`;
}

/* ---------------- JOURNAL ---------------- */
let jOpenVol = {};   // which finished or future volumes are unfolded in the journal
function rJournal(){
  if(openCh!==null) return rChapter(openCh);
  const row = c => { const done = chapterDone(c.n), avail = chapterAvailable(c.n), next = c.n===G.ch+1, lock = next ? chapterLevelLock(c.n) : '';
    const joins = recruitsAtChapter(c.n).filter(id=>id!=='xiyu').map(first);
    return `<div class="card ${avail?'':'lock'} ${next?'cur':''}" onclick="${avail?`openChapter(${c.n})`:''}"><div class="fl"><b>${vnum(c.n)}. ${avail||next?c.title:'???'}</b>
      <div class="sm">${done?'✔ Complete':avail?'Available':lock?lock:'Locked'}${c.battle?' · ⚔️ battle':''}${c.pending?' · ⚠️ script pending':''}${joins.length?' · ★ '+joins.join(', ')+' joins':''}</div></div></div>`; };
  const groups = [];
  CHAPTERS.filter(c => !c.removed).forEach(c => { const v = volOf(c.n); let g = groups[groups.length-1]; if(!g || g.v !== v){ g = {v, list:[]}; groups.push(g); } g.list.push(c); });
  const rows = groups.map(g => {
    const allDone = g.list.every(c => chapterDone(c.n)), ahead = !allDone && g.list[0].n > G.ch+1, open = (!allDone && !ahead) || !!jOpenVol[g.v];
    const first = vnum(g.list[0].n), last = vnum(g.list[g.list.length-1].n), done = g.list.filter(c => chapterDone(c.n)).length;
    const head = `<div class="card jarc" onclick="jOpenVol[${g.v}]=!jOpenVol[${g.v}];render()"><div class="fl"><b>${allDone || ahead ? (open?'▾':'▸') : '📖'} ${ahead ? '🔒 ' : ''}Volume ${g.v} · ${(typeof VOL_NAMES!=='undefined' && VOL_NAMES[g.v]) || ''}</b><div class="sm">${g.list.length} chapters · ${allDone ? '✔ all complete' : ahead ? 'not reached yet' : done+'/'+g.list.length+' complete'}</div></div></div>`;
    return head + (open ? g.list.map(row).join('') : ''); }).join('');
  return `<h2>Chapter Journal</h2><div class="sm">Chapters unlock in order. Each gives story XP; some also need an average party level. Finished and future volumes fold away: tap one to open it.</div>${ritualPanel()}${rows}`;
}
function openChapter(n){ openCh = n; render(); if(!G.read[n] && !chapterDone(n)) openStory(n); }
function closeChapter(){ openCh = null; render(); }
const hasNextChapter = n => chapterDone(n) && n < CHAPTERS.length;
function goNextChapter(m){ if(S){ S = null; const e = storyEl(); e.classList.remove('on'); e.innerHTML = ''; } tab = 'journal'; openChapter(m); window.scrollTo(0,0); }
function nextChapterBtn(n){
  if(!hasNextChapter(n)) return '';
  let m = n+1; while(CHAPTERS[m-1] && CHAPTERS[m-1].removed) m++;
  if(chapterAvailable(m)) return `<button class="pri" onclick="goNextChapter(${m})">Next chapter ▶ ${m}. ${CHAPTERS[m-1].title}</button>`;
  const lock = chapterLevelLock(m);
  return lock ? `<div class="panel"><b>🔒 ${chName(m)}: ${CHAPTERS[m-1].title}</b><div class="sm">${lock}. Hunt in the Wilds or train to catch up.</div></div>` : '';
}
function rChapter(n){
  const c = chapterOf(n), d = CHAPTER_DESIGN[n], done = chapterDone(n);
  const li = a => a.map(x => `<div class="li">• ${x}</div>`).join('');
  let foot = '';
  if(c.battle){
    foot = `<div class="panel"><b>⚔️ Battle</b><div class="sm">${c.battle.map(f=>ENEMIES[f.key].icon+' '+ENEMIES[f.key].n).join(' · ')}</div>
      <div class="sm">Fighting: ${fighterIds(n).map(id=>CHARACTERS[id].icon+' '+first(id)).join(' · ')} (Lv ${fightersLv(n)} average)</div>
      <div class="sm">Enemy level: <b>Lv ${battleLevel(n)}</b> (fixed). ${fightersLv(n) >= battleLevel(n) ? 'Your fighters are '+(fightersLv(n)-battleLevel(n))+' level'+(fightersLv(n)-battleLevel(n)===1?'':'s')+' above it.' : 'Your fighters are below it: train in the Wilds first.'}</div>
      <button class="pri" onclick="chapterFight(${n})">${done?'Replay battle':'Begin battle'}</button></div>`;
  } else if(c.quest && !done){
    foot = `<div class="panel"><b>🔎 Investigation chapter</b><div class="sm">This chapter is completed by finishing the investigation: The Portrait Without a Face.</div>${G.ch>=58?`<button class="pri" onclick="showTab('bounties')">Open the investigation</button>`:'<div class="sm">Complete the previous chapter first.</div>'}</div>`;
  } else if(c.bounty && !done){
    foot = `<div class="panel"><b>📜 Bounty chapter</b><div class="sm">This chapter is completed by clearing the bounty and reporting back.</div>${bountyBoardOpen()?`<button class="pri" onclick="showTab('bounties')">Open the bounty board</button>`:'<div class="sm">The board opens after Volume 2, comic 014.</div>'}</div>`;
  } else if(!done) foot = `<button class="pri" onclick="finishChapter(${n})">Complete chapter (+${c.sxp} XP)</button>`;
  else if(n===78 && !relationshipOpen()) foot = `<div class="panel"><b>🌹 The finale splash</b><div class="sm">The relationship option opens after the Volume 2 splash.</div><button class="pri" onclick="openVolumeCover(78, [])">View the splash</button></div>`;
  return `<button onclick="closeChapter()">◀ Journal</button><h2>${chName(n)} · ${c.title}</h2>
   <div class="panel"><div class="sm">📍 ${d.loc}${volOf(n)===1?' · Book chapter '+d.book:''}</div><div style="margin:6px 0">${d.sum}</div>
    <button class="pri" onclick="openStory(${n})">📖 ${G.read[n]?'Read again':'Read story'}</button>
    <details><summary class="sm">Key events · introduced · opens</summary>${d.events.length?'<h4>Key events</h4>'+li(d.events):''}${d.intro.length?'<h4>Introduced</h4>'+li(d.intro):''}${d.unlocks.length?'<h4>Opens</h4>'+li(d.unlocks.map(x=>'✅ '+x)):''}
    <div class="sm" style="margin-top:6px">On the page: ${d.chars.map(id=>CHARACTERS[id] ? CHARACTERS[id].icon+' '+first(id) : (NPC_NAMES[id]||id)).join(' · ')}</div>${hooksHtml(n)}</details></div>${flashHtml()}${foot}${nextChapterBtn(n)}`;
}
function hooksHtml(n){
  const hs = HOOKS[n]||[]; if(!hs.length) return '';
  return `<h4>Story hooks <span class="sm">· ${hs.filter(h=>hook(h.id)).length}/${hs.length} fired</span></h4>`+hs.map(h=>`<div class="li">${hook(h.id)?'✔':'○'} <code>${h.id}</code> <span class="sm">${h.t==='state'?'(state)':'(event)'}${h.p?' · provisional':''}</span><div class="sm">${h.d}</div></div>`).join('');
}
function finishChapter(n){ const msgs = completeChapter(n); if(VOLUME_COVERS[n]){ openVolumeCover(n, msgs); return; } S = {n, mode:'result', msgs, units:[]}; drawStory(); }
function chapterFight(n){ origin='journal'; startBattle(battleSpecFor(n)); tab='battle'; render(); }

/* ---------------- WILDS ---------------- */
function rWilds(){
  const w = where(), here = ZONES.filter(zoneHere), away = simZones();
  const card = z => `<div class="card" style="cursor:default">${zoneThumb(z)}<div class="fl"><b>${z.n}</b><div class="sm">${z.desc+' · foes Lv ~'+Math.max(1,avgPartyLv()+z.off)}</div>
      <div><button onclick="wildFight('${z.id}')">Hunt</button>${z.boss?`<button onclick="wildFight('${z.id}',true)">${z.id==='trial'?'Trial Round '+((G.trial||0)+1):z.bossName?'Arena':'Boss'}</button>`:''}</div></div></div>`;
  const lockedCard = z => `<div class="card lock" style="cursor:default"><span class="big">${z.icon}</span><div class="fl"><b>???</b><div class="sm">${z.unlock===null?'🔒 Not scheduled yet':'🔒 Opens after chapter '+z.unlock}</div></div></div>`;
  const locked = ZONES.filter(z => !zoneOpen(z) && inRegion(zoneRegion(z)));
  const heroes = G.party.map(id => `<div class="sm">${CHARACTERS[id].icon} ${first(id)} — ❤️ ${curHp(id)}/${statsOf(id).hp} · 🔷 ${curMp(id)}/${statsOf(id).mp}</div>`).join('');
  const home = w === 'muxue' ? 'The Crimson Fairy' : w === 'icetemple' ? 'The Ice Temple' : 'The Wayside Inn';
  const restBtn = w === 'muxue' ? `<button onclick="act(()=>restAt('fairy'))">🛏️ Rest (free)</button>` : w === 'icetemple' ? `<button onclick="act(()=>restAt('temple'))">🛏️ Rest (free)</button>` : `<button onclick="showTab('inns')">🛏️ Find a room</button>`;
  const hint = !here.length ? `<div class="sm">No wild area is within reach from here. Conjured hunts are in the Simulation tab.</div>` : '';
  const sim = away.length ? `<div class="panel"><b>🔮 ${away.length} area${away.length===1?'':'s'} out of reach</b><div class="sm">The party is at ${WHERE_NAME[w]}. Those areas can be conjured in the Simulation tab for reduced rewards.</div><button onclick="showTab('training')">🎯 Open Simulation</button></div>` : '';
  return `<h2>The Wilds</h2><div class="sm">Gameplay hunting for XP, gold and herbs. These fights are not story events. 📍 ${whereLabel()}</div>${flashHtml()}
   <div class="panel"><b>${home}</b><div class="sm">${heroes}</div>${restBtn}<button onclick="openHerbModal('gather')" ${herbalReady()?'':'disabled'}>🌿 Gather herbs</button></div>${hint}${here.map(card).join('')}${locked.map(lockedCard).join('')}${sim}`;
}
/* Art slots with safe fallbacks: a missing file shows the emoji instead. assets/areas/<zone>.webp, assets/enemies/<key>.webp */
const artOrIcon = (src, icon, cls) => `<img class="${cls}" src="${src}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'big',textContent:'${icon}'}))">`;
const zoneThumb = z => artOrIcon('assets/areas/'+z.id+'.webp', z.icon, 'zthumb');
function wildFight(zid, boss){
  const z = ZONES.find(x => x.id===zid); if(!z || !zoneHere(z)) return;
  const trial = boss && z.id==='trial', rank = trial ? Math.min(12, G.trial||0) : 0;   // Trial Rounds: +1 foe level per round cleared, up to 12
  const lv = Math.max(1, avgPartyLv() + z.off + (boss?1:0) + rank);
  const foes = boss ? [].concat(z.boss).map(k => ({key:k, lv})) : Array.from({length:Math.max(1,Math.min(2+Math.floor(Math.random()*2), G.active.length+1))}, () => ({key:AR(z.pool), lv:Math.max(1, lv+Math.floor(Math.random()*3)-1)}));
  origin = 'wilds'; startBattle({foes, rewards:true, zone:boss ? null : zid, firstClear:boss && !trial && !G.bestiary[[].concat(z.boss)[0]],
    onWin: trial ? () => { G.trial = Math.min(12, (G.trial||0) + 1); const g = 20 + 8*G.trial; G.gold += g; save(); return ['⚔️ Trial Round '+G.trial+' complete (+'+g+'g). The next round will be harder.']; } : null}); tab='battle'; render();
}

/* ---------------- TEMPLE ---------------- */
let tempLv = 1, tempMap = false;
function rTemple(){
  if(tempMap && templeMapOpen()) return `<button onclick="tempMap=false;render()">◀ Temple</button><h2>Ice Temple Map</h2>${G.ch >= TEMPLE_MAP_LOWER_CH ? `<h3>Volume 4 · Lower level</h3><img class="pg" src="${TEMPLE_MAP_LOWER}" alt="Ice Temple lower level, Volume 4">` : ''}${G.ch >= TEMPLE_MAP_V4_CH ? `<h3>Volume 4 · Investigation map</h3><img class="pg" src="${TEMPLE_MAP_V4}" alt="Ice Temple investigation map, Volume 4"><h3>Volume 1 map</h3>` : ''}<img class="pg" src="${TEMPLE_MAP}" alt="Ice Temple map, Volume 1">`;
  const lvBtns = TEMPLE_LEVELS.map(l => `<button class="${tempLv===l.lv?'pri':''}" onclick="tempLv=${l.lv};render()">Level ${l.lv}</button>`).join('');
  const lv = TEMPLE_LEVELS.find(l => l.lv===tempLv), rooms = TEMPLE_ROOMS.filter(r => r.lv===tempLv);
  const found = TEMPLE_ROOMS.filter(roomFound).length;
  const rows = rooms.map(r => { const f = roomFound(r);
    return `<div class="card ${f?'':'lock'}" style="cursor:default"><span class="big">${f?TEMPLE_ICON[r.kind]:'❔'}</span><div class="fl"><b>${f?r.n:'???'}</b><div class="sm">${f?r.desc:(r.unlock===null?'Not scheduled yet':'Found after chapter '+r.unlock)}</div></div></div>`; }).join('');
  return `<h2>The Ice Temple</h2><div class="panel"><b>🛏️ Warded rooms</b><div class="sm">The party may rest here at no cost.</div><button onclick="act(()=>restAt('temple'))">Rest (free)</button></div><div class="sm">A temple of ice, memories and secrets, hidden within the Xuancang Mountains. ${found}/${TEMPLE_ROOMS.length} places found.</div>
   ${templeMapOpen()?`<button class="pri" onclick="tempMap=true;render()">🗺️ View the full map</button>`:`<div class="sm">🔒 The map is revealed when exploration begins (planned: chapter ${TEMPLE_MAP_CH}).</div>`}
   <div class="row" style="margin:8px 0">${lvBtns}</div><div class="sm"><b>${lv.n}</b> — ${lv.sub}</div>${rows}
   <div class="sm" style="margin-top:8px">The sealed central chamber is a separate lock from the magical entry barrier. Rooms are the map's labels only; their story use is added with the chapters.</div>`;
}

/* ---------------- CAST ---------------- */
let personOpen = null;
/* Cast pages: unlock by chapter; the Volume 2 page stays locked (no names shown) until Volume 2. */
const CAST_SHEETS = [
  {id:'main',    n:'Main Characters', sub:'Muxue Xiyu and Zhan Dongyue: expressions, wardrobe, palette', img:'assets/cast/main_characters.webp', ch:2},
  {id:'cover1', n:'Volume 1 Cover', sub:'The Long Awaited Love Is Not a Dream', img:'assets/volume1_cover.webp', ch:39},
  {id:'cover2', n:'Volume 2 · Beneath the Crimson Moon', sub:'Xiyu and Cangyuan: the end of Volume 2', img:'assets/events/relationship_cangyuan.webp', ch:78},
  {id:'season1', n:'Season 1 · Active Cast', sub:'Xiyu, Dongyue, Ya\'Xing, Xiao Tian and Muxue Yan', img:'assets/cast/season1.webp', ch:17},
  {id:'cover3', n:'Volume 3 Cover', sub:'The Roots of What Remains', img:'assets/volume3_cover.webp', ch:107},
  {id:'cast4', n:'Volume 4 Main Cast', sub:'Xiyu, Cangyuan, Dongyue and Xining: class, role and combat style', img:'assets/cast/volume4_main.webp', ch:117},
  {id:'cover4', n:'Volume 4 · The Ice Temple', sub:'Lost records, sealed passages, hidden truths and the people who remain', img:'assets/volume4_cover.webp', ch:141},
  {id:'cover5', n:'Volume 5 · The Truth Left Behind', sub:'The Door Below the World', img:'assets/volume5_cover.webp', ch:198},
  {id:'yankeeper', n:'Yan (晏) · Wayfinder', sub:'"Some roads must be kept open, even when no one remembers where they lead."', img:'assets/cast/yan_keeper.webp', ch:226},
  {id:'cover6', n:'Volume 6 · The Unknown World', sub:'Beyond the outer gate', img:'assets/volume6_cover.webp', ch:237},
  {id:'yxi', n:'Ya\'Xing Interlude', sub:'A skill, a chance, a new path', img:'assets/cast/yaxing_interlude.webp', ch:203},
  {id:'xci', n:'Xiyu & Cangyuan Interlude', sub:'The past had shaped them. It would not choose their future.', img:'assets/cast/xc_interlude.webp', ch:208},
  {id:'suliechen', n:'Su Liechen', sub:'Demon slayer and tracker: "Some truths should be captured, not destroyed."', img:'assets/cast/suliechen.webp', ch:133},
  {id:'yxsheet', n:'Ya\'Xing · New Outfit', sub:'"I\'ll keep going. This time, I\'m not alone."', img:'assets/cast/yaxing_sheet.webp', ch:140},
  {id:'zhilei', n:'Wangshu Zhilei', sub:'Resonance Adept: the Moon-Echo Bell and a journal that says Go to the Ice Temple', img:'assets/cast/zhilei_sheet.webp', ch:660},
  {id:'dxy', n:'Dongyue, Xining and Yunshu', sub:'After the birth: a family beneath the Yilong blossoms', img:'assets/events/dongyue_xining_yunshu.webp', ch:629},
  {id:'yqsplash', n:'Ya\'Xing and Qiumin', sub:'The night they chose, at the Ice Temple', img:'assets/events/yaxing_qiumin.webp', ch:664},
  {id:'party21', n:'Ice Temple Traveling Party (Volume 21+)', sub:'Investigation team: Xiyu, Cangyuan, Ya\'Xing, Qiumin, Xiao Tian, Xiao Yan, Hoko, Zhilei and Yun Long (expedition guide)', img:'assets/cast/ice_temple_party_v21.webp', ch:660},
  {id:'splash2', n:'Title Art · The Crimson Moon\'s Enchantress', sub:'The game\'s title screen: the cast beneath the crimson moon', img:'assets/splash.webp', ch:0},
  {id:'splash1', n:'Original Title Art', sub:'The first title screen', img:'assets/cast/splash_original.webp', ch:0},
  {id:'inherit', n:'Xiyu\'s Muxue Inheritance', sub:'Feiyue Jian, the Muxue Inheritance Codex and the letter from her forefathers', img:'assets/cast/xiyu_inheritance_sheet.webp', ch:651},
  {id:'outfitalt18', n:'Alternative Outfit Reference (Volume 18)', sub:'Travel / investigation attire, alternative set: the main cast', img:'assets/cast/outfit_alt_v18.webp', ch:586},
  {id:'outfit15', n:'Main Cast Outfit Reference (Volume 15+)', sub:'Standard travelling attire: Xiyu, Cangyuan, Dongyue, Qiumin, Ya\'Xing, Xiao Tian, Xiao Yan, Hoko and Liechen', img:'assets/cast/outfit_main_v15.webp', ch:543},
  {id:'vol2',    n:'Volume 2 Cast', sub:'Shen Cangyuan and Lu Xining', img:'assets/cast/volume2.webp', ch:53},   // unlocks when Xining joins (V2 comic 014)
];
function rCast(){
  if(personOpen){ const p = PEOPLE.find(x => x.id===personOpen);
    return `<button onclick="personOpen=null;render()">◀ Cast</button><h2>${p.n} <span class="sm">${p.zh||''}</span></h2><img class="pg" src="assets/cast/people/${p.id}.webp" alt="${p.n}"><div class="sm">${p.role} · first appears in chapter ${p.intro}</div>`; }
  const open = x => x.ch!==null && G.ch >= x.ch;
  if(castOpen){ const x = CAST_SHEETS.find(y => y.id===castOpen); if(x && open(x)) return `<button onclick="castOpen=null;render()">◀ Cast</button><h2>${x.n}</h2><img class="pg" src="${x.img}" alt="${x.n}">`; castOpen = null; }
  const sheets = CAST_SHEETS.map(x => open(x) ? `<div class="card" onclick="castOpen='${x.id}';render()"><div class="fl"><b>${x.n}</b><div class="sm">${x.sub}</div></div><span class="sm">View</span></div>`
     : `<div class="card lock"><div class="fl"><b>${x.n}</b><div class="sm">🔒 Unlocks at ${chName(x.ch).toLowerCase()}</div></div></div>`).join('');
  const people = PEOPLE.map(p => { const k = personKnown(p);
    return `<div class="rc ${k?'':'lock'}" ${k?`onclick="personOpen='${p.id}';render()"`:''}><img src="assets/cast/people/${p.id}.webp"><div><b>${k?p.n:'???'}</b><div class="sm">${k?p.role:p.intro>=99?'Not in Season 1 yet':'Appears ch.'+p.intro}</div></div></div>`; }).join('');
  return `<h2>Cast</h2><div class="sm">Character profile sheets and portraits. Each unlocks as the story introduces them.</div>${sheets}<h4>People</h4><div class="rcs">${people}</div>`;
}

/* ---------------- TRAINING ---------------- */
const PRESETS = [
  ['Frost Wolves ×3',[{key:'frost_wolf'},{key:'frost_wolf'},{key:'frost_wolf'}]],
  ['Spirits (magical)',[{key:'moon_wisp'},{key:'ice_sprite'},{key:'imp'}]],
  ['Ward Sentinels ×2',[{key:'ward_sentinel'},{key:'ward_sentinel'}]],
  ['Ice Golem',[{key:'ice_golem'}]],
  ['BOSS: The Afflicting Imp',[{key:'afflicting_imp'}]],
  ['BOSS: Frost Warden',[{key:'frost_warden'},{key:'ice_sprite'}]],
  ['V7 CONFRONTATION (prototype): Xiao Tian leads',[{key:'hired_fighter'}], 'v7'],
];
function rTraining(){
  const opts = PRESETS.map((p,i) => `<option value="${i}" ${i===trSel?'selected':''}>${p[0]}</option>`).join('');
  return `<h2>Simulation</h2>${typeof simPanel==='function'?simPanel():''}<h3>Training Room</h3><div class="sm">Sandbox to test skills and gates. No rewards or losses.</div>
   <div class="panel"><label class="sm">Enemy group</label><select onchange="trSel=+this.value">${opts}</select>
   <label class="sm">Enemy level: <b id="trv">${trLv}</b></label><input type="range" min="1" max="40" value="${trLv}" oninput="trLv=+this.value;$('trv').textContent=this.value">
   <div class="sm">Party: ${G.active.map(id=>CHARACTERS[id].icon+' '+first(id)+' Lv'+U(id).lv).join(' · ')}</div>
   <button class="pri" onclick="trainFight()">Start training battle</button></div>`;
}
function trainFight(){ origin='training'; if(PRESETS[trSel][2]==='v7'){ startBattle(v7ConfrontationSpec(trLv)); tab='battle'; render(); return; } startBattle({foes:PRESETS[trSel][1].map(f=>({key:f.key,lv:trLv})), rewards:false}); tab='battle'; render(); }

/* ---------------- BATTLE ---------------- */
const CHIP = {fate:'🧵',quell:'📿',burn:'🔥',slow:'🐌',bind:'⛓️',charm:'💫',silence:'🤐',shield:'🛡️',regen:'💚',crit:'👁️',oath:'🔁'};
function chips(u){
  let h = Object.keys(u.st).map(k=>`<i title="${k}">${CHIP[k]||k}</i>`).join('');
  u.bf.forEach(b => { h += `<i class="${b.m>=1?'up':'dn'}">${b.stat.toUpperCase()}${b.m>=1?'↑':'↓'}</i>`; });
  if(u.state) h += '<i>🩸</i>';
  if(u.guard) h += '<i>🛡</i>';
  return h;
}
function rBattle(){
  if(!B) return '<div class="sm">No battle in progress.</div>';
  const tgtMode = B.ui.mode==='target', cand = tgtMode ? B.ui.cands.map(u=>u.uid) : [];
  const foes = B.foes.map(f => `<div class="unit foe ${f.dead?'dead':''} ${cand.includes(f.uid)?'tg':''}" ${cand.includes(f.uid)?`onclick="pickTarget('${f.uid}')"`:''}><div class="ic">${artOrIcon('assets/enemies/'+f.key+'.webp', f.icon, 'ethumb')}</div><b>${f.name}</b>${bar(f.hp,f.mhp,'e')}<div class="sm">${f.hp}/${f.mhp}${f.known?' · DEF '+f.def:''}</div><div class="ch">${chips(f)}</div>${f.st.fate && f.fateText && !f.dead ? `<div class="sm">🧵 ${f.fateText}</div>` : ''}</div>`).join('');
  const allies = B.allies.map(a => `<div class="unit ally ${a.dead?'dead':''} ${B.cur===a&&!B.over?'cur':''} ${cand.includes(a.uid)?'tg':''}" ${cand.includes(a.uid)?`onclick="pickTarget('${a.uid}')"`:''}><img src="${a.img}"><div><b>${first(a.id)}</b>${bar(a.hp,a.mhp,'hp')}<div class="sm">${a.hp}/${a.mhp} · MP ${a.mp}</div>${a.id==='xiyu'?`<div class="sm">🔥 ${heatLabel(a.heat)} ${Math.round(a.heat||0)}${a.glow?' · ✨':''}</div>`:''}<div class="ch">${chips(a)}</div></div></div>`).join('');
  const log = B.log.slice(-9).map(l => `<div class="lg ${l.cls}">${l.t}</div>`).join('');
  let act = '';
  if(B.over==='win'){
    const r = B.rewards;
    act = `<div class="panel good"><b>Victory!</b><div>XP +${r.xp} · Gold +${r.gold}${r.real?'':' (sandbox: not awarded)'}</div>${r.drops.length?`<div>Loot: ${r.drops.map(d=>ITEMS[d.id].icon+' '+ITEMS[d.id].n+' ×'+d.qty).join(', ')}</div>`:''}${r.msgs.map(m=>`<div class="sm">${m}</div>`).join('')}</div><button class="pri" onclick="battleDone()">Continue</button>`;
  } else if(B.over==='lose'){
    act = `<div class="panel bad"><b>Defeat…</b></div><button class="pri" onclick="battleDone()">Retreat</button>`;
  } else if(B.cur && B.cur.ally){
    const u = B.cur, m = B.ui.mode;
    if(m==='menu') act = `<div class="sm">${first(u.id)}'s turn</div><div class="row"><button class="pri" onclick="doAttack()">Attack</button><button onclick="B.ui={mode:'skills'};render()">Skills</button><button onclick="B.ui={mode:'items'};render()">Items</button><button onclick="playerAct('guard')">Guard</button></div>`;
    else if(m==='items') act = (battleItems().map(i=>`<button class="skb" onclick="pickItem('${i.id}')">${i.icon} ${i.n} <small>×${i.qty||'∞'} ${i.text}</small></button>`).join('') || '<div class="sm">No consumables.</div>') + `<button onclick="B.ui={mode:'menu'};render()">◀ Back</button>`;
    else if(m==='skills') act = skillList(u).map(s=>`<button class="skb" ${s.usable?'':'disabled'} onclick="pickSkill('${s.id}')">${s.icon} ${s.n} <small>${s.cost?s.cost+'MP':''} ${s.note}</small></button>`).join('') + `<button onclick="B.ui={mode:'menu'};render()">◀ Back</button>`;
    else act = `<div class="sm">Choose a target</div><button onclick="B.ui={mode:'menu'};render()">◀ Cancel</button>`;
  }
  if(typeof autoSchedule === 'function') autoSchedule();
  if(typeof chainSchedule === 'function') chainSchedule();
  const chainBtn = typeof chainButton === 'function' ? chainButton() : '';
  const auto = (typeof autoButton === 'function' && (!B.over || chainBtn)) ? `<div class="row" style="margin:4px 0">${B.over ? '' : autoButton()}${chainBtn}${autoOn() && !B.over ? '<span class="sm"> The party acts by itself; tap to take over.</span>' : ''}${B.over==='win' && chainBtn && chainOn() ? '<span class="sm"> Next hunt starts in a moment; tap to stop.</span>' : ''}</div>` : '';
  return `<div class="foes">${foes}</div><div class="log">${log}</div><div class="allies">${allies}</div>${auto}<div class="acts">${autoOn() && !B.over ? '' : act}</div>`;
}
function doAttack(){ B.ui={mode:'target',kind:'attack',sid:null,cands:alive(B.foes)}; render(); }
function pickSkill(sid){
  const s = skillList(B.cur).find(x => x.id===sid); if(!s||!s.usable) return;
  if(['foe','ally','allyDown'].includes(s.tgt)){ B.ui={mode:'target',kind:'skill',sid,cands:targetsFor(s)}; render(); }
  else { playerAct('skill', sid, null); }
}
function pickItem(k){ B.ui={mode:'target',kind:'item',sid:k,cands:alive(B.allies).concat(k==='cleansing_salt' ? alive(B.foes).filter(f => f.st.layer) : [])}; render(); }
function pickTarget(uid){ const u = B.ui; playerAct(u.kind, u.sid, uid); }
function battleDone(){
  if(B && B.spec.rewards && typeof afterBattleBackup==='function') setTimeout(afterBattleBackup, 0);
  if(B && B.spec.skirm && B.over !== 'win' && typeof skirmLost === 'function') skirmLost();
  const won = B && B.over==='win', ch = B && B.spec.chapter, msgs = B && B.rewards ? B.rewards.msgs : [];
  B = null; tab = origin; render();
  if(won && ch){ const d = CHAPTER_DESIGN[ch]; S = {n:ch, mode:'result', msgs, units:[]}; drawStory(); }
}
// every battle action re-renders
const _pa = playerAct; playerAct = function(k,s,t){ _pa(k,s,t); render(); };

/* ---------------- ITEMS / BESTIARY ---------------- */
function rInventory(){
  const ids = Object.keys(G.inv).filter(k => G.inv[k] > 0);
  if(!G.party.includes(itemHero)) itemHero = 'xiyu';
  const pick = `<div class="sm" style="margin:6px 0">Use on:</div><div class="row">${G.party.map(id=>`<button class="${itemHero===id?'pri':''}" onclick="itemHero='${id}';render()">${first(id)} ${curHp(id)}/${statsOf(id).hp}</button>`).join('')}</div>`;
  const rows = ids.length ? ids.map(k => { const i = ITEMS[k], us = USE[k];
    return `<div class="card" style="cursor:default"><span class="big">${i.img?`<img src="${i.img}" alt="" style="width:44px;height:auto;vertical-align:middle">`:i.icon}</span><div class="fl"><b>${i.n} ×${G.inv[k]}</b><div class="sm">${i.type}${us?' · '+useText(us):''}</div>${i.desc?`<div class="sm">${i.desc}</div>`:''}</div>${us?`<button onclick="act(()=>{useConsumable(itemHero,'${k}');return 'Used '+ITEMS['${k}'].n+' on '+CHARACTERS[itemHero].n.split(' ')[0]})">Use</button>`:''}${typeof sellBtn==='function'?sellBtn(k):''}</div>`; }).join('') : '<div class="sm">Nothing yet. Hunt in the Wilds for herbs and petals.</div>';
  const brews = RECIPES.map(r => `<div class="ev"><div><b>${ITEMS[r.out].icon} ${ITEMS[r.out].n}</b><div class="sm">${r.label}</div></div><button onclick="act(()=>brew('${r.out}'))">Brew</button></div>`).join('');
  const shop = !shopOpen() ? '<div class="sm">The Ice Temple has no shop of its own; see its traders in the Bases tab.</div>' : Object.keys(SHOP).map(k => `<div class="ev"><div><b>${ITEMS[k].icon} ${ITEMS[k].n}</b><div class="sm">${useText(USE[k])}</div></div><button ${G.gold>=shopPrice(k)?'':'disabled'} onclick="act(()=>buyItem('${k}')?'Bought '+ITEMS['${k}'].n:'Not enough gold')">${shopPrice(k)}g</button></div>`).join('');
  return `<h2>Items</h2>${flashHtml()}<div class="sm">Gold: ${G.gold}</div>${typeof tokenPanel==='function'?tokenPanel():''}${pick}${rows}<h4>Brew</h4>${brews}<h4>${shopTitle()}</h4>${shop}${smithsHtml()}`;
}
let bestFilter = 'all';
function bestZoneOf(k){ return ZONES.find(z => z.pool.includes(k) || [].concat(z.boss||[]).includes(k)); }
function bestNetTargets(k){ return (typeof INVESTIGATIONS !== 'undefined' ? INVESTIGATIONS.filter(i => i.keys.includes(k)) : []); }
function bestEntry(k){
  const e = ENEMIES[k], n = G.bestiary[k], z = bestZoneOf(k), net = bestNetTargets(k);
  if(!n) return `<div class="card lock"><span class="big">❔</span><div class="fl"><b>???</b><div class="sm">Undiscovered${z && zoneOpen(z) ? ' · rumoured in '+z.icon+' '+z.n : ''}</div></div></div>`;
  const tr = (e.traits||[]).map(t => ({magic:'🔮 magic', layered:'🛡️ layered'}[t] || t)).join(' · ');
  const drops = (e.drops||[]).map(d => n >= 3 ? (ITEMS[d.id] ? ITEMS[d.id].icon+' '+ITEMS[d.id].n : d.id)+' ('+Math.round(d.chance*100)+'%)' : (ITEMS[d.id] ? ITEMS[d.id].icon : '❔')).join(', ');
  return `<div class="card" style="cursor:default"><span class="big">${e.icon}</span><div class="fl"><b>${e.n}</b>
    <div class="sm">${e.boss?'boss · ':e.elite?'elite · ':''}HP ${e.hp} · ATK ${e.atk} · MAG ${e.mag} · DEF ${e.def} · SPD ${e.spd} · defeated ${n}</div>
    ${tr ? `<div class="sm">${tr}</div>` : ''}<div class="sm">${e.desc||''}</div>
    ${drops ? `<div class="sm">🎁 Drops: ${drops}${n<3?' (defeat it 3 times to learn the rates)':''}</div>` : ''}
    ${z && zoneOpen(z) ? `<div class="sm">📍 Found: ${z.icon} ${z.n}</div>` : ''}
    ${net.filter(invOpen).length ? `<div class="sm">📡 Carries leads for: ${net.filter(invOpen).map(i => i.icon+' '+i.n).join(', ')}</div>` : ''}</div></div>`;
}
function rBestiary(){
  const keys = Object.keys(ENEMIES), found = keys.filter(k => G.bestiary[k]).length;
  const filt = [['all','All'],['found','Discovered'],['net','📡 Network targets']];
  let list = keys;
  if(bestFilter === 'found') list = keys.filter(k => G.bestiary[k]);
  if(bestFilter === 'net') list = keys.filter(k => bestNetTargets(k).some(invOpen));
  const groups = {}; list.forEach(k => { const z = bestZoneOf(k), g = z ? (zoneOpen(z) || G.bestiary[k] ? z.icon+' '+z.n : '🔒 Unknown regions') : '📖 Story and special foes'; (groups[g] = groups[g] || []).push(k); });
  return `<h2>Bestiary</h2><div class="sm">${found} / ${keys.length} discovered</div>
    <div class="row" style="margin:6px 0">${filt.map(([k,l]) => `<button class="${bestFilter===k?'pri':''}" onclick="bestFilter='${k}';render()">${l}</button>`).join('')}</div>`+
    Object.keys(groups).map(g => `<h4>${g}</h4>`+groups[g].map(bestEntry).join('')).join('') || '<div class="sm">Nothing here yet.</div>';
}

/* ---------------- DEV ---------------- */
function rDev(){
  return `<h2>Dev tools</h2>${devExportPanel()}<div class="panel"><div class="sm">Jump the save to a story point (recruits, flags, levels):</div>
   <input id="devch" type="number" min="0" max="${LAST_CHAPTER}" value="${G.ch}"><button onclick="devSetChapter(+$('devch').value);toast('Story set');render()">Set chapter</button></div>
   <div class="panel"><div class="row"><button onclick="gainXp(500);save();render()">+500 XP (all)</button><button onclick="gainXp(5000);save();render()">+5000 XP</button>
   <button onclick="G.party.forEach(i=>addBond(i,60));save();render()">+60 bond</button><button onclick="G.gold+=500;save();render()">+500 gold</button>
   <button onclick="restoreParty();save();render()">Restore HP/MP</button><button onclick="templeReveal(true);render()">Reveal temple (all rooms + map)</button><button onclick="toast(Object.keys(G.hooks).length+' hooks fired')">Hooks fired</button><button onclick="G.heat=80;save();render()">Heat 80</button><button onclick="G.flags.xiyu_chooses_cangyuan=true;save();toast('Dual cultivation opened (Xiyu chooses)');render()">Open dual cultivation</button><button onclick="G.day++;save();render()">+1 day</button><button onclick="G.flags.beta_yunlong=true;recruit('yunlong');save();toast('Yun Long (Volume 12 beta guest) is in the party');render()">Beta: add Yun Long</button><button onclick="recruit('yunhe');save();toast('Yun He added for testing');render()">Test: add Yun He</button><button onclick="ROSTER.forEach(i=>{const lv=joinLevel(i); if(recruit(i)) U(i).lv=Math.max(U(i).lv,lv)});save();render()">Recruit everyone (incl. Yan)</button></div></div>
   <div class="panel"><button onclick="if(confirm('Erase save?')){localStorage.removeItem(CFG.SAVE_KEY);location.reload()}">Erase save</button></div>`;
}

/* ---------------- BOOT ---------------- */
function enter(newGame){
  if(newGame && localStorage.getItem(CFG.SAVE_KEY) && !confirm('Start a new journey? Your saved journey will be overwritten.')) return;
  if(newGame || !load()){ G = newState(); save(); }
  $('landing').style.display='none'; $('app').style.display='flex'; render();
}
window.addEventListener('load', () => {
  if(localStorage.getItem(CFG.SAVE_KEY)){
    $('contbtn').style.display = ''; $('contnote').style.display = '';
    $('newbtn').className = 'btn-continue';
  }
  const L = $('landing');   // drifting petals
  for(let i=0;i<22;i++){ const p = document.createElement('span'); p.className='petal';
    p.style.left = Math.random()*100+'%'; p.style.animationDuration = (7+Math.random()*7)+'s'; p.style.animationDelay = (-Math.random()*12)+'s';
    p.style.transform = 'scale('+(.6+Math.random()*.9)+')'; L.appendChild(p); }
});

/* Difficulty: foes scale with party size and this setting (no party cap). */
function diffHtml(){ const cur = G.diff || 'normal';
  return `<div class="panel"><div class="sm">Difficulty (enemies also grow with party size): ${Object.keys(DIFFS).map(k => `<button class="${k===cur?'pri':''}" onclick="G.diff='${k}';save();render()">${DIFFS[k].n}</button>`).join(' ')}</div></div>`; }
