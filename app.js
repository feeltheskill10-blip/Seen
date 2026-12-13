'use strict';
const $=s=>document.querySelector(s),KEY='seen-library-v1';let posts=[],demoMode=false,view='all',status='all',list=false,activeCreator='';
try{posts=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(posts))posts=[]}catch{posts=[]}
const demos=Array.from({length:10},(_,i)=>({id:`demo/${i}`,title:['Back to Babylon 5 · Season 1 BTS','Doctor Who · The Zygon Inversion','Cowboy Bebop · Brain Scratch','Futurama · Fear of a Bot Planet','Vision Quest · Full Reaction','Castlevania · Broken Heart','Behind the Scenes · Studio Notes','Community Update · October','Late Night Watch · Episode 12','Director’s Commentary · Part 2'][i],creator:['Funnyligalreacts','Funnyligalreacts','Reaction Studio','Reaction Studio','Cinema Notes','Cinema Notes','Studio Journal','Studio Journal','Night Owl Club','Cinema Notes'][i],creatorId:String([0,0,1,1,2,2,3,3,4,2][i]),service:'patreon',seen:i<6,saved:i>=6,updatedAt:new Date(Date.now()-i*864e5).toISOString(),seenAt:i<6?new Date(Date.now()-i*864e5).toISOString():null}));
const data=()=>demoMode?demos:posts;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function save(){try{localStorage.setItem(KEY,JSON.stringify(posts));return true}catch{toast('Speichern fehlgeschlagen. Bitte ein Backup exportieren.');return false}}
const date=s=>s&&Number.isFinite(Date.parse(s))?new Date(s).toLocaleDateString('de-DE',{day:'2-digit',month:'short'}):'Datum unbekannt';
const validSeenAt=s=>!!s&&Number.isFinite(Date.parse(s));
const historyDay=s=>validSeenAt(s)?new Date(s).toLocaleDateString('de-DE',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}):'Zeitpunkt unbekannt';
const historyTime=s=>validSeenAt(s)?new Date(s).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr':'Uhrzeit nicht gespeichert';
function urlInfo(raw){try{const u=new URL(raw);if(u.protocol!=='https:'||!['pawchive.pw','www.pawchive.pw'].includes(u.hostname))return null;const m=u.pathname.match(/^\/([^/]+)\/user\/([^/]+)\/post\/([^/]+)\/?$/);return m?{id:m.slice(1).join('/'),service:m[1],creatorId:m[2],postId:m[3],url:u.origin+u.pathname}:null}catch{return null}}
function safeThumbnail(value){try{if(typeof value!=='string'||!value)return '';const u=new URL(value,'https://pawchive.pw');return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
function normalize(p){if(!p||typeof p!=='object')throw Error('Ungültiger Eintrag');const info=urlInfo(p.url||`https://pawchive.pw/${String(p.id||'').replace(/^([^/]+)\/([^/]+)\/(.+)$/,'$1/user/$2/post/$3')}`);if(!info)throw Error('Eine Post-URL ist ungültig.');return {...info,title:String(p.title||`Post ${info.postId}`).slice(0,250),creator:String(p.creator||`Creator ${info.creatorId}`).slice(0,100),creatorAvatar:safeThumbnail(p.creatorAvatar),thumbnail:safeThumbnail(p.thumbnail),seen:p.seen===true,saved:p.saved===true,updatedAt:Number.isFinite(Date.parse(p.updatedAt))?p.updatedAt:null,seenAt:Number.isFinite(Date.parse(p.seenAt))?p.seenAt:null}}

const paths={grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',bookmark:'M6 3h12v18l-6-4-6 4Z',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',clock:'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',shield:'M12 3 3 7v6c0 5 9 9 9 9s9-4 9-9V7Z M8 12l3 3 5-6',sync:'M20 7a9 9 0 0 0-15-2L2 8 M2 3v5h5 M4 17a9 9 0 0 0 15 2l3-3 M22 21v-5h-5',download:'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4',upload:'M12 16V4 M7 9l5-5 5 5 M4 17v4h16v-4',plus:'M12 5v14 M5 12h14',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',list:'M9 5h12 M9 12h12 M9 19h12 M3 5h.01 M3 12h.01 M3 19h.01',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',check:'M5 12l4 4L19 6',arrow:'M7 17 17 7 M7 7h10v10',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',play:'M7 4.5v15l12.5-7.5Z',copy:'M9 9h11v11H9z M5 15H4V4h11v1',dots:'M5 12h.01 M12 12h.01 M19 12h.01',frame:'M4 4h16v16H4z M8 8h8v8H8z',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6'};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='dots'?3:1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.grid}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
// Bell in the top bar: new uploads of running series from the Serien tab (via the script's creator feeds).
// Entries are stored in this browser and stay until deleted with the trash icon. State sits up here: render() runs before the end of the file.
paths.bell='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0';
paths.trash='M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v6 M14 11v6';
document.querySelector('.top-actions').insertAdjacentHTML('afterbegin',`<div class="notif" id="notif"><button id="notifBtn" class="icon-btn" aria-label="Benachrichtigungen" aria-expanded="false" aria-controls="notifPanel">${icon('bell')}<b class="notif-count" id="notifCount" hidden></b></button><div class="menu-panel notif-panel" id="notifPanel" hidden></div></div>`);
const NOTIF_KEY='seen-notifs-v2',NOTIF_DAYS=14,NOTIF_POP=5,NOTIF_EMPTY='Sobald ein Creator eine neue Folge einer deiner Serien hochlädt, erscheint sie hier.';
let notifList=[],notifGone=new Set(),notifFresh=new Set(),notifHtml='';
// v2 keeps the entries themselves; the deleted ids of the earlier version are taken over once.
try{const st=JSON.parse(localStorage.getItem(NOTIF_KEY)||'null');if(st&&Array.isArray(st.list)){notifList=st.list.filter(x=>x&&typeof x.id==='string'&&typeof x.key==='string');notifGone=new Set(Array.isArray(st.gone)?st.gone:[])}else notifGone=new Set(JSON.parse(localStorage.getItem('seen-notif-deleted-v1')||'[]'));localStorage.removeItem('seen-notif-deleted-v1');localStorage.removeItem('seen-notif-read-v1')}catch{}
$('#setupStatus').onclick=()=>$('#setup').showModal();
$('#backupSetup').onclick=()=>$('#backup').click();
let undoState=null;
function toast(message,undo=false){const el=$('#toast');el.replaceChildren(document.createTextNode(message));if(undo){const button=document.createElement('button');button.textContent='Rückgängig';button.onclick=undoLast;el.append(button)}el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),undo?8000:4000)}
function undoLast(){if(!undoState||undoState.demo!==demoMode)return;const target=data().find(p=>p.id===undoState.before.id);if(!target)return;Object.assign(target,undoState.before,{updatedAt:new Date().toISOString()});if(!demoMode){save();window.dispatchEvent(new CustomEvent('seen-local-change',{detail:target}))}undoState=null;
 // On a series page, undo glides back to the episode that is now current again, with the same fade-in.
 if(activeSeries)seriesAdvance='undo';
 render();toast('Änderung zurückgenommen')}
let prefs={};try{prefs=JSON.parse(localStorage.getItem('seen-ui-v3')||'{}')||{}}catch{}
list=!!prefs.list;$('#sort').value=['new','old','title'].includes(prefs.sort)?prefs.sort:'new';
function storePrefs(){try{localStorage.setItem('seen-ui-v3',JSON.stringify({list,sort:$('#sort').value}))}catch{}}
const initials=p=>String(p.creator||'?').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
const keyOf=p=>`${p.service}/${p.creatorId}`;
const creatorLink=p=>'#creator/'+encodeURIComponent(keyOf(p));
const newest=(a,field='updatedAt')=>[...a].sort((x,y)=>(Date.parse(y[field])||0)-(Date.parse(x[field])||0));
// Stable hue per creator so missing thumbnails still look distinct.
const hue=p=>{let h=0;for(const c of keyOf(p))h=(h*31+c.charCodeAt(0))>>>0;return Math.round(h*137.508%360)};
// Remote images: loaded directly where allowed. Where the host blocks them (Claude artifacts),
// the userscript relays small data: URLs, which are cached per browser in IndexedDB.
const PROXY_ONLY=/\.claudeusercontent\.com$/.test(location.hostname);
const imgCache=new Map(),imgFailed=new Set(),imgPending=new Set(),imgQueue=new Set();let imgTimer=0,idb=null;
const idbReady=new Promise(done=>{try{const r=indexedDB.open('seen-images',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>{idb=r.result;done()};r.onerror=()=>done()}catch{done()}});
// One-time cleanup once script 2.16.3+ is connected: older scripts could relay images black (canvas blocked in Firefox).
// Everything cached is dropped and fetched again through the fixed relay.
window.addEventListener('seen-script-ready',e=>{
 const v=String(e.detail).split('.').map(Number);if(!(v[0]>2||v[0]===2&&(v[1]>16||v[1]===16&&(v[2]||0)>=3)))return;
 try{if(localStorage.getItem('seen-img-purge-2163'))return;localStorage.setItem('seen-img-purge-2163','1')}catch{return}
 cacheLoaded.then(()=>{
  imgCache.clear();imgFailed.clear();imgPending.clear();posterAsked.clear();posterState={};try{localStorage.removeItem(POSTER_KEY)}catch{}
  try{idb?.transaction('img','readwrite').objectStore('img').clear()}catch{}
  render();
 });
});
function idbPut(key,value){try{idb?.transaction('img','readwrite').objectStore('img').put(value,key)}catch{}}
function idbDel(key){try{idb?.transaction('img','readwrite').objectStore('img').delete(key)}catch{}}
function showImage(url,data){for(const img of document.querySelectorAll('img[data-orig]'))if(img.dataset.orig===url&&img.getAttribute('src')!==data){img.src=data;img.hidden=false}}
function requestImage(url){if(!url||imgCache.has(url)||imgFailed.has(url)||imgPending.has(url))return;imgQueue.add(url);if(!imgTimer)imgTimer=setTimeout(async()=>{await cacheLoaded;imgTimer=0;const urls=[...imgQueue].filter(u=>!imgCache.has(u));imgQueue.clear();urls.forEach(u=>imgPending.add(u));if(urls.length)window.dispatchEvent(new CustomEvent('seen-image-request',{detail:urls}))},250)}
const imgReasons=new Map();let imgLoaded=0;
// Plain-language report in "Bilder & Creator synchronisieren" so missing images can be traced.
function imageReport(){const el=document.getElementById('relayStatus');if(!el)return;const relevant=data().filter(p=>p.seen||p.saved),noThumb=relevant.filter(p=>!safeThumbnail(p.thumbnail)).length;const parts=[];if(imgLoaded)parts.push(imgLoaded+' Bilder über das Skript geladen');if(imgPending.size)parts.push(imgPending.size+' werden geladen');if(imgFailed.size)parts.push(imgFailed.size+' fehlgeschlagen ('+[...imgReasons].map(([r,n])=>r+': '+n).join(', ')+')');if(noThumb)parts.push(noThumb+' '+(noThumb===1?'Post hat':'Posts haben')+' noch kein gespeichertes Vorschaubild');el.textContent=parts.length?parts.join(' · ')+'.':(PROXY_ONLY?'Alle Vorschaubilder sind da.':'')}
window.addEventListener('seen-image-data',e=>{const {url,data}=e.detail||{};if(typeof url!=='string'||typeof data!=='string'||!data.startsWith('data:image/'))return;imgPending.delete(url);imgCache.set(url,data);idbPut(url,data);imgLoaded++;showImage(url,data);imageReport()});
window.addEventListener('seen-image-fail',e=>{const url=e.detail?.url;if(typeof url!=='string')return;imgPending.delete(url);if(!imgFailed.has(url)){imgFailed.add(url);const reason=String(e.detail.message||'Unbekannter Fehler').slice(0,60);imgReasons.set(reason,(imgReasons.get(reason)||0)+1)}imageReport()});
// "Jetzt nachladen" also retries images that failed earlier in this session.
document.getElementById('refreshImages')?.addEventListener('click',()=>{imgFailed.clear();imgReasons.clear();render();imageReport()});
const cacheLoaded=idbReady.then(()=>new Promise(done=>{if(!idb)return done();try{const req=idb.transaction('img').objectStore('img').openCursor();req.onerror=()=>done();req.onsuccess=()=>{const c=req.result;if(c){if(typeof c.value==='string'&&c.value.startsWith('data:image/'))imgCache.set(c.key,c.value);c.continue()}else{for(const [url,data] of imgCache)showImage(url,data);done()}}}catch{done()}}));
function image(p,field='thumbnail',className='post-thumbnail'){const url=safeThumbnail(p[field]);if(!url)return '';const cached=imgCache.get(url);if(cached)return `<img class="${className}" src="${cached}" data-orig="${esc(url)}" alt="" decoding="async">`;if(PROXY_ONLY){requestImage(url);return `<img class="${className}" data-orig="${esc(url)}" alt="" hidden>`}return `<img class="${className}" src="${esc(url)}" data-orig="${esc(url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`}
// Always Pawchive's own profile picture (/icons/…); a stored avatar can be the creator's banner, which doesn't fit the square.
function avatar(p,cls='mini-avatar'){const src=p.service&&p.creatorId?{creatorAvatar:`https://pawchive.pw/icons/${encodeURIComponent(p.service)}/${encodeURIComponent(p.creatorId)}`}:p;return `<span class="${cls}" style="--h:${hue(p)}">${esc(initials(p))}${image(src,'creatorAvatar','creator-avatar')}</span>`}
function groupCreators(a){const groups=new Map();for(const p of a){const k=keyOf(p);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)}return groups}

// ── Creator feeds: newest posts per creator, delivered by the userscript ──
const FEEDS_KEY='seen-feeds-v1';let feeds={},renderTimer=0;
try{feeds=JSON.parse(localStorage.getItem(FEEDS_KEY)||'{}')||{}}catch{feeds={}}
function scheduleRender(){clearTimeout(renderTimer);renderTimer=setTimeout(render,400)}
window.addEventListener('seen-feeds',e=>{
 const raw=e.detail;if(!raw||typeof raw!=='object')return;const next={};
 for(const [k,f] of Object.entries(raw)){
  if(!/^[-\w]+\/[^/\s?#]+$/.test(k)||!f||!Array.isArray(f.posts))continue;
  next[k]={fetchedAt:Number(f.fetchedAt)||0,posts:f.posts.slice(0,1500).filter(p=>p&&typeof p.id==='string'&&p.id.startsWith(k+'/')&&/^[^/\s?#]+$/.test(p.id.slice(k.length+1))).map(p=>({id:p.id,title:String(p.title||'').slice(0,250),thumbnail:safeThumbnail(p.thumbnail),published:Number.isFinite(Date.parse(p.published))?p.published:null}))};
 }
 feeds=next;try{localStorage.setItem(FEEDS_KEY,JSON.stringify(feeds))}catch{}scheduleRender();
});
function feedPosts(){
 if(demoMode)return [];
 const refs=new Map();for(const p of posts){const k=keyOf(p);if(!refs.has(k)||p.creatorAvatar)refs.set(k,p)}
 const out=[];
 for(const [k,f] of Object.entries(feeds)){const ref=refs.get(k);for(const fp of f.posts){const [service,creatorId,postId]=fp.id.split('/');out.push({id:fp.id,service,creatorId,postId,url:`https://pawchive.pw/${service}/user/${creatorId}/post/${postId}`,title:fp.title||`Post ${postId}`,thumbnail:fp.thumbnail,published:fp.published,creator:ref?.creator||`Creator ${creatorId}`,creatorAvatar:ref?.creatorAvatar||'',seen:false,saved:false,updatedAt:fp.published,seenAt:null,isFeed:true})}}
 return out;
}
// "New" means: published within the last 45 days and after the newest post you have seen from that creator.
// The 45-day floor keeps old series-search hits out of this row.
function newFromCreators(a){
 const known=new Map(a.map(p=>[p.id,p])),out=[],floor=Date.now()-45*864e5;
 for(const [,list] of groupCreators(feedPosts())){
  let threshold=floor;for(const fp of list)if(known.get(fp.id)?.seen)threshold=Math.max(threshold,Date.parse(fp.published)||0);
  out.push(...newest(list.filter(fp=>{const own=known.get(fp.id);return !(own&&(own.seen||own.saved))&&(Date.parse(fp.published)||0)>threshold}),'published').slice(0,8));
 }
 return newest(out,'published').slice(0,24);
}
function unseenFromCreator(a,creatorKey){const known=new Map(a.map(p=>[p.id,p]));return newest(feedPosts().filter(fp=>keyOf(fp)===creatorKey&&!(known.get(fp.id)?.seen||known.get(fp.id)?.saved)),'published')}
// Turns a feed post into a collection entry the first time it is marked.
function adoptFeedPost(id){const fp=feedPosts().find(p=>p.id===id);if(!fp)return null;try{const p=normalize({...fp,updatedAt:new Date().toISOString()});posts.push(p);return p}catch{return null}}

// ── Series: detected from post titles such as "Show 9×11 & 9×12", "S02E05", "Season 1 Episode 3" ──
// Title forms with a season. Groups: 1 season, 2 episode, 3/4 last episode of a range (more than 5 apart is ignored).
// "S02E05", "S2 Ep5", "S02 EP05", "S2 Episode 5", ranges "S02E05-E06", "S02E05 & S02E06";
// "9x11", "9x11-12", "1x01 - 1x03" (a bare number after "-" only right behind the code, so "2x01 - 5 Things" stays one episode);
// "Season 1 Episode 3", "Season 2, Ep. 5", "Staffel 2 Folge 5", ranges "Season 1 Episodes 9-10", "Staffel 2 Folgen 5 und 6".
const EP_FORMS=[
 /\bS(\d{1,2})\s*(?:Episode|Ep\.?|E)\s*(\d{1,3})(?!\d)(?:\s*(?:-|–|&|\+|,)\s*(?:S\d{1,2}\s*)?(?:Episode|Ep\.?|E)?\s*(\d{1,3})(?!\d))?/gi,
 /(?<![\w.])(\d{1,2})\s*[x×]\s*(\d{1,3})(?!\d)(?:[-–](\d{1,3})(?![\d×x])|\s*[-–]\s*\d{1,2}\s*[x×]\s*(\d{1,3})(?!\d))?/gi,
 /\b(?:Season|Staffel)\s*(\d{1,2})[\s,:\-–]*(?:Episodes?|Eps?\.?|Folgen?)\s*(\d{1,3})(?!\d)(?:\s*(?:-|–|&|\+|,|and|und|bis)\s*(\d{1,3})(?!\d))?/gi,
];
// Without a season (counted as season 1, shown as "Folge N"): "Episode 12", "Folge 12", "Ep 7+8", "Episodes 1-4". Only used when no form above matches.
const EP_LOOSE=/\b(?:Episodes?|Ep\.?|Folgen?)\s*(\d{1,3})(?!\d)(?:\s*(?:-|–|&|\+|,|and|und|bis)\s*(\d{1,3})(?!\d))?/gi;
function parseEpisodes(title){
 const t=String(title||''),found=[];
 for(const re of EP_FORMS)for(const m of t.matchAll(re))found.push({i:m.index,s:+m[1],e:+m[2],to:+(m[3]||m[4]||0)});
 const use=found.length?found.sort((a,b)=>a.i-b.i):[...t.matchAll(EP_LOOSE)].slice(0,1).map(m=>({i:m.index,s:1,e:+m[1],to:+(m[2]||0),noSeason:true}));
 if(!use.length)return null;
 const eps=[],known=new Set(),add=(s,e,noSeason)=>{if(e>0&&!known.has(s*1000+e)){known.add(s*1000+e);eps.push(noSeason?{s,e,noSeason}:{s,e})}};
 for(const m of use){add(m.s,m.e,m.noSeason);if(m.to>m.e&&m.to-m.e<=5)for(let x=m.e+1;x<=m.to;x++)add(m.s,x,m.noSeason)}
 let name=t.slice(0,use[0].i);
 for(let i=0;i<4;i++)name=name.replace(/[\s\-–—:|·,#(\[]+$/,'').replace(/\b(?:full\s+)?(?:reactions?|reacts?|reaktion(?:en)?|season|staffel)$/i,'');
 name=name.trim();
 return name.length>1?{name,eps}:null;
}
const epId=(s,e)=>s*1000+e;
const epLabel=(ep,noSeason)=>noSeason?`Folge ${ep.e}`:`${ep.s}×${ep.e}`;
const seriesKeyOf=(creatorKey,name)=>creatorKey+'|'+name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');

// ── Series by episode titles, for creators whose titles name no series: 'Episode 12-16 "The Storm", "The Blue Spirit"' ──
// You pick a creator's shows on the creator page (TVmaze). A post without a series name is then matched by the
// episode titles it quotes; the show with the most matching titles wins, a tie or no match leaves the post out.
// Picked shows are also "pins": the TVmaze show used for that series name everywhere (also "Falsche Serie? Ändern").
// Episode lists come straight from TVmaze (no key, CORS allowed), cached for 7 days.
const CSHOWS_KEY='seen-creator-shows-v1',PINS_KEY='seen-show-pins-v1',SHOWEPS_KEY='seen-show-eps-v1';
const readStore=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
let creatorShows=readStore(CSHOWS_KEY),showPins=readStore(PINS_KEY),showEps=readStore(SHOWEPS_KEY);
const showAsked=new Set(),showMemo=new Map(),parseMemo=new Map();
function storeShows(){for(const [k,v] of [[CSHOWS_KEY,creatorShows],[PINS_KEY,showPins],[SHOWEPS_KEY,showEps]])try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
// Show names compare without "The", accents and punctuation ("Naruto Shippuden" = "Naruto: Shippūden").
const flatName=t=>String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,'and').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
// Episode titles: exact (only case, accents, punctuation ignored) and loose (also "the/a/an" and plural s ignored,
// so "Lightning Blade: Ameyuri Ringo!" finds "The Lightning Blade: Ameyuri Ringo"). Exact hits count double.
const exactTitle=t=>String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'');
const looseTitle=t=>String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').split(/[^a-z0-9]+/).filter(w=>w&&!['the','a','an'].includes(w)).map(w=>w.length>3?w.replace(/s$/,''):w).join('');
function loadShow(id){
 id=String(id||'');const old=showEps[id];
 if(!/^\d+$/.test(id)||demoMode||showAsked.has(id)||(old&&Date.now()-(old.at||0)<7*864e5))return;
 showAsked.add(id);
 fetchShow(id).then(()=>{parseMemo.clear();storeShows();scheduleRender()}).catch(e=>{console.warn('seen: TVmaze-Folgenliste '+id,e.message);setTimeout(()=>showAsked.delete(id),60000)});
}
// Fetches a show with its episodes into showEps (not saved: the caller decides).
function fetchShow(id){
 return fetch(`https://api.tvmaze.com/shows/${id}?embed=episodes`).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(j=>{
  // Regular episodes only (specials have no number), in TVmaze order: season by season.
  const list=(Array.isArray(j?._embedded?.episodes)?j._embedded.episodes:[]).filter(x=>Number.isInteger(x?.season)&&x.season>0&&Number.isInteger(x.number)&&x.number>0).map(x=>[x.season,x.number,String(x.name||'').slice(0,160)]);
  showEps[id]={at:Date.now(),name:String(j?.name||'').slice(0,100),year:parseInt(j?.premiered,10)||0,ended:j?.status==='Ended',list};
  showMemo.delete(id);
 });
}
// A show's episodes, indexed. Shows that TVmaze splits by year (seasons 2007, 2008 …, e.g. Naruto Shippuden) are
// counted straight through: "Folge 299", one list of 500.
// Episodes in several parts: TVmaze writes "The Boiling Rock, Part 1", "The Day of Black Sun, Part 1: The Invasion",
// "Pilot (1)"; creators often write "The Boiling Rock", "The Boiling Rock Part 1 & 2" or "The Day of Black Sun (Part 1)".
// partBase cuts the part from "Part 1" (or "(1)") on; such a title then finds all parts, the episode numbers pick the right one.
const partBase=t=>{const s=String(t||''),b=s.replace(/[\s,:(\-–]*\(?\s*(?:part|pt\.?|teil)\s*(?:\d+|one|two|three|four|i{1,3}|iv)\b.*$/i,'').replace(/\s*\(\d\)(?:\s*:.*)?$/,'').trim();return b!==s.trim()&&b.length>2?b:''};
function findTitle(ix,q){return ix.loose.get(looseTitle(q))||ix.multi?.get(looseTitle(partBase(q)||q))}
function showIndex(id){
 id=String(id||'');const d=showEps[id];if(!d||!Array.isArray(d.list)||!d.list.length)return null;if(showMemo.has(id))return showMemo.get(id);
 const abs=d.list.some(x=>x[0]>=1900),exact=new Map(),loose=new Map(),multi=new Map(),seasons={},put=(m,k,i)=>{if(k){if(!m.has(k))m.set(k,[]);if(!m.get(k).includes(i))m.get(k).push(i)}};
 // Also every part after a colon: TVmaze lists "Book One: Water - Chapter Twelve: The Storm", creators write "The Storm".
 d.list.forEach((x,i)=>{
  const parts=String(x[2]).split(/:\s+/),names=new Set(parts.map((_,j)=>parts.slice(j).join(': ')));
  for(const n of names){put(exact,exactTitle(n),i);put(loose,looseTitle(n),i);const b=partBase(n);if(b)put(multi,looseTitle(b),i)}
  seasons[x[0]]=Math.max(seasons[x[0]]||0,x[1]);
 });
 const last=d.list[d.list.length-1];
 const o={id,name:d.name,year:d.year,abs,list:d.list,exact,loose,multi,ended:!!d.ended,seasons:abs?{1:d.list.length}:seasons,final:d.ended?(abs?{s:1,e:d.list.length}:{s:last[0],e:last[1]}):null};
 showMemo.set(id,o);return o;
}
const showCode=(ix,i)=>ix.abs?{s:1,e:i+1,noSeason:true}:{s:ix.list[i][0],e:ix.list[i][1]};
// Episode numbers in a title: "Episode 7 & 8", "Episodes 255-263", "Episodes 284, 285, 288" (ranges up to 40).
function titleNumbers(text){
 const m=String(text||'').match(/\b(?:Episodes?|Eps?\.?|Folgen?)\s*(\d{1,4}(?:\s*(?:-|–|&|\+|,|and|und|bis|to)\s*\d{1,4})*)/i);if(!m)return [];
 const out=[];
 for(const part of m[1].split(/\s*(?:&|\+|,|\band\b|\bund\b)\s*/i)){const r=part.match(/^(\d+)\s*(?:-|–|bis|to)\s*(\d+)$/i);if(r){const a=+r[1],b=+r[2];if(b>a&&b-a<=40)for(let x=a;x<=b;x++)out.push(x);else out.push(a)}else if(/^\d+$/.test(part.trim()))out.push(+part)}
 return out;
}
const QUOTED=/["“”„«»]([^"“”„«»]{1,160})["“”«»]/g;
function matchTitles(title,shows){
 const t=String(title||''),quotes=[...t.matchAll(QUOTED)].map(m=>m[1]),cut=t.search(/["“”„«»]/),head=quotes.length&&cut>=0?t.slice(0,cut):t;
 // Without quotes the rest of the title is tried as one episode title ("Episode 9 - The Waterbending Scroll").
 const cand=quotes.length?quotes:[episodeTitle({title:t},'','')].filter(Boolean),nums=titleNumbers(head);
 let best=null,tie=false;
 for(const ix of shows){
  let score=0;const hits=[];
  for(const q of cand){const e=ix.exact.get(exactTitle(q)),l=e||findTitle(ix,q);if(l){score+=e?2:1;hits.push(l)}}
  // A single matching title must also fit the title's episode number ('Episode 3 "Home"' is not Vinland Saga's "Home", 2×24).
  if(hits.length===1&&nums.length&&!hits[0].some(i=>nums.includes(i+1)||nums.includes(ix.list[i][1])))continue;
  if(!score)continue;
  if(!best||score>best.score){best={ix,hits,score};tie=false}else if(score===best.score)tie=true;
 }
 if(!best||tie){
  // No title found: with a single show the numbers alone are used, if they can only mean one episode
  // (the show is counted straight through or has one season).
  const only=shows.length===1&&shows[0];
  if(!only||!nums.length||!(only.abs||Object.keys(only.seasons).length===1)||(quotes.length&&!best))return null;
  const eps=nums.filter(n=>n<=only.list.length).map(n=>showCode(only,n-1));
  return eps.length?{name:only.name,eps,show:only.id}:null;
 }
 const ix=best.ix,pick=l=>l.length===1||!nums.length?l[0]:(l.find(i=>nums.includes(i+1)||nums.includes(ix.list[i][1]))??l[0]),idx=new Set(best.hits.map(pick)),found=[...idx];
 // The numbers fill what the quoted titles leave out ("Episodes 255-263" with five titles), when every found
 // episode carries one of them: counted through the whole show, or within the found episodes' season.
 if(nums.length){
  if(found.every(i=>nums.includes(i+1)))for(const n of nums){if(n<=ix.list.length)idx.add(n-1)}
  else{const sn=ix.list[found[0]][0];if(found.every(i=>ix.list[i][0]===sn&&nums.includes(ix.list[i][1])))for(const n of nums){const i=ix.list.findIndex(x=>x[0]===sn&&x[1]===n);if(i>=0)idx.add(i)}}
 }
 return {name:ix.name,eps:[...idx].sort((a,b)=>a-b).slice(0,40).map(i=>showCode(ix,i)),show:ix.id};
}
// What a post is: series name and episodes. Creators without picked shows: from the title as before.
// Otherwise a title without series name is matched by its episode titles, and a title whose series name is one of
// the picked shows ("Naruto Shippuden Episode 300") joins that show.
function parsePost(p){
 const ck=keyOf(p),list=creatorShows[ck];
 if(!Array.isArray(list)||!list.length)return parseEpisodes(p.title);
 const mk=ck+'\n'+p.title;if(parseMemo.has(mk))return parseMemo.get(mk);
 // The name you picked the show under (it may carry the year), with the episodes from TVmaze.
 const shows=list.map(x=>{const ix=showIndex(x.id);return ix&&{...ix,name:String(x.name||ix.name)}}).filter(Boolean),named=parseEpisodes(p.title);let r=named;
 // "Book 2 Episode 1 …" / "Part 3 …" name a part, not a series.
 if(!named||/^(?:book|part|arc|teil|buch|chapter|kapitel|vol(?:ume)?|cour)\s*(?:\d+|one|two|three|four|five|i{1,3}|iv|v)$/i.test(named.name))r=matchTitles(p.title,shows)||named;
 else{
  const a=flatName(named.name),same=shows.filter(ix=>{const b=flatName(ix.name);return a&&b&&(a===b||a.includes(b)||b.includes(a))}),exact=same.filter(ix=>flatName(ix.name)===a);
  const use=exact.length===1?exact:same;
  if(use.length)r=matchTitles(p.title,use)||(use.length===1?{name:use[0].name,eps:named.eps,show:use[0].id}:named);
 }
 parseMemo.set(mk,r);return r;
}
// TVmaze facts for a series name: from its picked show when its episode list is loaded, else from the script's lookup.
function showInfo(name){
 const k=posterKey(name),ix=showPins[k]&&showIndex(showPins[k].id),d=imdbData[k];
 if(!ix)return d;
 return {...(d||{}),seasons:ix.seasons,ended:ix.ended,final:ix.final,abs:ix.abs,...(ix.abs?{eps:{}}:{})};
}
// The title of an episode of a picked show, for the search on Pawchive (the creator's titles don't name the series).
function showEpisodeName(s,ep){
 const ix=s.show&&showIndex(s.show);if(!ix||!ep)return '';
 const i=ix.abs?ep.e-1:ix.list.findIndex(x=>x[0]===ep.s&&x[1]===ep.e);
 return ix.list[i]?.[2]||'';
}
function buildSeries(a){
 const items=new Map();for(const p of a)if(p.seen||p.saved)items.set(p.id,p);for(const fp of feedPosts())if(!items.has(fp.id))items.set(fp.id,fp);
 const map=new Map();
 for(const p of items.values()){
  const parsed=parsePost(p);if(!parsed||!parsed.eps.length)continue;
  const k=seriesKeyOf(keyOf(p),parsed.name);let s=map.get(k);
  if(!s){s={key:k,name:parsed.name,ref:p,entries:[],noSeason:true,show:parsed.show||null};map.set(k,s)}
  if(p.seen&&!s.named){s.name=parsed.name;s.named=true}
  if(!p.isFeed&&(p.creatorAvatar||s.ref.isFeed))s.ref=p;
  s.entries.push({p,eps:parsed.eps});if(parsed.eps.some(x=>!x.noSeason))s.noSeason=false;if(parsed.show)s.show=parsed.show;
 }
 const rank=p=>p.seen?3:p.saved?2:1,out=[];
 for(const s of map.values()){
  // One seen post with season and episode ("3×5") is enough (the series search then finds the rest); titles with
  // only "Episode 5" need a second post, or every numbered podcast would become a series.
  const seenPosts=s.entries.filter(x=>x.p.seen).map(x=>x.p);if(!seenPosts.length||(s.entries.length<2&&s.noSeason&&!s.show))continue;
  const eps=new Map();
  for(const x of s.entries)for(const ep of x.eps){const id=epId(ep.s,ep.e),cur=eps.get(id);if(!cur||rank(x.p)>rank(cur.p))eps.set(id,{s:ep.s,e:ep.e,p:x.p})}
  const seenIds=[...eps.values()].filter(x=>x.p.seen).map(x=>epId(x.s,x.e)).sort((x,y)=>x-y),lastId=seenIds[seenIds.length-1],last=eps.get(lastId);
  const next=[...eps.values()].filter(x=>!x.p.seen&&epId(x.s,x.e)>lastId).sort((x,y)=>epId(x.s,x.e)-epId(y.s,y.e))[0]||{...followingEp(s.name,last,s.noSeason),p:null};
  const gaps=[],seasons=new Map();for(const id of seenIds){const sn=Math.floor(id/1000);if(!seasons.has(sn))seasons.set(sn,[]);seasons.get(sn).push(id%1000)}
  for(const [sn,list] of seasons){const max=Math.max(...list);for(let e=Math.min(...list)+1;e<max&&gaps.length<200;e++)if(!list.includes(e))gaps.push({s:sn,e,p:eps.get(epId(sn,e))?.p||null})}
  const cover=newest(seenPosts.filter(p=>safeThumbnail(p.thumbnail)),'seenAt')[0]||s.entries.find(x=>safeThumbnail(x.p.thumbnail))?.p||s.ref;
  // A jump (e.g. 9×12 → 12×11) means the episodes in between are probably just older than the creator's newest posts.
  const jump=!!next.p&&!(next.s===last.s&&next.e===last.e+1)&&!(next.s===last.s+1&&next.e===1);
  // The earliest known episode isn't 1×1: older seasons probably sit further back in the creator's posts.
  const startsLate=Math.min(...eps.keys())>epId(1,1);
  const o={...s,eps,seenCount:seenIds.length,last,next,gaps,cover,jump,startsLate,lastSeenAt:Math.max(...seenPosts.map(p=>Date.parse(p.seenAt)||0))};
  // Every episode slot per season (from the first to the last known one), so missing episodes count as open too.
  o.total=seasonList(o).reduce((n,x)=>n+x.count,0);out.push(o);
 }
 return out.sort((x,y)=>y.lastSeenAt-x.lastSeenAt);
}
// Ask the userscript to search a creator's posts by series name when the next episode or a gap was not found.
let lastSeriesSearch='';
// Search progress reported by the userscript, shown where episodes are missing.
const searchStatus=new Map(),searchKey=(creator,name)=>creator+'|'+String(name).toLowerCase();
window.addEventListener('seen-search-status',e=>{const st=e.detail;if(!st?.creator)return;searchStatus.set(searchKey(st.creator,st.name),st);if(view==='series'||activeSeries)scheduleRender()});
function searchNote(s,side=false){
 const creator=keyOf(s.ref),sname=searchQuery(s).name||s.name,st=searchStatus.get(searchKey(creator,sname)),mins=st?.at?Math.max(1,Math.round((Date.now()-st.at)/60000)):0,ago=mins<60?mins+' Min.':Math.round(mins/60)+' Std.';
 const busy=st&&(st.state==='queued'||st.state==='running'),running=busy?`Das Skript sucht gerade auf Pawchive …${st.hits?` ${st.hits} Treffer bisher`:''}`:'';
 const text=side
  ?(!st?'Durchsucht alle Posts dieses Creators nach der Serie.':busy?running:st.state==='done'?`Zuletzt gesucht: gerade eben, ${st.hits} Treffer.`:st.state==='cached'?`Zuletzt gesucht vor ${ago}, ${st.hits} Treffer.`:`Suche fehlgeschlagen: ${st.message||'unbekannter Fehler'}.`)
  :(!st?'Die Suche auf Pawchive wird angefragt …':busy?running:st.state==='done'?`Suche abgeschlossen: ${st.hits} Treffer, die fehlenden Folgen waren nicht dabei.`:st.state==='cached'?`Letzte Suche vor ${ago} mit ${st.hits} Treffern, die fehlenden Folgen waren nicht dabei.`:`Suche fehlgeschlagen: ${st.message||'unbekannter Fehler'}.`);
 return `<span class="ep-search-text">${esc(text)}</span>${busy?'':`<button class="row-refresh" data-search-force data-creator="${esc(creator)}" data-name="${esc(sname)}">${icon('search')}<span>${side?'Weitere Folgen suchen':'Jetzt neu suchen'}</span></button>`}`;
}
function requestSeriesSearch(series){
 if(demoMode)return;
 // Finished series need no search for a "next" episode that doesn't exist.
 const queries=series.filter(s=>(!s.next.p||s.jump||s.startsLate||s.gaps.some(g=>!g.p))&&!seriesComplete(s)).map(s=>({creator:keyOf(s.ref),name:s.name,...searchQuery(s)})).filter((q,i,a)=>a.findIndex(x=>x.creator===q.creator&&x.name===q.name)===i),signature=JSON.stringify(queries);
 if(!queries.length||signature===lastSeriesSearch)return;
 lastSeriesSearch=signature;window.dispatchEvent(new CustomEvent('seen-series-search',{detail:queries}));
}
// Previous / next episode for every post of every series, exactly as the Serien tab orders and labels them.
// Sent to the script, which shows them as buttons on Pawchive's post pages ("◀ 1×1 & 1×2", "Nächste: 1×5 & 1×6 ▶").
// w: the missing next episode when no later post is known; '' after the finale.
let lastNavSig='';
function sendNav(series){
 if(demoMode)return;
 const nav={};
 for(const s of series){
  const byPost=new Map();
  for(const ep of s.eps.values()){const id=epId(ep.s,ep.e),c=byPost.get(ep.p.id)||{p:ep.p,lo:id,hi:id};c.lo=Math.min(c.lo,id);c.hi=Math.max(c.hi,id);byPost.set(ep.p.id,c)}
  const list=[...byPost.values()].sort((a,b)=>a.lo-b.lo),d=showInfo(s.name),final=(!s.noSeason||d?.abs)&&d?.ended&&d.final?epId(d.final.s,d.final.e):0;
  const label=c=>(postEpisodes(c.p,s.noSeason)||epLabel({s:Math.floor(c.lo/1000),e:c.lo%1000},s.noSeason)).slice(0,60);
  list.forEach((c,i)=>{
   const prev=list[i-1],next=list[i+1],o={n:String(s.name).slice(0,100),q:s.show?'':String(s.name).slice(0,100)};
   if(prev)o.p=[prev.p.id,label(prev)];
   if(next)o.x=[next.p.id,label(next)];
   else o.w=final&&c.hi>=final?'':epLabel(followingEp(s.name,{s:Math.floor(c.hi/1000),e:c.hi%1000},s.noSeason),s.noSeason);
   nav[c.p.id]=o;
  });
 }
 const sig=JSON.stringify(nav);if(sig===lastNavSig)return;lastNavSig=sig;
 // After startup: the first render runs before sync.js listens.
 const fire=()=>window.dispatchEvent(new CustomEvent('seen-nav',{detail:nav}));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fire,{once:true});else fire();
}
// Series found by episode titles (their titles name no series) are filled from all of the creator's posts.
function searchQuery(s){
 // Their titles name no series: the script loads all of the creator's posts instead ("*"), one run for all such series.
 return s.show?{name:'*'}:{};
}

// ── Picking TVmaze shows: "Serien dieses Creators" on the creator page, "Falsche Serie? Ändern" on a series page ──
let showPick=null;
function creatorShowsBlock(ck){
 const list=Array.isArray(creatorShows[ck])?creatorShows[ck]:[],own=[];
 if(list.length){const seen=new Map();for(const p of data())if(keyOf(p)===ck)seen.set(p.id,p);for(const fp of feedPosts())if(keyOf(fp)===ck&&!seen.has(fp.id))seen.set(fp.id,fp);own.push(...seen.values())}
 const chips=list.map(x=>{
  const ix=showIndex(x.id),n=ix?own.filter(p=>parsePost(p)?.show===ix.id).length:0;
  const state=ix?`${n} ${n===1?'Post':'Posts'} erkannt`:'Folgenliste wird geladen …';
  return `<span class="cshow"><span class="cshow-text"><b>${esc(x.name)}</b><small>${x.year?esc(x.year)+' · ':''}${state}${x.auto?' · automatisch':''}</small></span><button class="cshow-remove" data-show-remove="${esc(x.id)}" data-creator="${esc(ck)}" aria-label="${esc(x.name)} entfernen" title="Falsch? Entfernen">×</button></span>`;
 }).join('');
 // Shown only where it matters: the creator has picked shows, or posts that look like episodes without a series.
 const open=demoMode?[]:unmatchedPosts(ck),busy=autoRunning===ck;
 if(!list.length&&!open.length&&!busy)return '';
 const note=busy?'Serien werden automatisch gesucht …':open.length?`${open.length} ${open.length===1?'Post':'Posts'} mit Folgentiteln noch ohne Serie. Fehlt eine Serie, füge sie hinzu.`:'Erkannt an den Folgentiteln in den Post-Titeln.';
 return `<section class="cshows" aria-labelledby="cshowsTitle"><div class="cshows-head"><span class="eyebrow" id="cshowsTitle">Serien dieses Creators</span><p role="status">${esc(note)}</p></div><div class="cshows-list">${chips}<button class="cshow-add" data-show-add="${esc(ck)}">+ Serie hinzufügen</button></div></section>`;
}
function openShowPick(mode,query){
 showPick=mode;
 $('#showPickTitle').textContent=mode.creator?'Serie hinzufügen':'Richtige Serie wählen';
 $('#showPickHint').textContent=mode.creator?'Suche die Serie auf TVmaze und wähle die richtige Fassung (Jahr beachten).':`Welche Serie ist „${mode.name}“? Folgenzahl, Finale, Poster und IMDb kommen dann von dieser Serie.`;
 $('#showPickQuery').value=query||'';$('#showPickList').innerHTML='';$('#showPickStatus').textContent='';
 $('#showPick').showModal();if(query)searchShows(query);else $('#showPickQuery').focus();
}
let showSearchSerial=0;
async function searchShows(q){
 const serial=++showSearchSerial,status=$('#showPickStatus'),out=$('#showPickList');
 status.textContent='Suche auf TVmaze …';out.innerHTML='';
 try{
  const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q.trim().slice(0,100)));if(!r.ok)throw Error('HTTP '+r.status);
  const list=(await r.json()).map(x=>x?.show).filter(x=>Number.isInteger(x?.id)).slice(0,12);if(serial!==showSearchSerial)return;
  status.textContent=list.length?'':'Keine Serie gefunden. Versuche den englischen Originaltitel.';
  out.innerHTML=list.map(x=>{
   const year=parseInt(x.premiered,10)||'',img=!PROXY_ONLY&&/^https:\/\/static\.tvmaze\.com\//.test(x.image?.medium||'')?x.image.medium:'';
   const meta=[year,x.network?.name||x.webChannel?.name,x.type,x.status==='Ended'?'beendet':x.status==='Running'?'läuft':''].filter(Boolean).join(' · ');
   return `<button class="showpick-item" data-pick-id="${x.id}" data-pick-name="${esc(String(x.name).slice(0,100))}" data-pick-year="${esc(year)}"><span class="showpick-img">${img?`<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}</span><span class="showpick-text"><b>${esc(x.name)}</b><small>${esc(meta)}</small></span></button>`;
  }).join('');
 }catch(e){if(serial===showSearchSerial)status.textContent='TVmaze ist nicht erreichbar ('+e.message+').'}
}
// A new show for a series name: the script's facts and the poster for that name are fetched again.
function forgetShowFacts(name){
 const k=posterKey(name);delete imdbData[k];imdbAsked.delete(k);delete posterState[k];posterAsked.delete(k);imgCache.delete('poster:'+k);idbDel('poster:'+k);
 try{localStorage.setItem(IMDB_KEY,JSON.stringify(imdbData));localStorage.setItem(POSTER_KEY,JSON.stringify(posterState))}catch{}
}
function pickShow(id,name,year){
 const m=showPick;if(!m)return;let pick={id:String(id),name,year:parseInt(year,10)||0};
 if(m.creator){pick=addCreatorShow(m.creator,pick);name=pick.name;const st=showAuto[m.creator];if(st?.rejected)st.rejected=st.rejected.filter(x=>x!==pick.id),saveAuto()}
 else{
  // The series page's show: also replaced in its creator's list, so its posts are matched against the new show.
  if(m.creator===undefined&&m.from&&m.ck){const list=creatorShows[m.ck];if(Array.isArray(list))creatorShows[m.ck]=list.map(x=>x.id===m.from?pick:x).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i)}
  forgetShowFacts(m.name);showPins[posterKey(m.name)]=pick;
  if(posterKey(name)!==posterKey(m.name)){forgetShowFacts(name);showPins[posterKey(name)]=pick}
 }
 parseMemo.clear();storeShows();loadShow(pick.id);$('#showPick').close();render();
 toast(`${name}${pick.year?' ('+pick.year+')':''} ${m.creator?'hinzugefügt':'gewählt'}`);
}
$('#showPickForm')?.addEventListener('submit',e=>{e.preventDefault();const q=$('#showPickQuery').value.trim();if(q)searchShows(q)});
$('#showPickList')?.addEventListener('click',e=>{const b=e.target.closest('[data-pick-id]');if(b)pickShow(b.dataset.pickId,b.dataset.pickName,b.dataset.pickYear)});
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-show-add]');if(add)openShowPick({creator:add.dataset.showAdd},'');
 const fix=e.target.closest('[data-show-fix]');if(fix)openShowPick({name:fix.dataset.showFix,ck:fix.dataset.creator,from:fix.dataset.from||''},fix.dataset.showFix);
 const rm=e.target.closest('[data-show-remove]');
 if(rm){
  const ck=rm.dataset.creator,id=rm.dataset.showRemove,list=creatorShows[ck];
  if(Array.isArray(list)){
   // A removed show is not found again automatically.
   const st=showAuto[ck]||(showAuto[ck]={at:0,tried:[],rejected:[]});st.rejected=Array.isArray(st.rejected)?st.rejected:[];if(!st.rejected.includes(id))st.rejected.push(id);saveAuto();
   creatorShows[ck]=list.filter(x=>x.id!==id);if(!creatorShows[ck].length)delete creatorShows[ck];parseMemo.clear();storeShows();render();
  }
 }
});
// Adds a show to a creator's list and pins its name. Two shows of the same name (Avatar 2005 and 2024) get the
// year added, so their series, posters and facts stay apart. Returns the show as stored.
function addCreatorShow(ck,pick,auto){
 const list=Array.isArray(creatorShows[ck])?creatorShows[ck]:[],had=list.find(x=>x.id===pick.id);if(had)return had;
 pick={...pick,...(auto?{auto:true}:{})};
 const taken=showPins[posterKey(pick.name)];if(taken&&taken.id!==pick.id)pick.name=`${pick.name} (${pick.year||pick.id})`;
 creatorShows[ck]=[...list,pick].slice(0,20);
 if(showPins[posterKey(pick.name)]?.id!==pick.id)forgetShowFacts(pick.name);
 showPins[posterKey(pick.name)]={id:pick.id,name:pick.name,year:pick.year};
 return pick;
}

// ── Finding a creator's shows automatically ──
// Posts whose titles name no series but quote episode titles ('Episode 1-4 "The Boy In The Iceberg", …'): the titles
// are searched on the English Wikipedia, whose results name the show ("List of Vinland Saga episodes",
// "Naruto: Shippuden season 14", "Pilot (The Office)"). Each candidate is checked on TVmaze and only added when its
// episode list really holds the creator's titles (with fitting episode numbers) in at least two posts, or in one post
// with two titles. Only episode titles go to Wikipedia, only show names to TVmaze. Each post is tried once.
const AUTO_KEY='seen-show-auto-v1';let showAuto=readStore(AUTO_KEY),autoRunning='',autoTimer=0;
function saveAuto(){try{localStorage.setItem(AUTO_KEY,JSON.stringify(showAuto))}catch{}}
const quotesOf=t=>[...String(t||'').matchAll(QUOTED)].map(m=>m[1].trim()).filter(q=>q.length>1);
// A creator's posts (seen, saved or in the feed) that look like episodes but belong to no series yet.
function unmatchedPosts(ck){
 const all=new Map();for(const p of data())if(keyOf(p)===ck&&(p.seen||p.saved))all.set(p.id,p);for(const fp of feedPosts())if(keyOf(fp)===ck&&!all.has(fp.id))all.set(fp.id,fp);
 return [...all.values()].filter(p=>quotesOf(p.title).length&&titleNumbers(p.title).length&&!parsePost(p));
}
// How many of a title's quoted episode titles a show has; 0 unless one of them fits the title's episode number.
function showEvidence(title,ix){
 const t=String(title||''),cut=t.search(/["“”„«»]/),nums=titleNumbers(cut>=0?t.slice(0,cut):t);let n=0,fits=!nums.length;
 for(const q of quotesOf(t)){const l=ix.exact.get(exactTitle(q))||findTitle(ix,q);if(l){n++;if(l.some(i=>nums.includes(i+1)||nums.includes(ix.list[i][1])))fits=true}}
 return fits?n:0;
}
// Show names in Wikipedia page titles.
function showNamesFrom(page){
 let m,n='';
 if((m=page.match(/^List of (.+?) episodes$/i)))n=m[1];
 else if((m=page.match(/^(.+?) \(?season \d+\)?$/i)))n=m[1];
 else if((m=page.match(/^.+ \(([^()]+)\)$/))&&!/\b(?:series|film|season|character|band|album|song|novel|comics?|manga|game|play|musical)\b/i.test(m[1]))n=m[1];
 n=n.replace(/\s*\([^()]*\b(?:TV series|anime|series)\)$/i,'').trim();
 return n.length>1?[n]:[];
}
const getJSON=url=>fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function scheduleAutoShows(){
 if(demoMode||autoRunning||autoTimer)return;
 autoTimer=setTimeout(()=>{autoTimer=0;
  const creators=new Set();for(const p of data())if(p.seen)creators.add(keyOf(p));
  for(const ck of creators){
   const tried=new Set(showAuto[ck]?.tried||[]),fresh=unmatchedPosts(ck).filter(p=>!tried.has(p.id));
   if(fresh.length){findShows(ck,fresh);return}
  }
 },2500);
}
async function findShows(ck,fresh){
 autoRunning=ck;if(activeCreator===ck)scheduleRender();
 const st=showAuto[ck]||(showAuto[ck]={at:0,tried:[],rejected:[]}),before=new Set(Object.keys(showEps)),added=[];
 st.tried=Array.isArray(st.tried)?st.tried:[];st.rejected=Array.isArray(st.rejected)?st.rejected:[];
 try{
  // Up to 8 posts per run, seen ones first; candidates counted over all of them.
  const probe=fresh.sort((a,b)=>(b.seen?1:0)-(a.seen?1:0)).slice(0,8),names=new Map();
  for(const p of probe){
   const qs=quotesOf(p.title).slice(0,4),longest=[...qs].sort((a,b)=>b.length-a.length)[0];
   for(const query of [qs.map(q=>`"${q}"`).join(' ')+' episodes',`"${longest}" episodes`]){
    let found=[];try{found=(await getJSON('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=6&srsearch='+encodeURIComponent(query.slice(0,300))))?.query?.search?.map(x=>String(x.title))||[]}catch(e){console.warn('seen: Wikipedia',e.message)}
    const shows=found.flatMap(showNamesFrom);for(const n of shows)names.set(n,(names.get(n)||0)+1);
    await pause(200);if(shows.length||qs.length<2)break;
   }
  }
  // TVmaze: the first three hits for the six most named candidates, each checked against all unmatched posts.
  const evidence=unmatchedPosts(ck),cands=new Map();
  for(const [n] of [...names].sort((a,b)=>b[1]-a[1]).slice(0,6)){
   let hits=[];try{hits=(await getJSON('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(n.slice(0,100))))||[]}catch(e){console.warn('seen: TVmaze-Suche',e.message)}
   for(const h of hits.slice(0,3)){const s=h?.show;if(Number.isInteger(s?.id)&&!cands.has(String(s.id))&&!st.rejected.includes(String(s.id)))cands.set(String(s.id),{id:String(s.id),name:String(s.name).slice(0,100),year:parseInt(s.premiered,10)||0})}
   await pause(200);
  }
  const scored=[];
  for(const c of cands.values()){
   if(!showEps[c.id])try{await fetchShow(c.id);await pause(200)}catch(e){console.warn('seen: TVmaze-Folgenliste',e.message);continue}
   const ix=showIndex(c.id);if(!ix)continue;const cover=new Map();
   for(const p of evidence){const n=showEvidence(p.title,ix);if(n)cover.set(p.id,n)}
   if(cover.size)scored.push({c,cover});
  }
  // The show that explains most posts first; another one only for posts not explained yet.
  scored.sort((a,b)=>b.cover.size-a.cover.size||[...b.cover.values()].reduce((x,y)=>x+y,0)-[...a.cover.values()].reduce((x,y)=>x+y,0));
  const done=new Set(Object.values(creatorShows[ck]||[]).map(x=>x.id)),covered=new Set();
  for(const {c,cover} of scored){
   const ids=[...cover.keys()].filter(id=>!covered.has(id));
   if(!(ids.length>=2||(ids.length===1&&cover.get(ids[0])>=2)))continue;
   ids.forEach(id=>covered.add(id));if(done.has(c.id))continue;
   added.push(addCreatorShow(ck,c,true).name);done.add(c.id);
  }
 }catch(e){console.warn('seen: Seriensuche',e.message)}
 finally{
  // Episode lists of shows that were checked but not taken are not kept.
  const keep=new Set(Object.values(showPins).map(x=>String(x.id)));
  for(const id of Object.keys(showEps))if(!before.has(id)&&!keep.has(id)){delete showEps[id];showMemo.delete(id)}
  st.at=Date.now();st.tried=[...new Set([...st.tried,...fresh.slice(0,8).map(p=>p.id)])].slice(-1500);
  saveAuto();parseMemo.clear();storeShows();autoRunning='';
  if(added.length)toast('Serie erkannt: '+added.join(', '));
  scheduleRender();
 }
}
// Series posters from TVmaze, delivered by the userscript and cached in IndexedDB as "poster:<name>".
// While a poster is missing (or none exists) the latest episode thumbnail stays visible.
const POSTER_KEY='seen-posters-v1',posterAsked=new Set();let posterState={};
try{posterState=JSON.parse(localStorage.getItem(POSTER_KEY)||'{}')||{}}catch{posterState={}}
const posterKey=name=>String(name).trim().toLowerCase();
function requestPosters(series){
 if(demoMode)return;
 cacheLoaded.then(()=>{
  const names=series.map(s=>s.name).filter(n=>{const k=posterKey(n);return posterState[k]!=='none'&&!imgCache.has('poster:'+k)&&!posterAsked.has(k)});
  if(!names.length)return;names.forEach(n=>posterAsked.add(posterKey(n)));
  window.dispatchEvent(new CustomEvent('seen-posters-request',{detail:names}));
 });
}
window.addEventListener('seen-posters',e=>{
 const {name,data,show}=e.detail||{};if(typeof name!=='string')return;const k=posterKey(name);
 if(typeof data==='string'&&data.startsWith('data:image/')){imgCache.set('poster:'+k,data);idbPut('poster:'+k,data);posterState[k]=String(show||'ok').slice(0,100);showImage('poster:'+k,data)}
 else if(!e.detail.error)posterState[k]='none';
 try{localStorage.setItem(POSTER_KEY,JSON.stringify(posterState))}catch{}
});
function seriesCover(s){
 const k=posterKey(s.name),data=imgCache.get('poster:'+k),orig=esc('poster:'+k);
 const fallback=`<span class="tile-initial">${esc(s.name.slice(0,2).toUpperCase())}</span>${image(s.cover)}`;
 if(posterState[k]==='none')return fallback;
 // Portrait poster on top of the thumbnail fallback; stays hidden until the image has arrived.
 return `${fallback}<img class="poster-full" data-orig="${orig}" alt="" decoding="async"${data?` src="${data}"`:' hidden'}>`;
}
function seriesCard(s){
 // Poster first: progress bar and next episode sit on the image, the creator stands out below it.
 const next=nextCode(s),total=s.total,pct=total?Math.round(s.seenCount/total*100):0;
 const warn=s.jump?`Folgen vor ${epLabel(s.next,s.noSeason)} fehlen`:s.gaps.length?`${s.gaps.length} ${s.gaps.length===1?'Lücke':'Lücken'}`:'';
 const done=seriesComplete(s);
 const label=done?`${s.name} von ${s.ref.creator}: komplett gesehen bis zum Finale ${epLabel(s.last,s.noSeason)}`:`${s.name} von ${s.ref.creator}: ${s.seenCount} von ${total} Folgen gesehen, als Nächstes ${next}${s.next.p?'':' (noch nicht gefunden)'}${warn?', '+warn:''}`;
 const chip=done?`<span class="cover-next cover-done">${icon('check')}Komplett gesehen</span>`:`<span class="cover-next${s.next.p?'':' is-missing'}">${icon('play')}${esc(next)}</span>`;
 return `<a class="series-card${done?' is-complete':''}" href="#serie/${encodeURIComponent(s.key)}" style="--h:${hue(s.ref)}" aria-label="${esc(label)}" title="${esc(s.name)}"><span class="series-cover">${seriesCover(s)}<span class="cover-title">${esc(s.name)}</span><span class="cover-shade"></span>${warn&&!done?`<span class="cover-warn" title="${esc(warn)}"></span>`:''}${chip}<span class="cover-progress"><i style="width:${pct}%"></i></span></span><span class="series-body"><span class="series-creator">${avatar(s.ref,'mini-avatar series-avatar')}<span>${esc(s.ref.creator)}</span></span></span></a>`;
}
// Episode codes a post covers, e.g. "4×8 & 4×9".
// The next episode as shown everywhere: every episode of its post ("1×3 & 1×4"), or the computed code when no post is known.
function nextCode(s){return (s.next.p&&postEpisodes(s.next.p,s.noSeason))||epLabel(s.next,s.noSeason)}
// Three or more episodes in a row are shortened: "Folge 255 bis 263", "2×18 bis 2×22".
function postEpisodes(p,noSeason){
 const parsed=parsePost(p);if(!parsed)return '';const runs=[];
 for(const ep of parsed.eps){const r=runs[runs.length-1];if(r&&r[r.length-1].s===ep.s&&r[r.length-1].e+1===ep.e)r.push(ep);else runs.push([ep])}
 return runs.map(r=>r.length<3?r.map(ep=>epLabel(ep,noSeason)).join(' & '):`${epLabel(r[0],noSeason)} bis ${noSeason?r[r.length-1].e:epLabel(r[r.length-1],noSeason)}`).join(' & ');
}
// Post descriptions from Pawchive (plain text, delivered by the userscript), cached in this browser.
const DESC_KEY='seen-desc-v1',descAsked=new Set(),descWanted=new Set();let descs={},descTimer=0;
try{descs=JSON.parse(localStorage.getItem(DESC_KEY)||'{}')||{}}catch{descs={}}
function requestDescriptions(ids){
 for(const id of ids)if(!(id in descs)&&!descAsked.has(id)){descAsked.add(id);descWanted.add(id)}
 if(!descWanted.size||descTimer)return;
 descTimer=setTimeout(()=>{descTimer=0;const list=[...descWanted];descWanted.clear();window.dispatchEvent(new CustomEvent('seen-descriptions-request',{detail:list}))},200);
}
window.addEventListener('seen-descriptions',e=>{
 let changed=false;
 for(const [id,text] of Object.entries(e.detail||{})){
  if(typeof text!=='string')continue;const t=text.slice(0,1200);
  if(descs[id]!==t){descs[id]=t;changed=true}
  // Fill rows in place so the page keeps its scroll position.
  for(const el of document.querySelectorAll('.ep-desc[data-desc-for]'))if(el.dataset.descFor===id){el.textContent=t;el.hidden=!t}
 }
 if(changed)try{localStorage.setItem(DESC_KEY,JSON.stringify(descs))}catch{}
});
document.addEventListener('click',e=>{const d=e.target.closest('.ep-desc');if(d){d.classList.toggle('is-open');d.setAttribute('aria-expanded',String(d.classList.contains('is-open')))}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('ep-desc')){e.preventDefault();e.target.click()}});
// Strips what the row already shows (series name, episode code, platform, "Reaction"),
// so "Dr. Who Reaction 15x8 - The Reality War" becomes "The Reality War". Without a real title it returns
// `fallback` (where the episode code is shown anyway, pass '') or else the code itself, e.g. "15×8".
function episodeTitle(p,seriesName,fallback){
 if(fallback===undefined){const parsed=parsePost(p);fallback=parsed?postEpisodes(p,parsed.eps.every(ep=>ep.noSeason)):p.title}
 let t=String(p.title||'');
 if(seriesName)t=t.replace(new RegExp(seriesName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),' ');
 for(const re of [...EP_FORMS,EP_LOOSE])t=t.replace(re,' ');
 t=t
  .replace(/\((?:patreon|fanbox|fantia|subscribestar|gumroad|discord|boosty|afdian)\)/gi,' ')
  .replace(/\([^)]*\breacts?\b[^)]*\)/gi,' ')
  .replace(/\b(?:full\s+)?(?:reactions?|reacts?|reaktion(?:en)?)\b|\b(?:full|unedited|uncut|edited|first\s+time\s+watching)\b/gi,' ')
  .replace(/\(\s*[-–—:|·,&+]*\s*\)/g,' ').replace(/\s+/g,' ')
  .replace(/^[\s\-–—:|·,&#+]+|[\s\-–—:|·,&#+]+$/g,'');
 return t.length>1?t:fallback;
}
// Series poster as art cover behind the episode thumbnail: visible when Pawchive has no image (or it fails to load).
function episodeArt(name){
 if(!name)return '';const k=posterKey(name);if(posterState[k]==='none')return '';
 const data=imgCache.get('poster:'+k),src=data?` src="${data}"`:' hidden',orig=esc('poster:'+k);
 return `<span class="ep-art" aria-hidden="true"><img class="ep-art-bg" data-orig="${orig}" alt=""${src}><img class="ep-art-fg" data-orig="${orig}" alt=""${src}></span>`;
}
// IMDb links per episode. The script looks up the show on TVmaze and the episode IDs on Wikidata;
// without an exact ID the link falls back to the season page, then to an IMDb search.
// v2: entries saved while an older script (without the "ended" info) was connected are dropped once.
const IMDB_KEY='seen-imdb-v2',imdbAsked=new Set();let imdbData={};
try{imdbData=JSON.parse(localStorage.getItem(IMDB_KEY)||'{}')||{}}catch{imdbData={}}
function requestImdb(name){
 const k=posterKey(name),old=imdbData[k];
 // Full episode lists are kept 7 days; an empty answer is asked again after a day.
 // Entries from older scripts lack the "ended" (2.18), "backdrop" (2.19) or "seasons" (2.19.11) info and are asked again.
 if(demoMode||imdbAsked.has(k)||(old&&'ended' in old&&'backdrop' in old&&'seasons' in old&&Date.now()-(old.at||0)<(Object.keys(old.eps||{}).length?7:1)*864e5))return;
 // Sent after startup: the first render runs before sync.js listens, so a direct event would be lost.
 imdbAsked.add(k);const ask=()=>window.dispatchEvent(new CustomEvent('seen-imdb-request',{detail:[name]}));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ask,{once:true});else ask();
}
function imdbUrl(name,s,e){
 const d=imdbData[posterKey(name)];const id=d?.eps?.[s+'x'+e];
 // Shows counted straight through ("Folge 299") have other seasons on IMDb: the show page.
 if(showInfo(name)?.abs)return /^tt\d+$/.test(d?.show||'')?`https://www.imdb.com/title/${d.show}/`:'https://www.imdb.com/find/?s=tt&q='+encodeURIComponent(name);
 if(/^tt\d+$/.test(id||''))return 'https://www.imdb.com/title/'+id+'/';
 if(/^tt\d+$/.test(d?.show||''))return `https://www.imdb.com/title/${d.show}/episodes/?season=${s}`;
 return 'https://www.imdb.com/find/?s=tt&q='+encodeURIComponent(name);
}
function imdbLinks(p,seriesName){
 const parsed=seriesName&&parsePost(p);if(!parsed)return '';
 const eps=parsed.eps.slice(0,4),one=eps.length===1;
 const link=(ep,inner,cls)=>`<a class="${cls}" href="${esc(imdbUrl(seriesName,ep.s,ep.e))}" data-imdb="${esc(posterKey(seriesName))}" data-s="${ep.s}" data-e="${ep.e}" target="_blank" rel="noopener noreferrer" title="Folge ${ep.e} auf IMDb" aria-label="Folge ${ep.e} auf IMDb öffnen">${inner}</a>`;
 const logo='<span class="imdb-logo">IMDb</span>';
 return `<span class="ep-imdb">${one?link(eps[0],logo,'imdb-main'):logo+eps.map(ep=>link(ep,String(ep.e),'imdb-ep')).join('')}</span>`;
}
window.addEventListener('seen-imdb',e=>{
 const {name,show,eps,ended,final,seasons,backdrop}=e.detail||{};if(typeof name!=='string')return;const k=posterKey(name),wasEnded=!!imdbData[k]?.ended,hadBackdrop=!!imdbData[k]?.backdrop,before=JSON.stringify([imdbData[k]?.eps,imdbData[k]?.seasons,imdbData[k]?.final]);
 const fin=final&&Number(final.s)>0&&Number(final.e)>0?{s:Number(final.s),e:Number(final.e)}:null;
 const wide=typeof backdrop==='string'&&/^https:\/\/([\w-]+\.)*tvmaze\.com\//.test(backdrop)?backdrop:'';
 // Episodes per season (TVmaze): only whole positive numbers are kept.
 const sizes=seasons&&typeof seasons==='object'?Object.fromEntries(Object.entries(seasons).filter(([sn,n])=>/^\d{1,3}$/.test(sn)&&Number.isInteger(n)&&n>0&&n<1000)):null;
 // An older script sends no "ended"/"backdrop"/"seasons" at all: keep the keys out, so the series is asked again after a script update.
 imdbData[k]={show:String(show||''),eps:eps&&typeof eps==='object'?eps:{},...(typeof ended==='boolean'?{ended,final:fin}:{}),...(sizes?{seasons:sizes}:{}),...(typeof backdrop==='string'?{backdrop:wide}:{}),at:Date.now()};
 if(!!wide!==hadBackdrop&&view==='all'&&!activeCreator&&!activeSeries)scheduleRender();
 try{localStorage.setItem(IMDB_KEY,JSON.stringify(imdbData))}catch{}
 for(const a of document.querySelectorAll('a[data-imdb]'))if(a.dataset.imdb===k)a.href=imdbUrl(name,a.dataset.s,a.dataset.e);
 // New episode lists or a new final episode can change "Als Nächstes" and "komplett".
 if(!!ended!==wasEnded||JSON.stringify([imdbData[k].eps,imdbData[k].seasons,imdbData[k].final])!==before)scheduleRender();
});
// The episode after ep, from a show's info d (sent by the script: TVmaze episodes per season and final episode,
// Wikidata episode IDs). Same in app.js and the userscript: keep both in step.
// null after the final episode of an ended show; the next season's first episode after a season's last one;
// otherwise ep+1 (also when nothing is known about the show).
function nextEpisode(ep,d){
 const size=d?.seasons||{},l=d?.eps||{},f=d?.ended&&d.final;
 if(f&&ep.s*1000+ep.e>=f.s*1000+f.e)return null;
 const seasonEnd=size[ep.s]?ep.e>=size[ep.s]:!!(l[ep.s+'x'+ep.e]&&!l[ep.s+'x'+(ep.e+1)]);
 return seasonEnd&&(size[ep.s+1]||l[(ep.s+1)+'x1'])?{s:ep.s+1,e:1}:{s:ep.s,e:ep.e+1};
}
// Series without seasons ("Folge 14") just count up.
function followingEp(name,ep,noSeason){return (!noSeason&&nextEpisode(ep,showInfo(name)))||{s:ep.s,e:ep.e+1}}
// A series counts as finished when TVmaze says the show ended and you have seen its final episode (gaps before it don't matter).
function seriesComplete(s){
 const d=showInfo(s.name);
 return (!s.noSeason||!!d?.abs)&&!!d?.ended&&!!d.final&&epId(s.last.s,s.last.e)>=epId(d.final.s,d.final.e);
}
// Junk thumbnails (tiny, nearly colourless like a white blob, or black) are hidden so the poster art shows instead.
// "Black" means really black (measured 0.000): dark but real movie thumbnails sit around 0.05-0.06 and must stay.
function junkThumb(img){
 if(img.naturalWidth&&img.naturalWidth<80)return true;
 try{const c=document.createElement('canvas');c.width=24;c.height=14;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,24,14);const d=g.getImageData(0,0,24,14).data,n=d.length/4;let sat=0,lum=0;for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);sat+=mx?(mx-mn)/mx:0;lum+=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255}return sat/n<.06||lum/n<.02}catch{return false}
}
// Everywhere a post thumbnail is shown; behind it sits the series poster (if known) or the initials.
function checkThumb(img){if(img.complete&&img.naturalWidth&&junkThumb(img))img.hidden=true}
document.addEventListener('load',e=>{if(['post-thumbnail','hero-image','hero-bg'].some(c=>e.target.classList?.contains(c)))checkThumb(e.target)},true);
// Post id -> series name, so tiles outside the series page can show the poster art too.
let seriesByPost=new Map(),seriesOfPost=new Map();
// Series name for a tile's poster art: a known series, or whatever show the title names. The poster sits behind the
// thumbnail, so it only shows when Pawchive has no image or its image URL doesn't load (common for fresh imports).
const artWanted=new Set();let artTimer=0;
function artName(p){
 const known=seriesByPost.get(p.id);if(known)return known;
 const name=parsePost(p)?.name||'';
 if(name){artWanted.add(name);if(!artTimer)artTimer=setTimeout(()=>{artTimer=0;requestPosters([...artWanted].map(name=>({name})));artWanted.clear()},0)}
 return name;
}
// One episode row: big number, thumbnail, title and time, actions on the right.
function episodeRow(p,num,noSeason,seriesName=''){
 const label=p.saved?'Aus Merkliste entfernen':'Für später merken';
 // One episode: IMDb sits in the button row. Several: the IMDb group gets its own row below.
 const imdb=imdbLinks(p,seriesName),multi=imdb.includes('imdb-ep');
 // A post with several episodes shows its range: "01", small "& 02" below when it spans two episodes, "bis 04" from three on.
 const eps=parsePost(p)?.eps||[],upTo=Math.max(num,...eps.map(x=>x.e)),pad=n=>String(n).padStart(2,'0'),joiner=upTo-num===1?'&amp;':'bis',
  // Episodes with a gap ("284, 285, 288") show how many more there are instead of a range.
  inRow=eps.length===upTo-num+1;
 return `<article class="ep-row ${p.seen?'is-seen':'is-open'}"><div class="ep-num" aria-hidden="true">${pad(num)}${upTo>num?`<small>${inRow?joiner+' '+pad(upTo):'+'+(eps.length-1)}</small>`:''}</div>
<div class="ep-thumb" style="--h:${hue(p)}"><span class="tile-initial">${esc(initials(p))}</span>${episodeArt(seriesName)}${image(p)}${p.url?`<a class="tile-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} auf Pawchive öffnen"></a><span class="tile-play" aria-hidden="true">${icon('play')}</span>`:''}${p.seen?`<span class="ep-seen-badge">${icon('check')}</span>`:''}</div>
<div class="ep-body"><h3 title="${esc(p.title)}">${esc(episodeTitle(p,seriesName))}</h3><div class="tile-meta"><span>${p.seen?'Gesehen '+date(p.seenAt)+(validSeenAt(p.seenAt)?' · '+historyTime(p.seenAt):''):p.isFeed?'Erschienen '+date(p.published):'Gemerkt '+date(p.updatedAt)}</span></div>
<div class="ep-actions"><button class="${p.seen?'on':''}" data-action="seen" data-id="${esc(p.id)}" aria-label="${p.seen?'Als ungesehen markieren':'Als gesehen markieren'}: ${esc(p.title)}">${icon(p.seen?'check':'eye')}${p.seen?'Gesehen':'Gesehen markieren'}</button>${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Öffnen${icon('arrow')}</a>`:''}<button class="ep-save" data-action="saved" data-id="${esc(p.id)}" title="${label}" aria-label="${label}: ${esc(p.title)}" aria-pressed="${p.saved}">${icon('bookmark')}</button>${multi?'':imdb}</div>${multi?`<div class="ep-actions ep-imdb-row">${imdb}</div>`:''}</div>
<p class="ep-desc" data-desc-for="${esc(p.id)}" role="button" tabindex="0" aria-expanded="false" title="Klicken zum Auf- oder Zuklappen"${descs[p.id]?'':' hidden'}>${esc(descs[p.id]||'')}</p></article>`;
}
// Seasons of a series. count = episodes in the season: the real number from TVmaze when the show is known (then every
// season is listed, also those without a post on Pawchive), else the known range on Pawchive. min/max = known episodes.
function seasonList(s){
 const info=showInfo(s.name),seasons=new Map(),size=s.noSeason&&!info?.abs?{}:info?.seasons||{};
 for(const ep of s.eps.values()){if(!seasons.has(ep.s))seasons.set(ep.s,{eps:[],seen:0});const x=seasons.get(ep.s);x.eps.push(ep.e);if(ep.p.seen)x.seen++}
 for(const sn of Object.keys(size))if(!seasons.has(+sn))seasons.set(+sn,{eps:[],seen:0});
 return [...seasons].sort((a,b)=>a[0]-b[0]).map(([sn,x])=>{const known=x.eps.length>0,min=known?Math.min(...x.eps):0,max=known?Math.max(...x.eps):0;return {sn,min,max,seen:x.seen,known,count:size[sn]?Math.max(size[sn],max):max-min+1}});
}
// Sticky side panel: cover, next episode, progress per season, gaps.
// Which TVmaze show the series is, with a way to pick another one.
function showLine(s){
 const k=posterKey(s.name),pin=showPins[k],found=pin?pin.name+(pin.year?` (${pin.year})`:''):posterState[k]&&!['none','ok'].includes(posterState[k])?posterState[k]:'';
 return `<div class="side-show">${found?`<span>TVmaze: ${esc(found)}</span>`:posterState[k]==='none'?'<span>Auf TVmaze nicht gefunden</span>':''}<button class="side-link" data-show-fix="${esc(s.name)}" data-creator="${esc(keyOf(s.ref))}" data-from="${esc(s.show||'')}">Falsche Serie? Ändern</button></div>`;
}
function seriesSide(s){
 const nextLabel=nextCode(s),seasons=seasonList(s),total=s.total,pct=total?Math.round(s.seenCount/total*100):0,open=total-s.seenCount;
 const complete=seriesComplete(s);
 const cta=complete?`<div class="side-next is-complete"><span class="eyebrow">Geschafft</span><strong>Komplett gesehen</strong><p>Finale ${esc(epLabel(s.last,s.noSeason))} gesehen.${open>0?` ${open} ${open===1?"Folge davor ist":"Folgen davor sind"} noch offen.`:""}</p><button class="side-link" data-jump-current>Zum Finale ↓</button></div>`
  :s.next.p?`<div class="side-next"><span class="eyebrow">Als Nächstes</span><strong>${esc(nextLabel)}</strong><div class="side-actions">${s.next.p.url?`<a class="btn btn-light" href="${esc(s.next.p.url)}" target="_blank" rel="noopener noreferrer">${icon('play')}Ansehen</a>`:''}<button class="btn btn-ghost" data-action="seen" data-id="${esc(s.next.p.id)}">${icon('check')}Gesehen</button></div><button class="side-link" data-jump-current>Zur Folge in der Liste ↓</button></div>`
  :`<div class="side-next is-missing"><span class="eyebrow">Als Nächstes</span><strong>${esc(nextLabel)}</strong><p>Noch nicht auf Pawchive gefunden.</p><button class="side-link" data-jump-current>Zur letzten Folge ↓</button></div>`;
 return `<aside class="series-side" aria-label="Serienübersicht"><div class="side-head"><div class="side-poster" style="--h:${hue(s.ref)}">${seriesCover(s)}</div><div class="side-title"><span class="eyebrow">Serie</span><strong>${esc(s.name)}</strong><span>${esc(s.ref.creator)}</span></div></div>
${cta}
<div class="side-block"><div class="side-progress-head"><span>Fortschritt</span><b>${s.seenCount} / ${total}</b></div><div class="side-bar"><i style="width:${pct}%"></i></div><div class="side-stats"><span><b>${open}</b> offen</span><span>zuletzt ${esc(epLabel(s.last,s.noSeason))}</span>${s.gaps.length?`<span class="warn"><b>${s.gaps.length}</b> ${s.gaps.length===1?'Lücke':'Lücken'}</span>`:''}</div></div>
${seasons.length>1||!s.noSeason?`<div class="side-block"><span class="eyebrow">Staffeln</span><div class="side-seasons">${seasons.map(x=>{const count=x.count,w=Math.round(x.seen/count*100);return `<button class="side-season${x.seen>=count?' done':''}" data-season="${x.sn}"${x.known?'':' disabled title="Noch keine Folge dieser Staffel auf Pawchive"'}><span>${s.noSeason?'Folgen':'Staffel '+x.sn}</span><span class="side-season-bar"><i style="width:${w}%"></i></span><b>${x.seen}/${count}</b></button>`}).join('')}</div></div>`:''}
${s.gaps.length?`<div class="side-block"><span class="eyebrow">Übersprungen</span><div class="chips">${s.gaps.slice(0,10).map(g=>`<span class="chip chip-gap">${esc(epLabel(g,s.noSeason))}</span>`).join('')}${s.gaps.length>10?`<span class="chip">+${s.gaps.length-10}</span>`:''}</div></div>`:''}
${complete?'':`<div class="side-block side-search"><span class="eyebrow">Folgen auf Pawchive</span>${searchNote(s,true)}</div>`}
${showLine(s)}
<a class="side-creator" href="${creatorLink(s.ref)}">${avatar(s.ref)}<span>${esc(s.ref.creator)}</span><span aria-hidden="true">↗</span></a></aside>`;
}
function seriesDetail(s){
 // Chronological (season 1 first). The current spot is the next unwatched episode, or your last one if the next is not on Pawchive yet.
 const target=s.next.p||s.last.p,nextLabel=nextCode(s);
 let main='';const done=new Set();
 for(const x of seasonList(s)){
  if(!x.known)continue;
  const sn=x.sn;let rows='';
  for(let e=x.min;e<=x.max&&e-x.min<300;e++){
   const ep=s.eps.get(epId(sn,e));
   if(!ep){rows+=`<div class="ep-missing"><span class="ep-num" aria-hidden="true">${String(e).padStart(2,'0')}</span><span class="ep-code">${epLabel({s:sn,e},s.noSeason)}</span>Nicht gesehen und auf Pawchive nicht gefunden</div>`;continue}
   if(done.has(ep.p.id))continue;done.add(ep.p.id);
   if(ep.p.id!==target.id){rows+=episodeRow(ep.p,e,s.noSeason,s.name);if(s.jump&&ep.p.id===s.last.p.id)rows+=`<div class="ep-missing ep-search"><span class="ep-code">ab ${epLabel(followingEp(s.name,s.last,s.noSeason),s.noSeason)}</span><span>Die Folgen bis ${nextLabel} fehlen noch. ${searchNote(s)}</span></div>`;continue}
   const finale=seriesComplete(s);
   rows+=`<div class="ep-current${finale?' is-finale':''}" id="series-current"><span class="ep-current-label">${icon(s.next.p?'play':'check')}${s.next.p?'Als Nächstes · '+nextLabel:(finale?'Finale · ':'Zuletzt gesehen · ')+epLabel(s.last,s.noSeason)}</span>${episodeRow(ep.p,e,s.noSeason,s.name)}</div>`;
   if(!s.next.p&&!finale)rows+=`<div class="ep-missing ep-search"><span class="ep-code">${nextLabel}</span><span>Noch nicht auf Pawchive gefunden. ${searchNote(s)}</span></div>`;
  }
  const count=x.count,state=x.seen>=count?'done':sn===(s.next.p?s.next:s.last).s||x.seen?'active':'todo';
  main+=`<section class="season" id="season-${sn}"><h2 class="season-head" data-state="${state}"><span class="season-num" aria-hidden="true">${state==='done'?'✓':s.noSeason?'#':sn}</span><span class="season-info"><span>${s.noSeason?'Folgen':'Staffel '+sn}</span><small>${x.seen} von ${count} gesehen</small><i class="season-bar"><i style="width:${Math.round(x.seen/count*100)}%"></i></i></span></h2><div class="ep-list">${rows}</div></section>`;
 }
 if(!demoMode)requestDescriptions([...done]);
 return `<div class="series-layout"><div class="series-main">${main}</div>${seriesSide(s)}</div>`;
}

function filtered(){const q=$('#search').value.trim().toLocaleLowerCase(),creator=$('#creatorFilter').value;let a=data().filter(p=>(view==='saved'?p.saved:p.seen)&&(!q||`${p.title} ${p.creator}`.toLocaleLowerCase().includes(q))&&(!creator||keyOf(p)===creator)&&(!activeCreator||keyOf(p)===activeCreator)&&(view!=='saved'||status==='all'||p.seen===(status==='seen')));const sort=$('#sort').value;if(sort==='title')return a.sort((x,y)=>x.title.localeCompare(y.title,'de'));const field=view==='history'?'seenAt':'updatedAt';return a.sort((x,y)=>((Date.parse(y[field])||0)-(Date.parse(x[field])||0))*(sort==='old'?-1:1))}

// Posts of a known series show "Series" + episode code (+ real episode title) instead of the raw post title;
function tile(p,history=false,badge='',badgeClass=''){
 const label=p.saved?'Aus Merkliste entfernen':'Für später merken';
 const s=seriesOfPost.get(p.id);
 const code=s?postEpisodes(p,s.noSeason):'';
 const sub=s?episodeTitle(p,s.name,''):'';
 const open=p.url?`<a class="tile-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} auf Pawchive öffnen"></a>`:'';
 const fresh=p.isFeed&&(Date.parse(p.published)||0)>Date.now()-14*864e5;
 return `<article class="tile ${p.seen?'is-seen':'is-open'} ${p.saved?'is-saved':''} ${fresh?'is-new':''}">
<div class="tile-media" style="--h:${hue(p)}"><span class="tile-initial">${esc(initials(p))}</span>${episodeArt(artName(p))}${image(p)}${open}
${badge?`<span class="tile-ep ${badgeClass}">${esc(badge)}</span>`:''}${fresh&&!p.seen?`<span class="tile-status">${icon('spark')}Neu</span>`:''}
<button class="tile-save" data-action="saved" data-id="${esc(p.id)}" title="${label}" aria-label="${label}: ${esc(p.title)}" aria-pressed="${p.saved}">${icon('bookmark')}</button>
${p.url?`<span class="tile-play" aria-hidden="true">${icon('play')}</span>`:''}</div>
<div class="tile-info"><div class="tile-creator">${avatar(p)}<a href="${creatorLink(p)}">${esc(p.creator)}</a></div><h3>${s?`<a class="tile-title" href="#serie/${encodeURIComponent(s.key)}" title="${esc(p.title)}">${esc(s.name)}</a>`:esc(p.title)}</h3>${code?`<div class="tile-code"><b>${esc(code)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>`:''}
<div class="tile-meta">${history?`<span class="time">${icon('clock')}${historyTime(p.seenAt)}</span>`:`<span>${p.seen?'Gesehen '+date(p.seenAt):p.isFeed?'Erschienen '+date(p.published):'Gemerkt '+date(p.updatedAt)}</span>`}</div>
<div class="tile-actions"><button class="${p.seen?'on':''}" data-action="seen" data-id="${esc(p.id)}" aria-label="${p.seen?'Als ungesehen markieren':'Als gesehen markieren'}: ${esc(p.title)}">${icon(p.seen?'check':'eye')}${p.seen?'Gesehen':'Gesehen markieren'}</button>${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} öffnen">Öffnen${icon('arrow')}</a>`:'<span class="demo-note">Demo</span>'}</div></div></article>`}

// Creator card: the creator's Pawchive banner fills the card (latest thumbnail as fallback), square avatar, service badge.
const serviceName=s=>({patreon:'Patreon',fanbox:'Fanbox',fantia:'Fantia',subscribestar:'SubscribeStar',gumroad:'Gumroad',discord:'Discord',boosty:'Boosty',afdian:'Afdian'}[s]||s);
function creatorTile(k,g){
 const p=g.find(p=>p.creatorAvatar)||g[0],last=newest(g,'seenAt')[0],cover=newest(g.filter(p=>safeThumbnail(p.thumbnail)),'seenAt')[0];
 const banner={banner:`https://pawchive.pw/banners/${p.service}/${p.creatorId}`};
 return `<a class="creator-tile" href="#creator/${encodeURIComponent(k)}" style="--h:${hue(p)}"><span class="creator-backdrop">${cover?image(cover,'thumbnail','creator-cover'):''}${image(banner,'banner','creator-banner')}</span><span class="creator-shade"></span>${avatar(p,'creator-avatar-sq')}<span class="creator-text"><span class="creator-badge" data-service="${esc(p.service)}">${esc(serviceName(p.service))}</span><strong>${esc(p.creator)}</strong><small><b>${g.length}</b> ${g.length===1?'Post':'Posts'} gesehen · zuletzt ${date(last.seenAt)}</small></span></a>`;
}

let heroIndex=0,heroCount=0,heroPaused=false,heroStart=performance.now(),heroTick=performance.now(),lastHeroHtml='';const HERO_MS=9000;
// The overview header rotates after 9 s of visible, unpaused time: while hovered/focused, hidden or on another view
// the start time moves along, so the clock stands still. The active dash fills up (CSS) over exactly that time.
const heroElapsed=()=>performance.now()-heroStart;
setInterval(()=>{
 const now=performance.now(),dt=now-heroTick;heroTick=now;
 if(heroCount<2||heroPaused||document.hidden||view!=='all'||activeCreator||activeSeries){heroStart+=dt;return}
 if(heroElapsed()>=HERO_MS){heroIndex=(heroIndex+1)%heroCount;showHero()}
},100);
function showHero(){const a=data(),h=$('#hero');heroStart=performance.now();renderHero(a,buildSeries(a));h.classList.remove('is-switching');void h.offsetWidth;h.classList.add('is-switching')}
// Puts the filling dash at the clock's position: after a rebuild and when coming back to the tab.
function syncHeroBar(restart=false){
 // Pausing only toggles the class (CSS pauses the running fill); a changed delay would make it jump.
 const h=$('#hero'),b=h.querySelector('.hero-picker [aria-selected=true]');h.classList.toggle('is-paused',heroPaused);if(!b||!restart)return;
 b.style.setProperty('--hero-delay',-Math.round(heroElapsed())+'ms');b.classList.remove('is-filling');void b.offsetWidth;b.classList.add('is-filling');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hero-index]');if(b){heroIndex=+b.dataset.heroIndex;showHero()}});
for(const [type,paused] of [['pointerenter',true],['pointerleave',false],['focusin',true],['focusout',false]])$('#hero').addEventListener(type,()=>{heroPaused=paused;syncHeroBar()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncHeroBar(true)});
// The preview card's light reflex follows the pointer (no 3D tilt: Firefox clipped tilted rounded edges unevenly).
$('#hero').addEventListener('pointermove',e=>{const c=e.target.closest('.hero-poster');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');c.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
function renderHero(a,series=[]){
 const seen=a.filter(p=>p.seen),saved=a.filter(p=>p.saved),open=saved.filter(p=>!p.seen),creators=new Set(seen.map(keyOf)),week=seen.filter(p=>Date.parse(p.seenAt)>Date.now()-7*864e5).length;
 const latest=newest(seen,'seenAt')[0],hero=$('#hero');
 const chips=`<div class="hero-stats"><a href="#library"><b>${seen.length.toLocaleString('de-DE')}</b>gesehen</a><a href="#saved"><b>${open.length.toLocaleString('de-DE')}</b>auf der Merkliste</a><a href="#creators"><b>${creators.size.toLocaleString('de-DE')}</b>Creator</a>${week?`<span class="accent"><b>+${week}</b>diese Woche</span>`:''}</div>`;
 if(!latest){lastHeroHtml='';hero.className='hero hero-welcome';hero.innerHTML=`<div class="hero-backdrop"></div><div class="hero-inner"><div class="hero-copy"><span class="kicker"><span class="live-dot"></span>Willkommen in deinem Space</span><h1>Deine Sammlung.<br>Alles im Blick.</h1><p class="hero-lead">Ein Ort für alles, was du auf Pawchive schon gesehen hast, und alles, was du dir noch ansehen möchtest.</p><div class="hero-actions"><button class="btn btn-light" data-open-setup>${icon('sync')}Auto-Sync verbinden</button><button class="btn btn-ghost" data-import>${icon('upload')}Backup importieren</button>${demoMode?'':`<button class="btn btn-ghost" data-demo>${icon('play')}Demo ansehen</button>`}</div>${a.length?chips:''}</div></div>`;return}
 // Next episodes of your running series, most recently watched first; the header rotates through them.
 const list=series.filter(s=>s.next.p&&s.last.p&&!seriesComplete(s)).sort((x,y)=>(Date.parse(y.last.p.seenAt)||0)-(Date.parse(x.last.p.seenAt)||0)).slice(0,6);
 heroCount=list.length;heroIndex%=Math.max(1,heroCount);
 const cont=list[heroIndex];
 if(cont){
  const p=cont.next.p,code=nextCode(cont);
  // Wide TVmaze background when known (not on Claude, which blocks outside images); else the blurred thumbnail.
  const wide=!PROXY_ONLY&&imdbData[posterKey(cont.name)]?.backdrop;
  // Series picker: round posters; a vector ring around the active one closes over the 9 s (drawn smoothly,
  // unlike a thin bar that Firefox moved in whole-pixel steps).
  const pick=(s,i)=>{const pk='poster:'+posterKey(s.name),data=imgCache.get(pk);return `<button role="tab" data-hero-index="${i}" aria-selected="${i===heroIndex}" aria-label="${esc(s.name)}" title="${esc(s.name)}" style="--h:${hue(s.ref)}"><span class="pick-img">${data?`<img src="${data}" data-orig="${esc(pk)}" alt="">`:`<i>${esc(s.name.slice(0,2).toUpperCase())}</i>`}</span><svg class="pick-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"></circle></svg></button>`};
  const dots=heroCount>1?`<div class="hero-picker" role="tablist" aria-label="Serien im Kopfbereich">${list.map(pick).join('')}</div>`:'';
  // Only a real title next to the code ("10×9 The Holiday Summation"), never "Folge 9" again.
  const title=episodeTitle(p,cont.name,'');
  const html=`<div class="hero-backdrop" style="--h:${hue(cont.ref)}">${wide?`<img class="hero-wide" src="${esc(wide)}" alt="" decoding="async">`:image(p,'thumbnail','hero-bg')}</div><div class="hero-inner"><div class="hero-copy"><span class="kicker"><span class="live-dot"></span>Als Nächstes · ${esc(code)}</span><h1>${esc(cont.name)}</h1><p class="hero-lead">${title?esc(title)+' · ':''}Zuletzt gesehen ${esc(postEpisodes(cont.last.p,cont.noSeason)||epLabel(cont.last,cont.noSeason))} am ${date(cont.last.p.seenAt)}</p><div class="hero-creator">${avatar(cont.ref)}<a href="${creatorLink(cont.ref)}">${esc(cont.ref.creator)}</a><span class="service">${esc(cont.ref.service)}</span></div><div class="hero-actions">${p.url?`<a class="btn btn-light" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${icon('play')}Ansehen</a>`:''}<button class="btn btn-ghost" data-action="seen" data-id="${esc(p.id)}">${icon('check')}Gesehen</button><a class="btn btn-ghost" href="#serie/${encodeURIComponent(cont.key)}">Zur Serie</a></div>${chips}${dots}</div><${p.url?`a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(cont.name)} ${esc(code)} ansehen"`:'div'} class="hero-poster" style="--h:${hue(cont.ref)}"><span class="tile-initial">${esc(initials(p))}</span>${episodeArt(cont.name)}${image(p,'thumbnail','hero-image')}<span class="hero-play" aria-hidden="true">${icon('play')}</span><span class="hero-ep"><b>${esc(code)}</b>${title?`<span>${esc(title)}</span>`:''}</span></${p.url?'a':'div'}></div>`;
  // Rebuild only when something changed: frequent data refreshes would otherwise restart the dash and animations.
  if(html!==lastHeroHtml){lastHeroHtml=html;hero.className='hero'+(wide?' has-wide':'');hero.innerHTML=html;syncHeroBar(true)}else syncHeroBar();
  return;
 }
 lastHeroHtml='';hero.className='hero';
 hero.innerHTML=`<div class="hero-backdrop" style="--h:${hue(latest)}">${image(latest,'thumbnail','hero-bg')}</div><div class="hero-inner"><div class="hero-copy"><span class="kicker"><span class="live-dot"></span>Zuletzt gesehen · ${date(latest.seenAt)}</span><h1>${esc(latest.title)}</h1><div class="hero-creator">${avatar(latest)}<a href="${creatorLink(latest)}">${esc(latest.creator)}</a><span class="service">${esc(latest.service)}</span></div><div class="hero-actions">${latest.url?`<a class="btn btn-light" href="${esc(latest.url)}" target="_blank" rel="noopener noreferrer">${icon('play')}Post öffnen</a>`:''}<a class="btn btn-ghost" href="#history">${icon('clock')}Verlauf</a></div>${chips}</div><div class="hero-poster" style="--h:${hue(latest)}"><span class="tile-initial">${esc(initials(latest))}</span>${episodeArt(seriesByPost.get(latest.id))}${image(latest,'thumbnail','hero-image')}</div></div>`;
}
function row(eyebrow,title,link,items,cls='',extra=''){return `<section class="row ${cls}"><div class="row-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div><div class="row-nav">${extra}${link?`<a href="${link}">Alle ansehen<span aria-hidden="true">↗</span></a>`:''}<button class="row-btn" data-scroll="-1" aria-label="${title}: zurückblättern">${icon('left')}</button><button class="row-btn" data-scroll="1" aria-label="${title}: weiterblättern">${icon('right')}</button></div></div><div class="row-track" tabindex="-1">${items}</div></section>`}
function renderRows(a,series){
 // Order: recently watched, continue series, watch list (only when it has entries), creators.
 const seen=a.filter(p=>p.seen),open=newest(a.filter(p=>p.saved&&!p.seen)).slice(0,14),recent=newest(seen,'seenAt').slice(series.some(s=>s.next.p&&s.last.p&&!seriesComplete(s))?0:1).slice(0,14),groups=[...groupCreators(seen)].sort((x,y)=>y[1].length-x[1].length).slice(0,14);
 if(!a.length){$('#rows').innerHTML='';return}
 let html='';
 if(recent.length)html+=row('Dein Rückblick','Zuletzt gesehen','#library',recent.map(p=>tile(p)).join(''));
 if(series.length)html+=row('Deine Serien','Weiterschauen','#series',series.slice(0,14).map(seriesCard).join(''),'row-series');
 if(open.length)html+=row('Merkliste','Für einen freien Moment','#saved',open.map(p=>tile(p)).join(''));
 if(groups.length)html+=row('Deine Creator','Immer wieder gern gesehen','#creators',groups.map(([k,g])=>creatorTile(k,g)).join(''),'row-creators');
 $('#rows').innerHTML=html;
}

function emptyState(){const a=data(),q=$('#search').value||$('#creatorFilter').value||status!=='all';let title,copy;if(q){title='Gerade kein Treffer.';copy='Versuche einen anderen Suchbegriff oder setze deine Filter zurück.'}else if(view==='saved'){title='Platz für deine nächsten Entdeckungen.';copy='Klicke auf das Lesezeichen an einem Post, um ihn für später aufzuheben.'}else if(view==='history'){title='Dein Rückblick beginnt mit dem ersten Post.';copy='Sobald du einen Post als gesehen markierst, findest du ihn hier mit Datum und Uhrzeit.'}else if(a.length){title='Hier entsteht deine Mediathek.';copy='Gesehene Posts erscheinen hier. Du kannst einen Post hinzufügen oder dein Skript verbinden.'}else{title='Ein neuer Platz für deine Sammlung.';copy='Verbinde dein Violentmonkey-Skript oder importiere dein Backup. Deine Posts und Creator finden dann automatisch hier zusammen.'}return `<div class="empty"><div class="empty-icon">${icon(q?'search':view==='saved'?'bookmark':view==='history'?'clock':'grid')}</div><h3>${title}</h3><p>${copy}</p><div class="empty-buttons">${q?'<button class="btn btn-light" data-reset-filters>Filter zurücksetzen</button>':`<button class="btn btn-light" data-open-setup>Auto-Sync einrichten</button><button class="btn btn-ghost" data-import>Backup importieren</button>`}</div></div>`}

let activeSeries='',seriesJumpPending=false,seriesAdvance='',seriesFollow=false,spyFrame=0;
// Marks the season you are scrolling through in the side panel: the last season whose heading has reached the top bar.
function updateSeasonSpy(){
 if(!activeSeries)return;
 const sections=document.querySelectorAll('.season');if(!sections.length)return;
 const line=(document.querySelector('.topbar')?.offsetHeight||64)+60;let current=sections[0].id;
 for(const section of sections)if(section.getBoundingClientRect().top<=line)current=section.id;
 const n=current.replace('season-','');
 for(const b of document.querySelectorAll('.side-season')){const on=b.dataset.season===n;b.classList.toggle('is-active',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
}
addEventListener('scroll',()=>{if(!spyFrame)spyFrame=requestAnimationFrame(()=>{spyFrame=0;updateSeasonSpy()})},{passive:true});
// After the jump the page keeps the current episode in view while more episodes load above it,
// until the user scrolls on their own.
for(const type of ['wheel','touchmove','mousedown'])addEventListener(type,()=>{seriesFollow=false},{passive:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))seriesFollow=false});
// The current episode lands right below its sticky season heading, so heading, side panel and episode show the same season.
function scrollToCurrent(smooth=true){
 const el=document.getElementById('series-current');if(!el)return;
 const head=el.closest('.season')?.querySelector('.season-head'),offset=head?(parseFloat(getComputedStyle(head).top)||0)+head.offsetHeight:(document.querySelector('.topbar')?.offsetHeight||64);
 scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-offset-12),behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
}
const config={series:['Deine Serien','Serien','Automatisch aus den Post-Titeln erkannt: wie weit du bist, welche Folgen fehlen und was als Nächstes kommt.'],library:['Deine Mediathek','Mediathek','Alles, was du schon gesehen hast. Gesammelt an einem Ort.'],saved:['Merkliste','Für später','Deine nächste Entdeckung wartet schon.'],creators:['Deine Creator','Creator','Menschen, deren Inhalte du immer wieder gerne ansiehst.'],history:['Ein Blick zurück','Verlauf','Jeder gesehene Post mit seinem Zeitpunkt, in deiner lokalen Zeit.']};
function render(){
 clearTimeout(renderTimer);
 const a=data(),home=view==='all'&&!activeCreator&&!activeSeries,series=buildSeries(a);
 seriesByPost=new Map();seriesOfPost=new Map();for(const s of series)for(const ep of s.eps.values()){seriesByPost.set(ep.p.id,s.name);seriesOfPost.set(ep.p.id,s)}
 updateNotifs(series);sendNav(series);
 requestSeriesSearch(series);requestPosters(series);
 // IMDb links on the series page, and the "finished" state for every series card.
 for(const s of series)requestImdb(s.name);
 for(const pin of Object.values(showPins))loadShow(pin?.id);
 scheduleAutoShows();
 $('#navCount').textContent=a.filter(p=>p.seen).length;$('#savedCount').textContent=a.filter(p=>p.saved).length;$('#seriesCount').textContent=series.length;
 $('#demoBanner').hidden=!demoMode;$('#demo').hidden=demoMode;
 $('#home').hidden=!home;$('#browse').hidden=home;
 setTimeout(imageReport,400);
 if(home){renderHero(a,series);renderRows(a,series);sync();return}
 // Creator page: posts from the creator's feed that are not in the collection yet.
 const extra=$('#creatorExtra'),unseen=activeCreator?unseenFromCreator(a,activeCreator):[];
 // Only the 30 newest as tiles: hundreds of tiles (each fetching its image through the script) made opening a creator slow.
 const [csvc,ccid]=(activeCreator||'').split('/'),more=unseen.length-30;
 const moreTile=more>0?`<a class="row-more" href="https://pawchive.pw/${encodeURIComponent(csvc)}/user/${encodeURIComponent(ccid)}" target="_blank" rel="noopener noreferrer"><b>+${more}</b><span>weitere auf Pawchive</span>${icon('arrow')}</a>`:'';
 const showsBlock=activeCreator&&!demoMode?creatorShowsBlock(activeCreator):'';
 extra.hidden=!unseen.length&&!showsBlock;extra.innerHTML=showsBlock+(unseen.length?row('Auf Pawchive','Noch nicht gesehen ('+unseen.length+')','',unseen.slice(0,30).map(p=>tile(p)).join('')+moreTile,'',`<button class="row-refresh" data-refresh-feeds title="Neue Posts jetzt auf Pawchive suchen">${icon('sync')}<span>Aktualisieren</span></button>`):'');
 // Creator page: Patreon logo linking to the creator's Patreon page (Pawchive keeps the Patreon user ID).
 const [svc,cid]=(activeCreator||'').split('/'),origin=$('#creatorOrigin');
 origin.hidden=svc!=='patreon'||!cid;
 if(!origin.hidden){origin.href=/^\d+$/.test(cid)?'https://www.patreon.com/user?u='+cid:'https://www.patreon.com/'+encodeURIComponent(cid);origin.title='Auf Patreon öffnen';origin.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.957 7.21c-.004-3.064-2.391-5.576-5.191-6.482-3.478-1.125-8.064-.962-11.384.604C2.357 3.231 1.093 7.391 1.046 11.54c-.039 3.411.302 12.396 5.369 12.46 3.765.047 4.326-4.804 6.068-7.141 1.24-1.662 2.836-2.132 4.801-2.618 3.376-.836 5.678-3.501 5.673-7.031Z"/></svg>Patreon<span aria-hidden="true">↗</span>`}
 // Creator page: the creator's profile on Pawchive, for every service.
 const paw=$('#creatorPawchive');paw.hidden=!svc||!cid;
 if(!paw.hidden){paw.href=`https://pawchive.pw/${encodeURIComponent(svc)}/user/${encodeURIComponent(cid)}`;paw.title='Profil auf Pawchive öffnen';paw.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 13.2c-2.9 0-6.3 3.1-6.3 5.6 0 1.6 1.3 2.4 3 2.4 1.4 0 2.3-.6 3.3-.6s1.9.6 3.3.6c1.7 0 3-.8 3-2.4 0-2.5-3.4-5.6-6.3-5.6ZM6.1 12.6c1.3-.4 1.9-2.1 1.3-3.8-.6-1.7-2.1-2.7-3.4-2.3-1.3.4-1.9 2.1-1.3 3.8.6 1.7 2.1 2.7 3.4 2.3Zm11.8 0c1.3.4 2.8-.6 3.4-2.3.6-1.7 0-3.4-1.3-3.8-1.3-.4-2.8.6-3.4 2.3-.6 1.7 0 3.4 1.3 3.8ZM9.3 8.6c1.5 0 2.6-1.6 2.6-3.5S10.8 1.6 9.3 1.6 6.7 3.2 6.7 5.1s1.1 3.5 2.6 3.5Zm5.4 0c1.5 0 2.6-1.6 2.6-3.5s-1.1-3.5-2.6-3.5-2.6 1.6-2.6 3.5 1.1 3.5 2.6 3.5Z"/></svg>Pawchive<span aria-hidden="true">↗</span>`}
 const seriesView=view==='series'||!!activeSeries;
 $('.tools').hidden=seriesView||view==='notifs';$('.browse-head').classList.toggle('is-notifs',view==='notifs');
 if(view==='notifs'){renderNotifPage();sync();return}
 if(seriesView){
  const s=activeSeries?series.find(x=>x.key===activeSeries):null,content=$('#content'),back=$('#creatorBack');
  back.hidden=!activeSeries;back.href='#series';back.textContent='← Alle Serien';
  $('#detailAvatar').hidden=!s;$('#detailAvatar').innerHTML=s?avatar(s.ref,'creator-avatar-lg'):'';
  if(activeSeries){
   $('#pageEyebrow').textContent='Serie · '+(s?.ref.creator||'');$('#pageTitle').textContent=s?.name||'Serie';
   $('#pageDescription').textContent=s?`${s.seenCount} ${s.seenCount===1?'Folge':'Folgen'} gesehen, zuletzt ${epLabel(s.last,s.noSeason)}.${s.gaps.length?' Lücken: '+s.gaps.slice(0,8).map(g=>epLabel(g,s.noSeason)).join(', ')+(s.gaps.length>8?' …':'')+'.':''}`:'Diese Serie gibt es in deiner Sammlung nicht mehr.';
   $('#resultCount').textContent=s?s.total+' Folgen':'';
   content.className='';content.innerHTML=s?seriesDetail(s):'';
   // Jump once per opening, after route() has reset the scroll position; later re-renders keep your place.
   if(s&&seriesJumpPending){seriesJumpPending=false;seriesFollow=true;requestAnimationFrame(()=>scrollToCurrent(false))}
   else if(s&&seriesFollow&&!seriesAdvance)scrollToCurrent(false);
   // After marking an episode as seen: flash it, then glide to the next one, which fades in.
   else if(s&&seriesAdvance){
    const doneId=seriesAdvance;seriesAdvance='';
    if(doneId!=='undo')document.querySelector(`[data-action="seen"][data-id="${CSS.escape(doneId)}"]`)?.closest('.ep-row,.tile')?.classList.add('just-seen');
    const next=document.getElementById('series-current');
    if(next){next.classList.add('is-arriving');setTimeout(()=>scrollToCurrent(true),280)}
   }
   updateSeasonSpy();
  }else{
   const c=config.series;$('#pageEyebrow').textContent=c[1];$('#pageTitle').textContent=c[0];$('#pageDescription').textContent=c[2];
   $('#resultCount').textContent=series.length+(series.length===1?' Serie':' Serien');
   content.className=series.length?'series-grid':'';
   content.innerHTML=series.length?series.map(seriesCard).join(''):`<div class="empty"><div class="empty-icon">${icon('list')}</div><h3>Noch keine Serie erkannt.</h3><p>Serien werden aus Titeln wie „Show 9×11“, „S02E05“ oder „Season 1 Episode 3“ erkannt. Sobald du eine Folge mit Staffel und Folgennummer gesehen hast, erscheint die Serie hier.</p></div>`;
  }
  sync();return;
 }
 $('#creatorBack').href='#creators';$('#creatorBack').textContent='← Alle Creator';
 const selected=$('#creatorFilter').value,groups=new Map();for(const p of a.filter(p=>view==='saved'?p.saved:p.seen))if(!groups.has(keyOf(p)))groups.set(keyOf(p),p);
 $('#creatorFilter').innerHTML='<option value="">Alle Creator</option>'+[...groups].sort(([,a],[,b])=>a.creator.localeCompare(b.creator,'de')).map(([k,p])=>`<option value="${esc(k)}">${esc(p.creator)}</option>`).join('');
 $('#creatorFilter').value=groups.has(selected)?selected:'';$('#creatorFilter').hidden=!!activeCreator||view==='creators';
 const detailPost=a.find(p=>keyOf(p)===activeCreator),c=config[view]||config.library;
 $('#pageTitle').textContent=activeCreator?(detailPost?.creator||'Creator'):c[0];
 $('#pageEyebrow').textContent=activeCreator?'Creator · '+(detailPost?.service||''):c[1];
 $('#pageDescription').textContent=activeCreator?'Alle gesehenen Posts dieses Creators in deiner Sammlung.':c[2];
 $('#creatorBack').hidden=!activeCreator;$('#detailAvatar').hidden=!activeCreator||!detailPost;$('#detailAvatar').innerHTML=activeCreator&&detailPost?avatar(detailPost,'creator-avatar-lg'):'';
 $('#statusFilters').hidden=view!=='saved';
 const layout=$('#layout');layout.hidden=view==='history'||view==='creators';layout.setAttribute('aria-pressed',String(list));layout.setAttribute('aria-label',list?'Zur Kachelansicht wechseln':'Zur Listenansicht wechseln');layout.title=layout.getAttribute('aria-label');layout.innerHTML=icon(list?'grid':'list');
 const f=filtered(),content=$('#content');
 $('#resultCount').textContent=f.length.toLocaleString('de-DE')+(f.length===1?' Post':' Posts');
 if(!f.length){content.className='';content.innerHTML=emptyState()}
 else if(view==='creators'){const g=[...groupCreators(f)].sort((x,y)=>x[1][0].creator.localeCompare(y[1][0].creator,'de'));$('#resultCount').textContent=g.length+' Creator';content.className='creator-grid';content.innerHTML=g.map(([k,g])=>creatorTile(k,g)).join('')}
 else if(view==='history'){content.className='history';let html='',day='';for(const p of f){const d=historyDay(p.seenAt);if(d!==day){if(day)html+='</div></section>';day=d;html+=`<section class="history-day"><h2 class="history-date">${d}</h2><div class="list">`}html+=tile(p,true)}content.innerHTML=html+'</div></section>'}
 else{content.className=list?'list':'grid';content.innerHTML=f.map(p=>tile(p)).join('')}
 sync();
}
function sync(){document.querySelectorAll('[data-view]').forEach(b=>{const active=b.dataset.view===(activeCreator?'creators':activeSeries?'series':view);b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});document.querySelectorAll('[data-status]').forEach(b=>{b.classList.toggle('selected',b.dataset.status===status);b.setAttribute('aria-pressed',String(b.dataset.status===status))})}
function navigate(next){const hash=next==='all'?'':('#'+next);if(location.hash===hash)route();else location.hash=hash}
function route(){activeCreator='';activeSeries='';const hash=location.hash.slice(1);if(hash.startsWith('creator/')){try{activeCreator=decodeURIComponent(hash.slice(8))}catch{}view='library'}else if(hash.startsWith('serie/')){try{activeSeries=decodeURIComponent(hash.slice(6))}catch{}view='series';seriesJumpPending=true}else view=hash==='benachrichtigungen'?'notifs':['library','creators','history','saved','series'].includes(hash)?hash:'all';if(view!=='notifs')notifFresh.clear();$('#creatorFilter').value='';$('#search').value='';status='all';sync();render();window.scrollTo({top:0})}
window.addEventListener('hashchange',route);
function focusSearch(){if(view==='all'||view==='creators'||view==='series'||view==='notifs'||activeCreator)navigate('library');requestAnimationFrame(()=>$('#search').focus())}
const more=$('#moreMenu');
document.addEventListener('click',e=>{
 if(more.open&&!e.target.closest('#moreMenu'))more.open=false;
 const b=e.target.closest('button');if(!b)return;
 if(b.closest('.menu-panel'))more.open=false;
 if(b.dataset.view)navigate(b.dataset.view);
 if(b.dataset.status){status=b.dataset.status;render()}
 if(b.dataset.scroll){const track=b.closest('.row').querySelector('.row-track');track.scrollBy({left:Number(b.dataset.scroll)*track.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 if(b.hasAttribute('data-jump-current'))scrollToCurrent(true);
 if(b.dataset.season)document.getElementById('season-'+b.dataset.season)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 if(b.hasAttribute('data-search-force')){const creator=b.dataset.creator,name=b.dataset.name;searchStatus.set(searchKey(creator,name),{creator,name,state:'queued'});window.dispatchEvent(new CustomEvent('seen-series-search',{detail:[{creator,name,force:true}]}));render()}
 if(b.hasAttribute('data-refresh-feeds')){window.dispatchEvent(new CustomEvent('seen-feed-refresh'));toast('Suche auf Pawchive nach neuen Posts …')}
 if(b.dataset.action){const p=data().find(p=>p.id===b.dataset.id)||(!demoMode&&adoptFeedPost(b.dataset.id));if(!p)return;undoState={before:{...p},demo:demoMode};p[b.dataset.action]=!p[b.dataset.action];p.updatedAt=new Date().toISOString();if(b.dataset.action==='seen'){p.seenAt=p.seen?p.updatedAt:null;if(p.seen)p.saved=false}if(!demoMode){save();window.dispatchEvent(new CustomEvent('seen-local-change',{detail:p}))}if(activeSeries&&b.dataset.action==='seen'&&p.seen)seriesAdvance=p.id;render();toast(b.dataset.action==='saved'?(p.saved?'Für später gemerkt':'Aus der Merkliste entfernt'):(p.seen?'Als gesehen markiert':'Als ungesehen markiert'),true)}
 if(b.hasAttribute('data-close'))b.closest('dialog').close();
 if(b.hasAttribute('data-open-setup'))$('#setup').showModal();
 if(b.hasAttribute('data-import'))$('#file').click();
 if(b.hasAttribute('data-demo'))$('#demo').click();
 if(b.hasAttribute('data-reset-filters')){$('#search').value='';$('#creatorFilter').value='';status='all';render()}
});
$('#search').oninput=render;$('#creatorFilter').onchange=render;$('#sort').onchange=()=>{storePrefs();render()};$('#layout').onclick=()=>{list=!list;storePrefs();render()};$('#setupOpen').onclick=()=>$('#setup').showModal();$('#addOpen').onclick=()=>$('#add').showModal();$('#importTop').onclick=$('#importSetup').onclick=()=>$('#file').click();$('#demo').onclick=()=>{demoMode=true;undoState=null;render()};$('#exitDemo').onclick=()=>{demoMode=false;undoState=null;render()};$('#searchJump').onclick=focusSearch;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();focusSearch()}if(e.key==='Escape'&&more.open){more.open=false;more.querySelector('summary').focus()}if(e.key==='Escape'&&e.target===$('#search')){$('#search').value='';render();$('#search').blur()}});
// Shadow the top bar once the page scrolls.
const topbar=$('.topbar');addEventListener('scroll',()=>topbar.classList.toggle('scrolled',scrollY>8),{passive:true});

$('#file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>20*1024*1024)throw Error('Die Datei ist zu groß (max. 20 MB).');const parsed=JSON.parse(await file.text());const rows=Array.isArray(parsed)?parsed:parsed.posts;if(!Array.isArray(rows)||rows.length>50000)throw Error('Keine gültige Post-Liste gefunden.');const incoming=rows.map(normalize),map=new Map(posts.map(p=>[p.id,p]));for(const p of incoming){const old=map.get(p.id);map.set(p.id,{...old,...p,saved:!!(old?.saved||p.saved)})}posts=[...map.values()];demoMode=false;save();window.dispatchEvent(new CustomEvent('seen-local-import',{detail:posts}));render();toast(incoming.length+' Posts importiert');$('#setup').close()}catch(err){toast('Import fehlgeschlagen: '+err.message)}finally{e.target.value=''}};
// Copy-to-clipboard backup: works where downloads are blocked (Claude artifacts).
const backupJSON=()=>JSON.stringify({format:'paw-seen',version:2,posts:data()},null,2);
// Tells the script a backup was made, so its reminder on Pawchive resets.
const backupDone=()=>{if(!demoMode)window.dispatchEvent(new CustomEvent('seen-backup-done'))};
async function copyBackup(){const text=backupJSON(),count=data().length;try{await navigator.clipboard.writeText(text);backupDone();toast(`Backup mit ${count} ${count===1?'Post':'Posts'} kopiert. Füge es in eine Textdatei ein und speichere sie als .json.`)}catch{$('#backupText').value=text;$('#backupDialog').showModal();$('#backupText').focus();$('#backupText').select();toast('Kopiere den markierten Text mit Strg+C.')}}
$('#backupCopy').onclick=copyBackup;$('#backupCopySetup').onclick=copyBackup;
if(PROXY_ONLY){$('#backup').hidden=true;$('#backupSetup').hidden=true}
$('#backup').onclick=()=>{const blob=new Blob([backupJSON()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=demoMode?'seen-demo.json':'seen-backup.json';a.click();backupDone();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('#addForm').onsubmit=e=>{e.preventDefault();if(demoMode){toast('Bitte zuerst die Demo schließen.');return}const f=new FormData(e.target),info=urlInfo(f.get('url'));if(!info){toast('Bitte eine gültige Pawchive-Post-URL verwenden.');return}const old=posts.find(p=>p.id===info.id),p={...old,...info,title:f.get('title').trim()||`Post ${info.postId}`,creator:f.get('creator').trim()||`Creator ${info.creatorId}`,seen:f.has('seen'),saved:!f.has('seen'),updatedAt:new Date().toISOString(),seenAt:f.has('seen')?new Date().toISOString():null};posts=posts.filter(x=>x.id!==p.id).concat(p);save();window.dispatchEvent(new CustomEvent('seen-local-change',{detail:p}));e.target.reset();$('#add').close();render();toast('Post gespeichert')};

let script='';fetch('Pawchive_Gesehen.user.js?v=2.21.1',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(s=>{script=s;$('#scriptCode').value=s;updateCheck()}).catch(()=>{$('#scriptCode').value='Skript konnte nicht geladen werden. Bitte Seite neu laden.'});$('#copyScript').onclick=async()=>{if(!script){toast('Das Skript lädt noch.');return}try{await navigator.clipboard.writeText(script);toast('Vollständiger Code kopiert')}catch{$('#scriptCode').closest('details').open=true;$('#scriptCode').select();toast('Bitte den markierten Code mit Strg+C kopieren.')}};window.addEventListener('storage',e=>{if(e.key===KEY){try{const value=JSON.parse(e.newValue||'[]');if(Array.isArray(value)){posts=value;render()}}catch{}}});
// Script update: the connected script's version (sent on READY) against the one published next to this dashboard.
let connectedVersion='';
const olderVersion=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)<(y[i]||0);return false};
function updateCheck(){
 const bundled=(script.match(/@version\s+([\d.]+)/)||[])[1]||'',show=!!(connectedVersion&&bundled&&olderVersion(connectedVersion,bundled));
 $('#updateScript').hidden=!show;$('#moreMenu').classList.toggle('has-update',show);
 if(show)$('#updateLabel').textContent=`Skript-Update ${connectedVersion} → ${bundled}`;
}
window.addEventListener('seen-script-ready',e=>{connectedVersion=String(e.detail||'');updateCheck()});
$('#updateScript').onclick=async()=>{
 // The script is published as a GitHub gist (same address as its @updateURL); Violentmonkey shows its install page
 // for any opened *.user.js address. Claude's own files can't be opened in a tab (COOP), the gist can.
 $('#moreMenu').open=false;
 // GitHub and the browser keep the gist address up to 5 minutes; the version in the address always fetches the new file.
 const bundled=(script.match(/@version\s+([\d.]+)/)||[])[1]||String(Date.now());
 window.open('https://gist.githubusercontent.com/feeltheskill10-blip/2b3bbeae125026fe5d7ead5dc2440737/raw/Pawchive_Gesehen.user.js?v='+bundled,'_blank','noopener');
 toast('Violentmonkey zeigt im neuen Tab „Aktualisieren“. Danach Pawchive und dieses Dashboard neu laden.');
};
route();

// Keep the initial-letter fallback visible if a remote image is unavailable.
// A blocked or broken remote image is hidden and requested through the userscript instead.
document.addEventListener('error',event=>{const img=event.target;if(!(img instanceof HTMLImageElement)||!['post-thumbnail','creator-avatar','hero-image','hero-bg','creator-cover','creator-banner'].some(name=>img.classList.contains(name)))return;img.hidden=true;if(img.dataset.orig&&!img.src.startsWith('data:'))requestImage(img.dataset.orig)},true);
// ── Notifications (bell): every unseen episode post of a running series published in the last NOTIF_DAYS days
// becomes an entry, also when you are behind in that series. Older posts (backlog, series-search hits) never count as new.
// Entries are stored and stay until deleted with the trash icon, or until you have seen the episode.
// The badge counts unread entries; opening the list (or the history page) marks them read.
function saveNotifs(){try{localStorage.setItem(NOTIF_KEY,JSON.stringify({list:notifList,gone:[...notifGone].slice(-2000)}))}catch{}}
function markNotifsRead(){let changed=false;for(const x of notifList)if(!x.read){x.read=true;notifFresh.add(x.id);changed=true}if(changed)saveNotifs()}
function updateNotifs(series){
 if(!demoMode){
  const floor=Date.now()-NOTIF_DAYS*864e5,byId=new Map(notifList.map(x=>[x.id,x])),seen=new Set(posts.filter(p=>p.seen).map(p=>p.id)),before=JSON.stringify(notifList);
  for(const s of series){
   if(seriesComplete(s))continue;
   for(const {p} of s.eps.values()){
    if(p.seen||notifGone.has(p.id)||!((Date.parse(p.published)||0)>floor))continue;
    const old=byId.get(p.id),e={id:p.id,title:p.title||'',thumbnail:p.thumbnail||old?.thumbnail||'',url:p.url||old?.url||'',published:p.published,key:s.key,name:s.name,noSeason:!!s.noSeason,creator:s.ref.creator||'',h:hue(s.ref),read:!!old?.read,at:old?.at||Date.now()};
    if(old)Object.assign(old,e);else{notifList.push(e);byId.set(e.id,e)}
   }
  }
  notifList=notifList.filter(x=>!seen.has(x.id)).sort((x,y)=>(Date.parse(y.published)||0)-(Date.parse(x.published)||0));
  // Cap: the oldest entries beyond 300 count as deleted, so they don't come back.
  for(const x of notifList.splice(300))notifGone.add(x.id);
  if(JSON.stringify(notifList)!==before)saveNotifs();
 }
 showNotifState();
}
function showNotifState(){
 // Entries arriving while the list or the history page is open are read right away.
 if(!$('#notifPanel').hidden||view==='notifs')markNotifsRead();
 const n=notifList.filter(x=>!x.read).length,c=$('#notifCount');
 c.hidden=!n;c.textContent=n>9?'9+':String(n);
 $('#notifBtn').setAttribute('aria-label',n?`Benachrichtigungen: ${n} neue Folge${n===1?'':'n'}`:'Benachrichtigungen');
 if(!$('#notifPanel').hidden)drawNotifs();
}
// One entry, in the list and on the history page. The trash button sits next to the link (a button inside a link is not allowed).
function notifRow(x,page){
 const code=postEpisodes(x,x.noSeason),label=x.name+(code?' · '+code:''),isNew=!x.read||notifFresh.has(x.id);
 const open=page&&/^https:\/\//.test(x.url)?`<a class="notif-open" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" title="Auf Pawchive öffnen" aria-label="${esc(label)} auf Pawchive öffnen">Öffnen<span aria-hidden="true">↗</span></a>`:'';
 return `<div class="notif-item${isNew?' is-new':''}"><a class="notif-link" href="#serie/${encodeURIComponent(x.key)}"><span class="notif-thumb" style="--h:${Number(x.h)||0}">${image(x)}</span><span class="notif-text"><b>${isNew?'<i class="notif-dot" title="Neu"></i>':''}${esc(label)}</b><small>${esc(x.creator)} · ${esc(date(x.published))}</small></span></a>${open}<button class="notif-del" data-notif-del="${esc(x.id)}" title="Benachrichtigung löschen" aria-label="Benachrichtigung löschen: ${esc(label)}">${icon('trash')}</button></div>`;
}
function notifClear(){return `<button class="notif-clear" data-notif-clear title="Alle Benachrichtigungen löschen">${icon('trash')}Alle löschen</button>`}
// The list shows the newest NOTIF_POP entries; the link to the history page is always there, whatever the count.
// Rebuilt only when its content changed, so frequent data refreshes keep the list's scroll position and images.
function drawNotifs(){
 const n=notifList.length;
 const html=`<div class="notif-head"><span>Neue Folgen</span>${n>1?notifClear():''}</div>`+(n?notifList.slice(0,NOTIF_POP).map(x=>notifRow(x,false)).join('')
  :`<p class="notif-empty">Keine neuen Folgen. ${NOTIF_EMPTY}</p>`)
  +`<a class="notif-all" href="#benachrichtigungen">Alle anzeigen${icon('arrow')}</a>`;
 if(html!==notifHtml){notifHtml=html;$('#notifPanel').innerHTML=html}
}
// History page (#benachrichtigungen): the same entries as the bell, all of them.
function renderNotifPage(){
 const n=notifList.length,content=$('#content');
 $('#creatorBack').hidden=true;$('#detailAvatar').hidden=true;$('#detailAvatar').innerHTML='';
 $('#pageEyebrow').textContent='Glocke';$('#pageTitle').textContent='Benachrichtigungs­verlauf';
 $('#pageDescription').textContent='Neue Folgen deiner Serien. Sie bleiben hier, bis du sie löschst oder die Folge gesehen hast.';
 $('#resultCount').textContent=n+(n===1?' Folge':' Folgen');
 content.className=n?'notif-page':'';
 content.innerHTML=n?`<div class="notif-page-head">${notifClear()}</div>`+notifList.map(x=>notifRow(x,true)).join('')
  :`<div class="empty"><div class="empty-icon">${icon('bell')}</div><h3>Keine Benachrichtigungen.</h3><p>${NOTIF_EMPTY}</p></div>`;
}
// Closing marks everything read; the "new" dots stay only when "Alle anzeigen" leads to the history page.
function closeNotifs(keepDots){if($('#notifPanel').hidden)return;markNotifsRead();$('#notifPanel').hidden=true;$('#notifBtn').setAttribute('aria-expanded','false');if(!keepDots&&view!=='notifs')notifFresh.clear();showNotifState()}
$('#notifBtn').addEventListener('click',()=>{
 if(!$('#notifPanel').hidden){closeNotifs();return}
 $('#notifPanel').hidden=false;$('#notifBtn').setAttribute('aria-expanded','true');showNotifState();
});
// Trash (list and history page): deletes one entry or all of them; keyboard focus moves to the next entry's trash.
document.addEventListener('click',e=>{
 const one=e.target.closest('[data-notif-del]'),all=e.target.closest('[data-notif-clear]');if(!one&&!all)return;
 const scope=one?.closest('#notifPanel')||all?.closest('#notifPanel')?'#notifPanel':'#content';
 const at=one?[...document.querySelectorAll(scope+' [data-notif-del]')].indexOf(one):0;
 for(const x of notifList)if(all||x.id===one.dataset.notifDel)notifGone.add(x.id);
 notifList=notifList.filter(x=>!notifGone.has(x.id));saveNotifs();
 if(view==='notifs')render();else showNotifState();
 const left=document.querySelectorAll(scope+' [data-notif-del]');(left[Math.min(at,left.length-1)]||$('#notifBtn')).focus();
});
// No stopPropagation on the bell: the "more" menu has to close when the bell opens (and the other way round).
// A clicked trash button is already gone from the page here (list redrawn), so detached targets don't count as outside.
document.addEventListener('click',e=>{if(e.target.isConnected&&(!e.target.closest('#notif')||e.target.closest('.notif-link,.notif-all')))closeNotifs(!!e.target.closest('.notif-all'))});
// Test from the browser console (F12): seenTestNotifs(8) adds 8 made-up new episodes of your series (default 3).
// They behave like real entries and stay until deleted; your collection is not touched.
window.seenTestNotifs=(count=3)=>{
 const now=Date.now(),ser=buildSeries(posts);if(!ser.length)return 'Noch keine Serie erkannt.';
 for(let i=0;i<count;i++){const s=ser[i%ser.length];notifList.unshift({id:`test/${now}/${i}`,title:`${s.name} ${s.last.s}x${s.last.e+1+i}`,thumbnail:s.cover?.thumbnail||'',url:'',published:new Date(now-i*6e4).toISOString(),key:s.key,name:s.name,noSeason:!!s.noSeason,creator:s.ref.creator||'',h:hue(s.ref),read:false,at:now})}
 notifList.sort((x,y)=>(Date.parse(y.published)||0)-(Date.parse(x.published)||0));saveNotifs();render();
 return count+' Test-Benachrichtigungen hinzugefügt';
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#notifPanel').hidden){closeNotifs();$('#notifBtn').focus()}});
