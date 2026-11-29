/* =====================================================================
   THE CRIMSON MOON'S ENCHANTRESS — STORY READER (adapted from Tribute / Crimson Tide Story Mode)
   Full-screen reader over the comic pages. If a chapter's comic art has not been uploaded yet, the
   short-form script (scripts/script.js) is shown one scene at a time instead, so every chapter is playable.
   Art naming: assets/comics/ch01.webp, ch01_2.webp, ch01_3.webp ... (pages are discovered automatically).
   Controls: Back/Next, arrow keys / space, swipe, Esc.
   ===================================================================== */
let S = null;   // {n, i, mode:'read'|'result', units:[{art}|{scene}], msgs}
const storyEl = () => document.getElementById('story');
const pad2 = n => (n<10?'0':'')+n;
const PAGE_CACHE = {};

function probeImage(src){ return new Promise(res => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = src; }); }
async function comicPages(n){
  if(PAGE_CACHE[n]) return PAGE_CACHE[n];
  const pages = [];
  for(let i=1;i<=40;i++){
    const src = (n>=VOL30_START ? 'assets/comics/v30/ch'+pad2(vnum(n)) : n>=VOL29_START ? 'assets/comics/v29/ch'+pad2(vnum(n)) : n>=VOL28_START ? 'assets/comics/v28/ch'+pad2(vnum(n)) : n>=VOL27_START ? 'assets/comics/v27/ch'+pad2(vnum(n)) : n>=VOL26_START ? 'assets/comics/v26/ch'+pad2(vnum(n)) : n>=VOL25_START ? 'assets/comics/v25/ch'+pad2(vnum(n)) : n>=VOL24_START ? 'assets/comics/v24/ch'+pad2(vnum(n)) : n>=VOL23_START ? 'assets/comics/v23/ch'+pad2(vnum(n)) : n>=VOL22_START ? 'assets/comics/v22/ch'+pad2(vnum(n)) : n>=VOL21_START ? 'assets/comics/v21/ch'+pad2(vnum(n)) : n>=VOL20_START ? 'assets/comics/v20/ch'+pad2(vnum(n)) : n>=VOL19_START ? 'assets/comics/v19/ch'+pad2(vnum(n)) : n>=VOL18_START ? 'assets/comics/v18/ch'+pad2(vnum(n)) : n>=VOL17_START ? 'assets/comics/v17/ch'+pad2(vnum(n)) : n>=VOL16_START ? 'assets/comics/v16/ch'+pad2(vnum(n)) : n>=VOL15_START ? 'assets/comics/v15/ch'+pad2(vnum(n)) : n>=VOL14_START ? 'assets/comics/v14/ch'+pad2(vnum(n)) : n>=VOL13_START ? 'assets/comics/v13/ch'+pad2(vnum(n)) : n>=VOL12_START ? 'assets/comics/v12/ch'+pad2(vnum(n)) : n>=VOL11_START ? 'assets/comics/v11/ch'+pad2(vnum(n)) : n>=VOL10_START ? 'assets/comics/v10/ch'+pad2(vnum(n)) : n>=VOL9_START ? 'assets/comics/v9/ch'+pad2(vnum(n)) : n>=VOL8_START ? 'assets/comics/v8/ch'+pad2(vnum(n)) : n>=VOL7_START ? 'assets/comics/v7/ch'+pad2(vnum(n)) : n>=VOL6_START ? 'assets/comics/v6/ch'+pad2(vnum(n)) : n>=XC_START ? 'assets/comics/i2/ch'+pad2(vnum(n)) : n>=YX_START ? 'assets/comics/i1/ch'+pad2(vnum(n)) : n>=VOL5_START ? 'assets/comics/v5/ch'+pad2(vnum(n)) : n>=VOL4_START ? 'assets/comics/v4/ch'+pad2(vnum(n)) : n>=VOL3_START ? 'assets/comics/v3/ch'+pad2(vnum(n)) : n>=VOL2_START ? 'assets/comics/v2/ch'+pad2(vnum(n)) : 'assets/comics/ch'+pad2(n))+(i>1?'_'+i:'')+'.webp';
    if(!(await probeImage(src))) break;
    pages.push(src);
  }
  if(pages.length) PAGE_CACHE[n] = pages;   // only cache hits, so art uploaded later is picked up on reload
  return pages;
}
function storyUnits(n, pages){
  if(pages.length) return pages.map(src => ({art:src}));
  const sc = (typeof SCRIPT!=='undefined' && SCRIPT[n]) ? SCRIPT[n].scenes : [];
  return sc.map(s => ({scene:s}));
}

async function openStory(n){
  S = {n, i:0, mode:'read', units:[], loading:true}; drawStory();
  const pages = await comicPages(n);
  if(!S || S.n!==n) return;
  S.units = storyUnits(n, pages); S.loading = false; S.hasArt = pages.length>0; drawStory();
}
function closeStory(){ S = null; const e = storyEl(); e.classList.remove('on'); e.innerHTML = ''; render(); }
function storyGo(d){
  if(!S || S.mode!=='read' || S.loading) return;
  S.i = clamp(S.i + d, 0, S.units.length);
  if(S.i === S.units.length){ G.read[S.n] = true; save(); }
  drawStory();
}
/* Volume covers are shown when a volume is COMPLETED (not at the start). Key = the chapter that completes the volume. */
const VOLUME_COVERS = { 39:{ v:1, n:'Volume 1', img:'assets/volume1_cover.webp' }, 78:{ v:2, n:'Volume 2', img:'assets/events/relationship_cangyuan.webp' }, 107:{ v:3, n:'Volume 3', img:'assets/volume3_cover.webp' }, 141:{ v:4, n:'Volume 4', img:'assets/volume4_cover.webp' }, 198:{ v:5, n:'Volume 5', img:'assets/volume5_cover.webp' }, 237:{ v:6, n:'Volume 6', img:'assets/volume6_cover.webp' }, 267:{ v:7, n:'Volume 7', img:'assets/volume7_cover.webp' }, 301:{ v:8, n:'Volume 8', img:'assets/volume8_cover.webp' }, 330:{ v:9, n:'Volume 9', img:'assets/volume9_cover.webp' }, 352:{ v:10, n:'Volume 10', img:'assets/volume10_cover.webp' }, 384:{ v:11, n:'Volume 11', img:'assets/volume11_cover.webp' }, 424:{ v:12, n:'Volume 12', img:'assets/volume12_cover.webp' }, 452:{ v:13, n:'Volume 13', img:'assets/volume13_cover.webp' }, 507:{ v:14, n:'Volume 14', img:'assets/volume14_cover.webp' }, 543:{ v:15, n:'Volume 15', img:'assets/volume15_cover.webp' }, 573:{ v:16, n:'Volume 16', img:'assets/volume16_cover.webp' }, 585:{ v:17, n:'Volume 17', img:'assets/volume17_cover.webp' }, 597:{ v:18, n:'Volume 18', img:'assets/volume18_cover.webp' }, 623:{ v:19, n:'Volume 19', img:'assets/volume19_cover.webp' }, 650:{ v:20, n:'Volume 20', img:'assets/volume20_cover.webp' }, 629:{ v:2, n:'Family', img:'assets/events/dongyue_xining_yunshu.webp', kicker:'Zhan Yunshu is born', title:'Dongyue, Xining and Yunshu', btn:'View the family splash' }, 675:{ v:21, n:'Volume 21', img:'assets/volume21_cover.webp' }, 700:{ v:22, n:'Volume 22', img:'assets/volume22_cover.webp' }, 723:{ v:23, n:'Volume 23', img:'assets/volume23_cover.webp' }, 763:{ v:24, n:'Volume 24', img:'assets/volume24_cover.webp' }, 803:{ v:25, n:'Volume 25', img:'assets/volume25_cover.webp' }, 836:{ v:26, n:'Volume 26', img:'assets/volume26_cover.webp' }, 870:{ v:27, n:'Volume 27', img:'assets/volume27_cover.webp' }, 895:{ v:28, n:'Volume 28', img:'assets/volume28_cover.webp' }, 926:{ v:29, n:'Volume 29', img:'assets/volume29_cover.webp' }, 952:{ v:30, n:'Volume 30', img:'assets/volume30_cover.webp' }, 664:{ v:21, n:'Ya\'Xing and Qiumin', img:'assets/events/yaxing_qiumin.webp', kicker:'Ya\'Xing and Qiumin', title:'The Night They Chose', btn:'View the splash' }, 203:{ v:5, n:'Ya\'Xing Interlude', img:'assets/cast/yaxing_interlude.webp' }, 208:{ v:5, n:'Xiyu & Cangyuan Interlude', img:'assets/cast/xc_interlude.webp' } };
function openVolumeCover(n, after){ const c = VOLUME_COVERS[n]; if(!c) return; S = {n, mode:'cover', units:[], cover:c, after:after || null}; drawStory(); }
/* closing the finale splash: Volume 2's closes into the unlocking of the relationship option, then the chapter result */
function closeCover(){
  if(!S || S.mode!=='cover'){ closeStory(); return; }
  const n = S.n, after = S.after;
  if(!after){ closeStory(); return; }
  const msgs = after.concat(n === 78 ? relationshipUnlock() : n === 664 && typeof yqUnlock === 'function' ? yqUnlock() : []);
  S = {n, mode:'result', msgs, units:[]}; drawStory();
}
function storyBeginBattle(){ const n = S.n; closeStory(); chapterFight(n); }
function storyComplete(){ const n = S.n, msgs = completeChapter(n); if(VOLUME_COVERS[n]){ openVolumeCover(n, msgs); return; } S = {n, mode:'result', msgs, units:[]}; drawStory(); }

function sceneHtml(sc){
  const lines = sc.l.map(l => {
    if(l.k==='nar') return `<p class="sc-nar">${l.t}</p>`;
    if(l.k==='thought') return `<p class="sc-th"><b>${l.w}</b> <i>(thought)</i><br>${l.t}</p>`;
    if(l.k==='say') return `<p class="sc-say"><b>${l.w}</b><br>${l.t}</p>`;
    return `<p class="sc-plain">${l.t}</p>`;
  }).join('');
  return `<div class="scene"><h3>${sc.h}</h3>${lines}</div>`;
}

function drawStory(){
  const e = storyEl(); e.classList.add('on');
  if(S.mode==='cover'){ const cv = S.cover; e.innerHTML = `<div class="story-shell"><div class="story-top"><div><div class="story-kicker">${cv.kicker||cv.n+' · Complete'}</div><div class="story-title">${cv.title||'The Long Awaited Love Is Not a Dream'}</div></div><div class="story-top-r"><button class="story-x" onclick="closeCover()" aria-label="Close">✕</button></div></div><div class="story-body"><div class="story-page"><img src="${cv.img}" alt="${cv.n} cover"></div></div><div class="story-bar"><button class="pri" onclick="closeCover()">Continue</button></div></div>`; return; }
  const c = chapterOf(S.n), d = CHAPTER_DESIGN[S.n], total = S.units.length;
  const head = `<div class="story-top"><div><div class="story-kicker">${chName(S.n)}${S.mode==='result'?' · Complete':''}</div><div class="story-title">${c.title}</div></div>
    <div class="story-top-r">${S.mode==='read' && !S.loading?`<span class="story-count">${Math.min(S.i+1,total)} / ${total}</span>`:''}<button class="story-x" onclick="closeStory()" aria-label="Close">✕</button></div></div>`;
  let body = '', bar = '';
  if(S.mode==='read' && S.loading){
    body = '<div class="story-end"><p class="sm">Loading…</p></div>';
  } else if(S.mode==='read' && S.i < total){
    const u = S.units[S.i];
    body = u.art ? `<div class="story-page"><img src="${u.art}" alt="${c.title}, page ${S.i+1}" onclick="zoomOpen(this.src)" style="cursor:zoom-in"></div>` : `<div class="story-text">${sceneHtml(u.scene)}</div>`;
    bar = `<button ${S.i?'':'disabled'} onclick="storyGo(-1)">◀ Back</button>${u.art?`<button onclick="zoomOpen('${u.art}')" style="min-width:0">🔍 Zoom</button>`:''}<button class="pri" onclick="storyGo(1)">${S.i===total-1?'Finish':'Next ▶'}</button>`;
    if(S.units[S.i+1] && S.units[S.i+1].art){ const pre = new Image(); pre.src = S.units[S.i+1].art; }
  } else if(S.mode==='read'){
    const done = chapterDone(S.n);
    body = `<div class="story-end"><h2>End of ${chName(S.n).toLowerCase()}</h2><p>${d.sum.split('. ').slice(0,2).join('. ')}${/[.!?]$/.test(d.sum.split('. ').slice(0,2).join('. '))?'':'.'}</p>
      ${c.battle?`<div class="panel"><b>⚔️ Battle ahead</b><div class="sm">${c.battle.map(f=>ENEMIES[f.key].icon+' '+ENEMIES[f.key].n).join(' · ')}</div></div>`:''}</div>`;
    bar = `<button onclick="S.i=0;drawStory()">↺ Read again</button>`+
      (c.quest ? (done ? `<button onclick="closeStory()">Close</button>${nextChapterBtn(S.n)}` : `<button class="pri" onclick="closeStory();showTab('bounties')">Open the investigation</button>`)
      : c.bounty ? (done ? `<button onclick="closeStory()">Close</button>${nextChapterBtn(S.n)}` : `<button class="pri" onclick="closeStory();showTab('bounties')">Open the bounty board</button>`)
      : c.battle ? `<button class="pri" onclick="storyBeginBattle()">${done?'Replay battle':'Begin battle'}</button>`
                : done ? `<button onclick="closeStory()">Close</button>${nextChapterBtn(S.n)}`
                       : `<button class="pri" onclick="storyComplete()">Complete chapter (+${c.sxp} XP)</button>`);
  } else {   // result
    body = `<div class="story-end"><h2>Chapter complete</h2>
      <div class="panel good">${S.msgs.map(m=>`<div>${m}</div>`).join('')}</div>
      ${d.unlocks.length?`<div class="panel"><h4 style="margin-top:0">Opens</h4>${d.unlocks.map(u=>`<div class="li">✅ ${u}</div>`).join('')}</div>`:''}</div>`;
    bar = (VOLUME_COVERS[S.n] ? `<button class="pri" onclick="openVolumeCover(${S.n})">🏆 ${VOLUME_COVERS[S.n].btn||VOLUME_COVERS[S.n].n+' complete: view the cover'}</button>` : '') + `<button onclick="closeStory()">Close</button>${nextChapterBtn(S.n)}`;
  }
  e.innerHTML = `<div class="story-shell">${head}<div class="story-body">${body}</div><div class="story-bar">${bar}</div></div>`;
  const b = e.querySelector('.story-body'); if(b) b.scrollTop = 0;
}

/* keyboard + swipe */
document.addEventListener('keydown', ev => {
  if(ZV){ if(ev.key==='Escape') zoomClose(); return; }
  if(!S) return;
  if(ev.key==='Escape') closeStory();
  else if(ev.key==='ArrowRight' || ev.key===' ') { ev.preventDefault(); storyGo(1); }
  else if(ev.key==='ArrowLeft') storyGo(-1);
});
let _tx = null, _ty = null;
document.addEventListener('touchstart', ev => { if(S && S.mode==='read'){ _tx = ev.touches[0].clientX; _ty = ev.touches[0].clientY; } }, {passive:true});
document.addEventListener('touchend', ev => {
  if(!S || _tx===null || ZV) return;
  const dx = ev.changedTouches[0].clientX - _tx, dy = ev.changedTouches[0].clientY - _ty; _tx = _ty = null;
  if(Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)*1.6) storyGo(dx < 0 ? 1 : -1);
}, {passive:true});

/* ---------- ZOOM VIEWER: any comic page, full screen, scroll both ways; − / + change the size (kept between pages) ---------- */
let ZV = null, ZV_Z = 2;
const ZV_STEPS = [1, 1.5, 2, 2.5, 3, 4];
try{ const z = +localStorage.getItem('crimson_zoom'); if(ZV_STEPS.includes(z)) ZV_Z = z; }catch(e){}
function zoomOpen(src){
  ZV = src;
  let el = document.getElementById('zoomv');
  if(!el){ el = document.createElement('div'); el.id = 'zoomv'; document.body.appendChild(el); }
  zoomDraw(); el.scrollTop = 0; el.scrollLeft = 0;
}
function zoomDraw(){
  const el = document.getElementById('zoomv'); if(!el || !ZV) return;
  el.className = 'on';
  el.innerHTML = `<div class="zoombar"><button onclick="zoomStep(-1)" ${ZV_Z<=ZV_STEPS[0]?'disabled':''}>−</button><span>${Math.round(ZV_Z*100)}%</span><button onclick="zoomStep(1)" ${ZV_Z>=ZV_STEPS[ZV_STEPS.length-1]?'disabled':''}>+</button><button class="pri" onclick="zoomClose()">✕ Close</button></div><img src="${ZV}" alt="" style="width:${ZV_Z*100}vw">`;
}
function zoomStep(d){
  const el = document.getElementById('zoomv'), i = Math.max(0, Math.min(ZV_STEPS.length-1, ZV_STEPS.indexOf(ZV_Z) + d)), old = ZV_Z;
  const fx = el.scrollWidth ? (el.scrollLeft + el.clientWidth/2) / el.scrollWidth : .5, fy = el.scrollHeight ? (el.scrollTop + el.clientHeight/2) / el.scrollHeight : 0;
  ZV_Z = ZV_STEPS[i]; try{ localStorage.setItem('crimson_zoom', ZV_Z); }catch(e){}
  if(ZV_Z === old) return;
  zoomDraw();
  const im = el.querySelector('img'), fix = () => { el.scrollLeft = fx*el.scrollWidth - el.clientWidth/2; el.scrollTop = fy*el.scrollHeight - el.clientHeight/2; };
  if(im.complete) fix(); else im.onload = fix;
}
function zoomClose(){ ZV = null; const el = document.getElementById('zoomv'); if(el){ el.className = ''; el.innerHTML = ''; } }
