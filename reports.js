(function(){
  window.Modules = window.Modules || {};
  const SK='vpmStudents', FK='vpmFees', SSK='vpmFeeStructure', AK='vpmAttendance', RK='vpmResults';
  const CLASSES=['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'], SECTIONS=['A','B','C','D'];
  const EXAMS=['Unit Test 1','Half Yearly','Unit Test 2','Annual Exam'];
  const DEF={'Nursery':600,'LKG':600,'UKG':700,'1':800,'2':800,'3':850,'4':850,'5':900,'6':1000,'7':1000,'8':1100,'9':1300,'10':1300,'11':1500,'12':1500};
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const BLUE='#1e88e5', GREEN='#16a34a', PINK='#e91e63', AMBER='#f59e0b';
  const arr=v=>Array.isArray(v)?v:[], obj=v=>(v&&typeof v==='object'&&!Array.isArray(v))?v:{};
  function read(k,d){ try{ const s=JSON.parse(localStorage.getItem(k)); return s==null?d:s; }catch(e){ return d; } }
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsL=c=>isNaN(c)?c:'Class '+c;
  const money=n=>'\u20B9'+Number(n).toLocaleString('en-IN');
  const z=n=>String(n).padStart(2,'0');
  const ld=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const fdate=d=>{ const p=String(d).split('-'); return p.length===3?(+p[2])+' '+MON[+p[1]-1]+' '+p[0]:''; };
  const short=v=>v>=100000?(Math.round(v/1000)/100)+'L':v>=1000?(Math.round(v/100)/10)+'K':String(Math.round(v*10)/10);
  const byRoll=(a,b)=>(+a.roll)-(+b.roll);
  function subjectsFor(c){
    const i=CLASSES.indexOf(c);
    if(i<=2) return ['English','Hindi','Mathematics','General Knowledge','Art'];
    if(i<=7) return ['English','Hindi','Mathematics','EVS','Computer'];
    if(i<=10) return ['English','Hindi','Mathematics','Science','Social Science','Sanskrit','Computer'];
    return ['English','Hindi','Mathematics','Science','Social Science','Computer'];
  }
  const gradeOf=p=>p>=90?'A+':p>=80?'A':p>=70?'B+':p>=60?'B':p>=50?'C':p>=40?'D':'E';

  Modules.reports=function(root){
    const role=sessionStorage.getItem('vpmRole')||'', uCls=sessionStorage.getItem('vpmCls')||'', uSec=sessionStorage.getItem('vpmSec')||'';
    const sc=window.vpmScope;
    const stu=arr(read(SK,[])).filter(s=>!sc||sc(s));
    const pays=arr(read(FK,[])), fsAll=Object.assign({},DEF,obj(read(SSK,{})));
    const today=ld(new Date());
    const LIST=[['strength','Student Strength',['Admin','Teacher','Accountant']],['fees','Fee Collection',['Admin','Accountant']],['def','Fee Defaulters',['Admin','Accountant']],
      ['reg','Fee Register',['Admin','Accountant']],['asum','Attendance Summary',['Admin','Teacher']],['areg','Attendance Register',['Admin','Teacher']],['res','Result Analysis',['Admin','Teacher']]]
      .filter(r=>r[2].indexOf(role)>=0);
    if(!LIST.length){ root.innerHTML='<div class="soon"><div class="ring"></div><h2>ACCESS RESTRICTED</h2><p>No reports are available for your role.</p></div>'; return; }
    const S={rep:LIST[0][0],month:today.slice(0,7),from:today.slice(0,8)+'01',to:today,def:'',rc:'',rs:'',exam:EXAMS[0]};
    const $=id=>document.getElementById(id);

    const rcn=p=>parseInt(String(p.rcpt).replace(/\D/g,''),10)||0;
    const paidOf=s=>pays.filter(p=>p.sid===s.id&&rcn(p)>(+s.rcFrom||0)).reduce((a,p)=>a+(+p.amount||0),0);
    const totalOf=s=>(+fsAll[s.cls]||0)*12+(+s.carry||0);
    const dueOf=s=>Math.max(0,totalOf(s)-paidOf(s));
    const usedCls=()=>CLASSES.filter(c=>stu.some(s=>s.cls===c));
    const secOpts=()=>window.vpmSecs?window.vpmSecs(SECTIONS):SECTIONS;
    const allowed=(c,s)=>role!=='Teacher'||(c===uCls&&s===uSec);

    root.innerHTML='<div class="pg-head"><div><h1>Reports</h1><p>Charts and printable reports</p></div>'+
      '<div class="acts"><button class="btn-p" id="rpPrint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>Print Report</button></div></div>'+
      '<div class="tabs" id="rpTabs"></div><div class="tools" id="rpCtl" style="display:none"></div>'+
      '<div class="panel" style="padding:22px"><div id="rpArea"></div></div>';

    function setCtl(h){ $('rpCtl').innerHTML=h; $('rpCtl').style.display=h?'':'none'; }
    function out(h){ $('rpArea').innerHTML=h; }
    function sel(id,label,opts,val,lab){ return '<div class="fl"><label>'+label+'</label><select id="'+id+'">'+opts.map(o=>'<option value="'+esc(o)+'"'+(o===val?' selected':'')+'>'+esc(lab?lab(o):o)+'</option>').join('')+'</select></div>'; }
    function H(t,sub){
      const S0=window.SCHOOL||{name:'V.P.M. Convent School',address:''};
      return '<div class="rp-head"><img src="../assets/images/logo.jpeg" alt="" onerror="this.remove()"><div><b>'+esc(S0.name.toUpperCase())+'</b><small>'+esc(S0.address)+'</small></div></div>'+
        '<div class="rp-title">'+esc(t)+'</div><div class="rp-sub">'+esc(sub)+' &bull; Generated on '+esc(fdate(today))+'</div>';
    }
    function bars(id,labels,vals,color){
      const c=$(id); if(!c) return;
      const w=c.clientWidth||640,h=c.clientHeight||240,d=window.devicePixelRatio||1;
      c.width=w*d; c.height=h*d; const x=c.getContext('2d'); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h);
      const pad={l:52,r:14,t:22,b:36}, mx=Math.max.apply(null,vals.concat([0]));
      if(!(mx>0)){ x.fillStyle='#000'; x.font='13px Segoe UI'; x.textAlign='center'; x.fillText('No data to show',w/2,h/2); return; }
      const top=mx*1.12, n=vals.length, slot=(w-pad.l-pad.r)/n, bw=Math.min(46,slot*.6);
      x.font='11px Segoe UI'; x.strokeStyle='rgba(0,0,0,.12)'; x.textAlign='right';
      for(let i=0;i<=4;i++){ const y=pad.t+(h-pad.t-pad.b)*i/4; x.beginPath(); x.moveTo(pad.l,y); x.lineTo(w-pad.r,y); x.stroke(); x.fillStyle='#000'; x.fillText(short(top*(1-i/4)),pad.l-6,y+4); }
      vals.forEach((v,i)=>{
        const bh=(h-pad.t-pad.b)*v/top, bx=pad.l+slot*i+(slot-bw)/2, by=h-pad.b-bh;
        x.fillStyle=color; x.fillRect(bx,by,bw,bh); x.fillStyle='#000'; x.textAlign='center';
        x.fillText(short(v),bx+bw/2,by-5); x.fillText(String(labels[i]).slice(0,10),bx+bw/2,h-14);
      });
    }
    const cv=id=>'<canvas id="'+id+'" class="rp-cv"></canvas>';
    const cardsH=a=>'<div class="rp-cards">'+a.map(x=>'<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join('')+'</div>';

    const V={};
    V.strength=function(){
      setCtl('');
      const rows=usedCls().map(c=>{ const l=stu.filter(s=>s.cls===c);
        return {c:c,secs:SECTIONS.map(x=>[x,l.filter(s=>s.sec===x).length]).filter(a=>a[1]).map(a=>a[0]+': '+a[1]).join(', '),b:l.filter(s=>s.gender==='Male').length,g:l.filter(s=>s.gender==='Female').length,t:l.length}; });
      const T=rows.reduce((a,r)=>({b:a.b+r.b,g:a.g+r.g,t:a.t+r.t}),{b:0,g:0,t:0});
      out(H('Student Strength Report','Class-wise strength')+
        '<table class="tbl"><thead><tr><th class="nosort">Class</th><th class="nosort">Sections</th><th class="nosort">Boys</th><th class="nosort">Girls</th><th class="nosort">Total</th></tr></thead><tbody>'+
        (rows.length?rows.map(r=>'<tr><td>'+esc(clsL(r.c))+'</td><td>'+esc(r.secs)+'</td><td>'+r.b+'</td><td>'+r.g+'</td><td><b>'+r.t+'</b></td></tr>').join('')+
        '<tr class="tt"><td>Total</td><td></td><td>'+T.b+'</td><td>'+T.g+'</td><td>'+T.t+'</td></tr>':'<tr><td colspan="5"><div class="empty">No students found.</div></td></tr>')+'</tbody></table>'+cv('ch1'));
      bars('ch1',rows.map(r=>r.c),rows.map(r=>r.t),BLUE);
    };
    V.fees=function(){
      setCtl('');
      const now=new Date(), months=[];
      for(let i=11;i>=0;i--){ const d=new Date(now.getFullYear(),now.getMonth()-i,1); months.push({k:d.getFullYear()+'-'+z(d.getMonth()+1),l:MON[d.getMonth()]+' '+String(d.getFullYear()).slice(2)}); }
      months.forEach(m=>{ const l=pays.filter(p=>String(p.date).slice(0,7)===m.k); m.n=l.length; m.a=l.reduce((a,p)=>a+(+p.amount||0),0); });
      const modes={}; pays.forEach(p=>{ modes[p.mode]=modes[p.mode]||{n:0,a:0}; modes[p.mode].n++; modes[p.mode].a+=(+p.amount||0); });
      const cl=usedCls().map(c=>{ const l=stu.filter(s=>s.cls===c), tot=l.reduce((a,s)=>a+totalOf(s),0), pd=l.reduce((a,s)=>a+paidOf(s),0); return {c:c,n:l.length,tot:tot,pd:pd,du:Math.max(0,tot-pd)}; });
      const all=pays.reduce((a,p)=>a+(+p.amount||0),0), pend=stu.reduce((a,s)=>a+dueOf(s),0);
      out(H('Fee Collection Report','Last 12 months')+cardsH([['Total Collected (all time)',money(all)],['Pending Dues',money(pend)],['Receipts',pays.length]])+
        '<h4 class="rp-h">Month-wise Collection</h4>'+cv('ch1')+
        '<table class="tbl"><thead><tr><th class="nosort">Month</th><th class="nosort">Receipts</th><th class="nosort">Amount</th></tr></thead><tbody>'+months.map(m=>'<tr><td>'+esc(m.l)+'</td><td>'+m.n+'</td><td>'+money(m.a)+'</td></tr>').join('')+'</tbody></table>'+
        '<h4 class="rp-h">Payment Mode</h4><table class="tbl"><thead><tr><th class="nosort">Mode</th><th class="nosort">Receipts</th><th class="nosort">Amount</th></tr></thead><tbody>'+
        (Object.keys(modes).length?Object.keys(modes).map(k=>'<tr><td>'+esc(k)+'</td><td>'+modes[k].n+'</td><td>'+money(modes[k].a)+'</td></tr>').join(''):'<tr><td colspan="3"><div class="empty">No payments yet.</div></td></tr>')+'</tbody></table>'+
        '<h4 class="rp-h">Class-wise Position</h4><table class="tbl"><thead><tr><th class="nosort">Class</th><th class="nosort">Students</th><th class="nosort">Total Fee</th><th class="nosort">Collected</th><th class="nosort">Pending</th></tr></thead><tbody>'+
        cl.map(r=>'<tr><td>'+esc(clsL(r.c))+'</td><td>'+r.n+'</td><td>'+money(r.tot)+'</td><td>'+money(r.pd)+'</td><td>'+money(r.du)+'</td></tr>').join('')+'</tbody></table>');
      bars('ch1',months.map(m=>m.l),months.map(m=>m.a),GREEN);
    };
    V.def=function(){
      setCtl(sel('dC','Class',[''].concat(usedCls()),S.def,c=>c===''?'All Classes':clsL(c)));
      $('dC').onchange=e=>{ S.def=e.target.value; V.def(); };
      const S0=window.SCHOOL||{name:'the school'};
      const rows=stu.filter(s=>!S.def||s.cls===S.def).map(s=>({s:s,d:dueOf(s)})).filter(x=>x.d>0)
        .sort((a,b)=>(CLASSES.indexOf(a.s.cls)-CLASSES.indexOf(b.s.cls))||a.s.sec.localeCompare(b.s.sec)||byRoll(a.s,b.s));
      const tot=rows.reduce((a,x)=>a+x.d,0);
      out(H('Fee Defaulters List',S.def?clsL(S.def):'All classes')+cardsH([['Students with dues',rows.length],['Total Due',money(tot)]])+
        '<table class="tbl"><thead><tr><th class="nosort">Adm. No</th><th class="nosort">Student</th><th class="nosort">Class</th><th class="nosort">Father</th><th class="nosort">Phone</th><th class="nosort">Due</th><th class="nosort noprint">Reminder</th></tr></thead><tbody>'+
        (rows.length?rows.map(x=>{ const s=x.s, msg='Dear Parent, the pending fee of Rs. '+x.d+' for '+s.name+' ('+clsL(s.cls)+' - '+s.sec+') at '+S0.name+' is due. Kindly pay at the earliest. Thank you.';
          return '<tr><td>'+esc(s.id)+'</td><td>'+esc(s.name)+'</td><td>'+esc(clsL(s.cls))+' - '+esc(s.sec)+'</td><td>'+esc(s.father)+'</td><td>'+esc(s.phone)+'</td><td><b>'+money(x.d)+'</b></td>'+
          '<td class="noprint"><a class="btn-g mini" target="_blank" rel="noopener" href="https://wa.me/91'+encodeURIComponent(s.phone)+'?text='+encodeURIComponent(msg)+'">WhatsApp</a></td></tr>'; }).join('')
          :'<tr><td colspan="7"><div class="empty">No pending dues.</div></td></tr>')+'</tbody></table>');
    };
    V.reg=function(){
      setCtl('<div class="fl"><label>From</label><input type="date" id="rF" value="'+S.from+'" max="'+today+'"></div><div class="fl"><label>To</label><input type="date" id="rT" value="'+S.to+'" max="'+today+'"></div>');
      $('rF').onchange=e=>{ if(e.target.value){ S.from=e.target.value; V.reg(); } };
      $('rT').onchange=e=>{ if(e.target.value){ S.to=e.target.value; V.reg(); } };
      const rows=pays.filter(p=>p.date>=S.from&&p.date<=S.to).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:rcn(a)-rcn(b));
      const tot=rows.reduce((a,p)=>a+(+p.amount||0),0);
      out(H('Fee Register',fdate(S.from)+' to '+fdate(S.to))+cardsH([['Receipts',rows.length],['Total Amount',money(tot)]])+
        '<table class="tbl"><thead><tr><th class="nosort">Date</th><th class="nosort">Receipt</th><th class="nosort">Student</th><th class="nosort">Class</th><th class="nosort">Mode</th><th class="nosort">Amount</th></tr></thead><tbody>'+
        (rows.length?rows.map(p=>'<tr><td>'+esc(fdate(p.date))+'</td><td>'+esc(p.rcpt)+'</td><td>'+esc(p.name)+' ('+esc(p.sid)+')</td><td>'+esc(clsL(p.cls))+' - '+esc(p.sec)+'</td><td>'+esc(p.mode)+'</td><td>'+money(p.amount)+'</td></tr>').join('')+
          '<tr class="tt"><td colspan="5">Total</td><td>'+money(tot)+'</td></tr>':'<tr><td colspan="6"><div class="empty">No payments in this period.</div></td></tr>')+'</tbody></table>');
    };
    V.asum=function(){
      setCtl('<div class="fl"><label>Month</label><input type="month" class="mon-in" id="aM" value="'+S.month+'" max="'+today.slice(0,7)+'"></div>');
      $('aM').onchange=e=>{ if(e.target.value){ S.month=e.target.value; V.asum(); } };
      const A=obj(read(AK,{})), G={};
      Object.keys(A).forEach(k=>{ const q=k.split('|'); if(q[0].slice(0,7)!==S.month||!allowed(q[1],q[2])) return;
        const g=G[q[1]+'|'+q[2]]=G[q[1]+'|'+q[2]]||{c:q[1],s:q[2],days:0,p:0,a:0,l:0}; g.days++;
        Object.keys(obj(A[k])).forEach(id=>{ const v=A[k][id]; if(v==='P')g.p++; else if(v==='A')g.a++; else if(v==='L')g.l++; }); });
      const rows=Object.keys(G).map(k=>G[k]).sort((a,b)=>(CLASSES.indexOf(a.c)-CLASSES.indexOf(b.c))||a.s.localeCompare(b.s));
      rows.forEach(r=>{ const t=r.p+r.a+r.l; r.pct=t?Math.round((r.p+r.l)*1000/t)/10:0; });
      out(H('Attendance Summary',S.month)+'<table class="tbl"><thead><tr><th class="nosort">Class</th><th class="nosort">Section</th><th class="nosort">Days Marked</th><th class="nosort">Present</th><th class="nosort">Absent</th><th class="nosort">Late</th><th class="nosort">Attendance</th></tr></thead><tbody>'+
        (rows.length?rows.map(r=>'<tr><td>'+esc(clsL(r.c))+'</td><td>'+esc(r.s)+'</td><td>'+r.days+'</td><td>'+r.p+'</td><td>'+r.a+'</td><td>'+r.l+'</td><td><b>'+r.pct+'%</b></td></tr>').join(''):'<tr><td colspan="7"><div class="empty">No attendance saved for this month.</div></td></tr>')+'</tbody></table>'+cv('ch1'));
      bars('ch1',rows.map(r=>r.c+'-'+r.s),rows.map(r=>r.pct),AMBER);
    };
    V.areg=function(){
      const used=usedCls(); if(!used.length){ setCtl(''); out(H('Attendance Register','')+'<div class="empty">No students found.</div>'); return; }
      const secs=secOpts(); if(used.indexOf(S.rc)<0) S.rc=used[0]; if(secs.indexOf(S.rs)<0) S.rs=secs[0];
      setCtl(sel('gC','Class',used,S.rc,clsL)+sel('gS','Section',secs,S.rs)+'<div class="fl"><label>Month</label><input type="month" class="mon-in" id="gM" value="'+S.month+'" max="'+today.slice(0,7)+'"></div>');
      $('gC').onchange=e=>{ S.rc=e.target.value; V.areg(); }; $('gS').onchange=e=>{ S.rs=e.target.value; V.areg(); };
      $('gM').onchange=e=>{ if(e.target.value){ S.month=e.target.value; V.areg(); } };
      const y=+S.month.slice(0,4), m=+S.month.slice(5,7), nd=new Date(y,m,0).getDate(), A=obj(read(AK,{}));
      const ros=stu.filter(s=>s.cls===S.rc&&s.sec===S.rs).sort(byRoll), dm=[];
      for(let d=1;d<=nd;d++) dm.push(A[S.month+'-'+z(d)+'|'+S.rc+'|'+S.rs]||null);
      let hd='<th class="nosort">Roll</th><th class="nosort" style="text-align:left">Student</th>'; for(let d=1;d<=nd;d++) hd+='<th class="nosort">'+d+'</th>'; hd+='<th class="nosort">P</th><th class="nosort">A</th><th class="nosort">L</th><th class="nosort">%</th>';
      const body=ros.map(s=>{ let p=0,a=0,l=0;
        const cells=dm.map(x=>{ const v=x?x[s.id]:''; if(v==='P')p++; else if(v==='A')a++; else if(v==='L')l++; return '<td'+(v==='A'?' class="ar-a"':'')+'>'+(v||'')+'</td>'; }).join(''), t=p+a+l;
        return '<tr><td>'+esc(s.roll)+'</td><td style="text-align:left;white-space:nowrap">'+esc(s.name)+'</td>'+cells+'<td>'+p+'</td><td>'+a+'</td><td>'+l+'</td><td>'+(t?Math.round((p+l)*100/t):'-')+'</td></tr>'; }).join('');
      out(H('Attendance Register',clsL(S.rc)+' - '+S.rs+' &bull; '+S.month)+'<p class="rp-note">P = Present, A = Absent, L = Late. For best printing choose Landscape in the print window.</p>'+
        '<div class="tbl-wrap"><table class="tbl ar-tb"><thead><tr>'+hd+'</tr></thead><tbody>'+(ros.length?body:'<tr><td colspan="'+(nd+6)+'"><div class="empty">No students in this class and section.</div></td></tr>')+'</tbody></table></div>');
    };
    V.res=function(){
      const used=usedCls(); if(!used.length){ setCtl(''); out(H('Result Analysis','')+'<div class="empty">No students found.</div>'); return; }
      const secs=secOpts(); if(used.indexOf(S.rc)<0) S.rc=used[0]; if(secs.indexOf(S.rs)<0) S.rs=secs[0];
      setCtl(sel('xE','Exam',EXAMS,S.exam)+sel('xC','Class',used,S.rc,clsL)+sel('xS','Section',secs,S.rs));
      $('xE').onchange=e=>{ S.exam=e.target.value; V.res(); }; $('xC').onchange=e=>{ S.rc=e.target.value; V.res(); }; $('xS').onchange=e=>{ S.rs=e.target.value; V.res(); };
      const sh=obj(read(RK,{}))[S.exam+'|'+S.rc+'|'+S.rs], title='Result Analysis', sub=S.exam+' &bull; '+clsL(S.rc)+' - '+S.rs;
      if(!sh||!sh.marks){ out(H(title,sub)+'<div class="empty">No marks saved for this exam, class and section.</div>'); return; }
      const subs=subjectsFor(S.rc), max=+sh.max||100, rows=[];
      stu.filter(s=>s.cls===S.rc&&s.sec===S.rs).forEach(s=>{ const mk=sh.marks[s.id]; if(!mk) return; let tot=0,pass=true,ok=true;
        subs.forEach(j=>{ const v=+mk[j]; if(mk[j]===undefined||!isFinite(v)){ ok=false; return; } tot+=v; if(v<max*0.33) pass=false; });
        if(ok) rows.push({s:s,m:mk,tot:tot,pass:pass,pct:Math.round(tot*1000/(max*subs.length))/10}); });
      if(!rows.length){ out(H(title,sub)+'<div class="empty">No complete marks found.</div>'); return; }
      const n=rows.length, passed=rows.filter(r=>r.pass).length, avg=Math.round(rows.reduce((a,r)=>a+r.pct,0)*10/n)/10;
      const sr=subs.map(j=>{ const v=rows.map(r=>+r.m[j]); return {j:j,avg:Math.round(v.reduce((a,b)=>a+b,0)*10/n)/10,hi:Math.max.apply(null,v),lo:Math.min.apply(null,v),pp:Math.round(v.filter(x=>x>=max*0.33).length*1000/n)/10}; });
      const GR=['A+','A','B+','B','C','D','E'], gc=GR.map(g=>rows.filter(r=>gradeOf(r.pct)===g).length);
      const top=rows.slice().sort((a,b)=>b.tot-a.tot).slice(0,5);
      out(H(title,sub)+cardsH([['Students',n],['Pass %',Math.round(passed*1000/n)/10+'%'],['Class Average',avg+'%'],['Topper',top[0].s.name]])+
        '<h4 class="rp-h">Subject-wise Analysis (maximum '+max+')</h4><table class="tbl"><thead><tr><th class="nosort">Subject</th><th class="nosort">Average</th><th class="nosort">Highest</th><th class="nosort">Lowest</th><th class="nosort">Pass %</th></tr></thead><tbody>'+
        sr.map(r=>'<tr><td>'+esc(r.j)+'</td><td>'+r.avg+'</td><td>'+r.hi+'</td><td>'+r.lo+'</td><td>'+r.pp+'%</td></tr>').join('')+'</tbody></table>'+
        '<h4 class="rp-h">Grade Distribution</h4>'+cv('ch1')+
        '<h4 class="rp-h">Top 5 Students</h4><table class="tbl"><thead><tr><th class="nosort">Rank</th><th class="nosort">Student</th><th class="nosort">Total</th><th class="nosort">Percentage</th><th class="nosort">Grade</th></tr></thead><tbody>'+
        top.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.s.name)+'</td><td>'+r.tot+' / '+(max*subs.length)+'</td><td>'+r.pct+'%</td><td>'+gradeOf(r.pct)+'</td></tr>').join('')+'</tbody></table>');
      bars('ch1',GR,gc,PINK);
    };

    function tabs(){
      $('rpTabs').innerHTML=LIST.map(r=>'<button class="tab'+(r[0]===S.rep?' on':'')+'" data-t="'+r[0]+'">'+r[1]+'</button>').join('');
      document.querySelectorAll('#rpTabs .tab').forEach(b=>b.onclick=()=>{ S.rep=b.dataset.t; tabs(); V[S.rep](); });
    }
    $('rpPrint').onclick=()=>{ document.body.classList.add('pr-rep'); window.print(); setTimeout(()=>document.body.classList.remove('pr-rep'),400); };
    addEventListener('afterprint',()=>document.body.classList.remove('pr-rep'));
    let rt; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(()=>V[S.rep](),300); });
    tabs(); V[S.rep]();
  };
})();