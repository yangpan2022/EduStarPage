/* US course finder page: map, rounds, filters, list and details.
   The courses stay on the server (public/api/courses.php); only the ones on screen are sent here.
   Without a member, gate(resume) asks the visitor to register and then carries on. */
import { ask } from "../courses/remote";
import { CLEAR, tease } from "../courses/tease.js";
import { ALIAS, kind, rate, usNz as nz } from "./shared.js";
import { ZH } from "./zh.js";
/** @param {HTMLElement} root @param {{meta: any, member: any, lang: string, gate: (resume: () => void) => void}} options */
export function mount(root,{meta,member,lang,gate}){
const abort=new AbortController(),{signal}=abort,eyes=[];
const watch=(f,e)=>{const o=new ResizeObserver(f);o.observe(e);eyes.push(o)};
const $=i=>root.querySelector('#'+i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=meta,U=structuredClone(meta.u),store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
let zh=lang==='zh';
const t=(s,o={})=>{let x=zh&&ZH[s]||s;for(const k in o)x=x.replace('{'+k+'}',o[k]);return x};
const safe=u=>/^https?:\/\//.test(u||'')?u:'',link=(u,s)=>safe(u)?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a>`:'';
const now=new Date(),today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
const MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const day=d=>{if(!d)return'';const[y,m,n]=d.split('-').map(Number);return zh?`${y}年${m}月${n}日`:`${n} ${MON[m-1]} ${y}`};
const cls=c=>{const m=/^Fall (\d{4})$/.exec(c);return zh&&m?m[1]+' 年秋季':c};
/* Chinese for simple decision dates; anything more complicated keeps the university's English wording */
const FM=['january','february','march','april','may','june','july','august','september','october','november','december'];
const nd=s=>{s=s||'';if(!zh||!s)return s;const x=s.trim().toLowerCase(),mo='('+FM.join('|')+')',mi=m=>FM.indexOf(m)+1+'月';
 if(x==='rolling')return'滚动公布';let a=x.match(new RegExp('^(by |on or before )?(\\d{1,2}) '+mo+'(?: (\\d{4}))?$'));
 if(a)return(a[4]?a[4]+'年':'')+mi(a[3])+a[2]+'日'+(a[1]?'前':'');
 a=x.match(new RegExp('^(by )?(?:the )?(early|mid|late|end of)?[- ]?'+mo+'(?: (\\d{4}))?$'));
 if(a)return(a[4]?a[4]+'年':'')+mi(a[3])+({early:'上旬',mid:'中旬',late:'下旬','end of':'底'}[a[2]]||'')+(a[1]?'前':'');return s};
const zn=()=>zh?'<p class="note">学院、课程名称与各校的具体说明保留英文原文，方便与官网核对。</p>':'';
const pc=r=>(r>=10?Math.round(r*10)/10:Math.round(r*100)/100)+'%';
const pr=r=>(r.ap?t('about')+' ':'')+pc(r.rate);
const E=[['major','Apply to the major','You name this major on the application and are admitted to it.'],['school','Apply to the school or college','You are admitted to the school or college, then declare this major inside it.'],['univ','Apply to the university','You are admitted to the university as a whole and declare a major later.'],['later','Not open to first-years','You cannot enter this course from high school. You enrol first, then apply internally.'],['special','Separate application','This course needs its own application, audition, portfolio or joint-programme form.']];
const R=[['','Any round','Choose a round to see only the universities that offer it, with that round’s deadline and acceptance rate on each card.'],
['ED','Early Decision','Binding. You may apply to one university this way, and must enrol if admitted and the aid offer works for you. Deadlines are usually in early November.'],
['ED2','Early Decision II','Binding, like Early Decision, but with a later deadline, usually in January. Useful if a first early application was not successful.'],
['EA','Early Action','Not binding. You hear back early and can still apply elsewhere and decide by spring.'],
['REA','Restrictive or Single-Choice Early Action','Not binding, but it limits which other private universities you may apply to early.'],
['RD','Regular Decision','Not binding. The main round, usually due in January, with decisions by about 1 April. University of California applications are due earlier.'],
['ROLL','Rolling','Applications are read as they arrive, so earlier is safer.']];
/* rates: newest class first; a round code of ED covers ED1 */
const scopeName=(u,s)=>s==='univ'?t('Whole university'):s.startsWith('major:')?s.slice(6):(u.schools.find(x=>x.id===s)||{}).name||s;
/* many universities publish one rate for ED I and ED II together: show it on both, marked as combined */
const roundRate=(u,code)=>{const f=/^ED/.test(code)?'ED':/^EA/.test(code)?'EA':'',many=f&&u.rounds.filter(r=>r.code.startsWith(f)).length>1;
 const exact=rate(u,'univ',x=>x===code||(!many&&f&&x.startsWith(f))||(/^(REA|SCEA)$/.test(code)&&/^(REA|SCEA)$/.test(x))||(/^UC/.test(code)&&x==='Overall'));if(exact)return exact;
 const c=many&&rate(u,'univ',x=>x===f);return c?{...c,both:f}:undefined};
const both=x=>x.both?', '+t(x.both+' I and II combined'):'';
for(const u of U){u.kinds=new Set(u.kinds);if(u.logo)u.logo='/images/universities/us/'+u.logo;u.tx=nz([u.name,u.zh,ALIAS[u.slug],u.city].join(' '))}
/* only the courses the server has sent, by number */
const P=new Map(),byslug=new Map(U.map(u=>[u.slug,u]));
const hold=c=>{const o={...P.get(c.i),...c,u:U[c.ui]};o.s={name:c.s};o.a=c.a?{name:c.a}:null;P.set(c.i,o);return o};
const holdU=us=>{for(const i in us){const u=U[i],{logo,...x}=us[i];if(!u.full)Object.assign(u,x)}};
const list=k=>{try{return JSON.parse(store(k))||[]}catch{return[]}};
let saved=new Set(list('us-saved'));
/* saved universities; saving a course saves its university too */
let savedU=new Set((store('us-saved-u')==null?[...saved].map(k=>k.split('|')[0]):list('us-saved-u')).filter(k=>byslug.has(k)));
const mine=()=>member?savedU:new Set();
const keep=()=>{store('us-saved',JSON.stringify([...saved]));store('us-saved-u',JSON.stringify([...savedU]))};
const ubtn=u=>`<button class="btn" type="button" data-su="${U.indexOf(u)}" aria-pressed="${mine().has(u.slug)}">${t(mine().has(u.slug)?'Saved':'Save')}</button>`;
function marks(){for(const x of root.querySelectorAll('[data-s],[data-su]')){const on=x.dataset.s?member&&saved.has(P.get(+x.dataset.s).k):mine().has(U[+x.dataset.su].slug);x.setAttribute('aria-pressed',on);x.textContent=t(on?'Saved':'Save')}
 $('saved').textContent=t('Saved')+(member?' ('+(S.view==='c'?saved:savedU).size+')':'');$('saved').setAttribute('aria-pressed',S.only);$('cmp').disabled=!saved.size;$('cmp').hidden=!member||S.view!=='c';warn();$('ms').textContent='★ '+t('Saved Universities')+' ('+mine().size+')';$('ms').disabled=!mine().size&&!mp;$('ms').setAttribute('aria-pressed',mp);$('mu').setAttribute('aria-pressed',!mp&&!S.states.size&&pts.length===U.length)}
const blank=()=>({round:'',open:false,q:'',unis:new Set(),field:'',entry:'',chance:'',tests:'',states:new Set(),sch:null,view:'c',only:false,sort:'usn',n:30});
let S=blank();
const CH=[['','Any'],['0-10','Under 10%'],['10-25','10% to 25%'],['25-50','25% to 50%'],['50-101','Over 50%']],TS=[['','Any'],['required','Required'],['optional','Optional'],['blind','Not considered'],['flexible','Test-flexible'],['recommended','Recommended']];
const hit=(h,w)=>h.includes(' '+w);
const sorts={c:[['usn','US News rank'],['qs','QS World rank'],['rate','Acceptance rate, low to high'],['rateh','Acceptance rate, high to low'],['name','Course name']],u:[['usn','US News rank'],['qs','QS World rank'],['rate','Acceptance rate, low to high'],['rateh','Acceptance rate, high to low'],['name','University name']]};
const cmpU=(a,b)=>({usn:()=>a.usn-b.usn,qs:()=>(a.qs||999)-(b.qs||999)||a.usn-b.usn,rate:()=>(a.ov?a.ov.rate:999)-(b.ov?b.ov.rate:999),rateh:()=>(b.ov?b.ov.rate:-1)-(a.ov?a.ov.rate:-1),name:()=>a.name.localeCompare(b.name)}[S.sort]()||a.usn-b.usn||a.name.localeCompare(b.name));
const uname=u=>zh&&u.zh?u.zh:u.name;
const logo=u=>u.logo?`<div class="logo${u.slug==='marquette-university'?' dk':''}"><img src="${u.logo}" alt="" loading="lazy"></div>`:`<div class="logo tx">${esc(u.name)}</div>`;
const chips=(u,all)=>`<ul class="rs">${u.rounds.filter(r=>all||kind(r.code)!=='OTHER').map(r=>{const x=roundRate(u,r.code),past=r.deadline&&r.deadline<today;return`<li class="${past?'past':''} ${S.round&&kind(r.code)===S.round?'on':''}"><b>${esc(t(r.name))}</b>${r.deadline?day(r.deadline)+(past?' · '+t('closed'):''):t('See details')}${r.cycle!=='2026-27'?' · '+t('last cycle’s date'):''}${x?'<br>'+pr(x)+' '+t('admitted')+' ('+esc(x.class)+both(x)+')':''}</li>`}).join('')}</ul>`;
const facts=(u,r)=>`<div class="facts"><div><span>US News</span><b>#${u.usn}</b></div><div><span>QS World</span><b>${u.qs?'#'+u.qs:t('Outside top 100')}</b></div>${r?`<div><span>${t('Acceptance rate')}</span><b>${pr(r)}</b></div><div><span>${t('Rate is for')}</span><b>${esc(r.sn||scopeName(u,r.scope))}, ${esc(cls(r.class))}</b></div>`:`<div><span>${t('Acceptance rate')}</span><b>${t('Not published')}</b></div>`}<div><span>SAT / ACT</span><b>${t((TS.find(x=>x[0]===u.tests)||[])[1]||'')}</b></div></div>`;
const via=p=>p.e===3?`<span class="b later">${t(E[3][1])}</span> ${p.a?t('First-years enter')+' <b>'+esc(p.a.name)+'</b>, '+t('then apply internally')+'.':''}`:`${t('You apply through')} <b class="c">${esc(p.a?p.a.name:t('the whole university'))}</b> <span class="b ${E[p.e][0]}">${t(p.e===2?'Choose your major later':E[p.e][1])}</span>${p.ai!==p.si?`<br>${t('Awarded by')} <b>${esc(p.s.name)}</b>`:''}`;
const on=p=>member&&saved.has(p.k);
const card=p=>`<li><div class="tile">${logo(p.u)}</div><div class="hd"><h3><button type="button" data-p="${p.i}">${esc(p.n)}</button> <span class="meta">${esc(p.deg)}</span></h3><p class="uni">${esc(uname(p.u))}</p><p class="meta">${esc(p.u.city)}, ${esc(p.u.state)} · ${t(p.u.control)}</p></div><div class="rq"><p class="via">${via(p)}</p>${p.cap?`<p class="note">${esc(p.cap)}</p>`:''}${chips(p.u)}</div><div class="side">${facts(p.u,p.rate)}<div class="acts"><button class="btn" type="button" data-s="${p.i}" aria-pressed="${!!on(p)}">${t(on(p)?'Saved':'Save')}</button><button class="btn" type="button" data-p="${p.i}">${t('Details')}</button></div></div></li>`;
const ucard=([u,n])=>`<li><div class="tile">${logo(u)}</div><div class="hd"><h3><button type="button" data-u="${U.indexOf(u)}">${esc(uname(u))}</button></h3><p class="meta">${esc(u.city)}, ${esc(u.state)} · ${t(u.control)}</p></div><div class="rq"><p class="note">${esc(u.entry_model)}</p>${chips(u,1)}</div><div class="side">${facts(u,u.ov)}<div class="acts">${n?`<button class="btn" type="button" data-in="${U.indexOf(u)}">${t('{n} courses',{n})}</button>`:`<span class="note">${t('Majors not listed')}</span>`}<button class="btn" type="button" data-u="${U.indexOf(u)}">${t('Details')}</button>${ubtn(u)}</div></div></li>`;
let res=[],total=0,mapU=[],most=1/0,turn=0,trouble='';
/* saved universities: starred ones only on the map, listed under it */
let mp=false,shot=null,shotUrl='';
/* the application plan a family intends to use at each saved university */
let plan={};try{plan=JSON.parse(store('us-plan'))||{}}catch{}
const ropt=u=>u.rounds.filter(r=>r.code==='Peabody-RD'||kind(r.code)!=='OTHER'&&!/-(music|arts?|aud|dramamusic)$/i.test(r.code)),rkey=r=>r.code+'|'+r.name,picked=u=>ropt(u).find(r=>rkey(r)===plan[u.slug]);
function clash(){const l=[...mine()].map(k=>byslug.get(k)).filter(u=>u.full).map(u=>({u,r:picked(u)})).filter(x=>x.r).map(x=>({...x,k:kind(x.r.code)})),nm=a=>a.map(x=>esc(uname(x.u))).join(zh?'、':', '),m=[];
 for(const[k,s]of[['ED','You can choose Early Decision (round I) at only one university.'],['ED2','You can choose Early Decision II at only one university.']]){const a=l.filter(x=>x.k===k);if(a.length>1)m.push(`<b>${t(s)}</b> ${nm(a)}`)}
 for(const x of l)if(x.r.restrictive){const a=l.filter(y=>y!==x&&(y.k==='ED'||y.k==='REA'||y.k==='EA'&&y.u.control==='Private'&&/^(REA|SCEA)/.test(x.r.code)&&x.u.slug!=='university-of-notre-dame'));if(a.length)m.push(`<b>${t('{u} limits other early applications.',{u:esc(uname(x.u))})}</b> ${t('Check against')}: ${nm(a)}. ${esc(x.r.limits)}`)}
 return m}
const warn=()=>{const e=$('pwarn');if(e){const m=clash();e.hidden=!m.length;e.innerHTML=m.map(x=>`<p>${x}</p>`).join('')}};
const plans=u=>{const i=U.indexOf(u),p=picked(u),l=ropt(u);let x='';if(p){const q=roundRate(u,p.code),past=p.deadline&&p.deadline<today;x=`<p class="note pd">${p.deadline?t('Deadline')+' <b>'+day(p.deadline)+'</b>'+(past?' · '+t('closed'):'')+(p.cycle!=='2026-27'?' · '+t('last cycle’s date'):''):t('Deadline')+' '+t('Not confirmed')} · ${t(p.binding?'Binding: you must enrol if admitted':p.restrictive?'Not binding, but limits other early applications':'Not binding')}${q?` · <b>${pr(q)}</b> ${t('admitted')} (${esc(cls(q.class))}${both(q)})`:''}</p>`}
 return`<div class="pl" role="group" aria-label="${esc(t('Application plan')+': '+uname(u))}"><span>${t('Application plan')}</span>${l.map((r,j)=>`<button type="button" data-pl="${i},${j}" aria-pressed="${r===p}">${esc(t(r.name))}</button>`).join('')}${x}</div>`};
const murow=u=>{const i=U.indexOf(u);return`<li>${logo(u)}<div class="mi"><h3><button type="button" data-u="${i}">${esc(uname(u))}</button></h3><p class="note">${esc(u.city)}, ${esc(u.state)} · ${t(u.control)}</p></div><p class="mr">US News <b>#${u.usn}</b><br>${t('Acceptance rate')} <b>${u.ov?pr(u.ov):t('Not published')}</b></p><div class="ma"><button class="btn" type="button" data-u="${i}">${t('Details')}</button>${ubtn(u)}</div>${plans(u)}</li>`};
const openPanel=async()=>{await need(async()=>{await fullU([...savedU]);return 1});panel()};
function panel(){const e=$('mpan'),y=e.scrollTop;e.hidden=!mp;$('ms').setAttribute('aria-expanded',mp);
 e.innerHTML=!mp?'':mine().size?`<div class="ptop"><button class="btn" type="button" id="simg">${t('Save as image')}</button></div><div id="pwarn" role="status" hidden></div><ul>${[...savedU].map(k=>byslug.get(k)).filter(u=>u.full).sort(cmpU).map(murow).join('')}</ul>`:`<p class="note" style="padding-top:14px">${t('Press Save on a university to keep it here.')}</p>`;e.scrollTop=y}
const TROUBLE={slow:'That was a lot of searches in a short time. Please wait a little, then try again.',limit:'You have reached today’s limit for viewing courses. Please come back tomorrow, or book a session with our counsellor.',guest:'You have reached today’s preview limit. Register to keep searching.',other:'The search didn’t load. Check your connection and try again.'};
const fault=e=>{if(e.message==='register')member=null;trouble=TROUBLE[e.message==='limit'&&!member?'guest':e.message]||TROUBLE.other};
const query=()=>({q:S.q,view:S.view,sort:S.sort,round:S.round,open:S.open,field:S.field,entry:S.entry,chance:S.chance,tests:S.tests,unis:[...S.unis],states:[...S.states],...(S.sch?{sch:[S.sch.ui,S.sch.si]}:{}),...(S.only?{only:true,saved:[...saved],savedU:[...savedU]}:{})});
/* full records of the saved universities, needed for their application plans */
async function fullU(slugs){const need=slugs.filter(k=>!byslug.get(k).full);if(need.length)holdU((await ask({a:'us-get',u:need})).us)}
async function fullP(keys){const have=new Map([...P.values()].filter(p=>p.full&&p.u.full).map(p=>[p.k,p])),need=keys.filter(k=>!have.has(k));
 for(let i=0;i<need.length;i+=20){const x=await ask({a:'us-get',p:need.slice(i,i+20)});holdU(x.us);for(const c of x.p){const p=hold({...c,full:1});have.set(p.k,p)}}
 return keys.map(k=>have.get(k)).filter(Boolean)}
/* draw() asks the server again; draw(1) only redraws what is here; draw(2) adds the next page */
async function draw(how){if(how===1&&!S.only){paint();return}const me=++turn;
 try{const x=await ask({a:'us',...query(),from:how===2?res.length:0});if(me!==turn||signal.aborted)return;
  holdU(x.us);const rows=S.view==='c'?x.rows.map(hold):x.rows.map(([i,n])=>[U[i],n]);res=how===2?[...res,...rows]:rows;total=x.n;most=x.max;mapU=x.map.map(i=>[U[i]]);trouble='';
 }catch(e){if(me!==turn||signal.aborted)return;const was=member;fault(e);if(was&&!member){S.only=false;return draw()}if(how!==2){res=[];total=0}}
 paint()}
function paint(){const rest=total-res.length,none=S.only&&!(S.view==='c'?saved:savedU).size,join=`<button class="btn nv" type="button" data-join>${t('Register free')}</button>`;
 $('count').textContent=trouble&&!res.length?'':t(S.view==='c'?(total===1?'1 course':'{n} courses'):(total===1?'1 university':'{n} universities'),{n:total.toLocaleString()});
 const cards=res.map(S.view==='c'?card:ucard);
 $('list').innerHTML=trouble?cards.join('')+`<li class="empty" role="alert"><h3>${t(trouble)}</h3>${member?'':join}</li>`:!res.length?`<li class="empty"><h3>${t(none?'Nothing saved yet':'No matches')}</h3><p class="note">${t(none?S.view==='c'?'Press Save on a course to keep it here.':'Press Save on a university to keep it here.':'Try a shorter search, or remove a filter above.')}</p></li>`
  :!member?tease(cards,`<h3>${total>CLEAR?t(S.view==='c'?'Register to see all {n} courses':'Register to see all {n} universities',{n:total.toLocaleString()}):t('Register to see the full entry requirements')}</h3><p>${t('Registering is free. You can then see every result, open full entry requirements, and save and compare courses.')}</p>${join}`)
  :cards.join('')+(rest>0&&res.length>=most?`<li class="empty"><p class="note">${t('These are the first {n} results. Add a filter or a more exact search to see others.',{n:most})}</p></li>`:'');
 $('more').hidden=!member||rest<1||res.length>=most||!!trouble;$('more').textContent=t('Show {n} more',{n:Math.min(30,rest)});
 $('tc').setAttribute('aria-selected',S.view==='c');$('tu').setAttribute('aria-selected',S.view==='u');if(S.states.size)mp=false;drawMap(mapU);panel();marks();
 $('st').innerHTML=stOpts();$('st').value=S.states.size>1?'many':[...S.states][0]||'';
 for(const b of $('rounds').children)b.setAttribute('aria-pressed',b.dataset.r===S.round);
 const r=R.find(x=>x[0]===S.round);$('rexp').textContent=t(r[2]);
 const c=[];if(S.round)c.push(['round',t(r[1])]);if(S.open)c.push(['open',t('Deadline ahead')]);for(const x of S.unis)c.push(['u:'+x,uname(U.find(u=>u.slug===x))]);for(const x of S.states)c.push(['st:'+x,sname(x)]);if(S.sch)c.push(['sch',S.sch.name]);if(S.field)c.push(['field',t(D.fields[+S.field])]);if(S.entry)c.push(['entry',t(E.find(x=>x[0]===S.entry)[1])]);if(S.chance)c.push(['chance',t(CH.find(x=>x[0]===S.chance)[1])]);if(S.tests)c.push(['tests','SAT / ACT: '+t(TS.find(x=>x[0]===S.tests)[1])]);
 $('chips').innerHTML=c.map(([k,l])=>`<button type="button" data-x="${esc(k)}" aria-label="${esc(t('Remove'))} ${esc(l)}">${esc(l)} ×</button>`).join('')}
const stOpts=()=>`<option value="">${esc(t('All states'))}</option>${S.states.size>1?`<option value="many">${esc(t('{n} states',{n:S.states.size}))}</option>`:''}${[...HAS].sort((a,b)=>sname(a).localeCompare(sname(b),zh?'zh':'en')).map(s=>`<option value="${s}">${esc(sname(s))} (${U.filter(u=>u.state===s).length})</option>`).join('')}`;
const opts=(id,l,v)=>{$(id).innerHTML=l.map(([a,b])=>`<option value="${esc(a)}">${esc(t(b))}</option>`).join('');$(id).value=v};
function unis(){const q=nz($('uq').value).trim();$('unis').hidden=!q;$('unis').innerHTML=`<div class="ul">${U.slice().sort((a,b)=>a.name.localeCompare(b.name)).filter(u=>!q||q.split(' ').every(w=>hit(u.tx,w))).map(u=>`<label><input type="checkbox" value="${u.slug}" ${S.unis.has(u.slug)?'checked':''}>${esc(uname(u))}<i>#${u.usn}</i></label>`).join('')||`<p class="hint" style="padding:8px">${t('No university found')}</p>`}</div>`}
function frame(){
 for(const e of root.querySelectorAll('[data-t]')){e.dataset.t=e.dataset.t||e.textContent;e.textContent=t(e.dataset.t)}
 $('q').placeholder=t('Course, university, college or state');$('uq').placeholder=t('Find a university');
 $('rounds').innerHTML=R.map(([k,l])=>`<button type="button" data-r="${k}">${esc(t(l))}${k?` (${U.filter(u=>u.kinds.has(k)).length})`:''}</button>`).join('');
 opts('field',[['','All fields'],...D.fields.map((f,i)=>[i,f])],S.field);opts('entry',[['','Any'],...E.map(e=>[e[0],e[1]])],S.entry);opts('chance',CH,S.chance);opts('tests',TS.filter(x=>!x[0]||U.some(u=>u.tests===x[0])),S.tests);opts('sort',sorts[S.view==='c'?'c':'u'],S.sort);unis()}
/* details */
const row=(k,v)=>v?`<dt>${t(k)}</dt><dd>${v}</dd>`:'';
const ORD=['Overall','ED','ED1','ED2','EA','EA1','EA2','REA','SCEA','RD','Non-ED','Rolling'];
function roundsTable(u){return`<div class="scroll"><table class="t rt"><thead><tr><th>${t('Option')}</th><th>${t('Deadline')}</th><th>${t('Decision')}</th><th class="n">${t('Acceptance rate')}</th></tr></thead><tbody>${u.rounds.map(r=>{const x=roundRate(u,r.code);return`<tr><th scope="row">${esc(t(r.name))}<small>${t(r.binding?'Binding: you must enrol if admitted':r.restrictive?'Not binding, but limits other early applications':'Not binding')}${r.limits?(zh?'。':'. ')+esc(r.limits):''}</small></th><td>${r.deadline?day(r.deadline):t('Not confirmed')}${r.deadline&&r.deadline<today?`<small>${t('closed')}</small>`:''}${r.cycle!=='2026-27'?`<small>${t('last cycle’s date')}</small>`:''}</td><td>${esc(nd(r.notify))}<small>${link(r.url,t('Source'))}</small></td><td class="n">${x?`${pr(x)}<small>${esc(cls(x.class))}${both(x)}</small>`:`<small>${t('Not published')}</small>`}</td></tr>`}).join('')}</tbody></table></div>${u.no_ed?`<p class="note">${t('This university has no Early Decision.')}</p>`:''}`}
function ratesTable(u,only){let l=u.rates.slice();if(only)l=l.filter(only);if(!l.length)return`<p class="note">${t('No acceptance rates published on the pages we checked.')}</p>`;
 const o=s=>s==='univ'?0:s.startsWith('major:')?2:1;l.sort((a,b)=>o(a.scope)-o(b.scope)||scopeName(u,a.scope).localeCompare(scopeName(u,b.scope))||b.class.localeCompare(a.class)||ORD.indexOf(a.round)-ORD.indexOf(b.round)||a.res.localeCompare(b.res));
 return`<div class="scroll"><table class="t"><thead><tr><th>${t('Who')}</th><th>${t('Round')}</th><th>${t('Class')}</th><th class="n">${t('Rate')}</th></tr></thead><tbody>${l.map(r=>`<tr><th scope="row">${esc(scopeName(u,r.scope))}${r.res!=='all'?`<small>${t(r.res)}</small>`:''}</th><td>${t(r.round)}</td><td>${esc(cls(r.class))}<small>${link(r.url,r.source)}${r.calc?' · '+t('worked out from published counts'):''}</small></td><td class="n"><b>${pr(r)}</b>${r.applied&&r.admitted?`<small>${r.admitted.toLocaleString()} / ${r.applied.toLocaleString()}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`}
function reqs(u,extra){const q=u.req,j=(...a)=>a.filter(Boolean).map(esc).join('<br>');return`<dl>${row('School subjects',extra?`<b>${esc(extra)}</b>`:'')}${row('High-school courses',j(q.hs)+(q.hs?' '+link(q.hs_url,t('Source')):''))}${row('IB Diploma',j(q.ib))}${row('A-Level',j(q.al))}${row('SAT / ACT policy',`<b>${t((TS.find(x=>x[0]===q.tests)||[])[1]||'')}</b><br>${esc(q.tests_note)} ${link(q.tests_url,t('Source'))}`)}${row('Middle 50% scores',[q.sat&&`SAT ${q.sat.join('–')}`,q.act&&`ACT ${q.act.join('–')}`].filter(Boolean).join(' · ')+((q.sat||q.act)&&q.sat_class?` (${esc(q.sat_class)})`:''))}${row('English tests',[q.ielts&&'IELTS '+q.ielts,q.toefl&&'TOEFL '+q.toefl,q.det&&'Duolingo '+q.det].filter(Boolean).join(' · ')+(q.eng_note?`<br>${esc(q.eng_note)}`:'')+' '+link(q.eng_url,t('Source')))}${row('Essays and documents',j(q.materials))}${row('Aid for international students',j(q.aid_intl))}${row('Apply on',esc((u.platforms||[]).join(', '))+(u.fee_usd?` · US$${u.fee_usd} ${t('fee')}`:''))}${row('Published tuition 2026-27',esc(u.tu==='N/A'?'':u.tu))}${row('Undergraduates',esc(u.ug))}</dl>`}
const gaps=u=>u.gaps&&u.gaps.length?`<section><h3>${t('What we could not confirm')}</h3><ul>${u.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></section>`:'';
const srcs=u=>`<section><h3>${t('Official pages')}</h3><p>${[[u.url_adm,'First-year admissions'],[u.url_programs,'List of majors'],[u.entry_url,'How majors and colleges work'],[u.url_cds,'Common Data Set']].map(([a,b])=>link(a,t(b))).filter(Boolean).join(' · ')}</p><p class="note">${t('Checked on')} ${day(u.checked)}</p></section>`;
const head=(u,h,sub,btn)=>`<div class="dh">${logo(u)}<div><h2 id="dt">${esc(h)}</h2><p>${sub}</p></div>${btn}<button class="btn" type="button" data-close>${t('Close')}</button></div>`;
function show(html,wide){const d=$('dlg');d.className=wide?'wide':'';d.innerHTML=html;if(!d.open)d.showModal();d.querySelector('.db').scrollTop=0}
/* loads what a dialog needs; says so on the page if that fails */
async function need(work){try{return await work()}catch(e){fault(e);if($('dlg').open)$('dlg').close();paint();$('list').querySelector('[role=alert]')?.scrollIntoView({block:'center'});trouble='';return null}}
async function course(i){if(!member)return gate(()=>course(i));
 const x=P.get(i)?.same&&P.get(i).u.full?P.get(i):await need(async()=>{const x=await ask({a:'us-get',p:[i]});holdU(x.us);return hold({...x.p[0],full:1,same:x.same.map(hold)})});if(!x||signal.aborted)return;
 const u=x.u,p={...x,s:u.schools[x.si],a:x.ai<0?null:u.schools[x.ai]},same=x.same.filter(y=>y.u!==u),sis=x.same.filter(y=>y.u===u);
 const scopes=new Set(['univ','major:'+p.n,p.s.id,p.a&&p.a.id]);const hs=[p.a&&p.a.hs,p.si!==p.ai&&p.s.hs].filter(Boolean).join(' ');
 show(head(u,p.n,`${esc(p.deg)} · ${esc(uname(u))}`,`<button class="btn" type="button" data-s="${p.i}" aria-pressed="${!!on(p)}">${t(on(p)?'Saved':'Save')}</button>`)+`<div class="db">${zn()}<section><h3>${t('Where this course sits')}</h3><ul class="path"><li><small>${t(p.e===3?'First-years enter':'You apply through')}</small><b>${esc(p.a?p.a.name:t('the whole university'))}</b></li><li><small>${t('How you get in')}</small><b>${t(E[p.e][1])}</b><br>${t(E[p.e][2])}</li><li><small>${t('Awarded by')}</small><b>${esc(p.s.name)}</b></li></ul>${p.cap?`<p class="warn">${esc(p.cap)}</p>`:''}${p.a&&p.a.entry?`<p class="note" style="margin-top:12px">${esc(p.a.name)}: ${esc(p.a.entry)}</p>`:''}${p.si!==p.ai&&p.s.entry?`<p class="note">${esc(p.s.name)}: ${esc(p.s.entry)}</p>`:''}<p class="note">${esc(u.entry_model)}</p>${sis.length?`<p class="note">${t('Also offered here by')}: ${sis.map(x=>`<button class="lk" type="button" data-p="${x.i}">${esc(x.s.name)} (${esc(x.deg)})</button>`).join(', ')}</p>`:''}${p.conc.length?`<p style="margin-top:10px"><b>${t('Tracks and concentrations')}:</b> ${esc(p.conc.join(', '))}</p>`:''}<p style="margin-top:10px">${link(p.url,t('Official course page'))}</p></section><section><h3>${t('Application options')}</h3>${roundsTable(u)}</section><section><h3>${t('Acceptance rates')}</h3>${ratesTable(u,r=>scopes.has(r.scope))}<button class="lk" type="button" data-u="${U.indexOf(u)}">${t('See every school and rate at this university')}</button></section><section><h3>${t('Entry requirements')}</h3>${reqs(u,hs)}</section>${same.length?`<section><h3>${t('Same course title elsewhere')}</h3><ul class="sch">${same.slice(0,10).map(x=>`<li><button class="lk" type="button" data-p="${x.i}">${esc(uname(x.u))}</button><br>${esc(x.s.name)}${x.rate?` · ${pc(x.rate.rate)} (${esc(x.rate.sn||scopeName(x.u,x.rate.scope))}, ${esc(x.rate.class)})`:''}</li>`).join('')}</ul></section>`:''}${gaps(u)}${srcs(u)}</div>`)}
async function univ(u){if(!member)return gate(()=>univ(u));if(!u.full&&!(await need(async()=>{await fullU([u.slug]);return 1})))return;if(signal.aborted)return;const FY={yes:'Takes first-years',no:'No first-year entry',some:'Takes some first-years'};
 show(head(u,uname(u),`${esc(u.city)}, ${esc(u.state)} · ${t(u.control)} · US News #${u.usn}${u.qs?` · QS #${u.qs}`:''}`,`${u.has?`<button class="btn" type="button" data-in="${U.indexOf(u)}">${t('See courses')}</button>`:''}`+ubtn(u))+`<div class="db">${zn()}<section><h3>${t('How entry works')}</h3><p>${esc(u.entry_model)}</p></section><section><h3>${t('Application options')}</h3>${roundsTable(u)}</section><section><h3>${t('Acceptance rates')}</h3>${ratesTable(u)}</section><section><h3>${t('Schools and colleges')}</h3><ul class="sch">${u.schools.map((s,i)=>{const r=rate(u,s.id);return`<li><b>${esc(s.name)}</b> <span class="b ${s.first_year==='no'?'later':''}">${t(FY[s.first_year])}</span>${r?` <span class="c">${pr(r)} ${t('admitted')}, ${esc(cls(r.class))}</span>`:''}<br>${esc(s.entry)}${s.hs?`<br><b style="font-size:14.5px">${t('School subjects')}:</b> ${esc(s.hs)}`:''}<br>${s.n?`<button class="lk" type="button" data-sch="${U.indexOf(u)},${i}">${t('{n} courses',{n:s.n})}</button> `:''}${link(s.url,t('Source'))}</li>`}).join('')}</ul></section><section><h3>${t('Entry requirements')}</h3>${reqs(u)}</section>${gaps(u)}${srcs(u)}</div>`)}
async function compare(){const l=await need(()=>fullP([...saved].slice(0,12)));if(!l||!l.length||signal.aborted)return;const r=(k,f)=>`<tr><th scope="row">${t(k)}</th>${l.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`;
 show(`<div class="dh"><div><h2 id="dt">${t('Compare saved')}</h2></div><button class="btn" type="button" data-close>${t('Close')}</button></div><div class="db"><div class="scroll"><table style="min-width:${130+l.length*230}px"><thead><tr><th></th>${l.map(p=>`<th>${logo(p.u)}<button class="lk" type="button" data-p="${p.i}">${esc(p.n)}</button><br><span class="uni">${esc(uname(p.u))}</span></th>`).join('')}</tr></thead><tbody>${r('Degree',p=>esc(p.deg))}${r('You apply through',p=>esc(p.a?p.a.name:t('the whole university')))}${r('Awarded by',p=>esc(p.s.name))}${r('How you get in',p=>t(E[p.e][1])+(p.cap?`<br><small>${esc(p.cap)}</small>`:''))}${r('Application options',p=>p.u.rounds.map(x=>{const q=roundRate(p.u,x.code);return`<b>${esc(t(x.name))}</b><br>${x.deadline?day(x.deadline)+(x.deadline<today?' · '+t('closed'):''):t('Not confirmed')}${q?' · '+pr(q)+both(q):''}`}).join('<br>'))}${r('Acceptance rate',p=>p.rate?`<b>${pr(p.rate)}</b><br>${esc(p.rate.sn||scopeName(p.u,p.rate.scope))}, ${esc(cls(p.rate.class))}`:t('Not published'))}${r('SAT / ACT policy',p=>t((TS.find(x=>x[0]===p.u.req.tests)||[])[1]||'')+(p.u.req.sat?`<br>SAT ${p.u.req.sat.join('–')}`:''))}${r('English tests',p=>{const q=p.u.req;return[q.ielts&&'IELTS '+q.ielts,q.toefl&&'TOEFL '+q.toefl,q.det&&'Duolingo '+q.det].filter(Boolean).join('<br>')||t('See details')})}${r('US News',p=>'#'+p.u.usn)}${r('QS World',p=>p.u.qs?'#'+p.u.qs:t('Outside top 100'))}</tbody></table></div></div>`,1)}
const HV={c:'courses',u:'universities'};
function setView(v){S.view=v;opts('sort',sorts[v==='c'?'c':'u'],S.sort);if(location.hash.slice(1)!==HV[v]&&(v!=='c'||location.hash))location.hash=HV[v]}
const fromHash=()=>{const v=Object.keys(HV).find(k=>HV[k]===location.hash.slice(1));return v};
function sync(){for(const k of['field','entry','chance','tests'])$(k).value=S[k];$('open').checked=S.open;$('q').value=S.q;unis()}
root.addEventListener('click',async e=>{if(e.target.closest('#gate'))return;if(!member&&e.target.id==='list')return gate(()=>{});const b=e.target.closest('button');if(e.target===$('dlg')){$('dlg').close();return}if(!b)return;const d=b.dataset;
 if('close' in d)$('dlg').close();
 else if('join' in d)gate(()=>{});else if(d.p)course(+d.p);else if(d.u)univ(U[+d.u]);
 else if(d.s||d.su){if(!member)return gate(()=>{if(d.s){const p=P.get(+d.s);saved.add(p.k);savedU.add(p.u.slug)}else savedU.add(U[+d.su].slug);keep();paint();marks()});if(d.s){const p=P.get(+d.s);if(saved.has(p.k))saved.delete(p.k);else{saved.add(p.k);savedU.add(p.u.slug)}}else{const k=U[+d.su].slug;savedU.has(k)?savedU.delete(k):savedU.add(k)}keep();if(S.only)draw(1);else{drawMap(mapU);if(mp&&!b.closest('#mpan'))await openPanel()}marks()}
 else if(b.id==='ms'){if(!member)return gate(()=>{});mp=!mp;S.states.clear();if(mp)await openPanel();draw();goTo(homeView())}
 else if(b.id==='mu'){const v=S.view,o=S.sort;mp=false;S=blank();S.view=v;S.sort=o;$('uq').value='';sync();draw();goTo(homeView())}
 else if(d.in!==undefined||d.sch){const[a,i]=(d.sch||d.in).split(',').map(Number);if($('dlg').open)$('dlg').close();S.unis=new Set([U[a].slug]);S.states.clear();S.sch=d.sch?{name:U[a].schools[i].name,ui:a,si:i}:null;if(d.sch){S.q='';S.field='';S.entry=''}S.only=false;setView('c');sync();draw();$('tc').scrollIntoView({block:'start'})}
 else if('r' in d){S.round=d.r;draw()}
 else if(d.x){const k=d.x;if(k.startsWith('u:')){S.unis.delete(k.slice(2));S.sch=null}else if(k.startsWith('st:'))S.states.delete(k.slice(3));else S[k]=k==='open'?false:k==='sch'?null:'';sync();draw()}
 else if(b.id==='tc'||b.id==='tu'){setView(b.id[1]);draw()}
 else if(d.pl){const[a,j]=d.pl.split(',').map(Number),u=U[a],k=rkey(ropt(u)[j]);if(plan[u.slug]===k)delete plan[u.slug];else plan[u.slug]=k;store('us-plan',JSON.stringify(plan));if(!savedU.has(u.slug)){savedU.add(u.slug);keep();drawMap(mapU)}panel();marks();root.querySelector(`[data-pl="${d.pl}"]`).focus({preventScroll:true})}
 else if(d.state)pick(d.state);
 else if(b.id==='zin'||b.id==='zout')zoom(b.id==='zin'?1.8:1/1.8);
 else if(b.id==='zall'){if(S.states.size){S.states.clear();draw()}else goTo(fitBox(FULL,0))}
 else if(b.id==='more'){const n=res.length;await draw(2);$('list').querySelectorAll('.hd button')[n]?.focus({preventScroll:true})}
 else if(b.id==='saved'){if(!member)return gate(()=>{});S.only=!S.only;draw()}
 else if(b.id==='cmp')compare();
 else if(b.id==='simg')exportShot(b);else if(b.id==='isave')saveShot();
 else if(b.id==='clear'){const v=S.view,s=S.sort;S=blank();S.view=v;S.sort=s;$('uq').value='';sync();draw()}},{signal});
let tm;$('q').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{S.q=$('q').value;draw()},350)});
$('uq').addEventListener('input',unis);$('uq').addEventListener('focus',unis);document.addEventListener('pointerdown',e=>{if(!e.target.closest('#unis,#uq'))$('unis').hidden=true},{signal});$('unis').addEventListener('change',e=>{e.target.checked?S.unis.add(e.target.value):S.unis.delete(e.target.value);S.sch=null;draw()});
$('open').addEventListener('change',()=>{S.open=$('open').checked;draw()});
$('st').addEventListener('change',()=>{const v=$('st').value;if(v==='many')return;S.states=new Set(v?[v]:[]);draw()});
for(const k of['field','entry','chance','tests','sort'])$(k).addEventListener('change',()=>{S[k]=$(k).value;draw()});
const narrow=matchMedia('(max-width:900px)'),fit=()=>{$('filters').open=!narrow.matches};fit();narrow.addEventListener('change',fit,{signal});
/* map view: runs inside app.js's scope */
const G=D.geo.st,SN={AL:'亚拉巴马州',AZ:'亚利桑那州',AR:'阿肯色州',CA:'加利福尼亚州',CO:'科罗拉多州',CT:'康涅狄格州',DE:'特拉华州',DC:'华盛顿哥伦比亚特区',FL:'佛罗里达州',GA:'佐治亚州',IL:'伊利诺伊州',IN:'印第安纳州',IA:'艾奥瓦州',LA:'路易斯安那州',MD:'马里兰州',MA:'马萨诸塞州',MI:'密歇根州',MN:'明尼苏达州',MO:'密苏里州',NE:'内布拉斯加州',NH:'新罕布什尔州',NJ:'新泽西州',NY:'纽约州',NC:'北卡罗来纳州',OH:'俄亥俄州',PA:'宾夕法尼亚州',RI:'罗得岛州',SC:'南卡罗来纳州',TN:'田纳西州',TX:'得克萨斯州',VA:'弗吉尼亚州',WA:'华盛顿州',WI:'威斯康星州'};
const sname=s=>zh&&SN[s]||G[s][0],HAS=new Set(U.map(u=>u.state));
const FULL=[-6,-6,981,616],MAXK=60;
let V=null,T=null,raf=0,pts=[],mk=[],box=[0,0],per={},fitted='';
const still=matchMedia('(prefers-reduced-motion:reduce)');
$('mapsvg').innerHTML=`<g id="gst">${Object.entries(G).map(([s,g])=>`<path d="${g[1]}" data-st="${s}" class="${HAS.has(s)?'has':''}"/>`).join('')}</g><g id="gab"></g><g id="gmk"></g>`;
const paths=[...$('gst').children];
function fitBox([a,b,c,d],pad){const[w,h]=box,k=Math.min((w-2*pad)/Math.max(c-a,.01),(h-2*pad)/Math.max(d-b,.01),MAXK);return{x:(a+c)/2,y:(b+d)/2,k}}
const mink=()=>fitBox(FULL,0).k;
function goTo(v,now){cancelAnimationFrame(raf);T=v;if(now||!V||still.matches){V=v;place();return}
 const a=V,t0=performance.now(),run=n=>{const p=Math.min(1,(n-t0)/520),e=1-(1-p)**3,k=a.k*(v.k/a.k)**e,f=Math.abs(v.k-a.k)<1e-6?e:(1/a.k-1/k)/(1/a.k-1/v.k);V={k,x:a.x+(v.x-a.x)*f,y:a.y+(v.y-a.y)*f};if(p<1){place();raf=requestAnimationFrame(run)}else{V=v;place()}};raf=requestAnimationFrame(run)}
const home=()=>S.states.size?[...S.states].map(s=>G[s][2]).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]):FULL;
const homeView=()=>fitBox(home(),S.states.size?34:0);
/* nearby campuses share one numbered marker until there is room to show them apart */
function cluster(){let c=pts.map(u=>({x:(u.xy[0]-V.x)*V.k+box[0]/2,y:(u.xy[1]-V.y)*V.k+box[1]/2,l:[u],sv:mine().has(u.slug),out:S.states.size>0&&!S.states.has(u.state)}));
 const sm=box[0]<500,r=m=>m.sv?(m.l.length>1?(sm?13:16):sm?9:11.5):m.l.length>1?(sm?8.5:11)+Math.min(sm?2.5:4,m.l.length/3):sm?4.5:6;let again=1;
 while(again){again=0;for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const a=c[i],b=c[j];if(a.out===b.out&&a.sv===b.sv&&Math.hypot(a.x-b.x,a.y-b.y)<(r(a)+r(b))*(a.sv?.62:sm?.72:.92)){const n=a.l.length,m=b.l.length;a.x=(a.x*n+b.x*m)/(n+m);a.y=(a.y*n+b.y*m)/(n+m);a.l=a.l.concat(b.l);c.splice(j,1);j--;again=1}}}
 if(V.k>24)c=c.flatMap(m=>m.l.length<2?[m]:m.l.map((u,i)=>{const q=Math.PI*2*i/m.l.length,R=Math.max(9,m.l.length*3.6);return{x:m.x+Math.cos(q)*R,y:m.y+Math.sin(q)*R,l:[u],out:m.out,sv:m.sv}}));
 for(const m of c)m.r=r(m);return c.sort((a,b)=>a.sv-b.sv||b.out-a.out)}
const star=(x,y,q)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,z=i%2?q*.48:q;return(x+Math.cos(a)*z).toFixed(1)+','+(y+Math.sin(a)*z).toFixed(1)}).join(' ');
function place(){const[w,h]=box;if(!w||!V)return;$('gst').setAttribute('transform',`translate(${w/2-V.x*V.k} ${h/2-V.y*V.k}) scale(${V.k/100})`);
 const inset=V.k<mink()*1.25;for(const p of paths)if(p.dataset.st==='AK'||p.dataset.st==='HI')p.style.display=inset?'':'none';
 mk=cluster().filter(m=>m.x>-20&&m.y>-20&&m.x<w+20&&m.y<h+20);const used=mk.map(m=>[m.x-m.r-1,m.y-m.r-1,m.x+m.r+1,m.y+m.r+1]);
 const free=b=>b[0]>2&&b[1]>2&&b[2]<w-2&&b[3]<h-2&&used.every(o=>b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]);
 let lab='';const near=V.k>mink()*2.2;
 for(const m of mk.slice().reverse()){if(m.l.length>1||!(m.sv||near&&!m.out))continue;const n=uname(m.l[0]),L=[...n].reduce((s,c)=>s+(c>'\u2e80'?13:7.1),6),g=m.r+4;
  for(const[x,y,an]of[[m.x+g,m.y+4,'start'],[m.x-g,m.y+4,'end'],[m.x,m.y+g+11,'middle'],[m.x,m.y-g-2,'middle']]){const l=an==='start'?x:an==='end'?x-L:x-L/2,b=[l,y-12,l+L,y+4];if(free(b)){used.push(b);lab+=`<text class="un" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" data-m="${mk.indexOf(m)}">${esc(n)}</text>`;break}}}
 $('gmk').innerHTML=mk.map((m,i)=>{const n=m.l.length,x=m.x.toFixed(1),y=m.y.toFixed(1);return`<g data-m="${i}" class="mk${m.sv?' sv':m.out?' out':''}"><circle class="hit" cx="${x}" cy="${y}" r="${m.r+7}"/>${m.sv?`<polygon points="${star(m.x,m.y,m.r)}"/>`:`<circle cx="${x}" cy="${y}" r="${m.r}"/>`}${n<2?'':`<text x="${x}" y="${(m.y+(m.sv?5:4.2)).toFixed(1)}" text-anchor="middle">${n}</text>`}</g>`}).join('')+lab;
 $('gab').innerHTML=Object.entries(G).map(([s,g])=>{const x=(g[3][0]-V.x)*V.k+w/2,y=(g[3][1]-V.y)*V.k+h/2;if(!inset&&(s==='AK'||s==='HI')||(g[2][2]-g[2][0])*V.k<30||(g[2][3]-g[2][1])*V.k<20)return'';const b=[x-11,y-8,x+11,y+8];if(!free(b))return'';return`<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" class="${HAS.has(s)?'':'off'}">${s}</text>`}).join('');
 $('zin').disabled=V.k>=MAXK*.99;$('zout').disabled=V.k<=mink()*1.01;$('zall').disabled=V.k<=mink()*1.01&&!S.states.size}
const bin=n=>!n?0:n<3?1:n<6?2:n<10?3:4;
let shown='';
const ends=()=>{const e=$('sts'),m=e.scrollWidth-e.clientWidth;$('sl').hidden=$('sr').hidden=m<4;$('sl').disabled=e.scrollLeft<2;$('sr').disabled=e.scrollLeft>m-2};
$('sts').addEventListener('scroll',ends,{passive:true});watch(ends,$('sts'));
for(const[i,d]of[['sl',-1],['sr',1]])$(i).addEventListener('click',()=>$('sts').scrollBy({left:d*$('sts').clientWidth*.8,behavior:still.matches?'auto':'smooth'}));
function drawMap(all){pts=all.map(x=>x[0]);per={};for(const u of pts)per[u.state]=(per[u.state]||0)+1;if(mp)pts=[...mine()].map(k=>byslug.get(k));
 for(const p of paths){const s=p.dataset.st;p.setAttribute('class',`${HAS.has(s)?'has':''} b${bin(per[s])}${S.states.has(s)?' on':''}`)}
 for(const s of S.states)$('gst').append(paths.find(p=>p.dataset.st===s));
 const row=$('sts'),sx=row.scrollLeft,fs=document.activeElement?.dataset?.state;
 $('sts').innerHTML=[...HAS].sort((a,b)=>(per[b]||0)-(per[a]||0)||sname(a).localeCompare(sname(b),zh?'zh':'en')).map(s=>`<button type="button" data-state="${s}" aria-pressed="${S.states.has(s)}" ${per[s]||S.states.has(s)?'':'disabled'}>${esc(sname(s))} <i>${per[s]||0}</i></button>`).join('');
 row.scrollLeft=sx;if(fs)row.querySelector(`[data-state="${fs}"]:not(:disabled)`)?.focus({preventScroll:true});
 const sel=[...S.states].join(),last=[...S.states].pop();if(sel!==shown){shown=sel;if(last){const b=row.querySelector(`[data-state="${last}"]`),x=b.offsetLeft-row.offsetLeft;if(x<row.scrollLeft+30||x+b.offsetWidth>row.scrollLeft+row.clientWidth-30)row.scrollLeft=x-(row.clientWidth-b.offsetWidth)/2}else row.scrollLeft=0}
 $('sl').setAttribute('aria-label',t('Previous states'));$('sr').setAttribute('aria-label',t('More states'));ends();
 $('mapkey').innerHTML=`<span>${t('Universities in the state')}</span>${['1–2','3–5','6–9','10+'].map((x,i)=>`<span><i class="b${i+1}"></i>${x}</span>`).join('')}<span><i class="dot"></i>${t('One university')}</span><span><i class="dot n">3</i>${t('Several close together')}</span><span><svg width="20" height="20" aria-hidden="true"><polygon points="${star(10,11,9)}"/></svg>${t('Saved')}</span>`;
 $('mapsvg').setAttribute('aria-label',t('Map of the United States with {n} universities. Use the state buttons below to filter.',{n:pts.length}));
 const n=pts.filter(u=>!S.states.size||S.states.has(u.state)).length;$('mcount').textContent=t(n===1?'1 university':'{n} universities',{n})+(S.states.size?(zh?'：':' in ')+[...S.states].map(sname).join(zh?'、':', '):'');
 size();const key=[...S.states].sort().join();if(!V||key!==fitted){const first=!V;fitted=key;goTo(homeView(),first)}else place()}
function size(){const w=$('mapbox').clientWidth;if(!w)return;const h=Math.round(Math.max(270,Math.min(w*.633,innerHeight*.72,640)));if(w===box[0]&&h===box[1])return;box=[w,h];$('mapsvg').setAttribute('viewBox',`0 0 ${w} ${h}`);$('mapsvg').style.height=h+'px';if(V){cancelAnimationFrame(raf);V=homeView()}}
watch(()=>{const o=box.join();size();if(o!==box.join())place()},$('mapbox'));
const pick=s=>{S.states.has(s)?S.states.delete(s):S.states.add(s);sync();draw()};
const zoom=f=>goTo({...V,k:Math.max(mink(),Math.min(MAXK,(T||V).k*f)),...(V.k*f<=mink()?{x:487.5,y:305}:{})});
let drag=null,moved=false;
$('mapsvg').addEventListener('click',e=>{if(moved){moved=false;return}hideTip();const m=e.target.closest('[data-m]'),s=e.target.dataset.st;
 if(m){const c=mk[+m.dataset.m];if(c.l.length===1)univ(c.l[0]);else{const X=c.l.map(u=>u.xy[0]),Y=c.l.map(u=>u.xy[1]);const v=fitBox([Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)],box[0]<500?50:110);goTo({...v,k:Math.max(v.k,V.k*1.6>MAXK?MAXK:V.k*1.6)})}}
 else if(s&&HAS.has(s)&&(per[s]||S.states.has(s)))pick(s)});
$('mapsvg').addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0&&V.k>mink()*1.01)drag={x:e.clientX,y:e.clientY,v:V}});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;hideTip();cancelAnimationFrame(raf);const c=(v,a,b)=>Math.max(a,Math.min(b,v));V=T={k:drag.v.k,x:c(drag.v.x-dx/drag.v.k,0,975),y:c(drag.v.y-dy/drag.v.k,0,610)};place()},{signal});
addEventListener('pointerup',()=>{drag=null},{signal});
const hideTip=()=>{$('maptip').hidden=true};
$('mapsvg').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drag&&moved)return;const m=e.target.closest('[data-m]'),s=e.target.dataset.st;let h='';
 if(m&&mk[+m.dataset.m]){const l=mk[+m.dataset.m].l;if(l.length===1){const u=l[0];h=`<b>${mine().has(u.slug)?'★ ':''}${esc(uname(u))}</b><br>${esc(u.city)}, ${u.state} · ${t(u.control)}<br>US News #${u.usn}${u.qs?' · QS #'+u.qs:''}<br>${t('Acceptance rate')}: ${u.ov?pr(u.ov):t('Not published')}<small>${t('Click for details')}</small>`}else h=`<b>${t('{n} universities',{n:l.length})}</b><br>${l.slice().sort((a,b)=>a.usn-b.usn).slice(0,8).map(u=>(mine().has(u.slug)?'★ ':'')+esc(uname(u))).join('<br>')}${l.length>8?'<br>+'+(l.length-8):''}<small>${t('Click to zoom in')}</small>`}
 else if(s)h=`<b>${esc(sname(s))}</b><br>${per[s]?t(per[s]===1?'1 university':'{n} universities',{n:per[s]}):t(HAS.has(s)?'None match your filters':'None in these rankings')}${per[s]?`<small>${t(S.states.has(s)?'Click to remove':'Click to filter')}</small>`:''}`;
 const p=$('maptip');if(!h){p.hidden=true;return}p.innerHTML=h;p.hidden=false;const b=$('mapbox').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;p.style.left=Math.max(4,Math.min(x+16,b.width-p.offsetWidth-4))+'px';p.style.top=(y+18+p.offsetHeight>b.height?Math.max(4,y-p.offsetHeight-12):y+18)+'px'});
$('mapsvg').addEventListener('pointerleave',hideTip);

/* the saved list as one PNG, however long it is; members only, since visitors have no saved list */
const pic=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
async function shortlist(){
 const l=[...savedU].map(k=>byslug.get(k)).filter(u=>u.full).sort(cmpU),W=1240,M=44,F=getComputedStyle(root).fontFamily.replace('PingFang HK','PingFang SC'),SF=getComputedStyle(root.querySelector('h2')).fontFamily;
 await Promise.race([Promise.all([400,600,700].map(w=>document.fonts.load(`${w} 16px ${F}`)).concat(document.fonts.load(`400 38px ${SF}`))).catch(()=>0),new Promise(r=>setTimeout(r,3000))]);
 const imgs=await Promise.all(l.map(u=>u.logo?pic(u.logo):null)),brand=await pic(document.querySelector('header img')?.src);
 const c=document.createElement('canvas'),g=c.getContext('2d'),font=(w,s,f=F)=>{g.font=`${w} ${s}px ${f}`};
 const wrap=(s,w)=>{const o=[];let a='';for(const p of s.match(/[\u2e80-\uffef]|[^\s\u2e80-\uffef]+\s*|\s+/g)||[]){if(a&&g.measureText((a+p).trimEnd()).width>w){o.push(a.trimEnd());a=p.trimStart()}else a+=p}if(a.trim())o.push(a.trimEnd());return o};
 const plain=h=>{const e=document.createElement('template');e.innerHTML=h;return e.content.textContent};
 /* measure */
 const NX=M+160,NW=330,PX=NX+NW+30,PW=410,RX=W-M;
 const rows=l.map(u=>{const p=picked(u);font(700,20);const n=wrap(uname(u),NW);let a=[],b=[];
  if(p){const q=roundRate(u,p.code);font(700,17);a=wrap(t(p.name),PW-28);font(400,15);
   b=wrap((p.deadline?t('Deadline')+' '+day(p.deadline)+(p.deadline<today?' · '+t('closed'):'')+(p.cycle!=='2026-27'?' · '+t('last cycle’s date'):''):t('Deadline')+' '+t('Not confirmed')),PW)
   .concat(wrap(t(p.binding?'Binding: you must enrol if admitted':p.restrictive?'Not binding, but limits other early applications':'Not binding'),PW),q?wrap(`${pr(q)} ${t('admitted')} (${cls(q.class)}${both(q)})`,PW):[])}
  return{u,p,n,a,b,h:Math.max(108,40+n.length*26+24,p?40+a.length*22+14+b.length*22:0)}});
 font(400,15);const notes=clash().flatMap(x=>wrap(plain(x),W-2*M-32)),nh=notes.length?notes.length*23+28:0;
 font(400,13);const foot=wrap(t('Confirm every date on the university’s own page before you apply.')+' '+t('Acceptance rates are for the whole university unless a round is shown.'),W-2*M),top=150,H=top+(nh?nh+16:0)+rows.reduce((a,r)=>a+r.h,0)+36+foot.length*19+24;
 const k=Math.min(2,16000/H,Math.sqrt(16e6/(W*H)));c.width=Math.floor(W*k);c.height=Math.floor(H*k);g.scale(k,k);g.textBaseline='alphabetic';
 const text=(s,x,y,col,al='left')=>{g.fillStyle=col;g.textAlign=al;g.fillText(s,x,y)},fitIn=(i,x,y,w,h)=>{const iw=i.naturalWidth||w,ih=i.naturalHeight||h,s=Math.min(w/iw,h/ih);g.drawImage(i,x+(w-iw*s)/2,y+(h-ih*s)/2,iw*s,ih*s)};
 const box=(x,y,w,h,r,fill,line)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=1;g.stroke()}};
 g.fillStyle='#fff';g.fillRect(0,0,W,H);font(400,38,SF);text(t('My US university shortlist'),M,74,'#102341');
 font(400,16);text(t(l.length===1?'1 university':'{n} universities',{n:l.length})+' · '+day(today),M,106,'#535e72');if(brand)fitIn(brand,W-M-150,34,150,76);
 let y=top-16;if(nh){box(M,y,W-2*M,nh,8,'#fff8e8','#bf893c');font(400,15);notes.forEach((s,i)=>text(s,M+16,y+30+i*23,'#142540'));y+=nh+16}
 rows.forEach((r,i)=>{const u=r.u;g.fillStyle='#d9dde4';g.fillRect(M,y,W-2*M,1);
  if(imgs[i]){if(u.slug==='marquette-university'){g.fillStyle='#036';g.fillRect(M,y+20,130,68)}fitIn(imgs[i],M+6,y+24,118,60)}
  font(700,20);r.n.forEach((s,j)=>text(s,NX,y+42+j*26,'#1a1d4f'));font(400,15);text(`${u.city}, ${u.state} · ${t(u.control)}`,NX,y+42+r.n.length*26-2,'#535e72');
  if(r.p){font(700,17);const w=Math.max(...r.a.map(s=>g.measureText(s).width))+28;box(PX,y+20,w,r.a.length*22+12,17,'#ffdf9f','#bf893c');r.a.forEach((s,j)=>text(s,PX+14,y+43+j*22,'#102341'));font(400,15);r.b.forEach((s,j)=>text(s,PX,y+20+r.a.length*22+36+j*22,'#3c475c'))}
  else{font(400,15);text(t('No application plan chosen'),PX,y+43,'#6b7484')}
  font(700,16);const vx=RX-Math.max(58,g.measureText(u.ov?pr(u.ov):'–').width)-12;font(400,15);text('US News',vx,y+43,'#535e72','right');text(t('Acceptance rate'),vx,y+69,'#535e72','right');font(700,16);text('#'+u.usn,RX,y+43,'#142540','right');text(u.ov?pr(u.ov):'–',RX,y+69,'#142540','right');y+=r.h});
 g.fillStyle='#d9dde4';g.fillRect(M,y,W-2*M,1);font(400,13);foot.forEach((s,i)=>text(s,M,y+34+i*19,'#535e72'));
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('blob')),'image/png'))}
const shotName=()=>`EduStar-US-shortlist-${today}.png`,say=s=>{const e=$('imsg');if(e)e.textContent=t(s)};
function saveShot(){if(!shot)return;const a=document.createElement('a');a.href=shotUrl;a.download=shotName();document.body.append(a);a.click();a.remove();say('Saved to your downloads. You can also right-click or press and hold the picture.')}
async function exportShot(b){b.disabled=true;b.textContent=t('Making image…');
 try{shot=await shortlist();if(shotUrl)URL.revokeObjectURL(shotUrl);shotUrl=URL.createObjectURL(shot);
  show(`<div class="dh"><div><h2 id="dt">${t('Your shortlist image')}</h2><p id="imsg" role="status"></p></div><button class="btn" type="button" id="isave">${t('Save image')}</button><button class="btn" type="button" data-close>${t('Close')}</button></div><div class="db"><img id="ishot" src="${shotUrl}" alt="${esc(t('My US university shortlist'))}"></div>`,1);
  saveShot()}
 catch(e){console.error(e);b.textContent=t('Could not make the image');b.disabled=false;return}
 b.disabled=false;b.textContent=t('Save as image')}

if(fromHash())S.view=fromHash();
/* a search started on the admissions page */
try{const go=JSON.parse(sessionStorage.getItem('us-start'));sessionStorage.removeItem('us-start');if(go){S.view='c';S.q=String(go.q||'');const f=meta.fields.indexOf(go.field);S.field=f<0?'':String(f);sync()}}catch{}
addEventListener('hashchange',()=>{const v=fromHash()||(location.hash.length<2?'c':S.view);if(v!==S.view){setView(v);draw()}},{signal});
frame();draw();if(location.hash&&fromHash())requestAnimationFrame(()=>$('tc').scrollIntoView({block:'start'}));

return{setLang(l){if((l==='zh')===zh)return;zh=l==='zh';if($('dlg').open)$('dlg').close();frame();draw(1)},
 async setMember(m){member=m;if(!m){S.only=false;mp=false;saved.clear();savedU.clear();plan={};keep();store('us-plan','{}');for(const u of U)u.full=0;P.clear()}await draw()},
 destroy(){abort.abort();cancelAnimationFrame(raf);clearTimeout(tm);eyes.forEach(o=>o.disconnect());if(shotUrl)URL.revokeObjectURL(shotUrl);if($('dlg')?.open)$('dlg').close()}};
}
