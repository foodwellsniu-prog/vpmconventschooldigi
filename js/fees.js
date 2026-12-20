(function(){
  window.Modules = window.Modules || {};
  const SK = 'vpmStudents', FK = 'vpmFees', SSK = 'vpmFeeStructure';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'];
  const DEF = {'Nursery':600,'LKG':600,'UKG':700,'1':800,'2':800,'3':850,'4':850,'5':900,'6':1000,'7':1000,'8':1100,'9':1300,'10':1300,'11':1500,'12':1500};
  const MODES = ['Cash','UPI','Cheque','Bank Transfer'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const TABS = [['collect','Collect Fee'],['pending','Pending Dues'],['history','Payment History'],['structure','Fee Structure']];
  const ICON = {
    search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  const money = n => '\u20B9'+Number(n).toLocaleString('en-IN');
  const z = n => String(n).padStart(2,'0');
  const localDate = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const fdate = d => { const p = String(d).split('-'); return p.length===3 ? (+p[2])+' '+MON[+p[1]-1]+' '+p[0] : ''; };
  function read(k, def){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null ? def : s; }catch(e){ return def; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  Modules.fees = function(root){
    const students = read(SK, []);
    if(!Array.isArray(students) || !students.length){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>NO STUDENTS FOUND</h2><p>Please open the Students page once, then come back here.</p></div>';
      return;
    }
    let pays = read(FK, []); if(!Array.isArray(pays)) pays = [];
    let fs = Object.assign({}, DEF, read(SSK, {}));
    const today = localDate(new Date());
    const st = { tab:'collect', sel:(new URLSearchParams(location.search).get('sid')||null), q:'', pq:'', pcls:'', hq:'', hp:1 };
    let delRc = null, curRc = null;
    const $ = id => document.getElementById(id);

    const annual = s => (+fs[s.cls]||0)*12;
    const paidOf = id => pays.filter(p=>p.sid===id).reduce((a,p)=>a+p.amount,0);
    const dueOf = s => Math.max(0, annual(s)-paidOf(s.id));
    const nextRc = () => 'RCPT-'+String(pays.reduce((a,p)=>Math.max(a,parseInt(String(p.rcpt).replace(/\D/g,''),10)||0),0)+1).padStart(4,'0');

    root.innerHTML =
      '<div class="pg-head"><div><h1>Fees</h1><p>Collect fees, print receipts and track pending dues</p></div>'+
      '<div class="acts"><button class="btn-g" id="fExport">'+svg('download')+'Export CSV</button></div></div>'+
      '<div class="cards" id="fCards"></div>'+
      '<div class="tabs" id="fTabs">'+TABS.map(t=>'<button class="tab" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+
      '<div id="fBody"></div>'+

      '<div class="ov" id="rOv"><div class="md"><div id="rBox"></div>'+
      '<div class="mf"><button class="btn-g" id="rClose">Close</button><button class="btn-p" id="rPrint">'+svg('print')+'Print Receipt</button></div></div></div>'+

      '<div class="ov" id="dOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2>Delete Payment</h2>'+
      '<p id="dTxt"></p><p>This action cannot be undone.</p>'+
      '<div class="mf"><button class="btn-g" id="dCancel">Cancel</button><button class="btn-d" id="dOk">Delete</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2800);
    }

    function cards(){
      const col = pays.reduce((a,p)=>a+p.amount,0);
      const pend = students.reduce((a,s)=>a+dueOf(s),0);
      const td = pays.filter(p=>p.date===today).reduce((a,p)=>a+p.amount,0);
      const d = [['Total Collected',money(col),'green'],['Pending Dues',money(pend),'pink'],["Today's Collection",money(td),'cyan'],['Total Receipts',pays.length,'gold']];
      $('fCards').innerHTML = d.map((x,i)=>'<div class="sc '+x[2]+'" style="animation-delay:'+(i*.08)+'s"><div class="lab">'+x[0]+'</div><div class="val" style="font-size:26px">'+x[1]+'</div></div>').join('');
    }

    function setTab(t){
      st.tab = t;
      document.querySelectorAll('#fTabs .tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t));
      if(t==='collect') vCollect(); else if(t==='pending') vPending(); else if(t==='history') vHistory(); else vStructure();
    }

    // ================= COLLECT =================
    function vCollect(){
      $('fBody').innerHTML =
        '<div class="panel"><h3>Find Student</h3><div class="sbox">'+svg('search')+'<input id="fQ" autocomplete="off" placeholder="Search by name, admission no or class"></div><div class="res" id="fRes"></div></div>'+
        '<div id="fSel"></div>';
      $('fQ').value = st.q;
      $('fQ').oninput = e => { st.q = e.target.value; res(); };
      res(); sel();
    }
    function res(){
      const q = st.q.trim().toLowerCase();
      if(!q){ $('fRes').innerHTML = ''; return; }
      const m = students.filter(s=>(s.name+' '+s.id+' '+clsLabel(s.cls)+' '+s.sec).toLowerCase().includes(q)).slice(0,6);
      $('fRes').innerHTML = m.length ? m.map(s=>
        '<button class="res-i" data-id="'+esc(s.id)+'"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span>'+
        '<span><b>'+esc(s.name)+'</b><small>'+esc(s.id)+' &bull; '+esc(clsLabel(s.cls))+' - '+esc(s.sec)+'</small></span></button>').join('')
        : '<div class="empty" style="padding:16px">No matching student.</div>';
      document.querySelectorAll('#fRes .res-i').forEach(b=>b.onclick=()=>{
        st.sel = b.dataset.id; st.q = ''; $('fQ').value = ''; res(); sel();
      });
    }
    function sel(){
      const box = $('fSel'), s = students.find(x=>x.id===st.sel);
      if(!s){ box.innerHTML = ''; return; }
      const tot = annual(s), paid = paidOf(s.id), due = Math.max(0, tot-paid);
      const pct = tot ? Math.min(100, Math.round(paid*100/tot)) : 0;
      const mine = pays.filter(p=>p.sid===s.id).slice().reverse();
      const defAmt = due ? Math.min(+fs[s.cls]||due, due) : 0;
      box.innerHTML =
        '<div class="panel" style="margin-top:18px"><div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span>'+
        '<div><b>'+esc(s.name)+'</b><small>'+esc(s.id)+' &bull; '+esc(clsLabel(s.cls))+' - '+esc(s.sec)+' &bull; Father: '+esc(s.father)+'</small></div></div>'+
        '<div class="fstats"><div><small>Annual Fee</small><b>'+money(tot)+'</b></div><div><small>Paid</small><b style="color:#16a34a">'+money(paid)+'</b></div><div><small>Balance Due</small><b style="color:'+(due?'#e91e63':'#16a34a')+'">'+money(due)+'</b></div></div>'+
        '<div class="prog"><i style="width:'+pct+'%"></i></div><p class="pn">'+pct+'% paid</p>'+
        (due ?
          '<div class="fg" style="margin-top:18px">'+
          '<div class="fl" id="fl_amt"><label>Amount (INR)</label><input id="f_amt" type="number" min="1" max="'+due+'" value="'+defAmt+'"><em>Enter an amount between 1 and '+due+'</em></div>'+
          '<div class="fl"><label>Payment Mode</label><select id="f_mode">'+MODES.map(m=>'<option>'+m+'</option>').join('')+'</select></div>'+
          '<div class="fl" id="fl_date"><label>Payment Date</label><input id="f_date" type="date" max="'+today+'" value="'+today+'"><em>Select a valid date (not in the future)</em></div>'+
          '<div class="fl"><label>Remarks (optional)</label><input id="f_rem" maxlength="80" placeholder="Example: Cheque no. 123456"></div></div>'+
          '<div class="mf"><button class="btn-p" id="fPay">Collect Payment</button></div>'
        : '<p class="st-ok" style="margin-top:16px">All fees are fully paid for this student.</p>')+
        '</div>'+
        '<div class="panel" style="margin-top:18px"><h3>Payments by this student</h3>'+
        (mine.length ? '<ul class="list">'+mine.map(p=>'<li><div><b>'+esc(p.rcpt)+' &bull; '+money(p.amount)+'</b><small>'+esc(fdate(p.date))+' &bull; '+esc(p.mode)+'</small></div>'+
          '<button class="ib e" style="margin-left:auto" data-v="'+esc(p.rcpt)+'" title="View receipt">'+svg('eye')+'</button></li>').join('')+'</ul>'
          : '<div class="empty">No payments yet.</div>')+'</div>';
      if($('fPay')) $('fPay').onclick = collect;
      box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>showReceipt(pays.find(p=>p.rcpt===b.dataset.v)));
    }
    function collect(){
      const s = students.find(x=>x.id===st.sel); if(!s) return;
      const due = dueOf(s), amt = +$('f_amt').value, date = $('f_date').value;
      const badA = !(amt>=1 && amt<=due), badD = !date || date>today;
      $('fl_amt').classList.toggle('bad', badA); $('fl_date').classList.toggle('bad', badD);
      if(badA || badD) return;
      const rec = { rcpt:nextRc(), sid:s.id, name:s.name, cls:s.cls, sec:s.sec, date:date, amount:amt, mode:$('f_mode').value, remarks:$('f_rem').value.trim() };
      pays.push(rec);
      if(!write(FK, pays)){ pays.pop(); toast('Could not save the payment', true); return; }
      toast('Payment collected successfully');
      cards(); sel(); showReceipt(rec);
    }

    // ================= RECEIPT =================
    function showReceipt(r){
      if(!r) return;
      curRc = r;
      const s = students.find(x=>x.id===r.sid), idx = pays.indexOf(r);
      const upto = pays.slice(0, idx+1).filter(p=>p.sid===r.sid).reduce((a,p)=>a+p.amount,0);
      const balLine = s ? '<tr><td>Balance After Payment</td><td><b>'+money(Math.max(0, annual(s)-upto))+'</b></td></tr>' : '';
      $('rBox').innerHTML =
        '<div class="rcpt" id="rcpt"><div class="rc-h"><img src="../assets/images/logo.jpeg" alt="" onerror="this.remove()"><div><b>'+esc(window.SCHOOL.name.toUpperCase())+'</b><small>'+esc(window.SCHOOL.address)+'</small></div></div>'+
        '<div class="rc-t">FEE RECEIPT</div>'+
        '<div class="rc-m"><span>Receipt No: <b>'+esc(r.rcpt)+'</b></span><span>Date: <b>'+esc(fdate(r.date))+'</b></span></div>'+
        '<table class="rc-tb"><tr><td>Student Name</td><td><b>'+esc(r.name)+'</b></td></tr>'+
        '<tr><td>Admission No</td><td><b>'+esc(r.sid)+'</b></td></tr>'+
        '<tr><td>Class</td><td><b>'+esc(clsLabel(r.cls))+' - '+esc(r.sec)+'</b></td></tr>'+
        '<tr><td>Payment Mode</td><td><b>'+esc(r.mode)+'</b></td></tr>'+
        (r.remarks ? '<tr><td>Remarks</td><td><b>'+esc(r.remarks)+'</b></td></tr>' : '')+
        balLine+'</table>'+
        '<div class="rc-amt"><span>Amount Paid</span><b>'+money(r.amount)+'</b></div>'+
        '<div class="rc-f"><span>This is a computer generated receipt.</span><span class="sig">Authorized Signature</span></div></div>';
      $('rOv').classList.add('show');
    }

    // ================= PENDING =================
    function pendRows(){
      const q = st.pq.trim().toLowerCase();
      return students.filter(s=>(!st.pcls || s.cls===st.pcls) && (!q || (s.name+' '+s.id).toLowerCase().includes(q)))
        .map(s=>({s:s, tot:annual(s), paid:paidOf(s.id), due:dueOf(s)}))
        .filter(x=>x.due>0).sort((a,b)=>b.due-a.due);
    }
    function vPending(){
      $('fBody').innerHTML =
        '<div class="tools"><div class="sbox">'+svg('search')+'<input id="pQ" placeholder="Search by name or admission no"></div>'+
        '<select id="pCls"><option value="">All Classes</option>'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select></div>'+
        '<div class="panel" style="padding:12px"><div class="att-st" id="pSum"></div><div class="tbl-wrap"><table class="tbl"><thead><tr>'+
        '<th class="nosort">Adm. No</th><th class="nosort">Student</th><th class="nosort">Class</th><th class="nosort">Total Fee</th><th class="nosort">Paid</th><th class="nosort">Due</th><th class="nosort">Status</th><th class="nosort">Action</th>'+
        '</tr></thead><tbody id="pBody"></tbody></table></div></div>';
      $('pQ').value = st.pq; $('pCls').value = st.pcls;
      $('pQ').oninput = e => { st.pq = e.target.value; drawPend(); };
      $('pCls').onchange = e => { st.pcls = e.target.value; drawPend(); };
      drawPend();
    }
    function drawPend(){
      const r = pendRows();
      $('pSum').innerHTML = r.length+' students with pending fees &bull; Total due: <b style="color:#e91e63">'+money(r.reduce((a,x)=>a+x.due,0))+'</b>';
      $('pBody').innerHTML = r.length ? r.map((x,i)=>
        '<tr style="animation-delay:'+Math.min(i,10)*.03+'s"><td>'+esc(x.s.id)+'</td>'+
        '<td><div class="who"><span class="av" style="background:'+colorOf(x.s.name)+'">'+esc(initials(x.s.name))+'</span><b>'+esc(x.s.name)+'</b></div></td>'+
        '<td>'+esc(clsLabel(x.s.cls))+' - '+esc(x.s.sec)+'</td><td>'+money(x.tot)+'</td><td>'+money(x.paid)+'</td>'+
        '<td><b style="color:#e91e63">'+money(x.due)+'</b></td>'+
        '<td><span class="badge" style="--c:'+(x.paid?'#f59e0b':'#e91e63')+'">'+(x.paid?'Partial':'Unpaid')+'</span></td>'+
        '<td><button class="btn-g mini" data-c="'+esc(x.s.id)+'">Collect</button></td></tr>').join('')
        : '<tr><td colspan="8"><div class="empty">No pending dues found.</div></td></tr>';
      document.querySelectorAll('#pBody [data-c]').forEach(b=>b.onclick=()=>{ st.sel = b.dataset.c; setTab('collect'); });
    }

    // ================= HISTORY =================
    function vHistory(){
      $('fBody').innerHTML =
        '<div class="tools"><div class="sbox">'+svg('search')+'<input id="hQ" placeholder="Search by receipt no, name or admission no"></div></div>'+
        '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr>'+
        '<th class="nosort">Receipt</th><th class="nosort">Date</th><th class="nosort">Student</th><th class="nosort">Class</th><th class="nosort">Mode</th><th class="nosort">Amount</th><th class="nosort">Actions</th>'+
        '</tr></thead><tbody id="hBody"></tbody></table></div><div class="pager" id="hPager"></div></div>';
      $('hQ').value = st.hq;
      $('hQ').oninput = e => { st.hq = e.target.value; st.hp = 1; drawHist(); };
      drawHist();
    }
    function histRows(){
      const q = st.hq.trim().toLowerCase();
      return pays.filter(p=>!q || (p.rcpt+' '+p.name+' '+p.sid).toLowerCase().includes(q)).slice().reverse();
    }
    function drawHist(){
      const r = histRows(), per = 10, pages = Math.max(1, Math.ceil(r.length/per));
      if(st.hp>pages) st.hp = pages;
      const rows = r.slice((st.hp-1)*per, st.hp*per);
      $('hBody').innerHTML = rows.length ? rows.map((p,i)=>
        '<tr style="animation-delay:'+i*.03+'s"><td><b>'+esc(p.rcpt)+'</b></td><td>'+esc(fdate(p.date))+'</td>'+
        '<td><div class="who"><span class="av" style="background:'+colorOf(p.name)+'">'+esc(initials(p.name))+'</span><div><b>'+esc(p.name)+'</b><small>'+esc(p.sid)+'</small></div></div></td>'+
        '<td>'+esc(clsLabel(p.cls))+' - '+esc(p.sec)+'</td><td>'+esc(p.mode)+'</td><td><b style="color:#16a34a">'+money(p.amount)+'</b></td>'+
        '<td><div class="rb"><button class="ib e" data-v="'+esc(p.rcpt)+'" title="View receipt">'+svg('eye')+'</button>'+
        '<button class="ib x" data-x="'+esc(p.rcpt)+'" title="Delete">'+svg('trash')+'</button></div></td></tr>').join('')
        : '<tr><td colspan="7"><div class="empty">No payments found.</div></td></tr>';
      document.querySelectorAll('#hBody [data-v]').forEach(b=>b.onclick=()=>showReceipt(pays.find(p=>p.rcpt===b.dataset.v)));
      document.querySelectorAll('#hBody [data-x]').forEach(b=>b.onclick=()=>{
        delRc = b.dataset.x; const p = pays.find(x=>x.rcpt===delRc);
        $('dTxt').textContent = 'Delete receipt '+p.rcpt+' of '+money(p.amount)+' for '+p.name+'?';
        $('dOv').classList.add('show');
      });
      let pb = '<button '+(st.hp===1?'disabled':'')+' data-p="'+(st.hp-1)+'">Prev</button>';
      for(let p=1;p<=pages;p++) pb += '<button class="'+(p===st.hp?'on':'')+'" data-p="'+p+'">'+p+'</button>';
      pb += '<button '+(st.hp===pages?'disabled':'')+' data-p="'+(st.hp+1)+'">Next</button>';
      const from = r.length ? (st.hp-1)*per+1 : 0, to = Math.min(st.hp*per, r.length);
      $('hPager').innerHTML = '<span>Showing '+from+' - '+to+' of '+r.length+' payments</span><div class="pb">'+pb+'</div>';
      document.querySelectorAll('#hPager [data-p]').forEach(b=>b.onclick=()=>{ st.hp = +b.dataset.p; drawHist(); });
    }

    // ================= STRUCTURE =================
    function vStructure(){
      $('fBody').innerHTML =
        '<div class="panel"><h3>Monthly Fee by Class</h3><p class="sub" style="font-size:13px;opacity:.6;margin-bottom:18px">Annual fee for each student = monthly fee x 12.</p>'+
        '<div class="fee-grid">'+CLASSES.map(c=>'<div class="fl" id="fl_s'+c+'"><label>'+esc(clsLabel(c))+'</label><input type="number" min="0" max="100000" id="s_'+c+'" value="'+(+fs[c]||0)+'"><em>Invalid amount</em></div>').join('')+'</div>'+
        '<div class="mf"><button class="btn-g" id="sReset">Reset to Default</button><button class="btn-p" id="sSave">Save Fee Structure</button></div></div>';
      $('sSave').onclick = () => {
        const nv = {}; let ok = true;
        CLASSES.forEach(c=>{
          const v = $('s_'+c).value.trim(), n = +v, bad = v==='' || !(n>=0 && n<=100000);
          $('fl_s'+c).classList.toggle('bad', bad); if(bad) ok = false; nv[c] = n;
        });
        if(!ok) return;
        fs = Object.assign({}, DEF, nv);
        if(!write(SSK, nv)){ toast('Could not save data', true); return; }
        toast('Fee structure saved'); cards();
      };
      $('sReset').onclick = () => {
        fs = Object.assign({}, DEF); write(SSK, {}); toast('Fee structure reset to default'); cards(); vStructure();
      };
    }

    // ================= EXPORT =================
    function exportCsv(){
      let rows, name;
      if(st.tab==='pending'){
        rows = [['Admission No','Name','Class','Section','Total Fee','Paid','Due']]
          .concat(pendRows().map(x=>[x.s.id,x.s.name,clsLabel(x.s.cls),x.s.sec,x.tot,x.paid,x.due]));
        name = 'VPM_Pending_Fees.csv';
      } else {
        rows = [['Receipt','Date','Admission No','Name','Class','Section','Mode','Amount','Remarks']]
          .concat(pays.map(p=>[p.rcpt,p.date,p.sid,p.name,clsLabel(p.cls),p.sec,p.mode,p.amount,p.remarks||'']));
        name = 'VPM_Fee_Payments.csv';
      }
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    // ================= EVENTS =================
    document.querySelectorAll('#fTabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
    $('fExport').onclick = exportCsv;
    $('rClose').onclick = () => $('rOv').classList.remove('show');
    $('rPrint').onclick = () => window.print();
    $('rOv').onclick = e => { if(e.target.id==='rOv') $('rOv').classList.remove('show'); };
    $('dCancel').onclick = () => $('dOv').classList.remove('show');
    $('dOv').onclick = e => { if(e.target.id==='dOv') $('dOv').classList.remove('show'); };
    $('dOk').onclick = () => {
      pays = pays.filter(p=>p.rcpt!==delRc); write(FK, pays);
      $('dOv').classList.remove('show'); toast('Payment deleted'); cards();
      if(st.tab==='history') drawHist();
    };
    document.addEventListener('keydown', e => {
      if(e.key==='Escape'){ $('rOv').classList.remove('show'); $('dOv').classList.remove('show'); }
    });

    cards(); setTab('collect');
  };
})();



