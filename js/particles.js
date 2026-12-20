(function(){
  const c=document.getElementById('bg'),x=c.getContext('2d');
  let W,H,P=[],mouse={x:null,y:null},shoot=[];
  const colors=['#1e88e5','#7c4dff','#e91e63','#16a34a'];
  function size(){W=c.width=innerWidth;H=c.height=innerHeight;
    P=[];const n=Math.min(130,Math.floor(W*H/13000));
    for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,
      vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,
      r:Math.random()*2+.8,c:colors[Math.floor(Math.random()*colors.length)]});}
  addEventListener('resize',size);
  addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
  setInterval(()=>{shoot.push({x:Math.random()*W,y:Math.random()*H*.4,l:0})},2600);
  function loop(){
    x.clearRect(0,0,W,H);
    for(let i=0;i<P.length;i++){
      const p=P[i];p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1;
      x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fillStyle=p.c;x.shadowBlur=10;x.shadowColor=p.c;x.fill();
      for(let j=i+1;j<P.length;j++){
        const q=P[j],d=Math.hypot(p.x-q.x,p.y-q.y);
        if(d<120){x.shadowBlur=0;x.strokeStyle='rgba(30,136,229,'+(1-d/120)*.25+')';
          x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}
      }
      if(mouse.x!==null){const d=Math.hypot(p.x-mouse.x,p.y-mouse.y);
        if(d<170){x.shadowBlur=0;x.strokeStyle='rgba(233,30,99,'+(1-d/170)*.55+')';
          x.beginPath();x.moveTo(p.x,p.y);x.lineTo(mouse.x,mouse.y);x.stroke();
          p.x+=(p.x-mouse.x)*.003;p.y+=(p.y-mouse.y)*.003;}}
    }
    // shooting stars
    x.shadowBlur=0;
    for(let k=shoot.length-1;k>=0;k--){
      const s=shoot[k];s.x+=9;s.y+=5;s.l++;
      const g=x.createLinearGradient(s.x,s.y,s.x-90,s.y-50);
      g.addColorStop(0,'rgba(30,136,229,.9)');g.addColorStop(1,'transparent');
      x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x-90,s.y-50);x.stroke();
      if(s.l>110)shoot.splice(k,1);
    }
    x.lineWidth=1;
    requestAnimationFrame(loop);
  }
  size();loop();
})();



