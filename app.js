const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const A=n=>`assets/${n}.webp`,pic=(k,s)=>A(s&&PICS[k][s]?k+'_'+s:k),emb=k=>A('em_'+PEOPLE[k].em),wait=t=>new Promise(r=>setTimeout(r,calm?30:t));
/* 소리 */
let snd=true;const bgm=$('#bgm');bgm.volume=0;
function fx(n,v){if(!snd)return;const a=$('#s_'+n);a.currentTime=0;a.volume=v;a.play().catch(()=>{})}
let ft;function music(v){clearInterval(ft);if(v)bgm.play().catch(()=>{});ft=setInterval(()=>{const d=v-bgm.volume;if(Math.abs(d)<.012){bgm.volume=v;clearInterval(ft);if(!v)bgm.pause()}else bgm.volume+=Math.sign(d)*.01},60)}
$('#snd').onclick=()=>{snd=!snd;$('#snd').textContent=snd?'소리 끄기':'소리 켜기';$('#snd').setAttribute('aria-pressed',snd);if(!snd)$$('audio').forEach(a=>{if(a!=bgm)a.pause()});if(B.classList.contains('key'))music(snd?.38:0)};
/* 현관문 */
let step=0;$('#knob').onclick=async()=>{if(step)return;step=1;fx('knock',.75);await wait(1150);B.classList.add('key');fx('key',.9);await wait(900);fx('door',.85);if(snd)music(.38);await wait(650);B.classList.add('open');await wait(2700);B.classList.add('enter');await wait(1900);B.classList.add('in');B.classList.remove('outside');$('#cor').inert=false;$('#front').inert=true};
/* 복도: 같은 문 열두 개, 뒤에 있는 곳은 매번 섞인다 */
const DEST=[...ORDER,...Object.keys(ROOMS),'hall','exit'];let MAP=[],seen=new Set,found=new Set,busy=false;
const label=d=>PEOPLE[d]?PEOPLE[d].first:ROOMS[d]?ROOMS[d].n:d=='hall'?'중앙홀':'현관';
function mark(b,d){b.style.setProperty('--c',PEOPLE[d]?.c||ROOMS[d]?.c||'#6b5a3a');b.querySelector('span').innerHTML=(PEOPLE[d]?`<img class="em" src="${emb(d)}" alt="">`:'')+`<b>${label(d)}</b>`;b.setAttribute('aria-label',label(d)+', 열어 본 문')}
function mix(){MAP=DEST.slice();for(let i=MAP.length;i-->1;){const j=Math.random()*(i+1)|0;[MAP[i],MAP[j]]=[MAP[j],MAP[i]]}seen.clear();
 $('#doors').innerHTML=MAP.map((_,i)=>`<button class="dr" style="--i:${i}" aria-label="닫힌 문"><i></i><span></span></button>`).join('');$$('.dr').forEach((b,i)=>b.onclick=()=>open_(i))}
async function open_(i){if(busy)return;busy=true;const b=$$('.dr')[i],d=MAP[i];fx('knock',.55);await wait(420);b.classList.add('go');fx('key',.5);await wait(520);
 const r=b.getBoundingClientRect(),c=$('#cor');c.style.transformOrigin=`${r.left+r.width/2}px ${r.top+r.height/2}px`;const z=c.animate([{transform:'none',filter:'none'},{transform:'scale(2.6)',filter:'brightness(.1)'}],{duration:calm?1:620,easing:'cubic-bezier(.6,0,.8,.4)',fill:'forwards'});await z.finished;
 seen.add(d);enter(d);last=b;z.cancel();b.classList.remove('go');mark(b,d);busy=false}
function enter(d){if(PEOPLE[d])room(d);else if(ROOMS[d])scene(d);else{hall();if(d=='exit'){show($('#stop'));routes()}}}
function any(){let L=MAP.map((d,i)=>i).filter(i=>!seen.has(MAP[i]));if(!L.length)L=MAP.map((d,i)=>i);while(cur())hide();open_(L[Math.random()*L.length|0])}
$$('.any').forEach(b=>b.onclick=any);
$('#mix').onclick=()=>{if(busy)return;fx('key',.6);const n=$('#doors');n.animate([{opacity:1},{opacity:0,transform:'translateY(6px)'}],{duration:calm?1:260}).finished.then(()=>{mix();n.animate([{opacity:0},{opacity:1}],{duration:calm?1:420})})};
$('#tohall').onclick=()=>{if(!busy)hall()};mix();
$('#cor').onpointermove=e=>{const g=$('#glow').style;g.setProperty('--x',e.clientX+'px');g.setProperty('--y',e.clientY+'px')};
if(CRACK_URL){$('#go').hidden=false;$('#go').href=CRACK_URL}
{const c=$('#dust'),g=c.getContext('2d');let P=[];const fit=()=>{c.width=innerWidth;c.height=innerHeight;P=Array.from({length:Math.min(70,innerWidth/16)},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:.5+Math.random()*1.5,v:.1+Math.random()*.28,p:Math.random()*6.3}))};fit();addEventListener('resize',fit);
 if(!calm)(function f(t){requestAnimationFrame(f);if(document.hidden||!B.classList.contains('open'))return;g.clearRect(0,0,c.width,c.height);for(const p of P){p.y-=p.v;p.x+=Math.sin(t/2600+p.p)*.18;if(p.y<-4)p.y=c.height+4;g.globalAlpha=.25+.3*Math.sin(t/900+p.p);g.fillStyle='#ffdca6';g.beginPath();g.arc(p.x,p.y,p.r,0,6.3);g.fill()}})(0)}
/* 겹친 화면 열고 닫기 */
let last,S=[];const cur=()=>S.at(-1);
function lock(){const w=cur();$('#cor').inert=!!w;S.forEach(x=>x.inert=x!=w)}
function show(w){if(!S.length)last=document.activeElement;S=S.filter(x=>x!=w);S.push(w);w.hidden=false;w.scrollTop=0;lock();w.animate([{opacity:0},{opacity:1}],{duration:calm?1:500})}
function hide(){const w=S.pop();if(!w)return;w.hidden=true;lock();if(cur())$('button',cur())?.focus({preventScroll:true});else last?.focus?.({preventScroll:true})}
$$('.shut').forEach(b=>b.onclick=hide);
addEventListener('keydown',e=>{const w=cur();if(!w)return;if(e.key=='Escape')hide();
 if(e.key=='Tab'){const f=[...$$('button',w).filter(b=>b.offsetParent),$('#snd')],a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement==a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement==z){e.preventDefault();a.focus()}}});
const dl=a=>`<dl>${a.map(([h,t])=>`<div><dt>${h}</dt><dd>${t}</dd></div>`).join('')}</dl>`;
function tabs(w,L,after){const n=$('.tabs',w),b=$('.body',w);n.innerHTML=L.map(([t],i)=>`<button role="tab" aria-selected="${!i}">${t}</button>`).join('');const T=$$('button',n);
 const set=i=>{T.forEach((x,q)=>{x.setAttribute('aria-selected',q==i);x.tabIndex=q==i?0:-1});b.innerHTML=L[i][1];after?.(i);b.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:calm?1:350})};
 T.forEach((x,i)=>{x.onclick=()=>set(i);x.onkeydown=e=>{const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0;if(d){const j=(i+d+T.length)%T.length;set(j);T[j].focus()}}});set(0)}
/* 집사의 방 */
let read=false,shown='';
function look(k,s,quiet){const u=pic(k,s),i=$('#pic');$('#cap').textContent=PICS[k][s]||'';if(shown==u)return;shown=u;const f=i.cloneNode();f.removeAttribute('id');f.className='old';f.alt='';if(!quiet)$('#pw').append(f);i.src=u;const o={duration:calm?1:650,easing:'ease-out',fill:'forwards'};f.animate([{opacity:1},{opacity:0}],o).finished.then(()=>f.remove())}
const album=k=>`<div class="album">${[['','기본'],...Object.entries(PICS[k])].map(([s,n])=>`<button data-s="${s}"><img src="${pic(k,s)}" alt="" loading="lazy"><span>${n}</span></button>`).join('')}</div>`;
function room(k){const p=PEOPLE[k],w=$('#room');w.style.setProperty('--c',p.c);show(w);shown='';look(k,'',true);$('#pic').alt=`${p.job} ${p.name}`;
 $('.who',w).textContent=`${p.job}, ${p.age}`;$('h2',w).textContent=p.name;$('.line',w).textContent=p.line;$('.after',w).textContent=read?p.after:'';
 tabs(w,[['사람',`<p class="ab">${p.about}</p>`+dl(p.man)],['지나온 날',dl(p.past)],['주인님에게',dl(p.you).replace(/<div>/g,'<div class="tap" role="button" tabindex="0">')],['방',dl(p.room)],['동료들',`<div class="ties">${ORDER.filter(x=>x!=k).map(x=>`<button data-k="${x}" style="--k:${PEOPLE[x].c}"><i style="background-image:url(${pic(x)});background-position:${PEOPLE[x].eye}"></i><span><b>${PEOPLE[x].first}</b>${p.tie[x]}</span></button>`).join('')}</div>`],['사진첩',album(k)]],i=>{if(i<5)look(k,TABPIC[k][i]);
  $$('.ties button').forEach(b=>b.onclick=()=>room(b.dataset.k));
  const up=()=>{if(innerWidth<innerHeight)w.scrollTo({top:0,behavior:calm?'auto':'smooth'})};
  $$('.album button').forEach(b=>b.onclick=()=>{look(k,b.dataset.s);up()});
  $$('.tap',w).forEach((d,q)=>{const go=()=>{$$('.tap',w).forEach(x=>x.classList.toggle('on',x==d));look(k,YOUPIC[k][q])};d.onpointerenter=e=>{if(e.pointerType=='mouse')go()};d.onclick=()=>{go();up()};d.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}}})});
 $('#pic').animate([{filter:'brightness(.1)',transform:'scale(.94)'},{filter:'none',transform:'none'}],{duration:calm?1:1200,easing:'ease-out'});$('.tabs button',w).focus({preventScroll:true})}
/* 다른 방 */
function scene(d){const r=ROOMS[d],w=$('#scene');w.style.setProperty('--c',r.c);const [p,z]=r.bg.split('/');$('.sbg').style.backgroundPosition=p;$('.sbg').style.backgroundSize=`max(${z},${parseInt(z)*1.5}vh)`;const own=PLACE.includes(d),h=HERE[d],pl=own||!h;w.classList.toggle('pl',pl);w.classList.toggle('duo',!pl&&!!h);$('.sbg').style.backgroundImage=own?`url(${A('place_'+d)})`:'';if(own)$('.sbg').style.backgroundPosition=$('.sbg').style.backgroundSize='';$('.sp',w).hidden=pl||!h;if(!pl&&h){const i=$('.sp img',w);i.src=pic(...h);i.alt=PEOPLE[h[0]].name}show(w);$('h2',w).textContent=r.n;$('.body',w).innerHTML=r.t.map(x=>`<p>${x}</p>`).join('');
 const l=$('.look',w),c=$('.clue',w);c.textContent=r.clue;c.hidden=!found.has(d);l.hidden=found.has(d);l.onclick=()=>{found.add(d);l.hidden=true;c.hidden=false;c.animate([{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'none'}],{duration:calm?1:900});$('.shut',w).focus({preventScroll:true})};(l.hidden?$('.shut',w):l).focus({preventScroll:true})}
/* 중앙홀 */
function hall(){const w=$('#hall');show(w);tabs(w,[...WORLD.map(([t,a])=>[t,dl(a)]),['찾은 단서',`<dl>${Object.keys(ROOMS).map(d=>`<div><dt>${found.has(d)?ROOMS[d].n:'？'}</dt><dd>${found.has(d)?ROOMS[d].clue:'아직 찾지 못했다.'}</dd></div>`).join('')}<div><dt>${read?'검은 편지':'？'}</dt><dd>${read?LETTER_END:'나갈 길을 모두 찾아본 사람에게만 보인다.'}</dd></div></dl>`]]);$('.tabs button',w).focus({preventScroll:true})}
/* 외출하기 */
const tried=new Set,face=$('.face'),talk=$('.talk');const focus1=()=>$('button',talk).focus({preventScroll:true});
function mug(k,n){face.style.backgroundImage=`url(${pic(k,FACEPIC[k][n])})`}
function routes(){face.className='face';talk.innerHTML=`<h3>${tried.size==ROUTES.length?'나갈 길이 없다':'어디로 나갈까?'}</h3><div class="pick">${ROUTES.map((r,i)=>`<button class="${tried.has(i)?'no':''}">${r.n}</button>`).join('')}</div><button class="low">오늘은 안에 있기로 한다</button>`;
 $$('.pick button',talk).forEach((b,i)=>b.onclick=()=>meet(i));$('.low',talk).onclick=leave;focus1()}
function meet(i){const r=ROUTES[i],p=PEOPLE[r.k];face.className='face';void face.offsetWidth;mug(r.k,0);face.classList.add('on');fx('key',.5);
 talk.innerHTML=`<p>${r.s}</p><p class="q"><span class="nm">${p.first}</span> ${r.q}</p><div class="pick">${r.a.map(a=>`<button>${a[0]}</button>`).join('')}</div>`;
 $$('.pick button',talk).forEach((b,j)=>b.onclick=()=>{mug(r.k,j+1);tried.add(i);const all=tried.size==ROUTES.length;talk.innerHTML=`<p>${r.a[j][1]}</p><div class="pick"><button>${all?'……돌아간다':'다른 길을 찾는다'}</button><button>${p.first}의 방으로 간다</button></div>`;const [x,y]=$$('.pick button',talk);x.onclick=all?leave:routes;y.onclick=()=>{hide();fall();room(r.k)};focus1()});focus1()}
function fall(){if(tried.size==ROUTES.length&&!read)$('#env').hidden=false}
function leave(){hide();fall()}
$('#out').onclick=()=>{show($('#stop'));routes()};
/* 숨은 편지 */
$('#env').onclick=()=>{show($('#letter'));const n=LETTER.length;$('.paper').innerHTML=LETTER.map((t,i)=>`<p style="animation-delay:${.4+i*.9}s">${t}</p>`).join('')+`<p class="end" style="animation-delay:${.8+n*.9}s">${LETTER_END}</p><button>집사들에게 물으러 간다</button>`;$('.paper button').onclick=()=>{$('#env').hidden=true;while(cur())hide()};read=true;B.classList.add('night');$('.paper button').focus({preventScroll:true})};
