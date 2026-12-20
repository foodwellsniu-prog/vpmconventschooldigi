// Protect inner pages
if(document.body.dataset.protected && !sessionStorage.getItem('vpmUser')){
  location.href='../index.html';
}
const $=id=>document.getElementById(id);

// ===== BOOT SCREEN =====
(function(){
  const boot=$('boot'); if(!boot) return;
  document.body.classList.add('locked');
  const msgs=['Initializing system...','Loading modules...','Connecting database...','Securing connection...','Launching SchoolVerse...'];
  let p=0;
  const t=setInterval(()=>{
    p+=Math.random()*9+4; if(p>100)p=100;
    $('bootBar').style.width=p+'%';
    $('bootLine').textContent=msgs[Math.min(msgs.length-1,Math.floor(p/20))];
    if(p>=100){clearInterval(t);
      setTimeout(()=>{boot.classList.add('done');document.body.classList.remove('locked');runCounters();},350);
      setTimeout(()=>boot.remove(),1200);}
  },110);
})();

// ===== CLOCK =====
(function(){
  if(!$('clock')) return;
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function tick(){
    const d=new Date(),z=n=>String(n).padStart(2,'0');
    $('clock').textContent=z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());
    $('date').textContent=days[d.getDay()]+', '+d.getDate()+' '+mon[d.getMonth()]+' '+d.getFullYear();
  }
  tick();setInterval(tick,1000);
})();

// ===== COUNTERS =====
function runCounters(){
  document.querySelectorAll('[data-to]').forEach(el=>{
    const to=+el.dataset.to,suf=el.dataset.suffix||'';let n=0;const step=Math.max(1,to/60);
    const t=setInterval(()=>{n+=step;if(n>=to){n=to;clearInterval(t)}el.textContent=Math.floor(n)+suf},30);
  });
}

// ===== TYPING EFFECT =====
(function(){
  const el=$('typed'); if(!el) return;
  const lines=['Welcome to SchoolVerse','Smart. Secure. Futuristic.','Empowering V.P.M. Students'];
  let l=0,i=0,del=false;
  function tick(){
    const t=lines[l];el.textContent=t.substring(0,i);
    if(!del&&i<t.length){i++;setTimeout(tick,70);}
    else if(!del){del=true;setTimeout(tick,1400);}
    else if(i>0){i--;setTimeout(tick,35);}
    else{del=false;l=(l+1)%lines.length;setTimeout(tick,300);}
  }
  tick();
})();

// ===== 3D TILT =====
(function(){
  const t=$('tilt'); if(!t||matchMedia('(max-width:900px)').matches) return;
  addEventListener('mousemove',e=>{
    const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);
    t.style.transform='rotateY('+(x*14)+'deg) rotateX('+(-y*14)+'deg)';
  });
})();

// ===== LOGIN =====
(function(){
  const form=$('loginForm'); if(!form) return;
  const card=$('card'),err=$('error'),pass=$('pass'),user=$('user'),btn=$('btn');
  const rd=(k,d)=>{try{const s=JSON.parse(localStorage.getItem(k));return s==null?d:s}catch(e){return d}};
  async function hash(u,p){
    if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
    const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('vpm-schoolverse:'+u+':'+p));
    return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function ensureUsers(){
    let u=rd('vpmUsers',[]); if(!Array.isArray(u)) u=[];
    if(u.some(x=>x&&x.role==='Admin')) return u;
    const pw=rd('vpmPasswords',{});
    const p=(pw&&pw.admin)||'vpm@123';
    u=u.filter(x=>x&&x.username!=='admin');
    u.push({username:'admin',name:'Administrator',role:'Admin',hash:await hash('admin',p),cls:'',sec:''});
    localStorage.setItem('vpmUsers',JSON.stringify(u));
    return u;
  }
  let fails=0,lock=0;
  const saved=localStorage.getItem('vpmRemember');
  if(saved){user.value=saved;$('remember').checked=true;}

  $('eye').addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password'});
  pass.addEventListener('keyup',e=>{$('caps').classList.toggle('show',e.getModifierState&&e.getModifierState('CapsLock'))});
  $('forgot').addEventListener('click',e=>{e.preventDefault();err.className='error ok';err.textContent='Please contact the school administrator to reset your password.'});
  btn.addEventListener('click',e=>{
    const r=btn.getBoundingClientRect(),s=document.createElement('span'),d=Math.max(r.width,r.height);
    s.className='ripple';s.style.width=s.style.height=d+'px';
    s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';
    btn.appendChild(s);setTimeout(()=>s.remove(),600);
  });

  (async function(){
    try{
      const us=await ensureUsers(), a=us.find(x=>x.username==='admin');
      if(a&&a.hash===await hash('admin','vpm@123')) $('hint').innerHTML='First login: <b>admin</b> / <b>vpm@123</b>. Please change it from My Account after login.';
    }catch(e){}
  })();

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(Date.now()<lock){err.className='error';err.textContent='Too many attempts. Try again in '+Math.ceil((lock-Date.now())/1000)+' seconds.';return;}
    const u=user.value.trim().toLowerCase(),p=pass.value;let ok=null;
    try{
      const users=await ensureUsers(),rec=users.find(x=>x&&x.username===u);
      if(rec&&rec.hash===await hash(u,p)) ok=rec;
    }catch(x){err.className='error';err.textContent='This browser cannot run secure login. Please use Chrome or Edge.';return;}
    if(ok){
      err.className='error ok';err.textContent='Identity verified';
      btn.querySelector('span').textContent='ACCESS GRANTED';
      sessionStorage.setItem('vpmUser',ok.username);
      sessionStorage.setItem('vpmRole',ok.role);
      sessionStorage.setItem('vpmName',ok.name);
      sessionStorage.setItem('vpmCls',ok.cls||'');
      sessionStorage.setItem('vpmSec',ok.sec||'');
      if($('remember').checked)localStorage.setItem('vpmRemember',ok.username);else localStorage.removeItem('vpmRemember');
      card.classList.add('success');
      setTimeout(()=>{
        $('wText').textContent='WELCOME, '+ok.name.toUpperCase();
        $('welcome').classList.add('show');
        let w=0;const t=setInterval(()=>{w+=4;$('wBar').style.width=w+'%';
          if(w>=100){clearInterval(t);location.href='pages/dashboard.html';}},45);
      },700);
    }else{
      fails++; if(fails>=5){lock=Date.now()+30000;fails=0;}
      err.className='error';err.textContent='Incorrect username or password!';
      card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
    }
  });
})();
