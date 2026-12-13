/* 기념일 폭죽: 한국 시간 기준으로 오늘이 기념일이면 배너와 폭죽을 보여 줍니다.
   미리보기: 주소 끝에 ?demo=1 (hwato 수립일) 또는 ?demo=9/16 처럼 날짜를 붙이세요. */
(function(){
  var DAYS=[["1/29","괴벨스 투쟁일"],["3/23","두산 합병일"],["4/23","제 2차 괴벨스 전 발발일"],["6/23","hwato 수립일"],["7/21","장개사변일"],["8/8","hwato 회복일"],["9/16","한경사변일"],["10/23","제 1차 괴벨스 전 발발일"],["10/23","제 2차 괴벨스 전 종전일"],["11/1","제 1차 괴벨스 전 종전일"],["11/28","bc-hwato수립일"]];
  function today(){
    try{
      var p=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Seoul",month:"numeric",day:"numeric"}).formatToParts(new Date());
      var m,d;p.forEach(function(x){if(x.type==="month")m=+x.value;if(x.type==="day")d=+x.value});
      return m+"/"+d;
    }catch(e){var n=new Date();return (n.getMonth()+1)+"/"+n.getDate();}
  }
  var demo=new URLSearchParams(location.search).get("demo");
  var key=demo?(demo==="1"?"6/23":demo.replace("-","/").replace(/^0/,"").replace(/\/0/,"/")):today();
  var names=DAYS.filter(function(x){return x[0]===key}).map(function(x){return x[1]});
  if(!names.length)return;

  function start(){
    var css=document.createElement("style");
    css.textContent=".anniv{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:14px;max-width:calc(100% - 24px);background:#0c0909;color:#fff;border:3px solid #f2b01e;box-shadow:6px 6px 0 #d1001c;padding:12px 14px 12px 20px;font:700 17px/1.4 'Noto Sans KR',sans-serif;animation:annivIn .5s ease-out both}"+
      ".anniv b{font-family:'Black Han Sans',sans-serif;font-weight:400;font-size:22px;color:#f2b01e;margin-right:6px}"+
      ".anniv button{flex:none;min-width:40px;min-height:40px;border:0;background:#fff;color:#0c0909;font:700 20px sans-serif;cursor:pointer}"+
      ".anniv-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:29}"+
      "@keyframes annivIn{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translateX(-50%)}}";
    document.head.appendChild(css);
    var bar=document.createElement("div");
    bar.className="anniv";bar.setAttribute("role","status");
    bar.innerHTML="<span><b>"+key+"</b>오늘은 "+names.join(", ")+"입니다 🎉</span><button type='button' aria-label='닫기'>×</button>";
    document.body.appendChild(bar);
    bar.querySelector("button").onclick=function(){bar.remove()};

    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    var cv=document.createElement("canvas");cv.className="anniv-cv";document.body.appendChild(cv);
    var cx=cv.getContext("2d"),W,H,dpr=Math.min(window.devicePixelRatio||1,2);
    function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
    size();addEventListener("resize",size);
    var COLORS=["#d1001c","#f2b01e","#ffffff","#ff4d5e","#ffd76a"];
    var rockets=[],sparks=[],launched=0,TOTAL=14,t0=performance.now(),last=t0;
    function launch(){
      rockets.push({x:W*(.15+Math.random()*.7),y:H,vx:(Math.random()-.5)*60,vy:-(H*.9+Math.random()*H*.35),ty:H*(.15+Math.random()*.3),c:COLORS[launched%COLORS.length]});
      launched++;
    }
    function burst(r){
      var n=70+Math.random()*40|0;
      for(var i=0;i<n;i++){var a=Math.PI*2*i/n,s=120+Math.random()*220;
        sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:Math.random()<.3?"#ffffff":r.c})}
    }
    var next=0;
    function frame(now){
      var dt=Math.min((now-last)/1000,.05);last=now;
      var el=now-t0;
      if(launched<TOTAL&&el>next){launch();if(Math.random()<.4)launch();next=el+350+Math.random()*450}
      cx.clearRect(0,0,W,H);
      for(var i=rockets.length-1;i>=0;i--){var r=rockets[i];
        r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=500*dt;
        cx.fillStyle=r.c;cx.fillRect(r.x-1.5,r.y-6,3,10);
        if(r.y<=r.ty||r.vy>=0){burst(r);rockets.splice(i,1)}}
      for(var j=sparks.length-1;j>=0;j--){var p=sparks[j];
        p.vx*=.985;p.vy=p.vy*.985+160*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.7;
        if(p.life<=0){sparks.splice(j,1);continue}
        cx.globalAlpha=p.life;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,2.2,0,6.283);cx.fill()}
      cx.globalAlpha=1;
      if(launched<TOTAL||rockets.length||sparks.length)requestAnimationFrame(frame);
      else cv.remove();
    }
    requestAnimationFrame(frame);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
