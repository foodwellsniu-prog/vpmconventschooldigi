(function(){
  window.Modules = window.Modules || {};
  const SK = 'vpmStudents', TK = 'vpmTC';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'];
  const CATS = ['General','OBC','SC','ST','Other'];
  const REASONS = ["Parent's Request","Transfer of Parent's Job","Change of Residence","Higher Studies","Completed School Education","Other"];
  const CONDUCT = ['Excellent','Very Good','Good','Satisfactory'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const FULLMON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const TABS = [['issue','Issue TC'],['register','TC Register']];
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
  const z = n => String(n).padStart(2,'0');
  const localDate = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const fdate = d => { const p = String(d).split('-'); return p.length===3 ? z(+p[2])+' '+MON[+p[1]-1]+' '+p[0] : ''; };
  const fmonth = m => { const p = String(m).split('-'); return p.length===2 ? FULLMON[+p[1]-1]+' '+p[0] : ''; };
  function read(k, def){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null ? def : s; }catch(e){ return def; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  Modules.tc = function(root){
    let students = read(SK, []); if(!Array.isArray(students)) students = [];
    let list = read(TK, []); if(!Array.isArray(list)) list = [];
    const today = localDate(new Date()), now = new Date();
    const st = { tab:'issue', sel:null, q:'', rq:'' };
    let delNo = null;
    const $ = id => document.getElementById(id);
    const nextNo = () => 'TC-'+String(list.reduce((a,t)=>Math.max(a,parseInt(String(t.no).replace(/\D/g,''),10)||0),0)+1).padStart(4,'0');

    root.innerHTML =
      '<div class="pg-head"><div><h1>Transfer Certificate</h1><p>Issue, print and track school leaving certificates</p></div>'+
      '<div class="acts"><button class="btn-g" id="tExport">'+svg('download')+'Export CSV</button></div></div>'+
      '<div class="cards" id="tCards"></div>'+
      '<div class="tabs" id="tTabs">'+TABS.map(t=>'<button class="tab" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+
      '<div id="tBody"></div>'+
      '<div class="ov" id="cOv"><div class="md" style="max-width:780px"><div id="cBox"></div>'+
      '<div class="mf"><button class="btn-g" id="cClose">Close</button><button class="btn-p" id="cPrint">'+svg('print')+'Print Certificate</button></div></div></div>'+
      '<div class="ov" id="dOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2>Delete TC Record</h2>'+
      '<p id="dTxt"></p><p>This action cannot be undone.</p>'+
      '<div class="mf"><button class="btn-g" id="dCancel">Cancel</button><button class="btn-d" id="dOk">Delete</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3000);
    }
    function cards(){
      const yr = list.filter(t=>String(t.leave).slice(0,4)===String(now.getFullYear())).length;
      const mo = list.filter(t=>String(t.issued).slice(0,7)===today.slice(0,7)).length;
      const d = [['Total TC Issued',list.length,'cyan'],['Issued This Month',mo,'violet'],['Leaving This Year',yr,'gold'],['Students on Roll',students.length,'green']];
      $('tCards').innerHTML = d.map((x,i)=>'<div class="sc '+x[2]+'" style="animation-delay:'+i*.08+'s"><div class="lab">'+x[0]+'</div><div class="val" style="font-size:28px">'+x[1]+'</div></div>').join('');
    }
    function setTab(t){
      st.tab = t;
      document.querySelectorAll('#tTabs .tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t));
      if(t==='issue') vIssue(); else vRegister();
    }

    // ================= ISSUE =================
    function vIssue(){
      $('tBody').innerHTML =
        '<div class="panel"><h3>Find Student</h3><div class="sbox">'+svg('search')+'<input id="tQ" autocomplete="off" placeholder="Search by name, admission no or class"></div><div class="res" id="tRes"></div></div>'+
        '<div id="tSel"></div>';
      $('tQ').value = st.q;
      $('tQ').oninput = e => { st.q = e.target.value; res(); };
      res(); sel();
    }
    function res(){
      const q = st.q.trim().toLowerCase();
      if(!q){ $('tRes').innerHTML = ''; return; }
      if(!students.length){ $('tRes').innerHTML = '<div class="empty" style="padding:16px">No students found. Add students on the Students page first.</div>'; return; }
      const m = students.filter(s=>(s.name+' '+s.id+' '+clsLabel(s.cls)+' '+s.sec).toLowerCase().includes(q)).slice(0,6);
      $('tRes').innerHTML = m.length ? m.map(s=>
        '<button class="res-i" data-id="'+esc(s.id)+'"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span>'+
        '<span><b>'+esc(s.name)+'</b><small>'+esc(s.id)+' &bull; '+esc(clsLabel(s.cls))+' - '+esc(s.sec)+'</small></span></button>').join('')
        : '<div class="empty" style="padding:16px">No matching student.</div>';
      document.querySelectorAll('#tRes .res-i').forEach(b=>b.onclick=()=>{ st.sel = b.dataset.id; st.q = ''; $('tQ').value = ''; res(); sel(); });
    }
    function sel(){
      const box = $('tSel'), s = students.find(x=>x.id===st.sel);
      if(!s){ box.innerHTML = ''; return; }
      const prev = list.filter(t=>t.sid===s.id);
      const ci = CLASSES.indexOf(s.cls), nextCls = ci>=0 && ci<CLASSES.length-1 ? CLASSES[ci+1] : 'Not Applicable';
      box.innerHTML =
        '<div class="panel" style="margin-top:18px"><div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span>'+
        '<div><b>'+esc(s.name)+'</b><small>'+esc(s.id)+' &bull; '+esc(clsLabel(s.cls))+' - '+esc(s.sec)+' &bull; Father: '+esc(s.father)+'</small></div></div>'+
        (prev.length ? '<p class="st-no" style="margin-top:12px;font-size:13px">A TC was already issued to this student ('+prev.map(p=>esc(p.no)).join(', ')+'). A new one will be marked as a duplicate copy.</p>' : '')+
        '<div class="fg" style="margin-top:18px">'+
        '<div class="fl full" id="fl_mo"><label>Mother\'s Name</label><input id="t_mo" maxlength="60"><em>Please enter the mother\'s name</em></div>'+
        '<div class="fl" id="fl_dob"><label>Date of Birth</label><input type="date" id="t_dob" max="'+today+'"><em>Enter a valid date of birth</em></div>'+
        '<div class="fl" id="fl_adm"><label>Date of Admission</label><input type="date" id="t_adm" max="'+today+'"><em>Must be after date of birth and not in the future</em></div>'+
        '<div class="fl" id="fl_nat"><label>Nationality</label><input id="t_nat" maxlength="30" value="Indian"><em>Please enter the nationality</em></div>'+
        '<div class="fl"><label>Category</label><select id="t_cat">'+CATS.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl"><label>Class Last Studied</label><select id="t_cls">'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select></div>'+
        '<div class="fl"><label>Qualified for Promotion</label><select id="t_pq"><option>Yes</option><option>No</option><option>Not Applicable</option></select></div>'+
        '<div class="fl"><label>Promoted to Class</label><select id="t_to">'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'<option>Not Applicable</option></select></div>'+
        '<div class="fl" id="fl_fee"><label>Fees Paid Up To</label><input type="month" id="t_fee"><em>Please select the month</em></div>'+
        '<div class="fl" id="fl_lv"><label>Date of Leaving</label><input type="date" id="t_lv" max="'+today+'" value="'+today+'"><em>Must be after admission and not in the future</em></div>'+
        '<div class="fl"><label>Reason for Leaving</label><select id="t_re">'+REASONS.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl"><label>General Conduct</label><select id="t_co">'+CONDUCT.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl full"><label>Remarks (optional)</label><input id="t_rm" maxlength="90"></div>'+
        '<div class="fl full"><label class="check2"><input type="checkbox" id="t_rem"> Remove this student from the active student list after issuing</label></div>'+
        '</div><div class="mf"><button class="btn-p" id="tIssue">Issue Transfer Certificate</button></div></div>';
      $('t_cls').value = s.cls; $('t_to').value = nextCls; $('t_fee').value = today.slice(0,7); $('t_co').value = 'Good';
      $('tIssue').onclick = issue;
    }
    function issue(){
      const s = students.find(x=>x.id===st.sel); if(!s) return;
      const v = {
        mother:$('t_mo').value.trim(), dob:$('t_dob').value, adm:$('t_adm').value, nat:$('t_nat').value.trim(), cat:$('t_cat').value,
        lcls:$('t_cls').value, pq:$('t_pq').value, to:$('t_to').value, fee:$('t_fee').value, leave:$('t_lv').value,
        reason:$('t_re').value, conduct:$('t_co').value, remarks:$('t_rm').value.trim()
      };
      const bad = {
        mo: v.mother.length<2,
        dob: !v.dob || v.dob>=today,
        adm: !v.adm || v.adm>today || (v.dob && v.adm<=v.dob),
        nat: v.nat.length<2,
        fee: !v.fee,
        lv: !v.leave || v.leave>today || (v.adm && v.leave<v.adm)
      };
      let ok = true;
      Object.keys(bad).forEach(k=>{ $('fl_'+k).classList.toggle('bad', bad[k]); if(bad[k]) ok = false; });
      if(!ok) return;
      const rec = Object.assign({
        no:nextNo(), issued:today, dup:list.some(t=>t.sid===s.id),
        sid:s.id, name:s.name, father:s.father, gender:s.gender, cls:s.cls, sec:s.sec, roll:s.roll
      }, v);
      list.push(rec);
      if(!write(TK, list)){ list.pop(); toast('Could not save the TC', true); return; }
      if($('t_rem').checked){
        students = students.filter(x=>x.id!==s.id); write(SK, students); st.sel = null;
      }
      toast('Transfer Certificate '+rec.no+' issued');
      cards(); sel(); show(rec);
    }

    // ================= CERTIFICATE =================
    function show(t){
      if(!t) return;
      const S = window.SCHOOL || { name:'V.P.M. Convent School', address:'' };
      const rows = [
        ['Name of Pupil', t.name.toUpperCase()],
        ["Mother's Name", t.mother],
        ["Father's Name", t.father],
        ['Gender', t.gender],
        ['Date of Birth', fdate(t.dob)],
        ['Nationality', t.nat],
        ['Category', t.cat],
        ['Admission Number', t.sid],
        ['Date of Admission', fdate(t.adm)],
        ['Class Last Studied', clsLabel(t.lcls)+(t.lcls===t.cls ? ' - '+t.sec : '')],
        ['Qualified for Promotion', t.pq],
        ['Promoted to Class', t.to==='Not Applicable' ? 'Not Applicable' : clsLabel(t.to)],
        ['Fees Paid Up To', fmonth(t.fee)],
        ['Date of Leaving School', fdate(t.leave)],
        ['Reason for Leaving', t.reason],
        ['General Conduct', t.conduct]
      ];
      if(t.remarks) rows.push(['Remarks', t.remarks]);
      $('cBox').innerHTML =
        '<div class="rcpt" id="rcpt"><div class="rc-h"><img src="../assets/images/logo.jpeg" alt="" onerror="this.remove()"><div><b>'+esc(S.name.toUpperCase())+'</b><small>'+esc(S.address)+'</small></div></div>'+
        '<div class="rc-t">TRANSFER CERTIFICATE</div>'+
        (t.dup ? '<div class="tc-dup">DUPLICATE COPY</div>' : '')+
        '<div class="rc-m"><span>TC No: <b>'+esc(t.no)+'</b></span><span>Date of Issue: <b>'+esc(fdate(t.issued))+'</b></span></div>'+
        '<table class="tc-tb">'+rows.map((r,i)=>'<tr><td class="n">'+(i+1)+'</td><td class="k">'+esc(r[0])+'</td><td><b>'+esc(r[1])+'</b></td></tr>').join('')+'</table>'+
        '<p class="tc-note">Certified that the above information is correct as per the school records.</p>'+
        '<div class="rc-f" style="margin-top:50px"><span class="sig">Class Teacher</span><span class="sig">Checked By</span><span class="sig">Principal</span></div></div>';
      $('cOv').classList.add('show');
    }

    // ================= REGISTER =================
    function regRows(){
      const q = st.rq.trim().toLowerCase();
      return list.filter(t=>!q || (t.no+' '+t.name+' '+t.sid).toLowerCase().includes(q)).slice().reverse();
    }
    function vRegister(){
      $('tBody').innerHTML =
        '<div class="tools"><div class="sbox">'+svg('search')+'<input id="rQ" placeholder="Search by TC no, name or admission no"></div></div>'+
        '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr>'+
        '<th class="nosort">TC No</th><th class="nosort">Student</th><th class="nosort">Class</th><th class="nosort">Leaving Date</th><th class="nosort">Reason</th><th class="nosort">Issued</th><th class="nosort">Actions</th>'+
        '</tr></thead><tbody id="rBody"></tbody></table></div></div>';
      $('rQ').value = st.rq;
      $('rQ').oninput = e => { st.rq = e.target.value; drawReg(); };
      drawReg();
    }
    function drawReg(){
      const r = regRows();
      $('rBody').innerHTML = r.length ? r.map((t,i)=>
        '<tr style="animation-delay:'+Math.min(i,10)*.03+'s"><td><b>'+esc(t.no)+'</b>'+(t.dup?' <span class="badge" style="--c:#f59e0b">Duplicate</span>':'')+'</td>'+
        '<td><div class="who"><span class="av" style="background:'+colorOf(t.name)+'">'+esc(initials(t.name))+'</span><div><b>'+esc(t.name)+'</b><small>'+esc(t.sid)+'</small></div></div></td>'+
        '<td>'+esc(clsLabel(t.lcls))+'</td><td>'+esc(fdate(t.leave))+'</td><td>'+esc(t.reason)+'</td><td>'+esc(fdate(t.issued))+'</td>'+
        '<td><div class="rb"><button class="ib e" data-v="'+esc(t.no)+'" title="View certificate">'+svg('eye')+'</button>'+
        '<button class="ib x" data-x="'+esc(t.no)+'" title="Delete">'+svg('trash')+'</button></div></td></tr>').join('')
        : '<tr><td colspan="7"><div class="empty">No TC records found.</div></td></tr>';
      document.querySelectorAll('#rBody [data-v]').forEach(b=>b.onclick=()=>show(list.find(t=>t.no===b.dataset.v)));
      document.querySelectorAll('#rBody [data-x]').forEach(b=>b.onclick=()=>{
        delNo = b.dataset.x; const t = list.find(x=>x.no===delNo);
        $('dTxt').textContent = 'Delete '+t.no+' issued to '+t.name+'?';
        $('dOv').classList.add('show');
      });
    }

    function exportCsv(){
      const rows = [['TC No','Issue Date','Admission No','Name','Mother Name','Father Name','Gender','DOB','Nationality','Category','Admission Date','Last Class','Promotion','Promoted To','Fees Paid Up To','Leaving Date','Reason','Conduct','Remarks','Duplicate']]
        .concat(list.map(t=>[t.no,t.issued,t.sid,t.name,t.mother,t.father,t.gender,t.dob,t.nat,t.cat,t.adm,clsLabel(t.lcls),t.pq,t.to,t.fee,t.leave,t.reason,t.conduct,t.remarks||'',t.dup?'Yes':'No']));
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = 'VPM_TC_Register.csv'; document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    document.querySelectorAll('#tTabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
    $('tExport').onclick = exportCsv;
    $('cClose').onclick = () => $('cOv').classList.remove('show');
    $('cPrint').onclick = () => window.print();
    $('cOv').onclick = e => { if(e.target.id==='cOv') $('cOv').classList.remove('show'); };
    $('dCancel').onclick = () => $('dOv').classList.remove('show');
    $('dOv').onclick = e => { if(e.target.id==='dOv') $('dOv').classList.remove('show'); };
    $('dOk').onclick = () => {
      list = list.filter(t=>t.no!==delNo); write(TK, list);
      $('dOv').classList.remove('show'); toast('TC record deleted'); cards(); drawReg();
    };
    document.addEventListener('keydown', e => { if(e.key==='Escape'){ $('cOv').classList.remove('show'); $('dOv').classList.remove('show'); } });

    cards(); setTab('issue');
  };
})();
