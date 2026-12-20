(function(){
  if(document.body.dataset.page !== 'students') return;
  if(window.vpmPhotoOpen) return; // photo support already built into students.js

  const PK = 'vpmPhotos', SK = 'vpmStudents';
  const OK = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/;
  const rd = (k,d) => { try{ const s = JSON.parse(localStorage.getItem(k)); return s==null?d:s; }catch(e){ return d; } };
  const all = () => { const p = rd(PK,{}); return (p && typeof p==='object' && !Array.isArray(p)) ? p : {}; };
  const getP = id => { const p = all()[id]; return (p && OK.test(p)) ? p : ''; };
  const ids = () => { const a = rd(SK,[]); return Array.isArray(a) ? a.map(s=>s.id) : []; };
  const $ = id => document.getElementById(id);

  const st = document.createElement('style');
  st.textContent =
    '.av{overflow:hidden}.av img{width:100%;height:100%;object-fit:cover;display:block}'+
    '.ph-box{display:flex;gap:14px;align-items:center}'+
    '.ph-prev{width:72px;height:90px;flex:none;border:1px dashed rgba(0,0,0,.35);border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:11px;text-align:center}'+
    '.ph-prev img{width:100%;height:100%;object-fit:cover}'+
    '.ph-box input[type=file]{padding:8px;font-size:12px;width:100%}'+
    '.ph-msg{font-size:12px;margin-top:6px;color:#e91e63!important}';
  document.head.appendChild(st);

  let tmp = null, removed = false, snap = null, editId = null;

  function toast(msg, bad){
    const t = $('toast'); if(!t) return;
    t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
    clearTimeout(t._h2); t._h2 = setTimeout(()=>t.classList.remove('show'), 3500);
  }
  function showPrev(src){
    const p = $('phPrev'); if(!p) return;
    p.innerHTML = src ? '<img src="'+src+'" alt="">' : '<span>No photo</span>';
  }
  function currentEditId(){
    const title = $('fTitle'), sub = $('fSub');
    if(!title || !sub || title.textContent.trim() !== 'Edit Student') return null;
    const m = sub.textContent.match(/Admission No:\s*(\S+)/);
    return m ? m[1] : null;
  }

  function inject(){
    const first = $('fl_name');
    if(!first || $('phFile')) return;
    const box = document.createElement('div');
    box.className = 'fl full';
    box.innerHTML = '<label>Photo (optional)</label><div class="ph-box"><div class="ph-prev" id="phPrev"></div>'+
      '<div style="flex:1;min-width:0"><input type="file" id="phFile" accept="image/*">'+
      '<button type="button" class="btn-g mini" id="phDel" style="margin-top:8px">Remove Photo</button>'+
      '<div class="ph-msg" id="phMsg"></div></div></div>';
    first.parentNode.insertBefore(box, first);

    $('phFile').onchange = function(){
      const f = this.files[0], msg = $('phMsg'); if(!f) return;
      if(!/^image\//.test(f.type)){ msg.textContent = 'Please choose an image file.'; this.value = ''; return; }
      if(f.size > 10*1024*1024){ msg.textContent = 'Image is too large (maximum 10 MB).'; this.value = ''; return; }
      const reader = new FileReader();
      reader.onload = function(){
        const img = new Image();
        img.onload = function(){
          const W = 120, H = 150, c = document.createElement('canvas'); c.width = W; c.height = H;
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,W,H);
          const r = W/H; let sw = img.width, sh = img.height;
          if(sw/sh > r) sw = sh*r; else sh = sw/r;
          x.drawImage(img, (img.width-sw)/2, (img.height-sh)/2, sw, sh, 0, 0, W, H);
          tmp = c.toDataURL('image/jpeg', 0.7); removed = false; showPrev(tmp); msg.textContent = '';
        };
        img.onerror = function(){ msg.textContent = 'Could not read this image.'; };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    };
    $('phDel').onclick = function(){ tmp = null; removed = true; $('phFile').value = ''; showPrev(''); $('phMsg').textContent = ''; };
  }

  function onOpen(){
    inject();
    tmp = null; removed = false;
    if($('phFile')) $('phFile').value = '';
    if($('phMsg')) $('phMsg').textContent = '';
    const id = currentEditId();
    showPrev(id ? getP(id) : '');
  }

  // ----- avatars in the table -----
  let obs = null;
  function paint(){
    const body = $('sBody'); if(!body) return;
    if(obs) obs.disconnect();
    body.querySelectorAll('tr').forEach(tr=>{
      const td = tr.children[0], av = tr.querySelector('.av');
      if(!td || !av || av.querySelector('img')) return;
      const p = getP(td.textContent.trim());
      if(p){ av.style.background = 'none'; av.innerHTML = '<img src="'+p+'" alt="">'; }
    });
    if(obs) obs.observe(body, {childList:true, subtree:true});
  }

  function afterSave(){
    const ov = $('fOv');
    if(!ov || ov.classList.contains('show')) return; // form still open: validation failed
    if(!tmp && !removed) return;
    let id = editId;
    if(!id){ const n = ids().filter(x=>snap.indexOf(x)<0); id = n[0] || null; }
    if(!id){ tmp = null; removed = false; return; }
    const a = all();
    if(tmp) a[id] = tmp; else delete a[id];
    try{ localStorage.setItem(PK, JSON.stringify(a)); }
    catch(e){ toast('Photo could not be saved: browser storage is full.', true); }
    tmp = null; removed = false; paint();
  }
  function beforeSave(){
    snap = ids(); editId = currentEditId();
    setTimeout(afterSave, 120);
  }

  document.addEventListener('click', function(e){
    const t = e.target;
    if(t.closest && t.closest('#fSave')) beforeSave();
    if(t.closest && t.closest('#dOk')){
      const m = ($('dTxt')||{textContent:''}).textContent.match(/\(([^()]+)\)\?\s*$/);
      if(m){ const a = all(); if(a[m[1]]!==undefined){ delete a[m[1]]; try{ localStorage.setItem(PK, JSON.stringify(a)); }catch(x){} } }
    }
  }, true);
  document.addEventListener('keydown', function(e){
    const ov = $('fOv');
    if(e.key==='Enter' && ov && ov.classList.contains('show') && e.target.tagName!=='BUTTON') beforeSave();
  }, true);

  const ov = $('fOv');
  if(ov){
    new MutationObserver(function(){ if(ov.classList.contains('show')) onOpen(); }).observe(ov, {attributes:true, attributeFilter:['class']});
  }
  const body = $('sBody');
  if(body){ obs = new MutationObserver(paint); obs.observe(body, {childList:true, subtree:true}); }
  paint();
})();