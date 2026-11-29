/* =====================================================================
   ALLIES (off-party): Su Yuan, Shangguan Yuelan, Zhan Donglin
   Connected, not travelling. Each can be asked for help ONCE PER STORY DAY from the 🤝 Allies tab.
     Su Yuan (from the end of Volume 30, chapter 952): "Demon Hunter's seal": the next battle starts with his binding seal on every foe (1 turn; bosses may resist) and +10% DEF for the party for 3 turns.
     Zhan Donglin (from Volume 15, chapter 508): "Escort": the next battle starts with a barrier on every ally (15% of their HP, 4 turns).
     Shangguan Yuelan (from the end of Volume 27, chapter 870): "Trade favour": her household's merchants pay a purse of gold at once.
   The armed help is used by the next battle (any battle) and then spent. State: G.allies = {id:{day, armed}}. First-pass numbers, edit freely.
   ===================================================================== */
const ALLIES = [
  {id:'suyuan', n:'Su Yuan', zh:'苏渊', icon:'🗡️', pos:'The Returning Demon Hunter', open:952, act:'Call for his seal', kind:'battle',
   note:'A formidable force of the Su family. Not in the party; he can be asked for powerful assistance, combat support and special interventions.',
   eff:'The next battle starts with his binding seal on every foe (1 turn) and +10% DEF for the party for 3 turns.'},
  {id:'donglin', n:'Zhan Donglin', zh:'', icon:'🛡️', pos:'Yilong base caretaker', open:508, act:'Ask for an escort', kind:'battle',
   note:'Dongyue\'s younger brother and a trained trade escort, who keeps the Yilong base and sometimes takes a mission.',
   eff:'The next battle starts with a barrier on every ally (15% of their HP, 4 turns).'},
  {id:'yuelan', n:'Shangguan Yuelan', zh:'', icon:'🌙', pos:'Head of the Shangguan household', open:870, act:'Ask for a trade favour', kind:'gold',
   note:'A permanent ally who stays in Jingyao Guó; her household\'s merchants and records reach far.',
   eff:'Her merchants send a purse of gold at once.'},
];
const allyById = id => ALLIES.find(a => a.id === id);
const allyOpen = a => !!G && G.ch >= a.open;
const alliesOpen = () => !!G && ALLIES.some(allyOpen);
const allyState = id => ((G.allies = G.allies || {})[id] = G.allies[id] || {day:-1, armed:false});
const allyReady = id => allyState(id).day !== G.day;
function allyCall(id){
  const a = allyById(id); if(!a || !allyOpen(a)) return ['They are not yet part of the story.'];
  const st = allyState(id);
  if(!allyReady(id)) return [a.n+' has already helped today. Ask again after the next day passes.'];
  st.day = G.day;
  if(a.kind === 'gold'){ const g = 60 + Math.round(avgPartyLv()*2); G.gold += g; save(); return ['🌙 Yuelan\'s merchants send word and a purse: +'+g+'g.']; }
  st.armed = true; save(); return [a.icon+' '+a.n+' will lend his help in the next battle.'];
}
/* called from battle.js startBattle */
function allyAidStart(){
  if(!G || !G.allies) return;
  if(G.allies.suyuan && G.allies.suyuan.armed){
    G.allies.suyuan.armed = false;
    B.foes.forEach(f => applyFx(B.allies[0], f, {k:'bind', d:1}));
    B.allies.forEach(a => applyFx(a, a, {k:'buff', stat:'def', m:1.10, d:3}));
    blog('🗡️ Su Yuan\'s binding seal falls on the foes, and the party stands a little firmer.','good');
  }
  if(G.allies.donglin && G.allies.donglin.armed){
    G.allies.donglin.armed = false;
    B.allies.forEach(a => applyFx(a, a, {k:'shield', v:.15, d:4}));
    blog('🛡️ Donglin\'s escort screens the party with a barrier.','good');
  }
}
function rAllies(){
  const rows = ALLIES.map(a => { if(!allyOpen(a)) return '';
    const st = allyState(a.id), ready = allyReady(a.id);
    return `<div class="card" style="cursor:default"><span class="big">${a.icon}</span><div class="fl"><b>${a.n}${a.zh ? ' '+a.zh : ''}</b> <span class="sm">${a.pos}</span><div class="sm">${a.note}</div><div class="sm"><i>${a.eff}</i></div>
      <div><button class="pri" ${ready?'':'disabled'} onclick="act(()=>allyCall('${a.id}'))">${a.act}</button> ${st.armed ? '<span class="sm">Ready for the next battle.</span>' : ready ? '' : '<span class="sm">Asked today.</span>'}</div></div></div>`; }).join('');
  return `<h2>🤝 Allies</h2>${flashHtml()}<div class="sm">People connected to Xiyu's party who do not travel with it. Each can be asked for help once per story day. They are not party members and never take a battle seat.</div>${rows || '<div class="sm">None yet.</div>'}`;
}
