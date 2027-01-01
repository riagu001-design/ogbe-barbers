// Add your photos here, e.g. hero:'photos/hero.jpg' (hero, fades, salon, braids)
const PHOTOS={};
document.querySelectorAll('[data-slot]').forEach(f=>{const src=PHOTOS[f.dataset.slot];if(!src)return;const a=f.querySelector('.arch'),i=new Image();i.alt=f.querySelector('figcaption')?.textContent||'OGBE Barbers & Salon';i.onload=()=>a.replaceChildren(i);i.src=src});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const burger=$('.burger'),menu=$('#menu');
const setMenu=o=>{menu.hidden=!o;burger.setAttribute('aria-expanded',o);burger.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
burger.onclick=()=>setMenu(menu.hidden);menu.onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);burger.focus()}});
matchMedia('(min-width:1101px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
const tabs=$$('[role=tab]');
function pick(b){$$('.svc').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('#tk-a').href=b?'/book?service='+encodeURIComponent(b.dataset.s):'/book';
 $('#tk-n').textContent=b?b.dataset.n:'Pick a service';$('#tk-p').textContent=b?b.dataset.p:'–';$('#tk-d').textContent=b?'£'+b.dataset.d:'–';
 $('#tk-r').textContent='The rest is paid at the salon.'+(b&&/–|upwards/.test(b.dataset.p)?' The final price depends on length and style.':'')}
function show(t){tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});pick($('#'+t.getAttribute('aria-controls')+' .svc'))}
tabs.forEach((t,i)=>{t.onclick=()=>show(t);t.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=tabs[(i+d+4)%4];n.focus();show(n)}}});
$$('.svc').forEach(b=>b.onclick=()=>pick(b));show(tabs[0]);
// Open or closed, in UK time
(()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),now=+p.hour*60+ +p.minute,o=day?540:600,c=day?1230:1110;
const s=$('#status');
if(now>=o&&now<c)s.innerHTML='<b>Open now</b> until '+(day?'20:30':'18:30')+'. Walk-ins welcome.';
else{const next=now<o?day:(day+1)%7;s.innerHTML='<b>Closed now.</b> Opens '+(now<o?'today':'tomorrow')+' at '+(next?'09:00':'10:00')+'.'}
$('tr[data-day="'+day+'"]').classList.add('today')})();
$('#mapbtn').onclick=()=>{const f=document.createElement('iframe');f.title='Map to OGBE Barbers & Salon';f.src='https://www.google.com/maps?q=14-16+Bridge+Street+Walsall+WS1+1HP&output=embed';$('.map').replaceChildren(f)};

// Same cookie choice key as the rest of the site
(()=>{const c=$('.cookie');let v;try{v=localStorage.getItem('ogbe-cookie-choice')}catch{}
if(!v)c.hidden=false;c.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;try{localStorage.setItem('ogbe-cookie-choice',b.dataset.c)}catch{}c.hidden=true}})();

// Owner's video: the section stays hidden until one has been uploaded at /admin/video
fetch('/api/video').then(r=>r.json()).then(v=>{if(!v)return;const s=$('#video'),h=s.querySelector('h2');h.textContent=v.title;h.hidden=!v.title;s.querySelector('video').src=v.url;s.hidden=false;if(location.hash==='#video')s.scrollIntoView()}).catch(()=>{});

// Owner's gallery photos (added at /admin/gallery), newest first. Up to six here; the rest are on /gallery.
fetch('/api/gallery').then(r=>r.json()).then(list=>{if(!list)return;
const box=$('.gallery .frames'),own=list.filter(p=>p.src.startsWith('/api/'));
const kept=[...box.children].filter((f,i)=>list.some(p=>p.src===['/images/hero.jpeg','/images/salon-wide.jpeg'][i]));
const added=own.slice(0,6).map(p=>{const f=document.createElement('figure'),i=new Image(),c=document.createElement('figcaption');f.className='frame';i.src=p.src;i.alt=p.title||'Photo from OGBE Barbers & Salon';i.loading='lazy';f.append(i);if(p.title){const b=document.createElement('b');b.textContent=p.title;c.append(b);f.append(c)}return f});
box.replaceChildren(...kept);box.hidden=!kept.length;
if(added.length){const g=document.createElement('div');g.className='frames own';g.append(...added);box.before(g);
if(own.length>6){const a=document.createElement('a');a.className='btn line more';a.href='/gallery';a.textContent='See all photos';box.after(a)}}
if(!added.length&&!kept.length)$('#gallery').hidden=true;}).catch(()=>{});

// The team section shows the real people (edited at /admin/team). The comb drawing stays if they cannot be loaded.
fetch('/api/team').then(r=>r.json()).then(team=>{if(!team.length)return;
const s=$('#team'),el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e},ul=el('ul','','crew');
team.forEach(m=>{const li=el('li'),a=el('a');a.href='/book?staff='+encodeURIComponent(m.id);
let pic;if(m.photo){pic=new Image();pic.src=m.photo;pic.alt=m.name;pic.loading='lazy'}else pic=el('span',m.name.charAt(0),'initial');
a.append(pic,el('b',m.name),el('span',m.role),el('em','Book'));li.append(a);ul.append(li)});
const words=s.querySelector(':scope > div'),more=el('a','Meet the team','btn line');more.href='/team';
s.querySelector('figure').remove();s.classList.add('people');words.querySelector('h2').after(ul);words.querySelector('.row').append(more);
if(location.hash==='#team')s.scrollIntoView()}).catch(()=>{});
