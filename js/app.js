(function(){
  const q = s => document.querySelector(s);
  const page = document.body.dataset.page || 'dashboard';
  const role = sessionStorage.getItem('vpmRole') || '';
  const isAdmin = role === 'Admin';
  const S = window.SCHOOL || { name:'V.P.M. Convent School', short:'V.P.M.', session:'' };
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const I = {
    dashboard:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    students:'<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    teachers:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    attendance:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
    fees:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    results:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    tc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    reports:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    promotion:'<path d="M12 19V5M5 12l7-7 7 7"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M17 4.5a3.5 3.5 0 0 1 0 7M22 21v-1a6 6 0 0 0-4-5.6"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>'
  };
  const ic = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+I[n]+'</svg>';

  const ALL = [['dashboard','Dashboard'],['students','Students'],['teachers','Teachers'],['attendance','Attendance'],['fees','Fees'],['results','Results'],['tc','Transfer Certificate'],['reports','Reports'],['promotion','Class Promotion'],['users','Users'],['settings','Settings']];
  const ROLE_PAGES = { Teacher:['dashboard','students','attendance','results','reports'], Accountant:['dashboard','students','fees','reports'] };
  const NAV = ALL.filter(n => isAdmin || (ROLE_PAGES[role] || ['dashboard']).indexOf(n[0]) >= 0);
  const TITLE = Object.fromEntries(ALL);

  // ---------- SHELL ----------
  const rest = (S.name.replace(S.short,'').trim() || S.name).toUpperCase();
  q('#sidebar').innerHTML =
    '<div class="brand"><div class="b-logo"><img src="../assets/images/logo.jpeg" alt="" onerror="this.remove()"></div>'+
    '<div><b>'+esc(S.short)+'</b><small>'+esc(rest)+'</small></div></div>'+
    '<nav>'+NAV.map(n=>'<a href="'+n[0]+'.html" class="'+(n[0]===page?'active':'')+'">'+ic(n[0])+'<span>'+n[1]+'</span></a>').join('')+'</nav>'+
    '<div class="side-foot"><button class="logout" id="logout">'+ic('logout')+'<span>Logout</span></button></div>';

  q('#topbar').innerHTML =
    '<button class="menu-btn" id="menuBtn">'+ic('menu')+'</button>'+
    '<div class="page-t">'+(TITLE[page]||'')+'</div><div class="sp"></div>'+
    '<div class="clk"><b id="tm">--:--:--</b><small id="dt"></small></div>'+
    '<div class="user"><i>'+esc(role.charAt(0))+'</i><span>'+esc(role)+'</span></div>';

  q('#logout').onclick = () => { sessionStorage.clear(); location.href = '../index.html'; };
  q('#menuBtn').onclick = () => q('#sidebar').classList.toggle('open');

  // ---------- CLOCK ----------
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function tick(){
    const d=new Date(),z=n=>String(n).padStart(2,'0');
    q('#tm').textContent=z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());
    q('#dt').textContent=days[d.getDay()]+', '+d.getDate()+' '+mon[d.getMonth()]+' '+d.getFullYear();
  }
  tick(); setInterval(tick,1000);

  // ---------- OTHER PAGES ----------
  const content = q('#content');
  if(page !== 'dashboard'){
    if(!NAV.some(n => n[0] === page)){ content.innerHTML = '<div class="soon"><div class="ring"></div><h2>ACCESS RESTRICTED</h2><p>You do not have permission to open this page.</p></div>'; return; }
    if(window.Modules && window.Modules[page]){ window.Modules[page](content, ic); return; }
    content.innerHTML = '<div class="soon"><div class="ring"></div><h2>'+esc((TITLE[page]||'').toUpperCase())+' MODULE</h2><p>This module is coming soon.</p></div>';
    return;
  }

  // ---------- DASHBOARD ----------
  const D = window.DB;
  const none = m => '<li><div><small>'+m+'</small></div></li>';
  content.innerHTML =
    '<div class="hello"><div><h1>Welcome, <em>'+esc(role)+'</em></h1><p>'+esc(S.name)+(S.session?' &bull; Academic Session '+esc(S.session):'')+'</p></div></div>'+
    '<div class="cards" id="cards"></div>'+
    '<div class="row r1"><div class="panel"><h3>Recent Attendance (%)</h3><canvas id="c1"></canvas></div>'+
      '<div class="panel"><h3>Students by Section</h3><canvas id="c3"></canvas><div class="legend" id="lg"></div></div></div>'+
    '<div class="row r2"><div class="panel"><h3>Monthly Fee Collection (Thousand INR)</h3><canvas id="c2"></canvas></div>'+
      '<div class="panel"><h3>Notice Board</h3><ul class="list" id="notices"></ul></div>'+
      '<div class="panel"><h3>Upcoming Events</h3><ul class="list" id="events"></ul></div></div>'+
    '<div class="row r3"><div class="panel"><h3>Recent Activity</h3><ul class="list" id="acts"></ul></div>'+
      '<div class="panel"><h3>Quick Actions</h3><div class="qa" id="qa"></div></div></div>';

  q('#cards').innerHTML = D.stats.map((s,i)=>
    '<div class="sc '+s.color+'" style="animation-delay:'+(i*.12)+'s"><div class="ico">'+ic(s.icon)+'</div>'+
    '<div class="val" data-to="'+s.to+'" data-pre="'+s.pre+'" data-suf="'+s.suf+'" data-dec="'+s.dec+'">0</div>'+
    '<div class="lab">'+esc(s.label)+'</div><div class="note">'+esc(s.note)+'</div></div>').join('');

  document.querySelectorAll('.val').forEach(el=>{
    const to=+el.dataset.to,dec=+el.dataset.dec;let p=0;
    const t=setInterval(()=>{p+=.025;const e=1-Math.pow(1-Math.min(p,1),3);
      el.textContent=el.dataset.pre+(to*e).toFixed(dec)+el.dataset.suf;
      if(p>=1)clearInterval(t)},30);
  });

  q('#notices').innerHTML = D.notices.length ? D.notices.map((n,i)=>
    '<li style="animation-delay:'+(.3+i*.1)+'s"><div><b>'+esc(n.t)+'</b><small>'+esc(n.d||'')+'</small></div><span class="tag">'+esc(n.tag||'General')+'</span></li>').join('')
    : none('No notices posted yet.');

  q('#events').innerHTML = D.events.length ? D.events.map((e,i)=>{
    const p = e.date.split('-'), lab = e.off===0 ? 'Today' : e.off===1 ? 'Tomorrow' : e.off+' days left';
    return '<li style="animation-delay:'+(.3+i*.1)+'s"><div class="dbox"><b>'+(+p[2])+'</b><small>'+mon[+p[1]-1]+'</small></div>'+
      '<div><b>'+esc(e.t)+'</b></div><span class="left">'+lab+'</span></li>';
  }).join('') : none('No upcoming events.');

  const cmap={cyan:'#1e88e5',gold:'#f59e0b',green:'#16a34a',violet:'#7c4dff',pink:'#e91e63'};
  q('#acts').innerHTML = D.activity.length ? D.activity.map((a,i)=>
    '<li style="animation-delay:'+(.3+i*.1)+'s"><span class="dot" style="--c:'+cmap[a.c]+'"></span><div><b>'+esc(a.t)+'</b><small>'+esc(a.m)+'</small></div></li>').join('')
    : none('No recent activity yet.');

  q('#qa').innerHTML = D.actions.map(a=>'<a href="'+a.h+'">'+ic(a.icon)+'<span>'+a.t+'</span></a>').join('');
  q('#lg').innerHTML = D.sections.map(s=>'<span><i style="background:'+s.c+'"></i>'+esc(s.name)+' ('+s.v+')</span>').join('');

  // ---------- CHARTS ----------
  function setup(c){
    const r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;
    c.width=r.width*d;c.height=r.height*d;
    const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
    return {x:x,w:r.width,h:r.height};
  }
  function anim(fn){
    let t0=null;
    (function f(t){if(!t0)t0=t;const p=Math.min(1,(t-t0)/1300);fn(1-Math.pow(1-p,3));if(p<1)requestAnimationFrame(f)})(performance.now());
  }
  function emptyChart(id,msg){
    const s=setup(q(id));
    s.x.fillStyle='rgba(0,0,0,.5)';s.x.font='13px Segoe UI';s.x.textAlign='center';s.x.fillText(msg,s.w/2,s.h/2);
  }
  function grid(x,w,h,pad,min,max,steps){
    x.font='11px Segoe UI';x.fillStyle='rgba(0,0,0,.55)';x.strokeStyle='rgba(0,0,0,.08)';x.textAlign='right';x.lineWidth=1;
    for(let i=0;i<=steps;i++){
      const y=pad.t+(h-pad.t-pad.b)*i/steps,v=max-(max-min)*i/steps;
      x.beginPath();x.moveTo(pad.l,y);x.lineTo(w-pad.r,y);x.stroke();
      x.fillText(Math.round(v*10)/10,pad.l-8,y+4);
    }
  }

  function lineChart(id,labels,data,min,max){
    const c=q(id),s=setup(c),x=s.x,w=s.w,h=s.h,pad={l:40,r:24,t:16,b:30};
    anim(p=>{
      x.clearRect(0,0,w,h);grid(x,w,h,pad,min,max,4);
      const n=data.length,pts=data.map((v,i)=>[pad.l+(w-pad.l-pad.r)*i/(n-1),pad.t+(h-pad.t-pad.b)*(1-(v-min)/(max-min))]);
      x.textAlign='center';x.fillStyle='rgba(0,0,0,.55)';
      labels.forEach((l,i)=>x.fillText(l,pts[i][0],h-10));
      x.save();x.beginPath();x.rect(0,0,pad.l+(w-pad.l-pad.r)*p+4,h);x.clip();
      const g=x.createLinearGradient(0,pad.t,0,h-pad.b);g.addColorStop(0,'rgba(30,136,229,.30)');g.addColorStop(1,'rgba(30,136,229,0)');
      x.beginPath();x.moveTo(pts[0][0],h-pad.b);pts.forEach(q=>x.lineTo(q[0],q[1]));x.lineTo(pts[n-1][0],h-pad.b);x.closePath();x.fillStyle=g;x.fill();
      const lg=x.createLinearGradient(0,0,w,0);lg.addColorStop(0,'#1e88e5');lg.addColorStop(1,'#7c4dff');
      x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));
      x.strokeStyle=lg;x.lineWidth=3;x.shadowColor='#1e88e5';x.shadowBlur=14;x.stroke();
      x.shadowBlur=0;
      pts.forEach(q=>{x.beginPath();x.arc(q[0],q[1],5,0,6.283);x.fillStyle='#1e88e5';x.fill();x.lineWidth=2.5;x.strokeStyle='#1e88e5';x.stroke()});
      x.restore();
    });
  }

  function barChart(id,labels,data){
    const c=q(id),s=setup(c),x=s.x,w=s.w,h=s.h,pad={l:40,r:16,t:16,b:30};
    const max=Math.ceil(Math.max.apply(null,data)+1),n=data.length,slot=(w-pad.l-pad.r)/n,bw=slot*.5;
    anim(p=>{
      x.clearRect(0,0,w,h);grid(x,w,h,pad,0,max,4);
      data.forEach((v,i)=>{
        const bh=(h-pad.t-pad.b)*(v/max)*p,bx=pad.l+slot*i+(slot-bw)/2,by=h-pad.b-bh;
        const g=x.createLinearGradient(0,by,0,h-pad.b);g.addColorStop(0,'#e91e63');g.addColorStop(1,'#7c4dff');
        x.fillStyle=g;x.shadowColor='#e91e63';x.shadowBlur=14;
        x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,6):x.rect(bx,by,bw,bh);x.fill();
        x.shadowBlur=0;x.fillStyle='rgba(0,0,0,.55)';x.textAlign='center';x.fillText(labels[i],bx+bw/2,h-10);
        if(p>.9&&v>0){x.fillStyle='#000000';x.fillText(v,bx+bw/2,by-6)}
      });
    });
  }

  function donut(id,items){
    const c=q(id),s=setup(c),x=s.x,w=s.w,h=s.h,cx=w/2,cy=h/2,R=Math.min(w,h)/2-14,r=R*.62;
    const tot=items.reduce((a,b)=>a+b.v,0);
    anim(p=>{
      x.clearRect(0,0,w,h);let a=-Math.PI/2;
      items.forEach(it=>{
        const sw=(it.v/tot)*Math.PI*2*p;
        x.beginPath();x.arc(cx,cy,(R+r)/2,a+.02,a+sw-.02);x.lineWidth=R-r;x.strokeStyle=it.c;x.shadowColor=it.c;x.shadowBlur=14;x.stroke();
        a+=sw;
      });
      x.shadowBlur=0;x.fillStyle='#000000';x.textAlign='center';x.font='bold 26px Segoe UI';x.fillText(Math.round(tot*p),cx,cy+4);
      x.font='11px Segoe UI';x.fillStyle='rgba(0,0,0,.55)';x.fillText('STUDENTS',cx,cy+22);
    });
  }

  function drawAll(){
    if(D.weekAttendance.length>=2) lineChart('#c1',D.weekLabels,D.weekAttendance,0,100);
    else emptyChart('#c1','Save attendance on at least 2 days to see the trend');
    if(D.feeData.some(v=>v>0)) barChart('#c2',D.feeLabels,D.feeData);
    else emptyChart('#c2','No fee payments collected yet');
    if(D.sections.length) donut('#c3',D.sections);
    else emptyChart('#c3','No students added yet');
  }
  setTimeout(drawAll,200);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(drawAll,250)});
})();



