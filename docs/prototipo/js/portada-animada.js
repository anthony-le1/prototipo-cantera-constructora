/* Lienzo que se pega a la foto de portada y sigue su encuadre. Coordenadas en píxeles de la foto (W×H). */
function escena(W,H,dibuja,opc){
  opc=opc||{};var hero=document.querySelector('.hero'),med=hero&&hero.querySelector('.hero-media'),im=med&&med.querySelector('.hero-img');if(!im)return null;
  var cv=document.createElement('canvas'),c=cv.getContext('2d');cv.className='esc';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';im.insertAdjacentElement('afterend',cv);
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches,M={},t=0,ult=0,raf=0,vis=true;
  function mide(){var w=med.clientWidth,h=med.clientHeight,d=Math.min(devicePixelRatio||1,1.5),cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
    var k=Math.max(w/W,h/H),op=getComputedStyle(im).objectPosition.split(' '),px=parseFloat(op[0])/100,py=parseFloat(op[1]===undefined?'50':op[1])/100;if(isNaN(px))px=.5;if(isNaN(py))py=.5;
    M={k:k,x:(w-W*k)*px,y:(h-H*k)*py,d:d,x0:-(w-W*k)*px/k,x1:(w-(w-W*k)*px)/k,movil:w<860}}
  function cuadro(dt){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(M.k*M.d,0,0,M.k*M.d,M.x*M.d,M.y*M.d);dibuja(c,t,dt,M)}
  function bucle(ms){raf=0;if(!vis)return;var n=ms/1000,dt=Math.min(.05,n-ult||.016);ult=n;t+=dt;cv.style.transform=im.style.transform;cv.style.transformOrigin=im.style.transformOrigin;cuadro(dt);raf=requestAnimationFrame(bucle)}
  mide();new ResizeObserver(function(){mide();if(RM)cuadro(0)}).observe(med);
  if(RM){setTimeout(function(){cuadro(0)},400);im.addEventListener('load',function(){cuadro(0)});return {quieto:true}}
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(bucle)}).observe(hero);
  function pos(e){var r=med.getBoundingClientRect();return {x:(e.clientX-r.left-M.x)/M.k,y:(e.clientY-r.top-M.y)/M.k}}
  if(opc.toca)hero.addEventListener('click',function(e){if(!e.target.closest('button,a,input'))opc.toca(pos(e))});
  return {hasta:function(s,p){/* prueba */vis=false;for(var i=0;i<s*60;i++){t+=1/60;cuadro(1/60)}}};
}
function capas(o){var r={};Object.keys(o).forEach(function(k){r[k]=new Image();r[k].src='img/'+o[k]+'.webp'});return r}
function lista(L){return Object.keys(L).every(function(k){return L[k].complete&&L[k].naturalWidth})}
/* ── obra en marcha: la grúa baja vigas, los pisos se encienden y saltan chispas de soldadura ── */
(function(){
  var oro='217,188,122',S=[],sg=Math.sin,TL=[1010,232],TR=[1432,512],BL=[1010,838],BR=[1480,884],CO=5,FI=9;
  function q(u,v){return [(1-v)*((1-u)*TL[0]+u*TR[0])+v*((1-u)*BL[0]+u*BR[0]),(1-v)*((1-u)*TL[1]+u*TR[1])+v*((1-u)*BL[1]+u*BR[1])]}
  function jib(x){return 105-(x-1000)*.259}
  var bx=[1238,1300,1362,1422],n=0,fa=0,ti=0,ele=0;
  function borde(x){return TL[1]+(x-TL[0])*(TR[1]-TL[1])/(TR[0]-TL[0])}
  function viga(c,x,y,a){c.save();c.translate(x,y);c.rotate(a||0);c.shadowColor='rgba('+oro+',.9)';c.shadowBlur=30;c.strokeStyle='rgb(255,236,190)';c.fillStyle='rgba('+oro+',.45)';c.fillRect(-46,-7,92,14);c.lineWidth=3.4;c.strokeRect(-46,-7,92,14);c.beginPath();for(var i=-40;i<40;i+=16){c.moveTo(i,5);c.lineTo(i+8,-5);c.lineTo(i+16,5)}c.lineWidth=1.3;c.stroke();c.restore()}
  function chispa(x,y,k){for(var i=0;i<k;i++){var a=-Math.PI*Math.random(),v=60+Math.random()*230;S.push({x:x,y:y,vx:Math.cos(a)*v,vy:sg(a)*v,l:0,d:.5+Math.random()*.8})}}
  var ang=Math.atan2(TR[1]-TL[1],TR[0]-TL[0]);
  window.OBRA=escena(2000,875,function(c,t,dt){
    c.globalCompositeOperation='lighter';
    /* pisos que se van habitando de abajo hacia arriba */
    var ciclo=t%26,niv=Math.min(FI,ciclo/1.7),ap=ciclo>23?1-(ciclo-23)/3:1;if(!dt){niv=FI*.7;ap=1}
    for(var f=0;f<FI;f++){var sube=niv-f;if(sube<=0)continue;var v0=1-(f+1)/FI,v1=1-f/FI;for(var k=0;k<CO;k++){var pr=Math.max(0,Math.min(1,sube*1.6-k*.16));if(!pr)continue;var h=sg(f*12.9+k*78.2)*43758.5;h-=Math.floor(h);var br=(.26+.62*h*h)*pr*ap*(h>.86?.75+.25*sg(t*7+k):1),m=.05,a=q((k+m)/CO,v0+.012),b=q((k+1-m)/CO,v0+.012),d=q((k+1-m)/CO,v1-.02),e=q((k+m)/CO,v1-.02);
      c.fillStyle='rgba('+oro+','+br+')';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.fill()}
      if(sube<1){var z=q(0,v1-sube/FI),y=q(1,v1-sube/FI);c.strokeStyle='rgba(255,236,190,'+.85*ap+')';c.lineWidth=5;c.beginPath();c.moveTo(z[0],z[1]);c.lineTo(y[0],y[1]);c.stroke()}}
    /* vigas ya colocadas */
    for(var i=0;i<n;i++)viga(c,bx[i],borde(bx[i])-8,ang);
    /* grúa: 0-2 s avanza, 2-5 baja, 5-6.6 suelda, 6.6-8.4 sube */
    ti+=dt;var X=bx[Math.min(n,3)],y0=jib(X)+44,y1=borde(X)-18,ox=n?bx[n-1]:1240,x=X,y=y0,car=true;
    var ea=function(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
    if(ti<2)x=ox+(X-ox)*ea(ti/2);else if(ti<5)y=y0+(y1-y0)*ea((ti-2)/3);else if(ti<6.6){y=y1;if(Math.random()<dt*34)chispa(X+(Math.random()<.5?-40:40)*Math.cos(ang),y1+8+(Math.random()-.5)*20,8)}else if(ti<8.4){y=y1+(y0-y1)*ea((ti-6.6)/1.8);car=false}else{ti=0;n++;if(n>=bx.length)n=0}
    var bal=sg(t*1.7)*(ti<5?7:1.5),jy=jib(x);c.strokeStyle='rgba(210,230,255,.95)';c.fillStyle='rgba(225,240,255,.95)';c.lineWidth=3;c.fillRect(x-17,jy-6,34,13);c.beginPath();c.moveTo(x-6,jy);c.lineTo(x+bal-4,y-30);c.moveTo(x+6,jy);c.lineTo(x+bal+4,y-30);c.stroke();c.strokeRect(x+bal-6,y-32,12,10);
    if(car){c.beginPath();c.moveTo(x+bal,y-22);c.lineTo(x+bal-34,y-5);c.moveTo(x+bal,y-22);c.lineTo(x+bal+34,y-5);c.stroke();viga(c,x+bal,y,ti>4.4?ang*ea((ti-4.4)/.6):bal*.006)}
    /* montacargas por el mástil */
    ele=(ele+dt*.055)%2;var ey=850-600*ea(ele<1?ele:2-ele);c.fillStyle='rgba(255,236,190,.9)';c.shadowColor='rgba('+oro+',1)';c.shadowBlur=18;c.fillRect(912,ey,26,34);c.shadowBlur=0;
    /* baliza */
    var p=Math.pow(Math.max(0,sg(t*2.4)),6),g=c.createRadialGradient(424,196,0,424,196,46);g.addColorStop(0,'rgba(255,96,70,'+.95*p+')');g.addColorStop(1,'rgba(255,96,70,0)');c.fillStyle=g;c.fillRect(370,145,110,110);
    /* chispas */
    c.lineCap='round';for(i=S.length-1;i>=0;i--){var s=S[i];s.l+=dt/s.d;s.vy+=520*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.l>=1){S.splice(i,1);continue}c.strokeStyle='rgba(255,'+(230-90*s.l|0)+','+(170-120*s.l|0)+','+(1-s.l)+')';c.lineWidth=3.6;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*.022,s.y-s.vy*.022);c.stroke()}
    if(ti>5&&ti<6.6){var w=X-40*Math.cos(ang),r=130+60*Math.random();g=c.createRadialGradient(w,y1,0,w,y1,r);g.addColorStop(0,'rgba(255,240,205,.8)');g.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=g;c.fillRect(w-r,y1-r,r*2,r*2)}
    c.globalCompositeOperation='source-over';
  },{toca:function(p){chispa(p.x,p.y,26)}});
})();
