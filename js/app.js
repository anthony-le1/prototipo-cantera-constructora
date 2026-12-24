(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var IVA=0.15;

/* ───────── materiales (texturas = patrones CSS de demostración) ───────── */
function tex(base,v1,v2,ang,sz){
  return 'repeating-linear-gradient('+ang+'deg,'+v1+' 0 2px,'+v2+' 2px '+sz+'px),'+base;
}
var MAT=[
 {k:'m1',n:'Travertino Clásico',f:'60 × 120 cm',ac:'Mate',us:'Piso y pared',box:1.44,p:28.90,lote:'L-2291',tono:'T-02',stock:286,comp:200,
  css:tex('#E6DCCB','rgba(255,255,255,.55)','rgba(170,150,120,.10)',8,9)},
 {k:'m2',n:'Mármol Crema Marfil',f:'80 × 80 cm',ac:'Pulido',us:'Piso',box:1.28,p:34.50,lote:'L-3310',tono:'T-01',stock:412,comp:96,
  css:'radial-gradient(120% 90% at 20% 15%,rgba(255,255,255,.8),transparent 60%),'+tex('#EFE6D6','rgba(255,255,255,.6)','rgba(150,130,100,.08)',-22,14)},
 {k:'m3',n:'Pizarra Grafito',f:'60 × 60 cm',ac:'Texturado',us:'Pared y exterior',box:1.44,p:22.40,lote:'L-1180',tono:'T-04',stock:98,comp:60,
  css:tex('#6E675F','rgba(255,255,255,.14)','rgba(0,0,0,.18)',72,6)},
 {k:'m4',n:'Cemento Urbano',f:'90 × 90 cm',ac:'Mate',us:'Piso',box:1.62,p:19.80,lote:'L-4402',tono:'T-03',stock:540,comp:120,
  css:tex('#CFC7BC','rgba(255,255,255,.35)','rgba(90,80,71,.08)',45,5)},
 {k:'m5',n:'Nogal Natural',f:'20 × 120 cm',ac:'Mate símil madera',us:'Piso',box:1.20,p:24.60,lote:'L-5512',tono:'T-06',stock:164,comp:140,
  css:tex('#B98F63','rgba(255,255,255,.22)','rgba(80,50,25,.16)',90,7)},
 {k:'m6',n:'Arena Lineal',f:'30 × 60 cm',ac:'Satinado',us:'Pared',box:1.08,p:16.90,lote:'L-6620',tono:'T-02',stock:320,comp:40,
  css:tex('#E2D6C2','rgba(255,255,255,.5)','rgba(140,120,90,.10)',90,4)},
 {k:'m7',n:'Ónix Ámbar',f:'120 × 120 cm',ac:'Pulido',us:'Pared decorativa',box:1.44,p:62.00,lote:'L-7781',tono:'T-05',stock:42,comp:36,
  css:'radial-gradient(130% 80% at 70% 30%,rgba(255,240,205,.85),transparent 65%),'+tex('#C9A96E','rgba(255,255,255,.4)','rgba(120,85,35,.18)',-14,11)},
 {k:'m8',n:'Basalto Negro',f:'60 × 120 cm',ac:'Mate',us:'Piso y pared',box:1.44,p:29.90,lote:'L-8893',tono:'T-07',stock:208,comp:64,
  css:tex('#413A34','rgba(255,255,255,.10)','rgba(0,0,0,.22)',18,8)}
];

var PRY=[
 {k:'p1',n:'Residencia Marfil',ub:'Quito · La Carolina',fase:3,av:68,un:24,pisos:6,porPiso:4,pres:2480000},
 {k:'p2',n:'Torres Basalto',   ub:'Quito · Cumbayá',    fase:1,av:34,un:48,pisos:12,porPiso:4,pres:5120000},
 {k:'p3',n:'Conjunto Travertino',ub:'Valle de los Chillos',fase:4,av:92,un:24,pisos:6,porPiso:4,pres:1960000}
];
var FASES=['Cimentación','Estructura','Albañilería','Acabados','Entrega'];
var EST=['disponible','reservado','vendido'];
var GL={disponible:'○',reservado:'◐',vendido:'■'};
var NB={disponible:'Disponible',reservado:'Reservada',vendido:'Vendida'};

/* unidades generadas y luego fijadas en memoria */
var UNI={};
PRY.forEach(function(p){
  UNI[p.k]=[];
  for(var f=p.pisos;f>=1;f--){
    for(var u=0;u<p.porPiso;u++){
      var seed=(f*7+u*3+p.k.charCodeAt(1))%10;
      var st= seed<4?'vendido' : (seed<6?'reservado':'disponible');
      var area=[68,84,96,112][u];
      UNI[p.k].push({piso:f,letra:'ABCD'.charAt(u),st:st,area:area,dorm:u<2?2:3,
        precio:Math.round(area*(1180+f*22)/10)*10});
    }
  }
});

var S={mat:'m1',pry:'p1',cot:[]};

/* ───────── utilidades ───────── */
function money(n){return '$'+(Math.round(n*100)/100).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2});}
function m0(n){return '$'+Math.round(n).toLocaleString('es-EC');}
function n2(n){return (Math.round(n*100)/100).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2});}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mat(k){for(var i=0;i<MAT.length;i++)if(MAT[i].k===k)return MAT[i];return MAT[0];}
function pry(k){for(var i=0;i<PRY.length;i++)if(PRY[i].k===k)return PRY[i];return PRY[0];}
function note(m){
  var e=document.createElement('div');e.className='note';e.textContent=m;$('#notes').appendChild(e);
  setTimeout(function(){e.style.transition='opacity .4s';e.style.opacity='0';setTimeout(function(){e.remove();},420);},3400);
}

/* ───────── nav ───────── */
window.addEventListener('scroll',function(){ $('#nav').classList.toggle('stuck', window.scrollY>24 || $('#v-app').classList.contains('active')); },{passive:true});
function view(v){
  var site=v==='site';
  $('#v-site').classList.toggle('active',site);
  $('#v-app').classList.toggle('active',!site);
  $('#t-site').setAttribute('aria-selected',site?'true':'false');
  $('#t-app').setAttribute('aria-selected',site?'false':'true');
  $('#navl').style.display=site?'':'none';
  $('#nav').classList.toggle('stuck',!site);
  window.scrollTo(0,0);
}
$('#t-site').addEventListener('click',function(){view('site');});
$('#t-app').addEventListener('click',function(){view('app');});
function mod(m){
  $$('.mod').forEach(function(x){x.classList.toggle('active',x.id==='m-'+m);});
  $$('.mi').forEach(function(b){ if(b.getAttribute('data-m')===m) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
}
$$('.mi').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-m'));});});
$$('[data-goto]').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-goto'));});});
$$('[data-go]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();view('app');mod(b.getAttribute('data-go'));});});
$$('[data-note]').forEach(function(b){b.addEventListener('click',function(){note(b.getAttribute('data-note'));});});

if('IntersectionObserver' in window && !RM){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(function(el){io.observe(el);});
}else{$$('.rv').forEach(function(el){el.classList.add('in');});}

/* ───────── ambiente axonométrico ───────── */
(function(){
  var box=$('#room'), sc=$('#roomScene'); if(!box||!sc) return;
  var rx=62,rz=-40,drag=false,px=0,py=0;
  function apply(){sc.style.transform='rotateX('+rx+'deg) rotateZ('+rz+'deg)';}
  box.addEventListener('pointerdown',function(e){drag=true;px=e.clientX;py=e.clientY;box.setPointerCapture(e.pointerId);});
  box.addEventListener('pointermove',function(e){
    if(!drag)return;
    rz+=(e.clientX-px)*.4; rx+=(py-e.clientY)*.25;
    rx=Math.max(44,Math.min(80,rx)); rz=Math.max(-72,Math.min(-8,rz));
    px=e.clientX;py=e.clientY;apply();
  });
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){box.addEventListener(t,function(){drag=false;});});
  box.addEventListener('keydown',function(e){
    var k=e.key;
    if(k==='ArrowLeft')rz=Math.max(-72,rz-6); else if(k==='ArrowRight')rz=Math.min(-8,rz+6);
    else if(k==='ArrowUp')rx=Math.min(80,rx+4); else if(k==='ArrowDown')rx=Math.max(44,rx-4); else return;
    e.preventDefault();apply();
  });
})();

/* ───────── muestrario (sitio) ───────── */
function swatches(){
  $('#sws').innerHTML=MAT.map(function(m){
    return '<button class="sw" data-k="'+m.k+'" aria-pressed="'+(S.mat===m.k)+'">'+
      '<span class="ch" style="background:'+m.css+';background-size:auto"></span>'+
      '<span class="tx"><span class="nm">'+m.n+'</span><span class="fm">'+m.f+' · '+m.ac+'</span></span></button>';
  }).join('');
  $$('#sws .sw').forEach(function(b){b.addEventListener('click',function(){S.mat=b.getAttribute('data-k');swatches();applyMat();calc();});});
}
function applyMat(){
  var m=mat(S.mat);
  $('#floorPl').style.background=m.css;
  $('#roomMat').textContent=m.n;
  $('#matName').textContent=m.n;
  $('#calcMat').textContent=m.n;
  $('#matSpec').innerHTML=
   '<div class="dl"><dt>Formato</dt><dd>'+m.f+'</dd></div>'+
   '<div class="dl"><dt>Acabado</dt><dd>'+m.ac+'</dd></div>'+
   '<div class="dl"><dt>Uso</dt><dd>'+m.us+'</dd></div>'+
   '<div class="dl"><dt>Rendimiento</dt><dd>'+n2(m.box)+' m² por caja</dd></div>'+
   '<div class="dl"><dt>Lote · tono</dt><dd>'+m.lote+' · '+m.tono+'</dd></div>'+
   '<div class="dl" style="border-bottom:0"><dt>Precio</dt><dd>'+money(m.p)+' / m² más IVA</dd></div>';
}

/* ───────── calculadora ───────── */
function calcVals(){
  var m=mat(S.mat);
  var a=parseFloat($('#cArea').value)||0;
  var w=parseFloat($('#cWaste').value)||0;
  var withW=a*(1+w/100);
  var boxes=Math.ceil(withW/m.box);
  var real=boxes*m.box;
  var sub=real*m.p;
  return {m:m,a:a,w:w,withW:withW,boxes:boxes,real:real,sub:sub,tot:sub*(1+IVA)};
}
function calc(){
  var r=calcVals();
  $('#rArea').textContent=n2(r.withW)+' m²';
  $('#rBox').textContent=n2(r.m.box)+' m² / caja';
  $('#rBoxes').textContent=r.boxes;
  $('#rReal').textContent=n2(r.real)+' m²';
  $('#rTotal').textContent=money(r.tot);
}
$('#cArea').addEventListener('input',calc);
$('#cWaste').addEventListener('input',calc);
$('#bAddQ').addEventListener('click',function(){
  var r=calcVals();
  if(r.a<=0){note('Indique el área a cubrir antes de agregar');return;}
  S.cot.push({k:r.m.k,n:r.m.n,lote:r.m.lote,area:r.withW,boxes:r.boxes,real:r.real,sub:r.sub});
  cot(); view('app'); mod('cot');
  note(r.m.n+' agregado: '+r.boxes+' cajas, lote '+r.m.lote+' reservado');
});

/* ───────── drawer ───────── */
function open(t,b,f){
  $('#dwT').textContent=t;$('#dwB').innerHTML=b;$('#dwF').innerHTML=f||'';
  $('#dw').classList.add('on');$('#scrim').classList.add('on');
  $$('#dwF [data-act]').forEach(function(btn){btn.addEventListener('click',function(){close();note(btn.getAttribute('data-act'));});});
  $$('#dwF [data-cyc]').forEach(function(btn){btn.addEventListener('click',function(){
    var p=btn.getAttribute('data-cyc').split('|');
    var u=UNI[p[0]][parseInt(p[1],10)];
    u.st=EST[(EST.indexOf(u.st)+1)%EST.length];
    matrix();dash();close();note('Unidad '+u.piso+u.letra+' marcada como '+NB[u.st].toLowerCase());
  });});
}
function close(){$('#dw').classList.remove('on');$('#scrim').classList.remove('on');}
$('#dwX').addEventListener('click',close);$('#scrim').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});

/* ───────── resumen ───────── */
function dash(){
  $('#kPry').textContent=PRY.length; $('#cPry').textContent=PRY.length;
  var tot=0,vend=0,pres=0,aw=0;
  PRY.forEach(function(p){
    tot+=p.un; pres+=p.pres; aw+=p.av*p.pres;
    UNI[p.k].forEach(function(u){if(u.st==='vendido')vend++;});
  });
  var av=Math.round(aw/pres);
  $('#kAv').textContent=av+'%'; $('#kAvBar').style.width=av+'%';
  $('#kVen').textContent=vend;
  $('#cUni').textContent=tot; $('#cCat').textContent=MAT.length;
  $('#tbPry').innerHTML=PRY.map(function(p){
    var libres=UNI[p.k].filter(function(u){return u.st==='disponible';}).length;
    return '<tr class="cl" data-p="'+p.k+'"><td>'+esc(p.n)+'<br><span class="xs soft">'+esc(p.ub)+'</span></td>'+
      '<td><span class="tag '+(p.fase>=4?'sq':'on')+'">'+FASES[p.fase]+'</span></td>'+
      '<td><span class="lvl"><span class="tr"><i style="width:'+p.av+'%"></i></span><span class="xs soft mono">'+p.av+'%</span></span></td>'+
      '<td class="mono">'+libres+' de '+p.un+'</td></tr>';
  }).join('');
  $$('#tbPry tr').forEach(function(tr){tr.addEventListener('click',function(){showPry(tr.getAttribute('data-p'));});});
}

/* ───────── proyectos ───────── */
function pryList(){
  $('#pryList').innerHTML=PRY.map(function(p){
    var libres=UNI[p.k].filter(function(u){return u.st==='disponible';}).length;
    return '<div class="box"><header><h3 style="font-size:1.125rem">'+esc(p.n)+'</h3>'+
      '<div class="acts"><span class="xs soft">'+esc(p.ub)+'</span>'+
      '<button class="btn btn-2 btn-s" data-p="'+p.k+'">Ficha</button></div></header>'+
      '<div class="pad">'+
      '<div class="phase">'+FASES.map(function(f,i){
        return '<div class="'+(i<p.fase?'done':(i===p.fase?'cur':''))+'">'+f+'</div>';
      }).join('')+'</div>'+
      '<div class="g12" style="margin-top:22px;gap:16px">'+
      '<div class="c4"><div class="xs soft">Avance</div><div class="mono" style="font-size:1.25rem">'+p.av+'%</div></div>'+
      '<div class="c4"><div class="xs soft">Unidades libres</div><div class="mono" style="font-size:1.25rem">'+libres+' de '+p.un+'</div></div>'+
      '<div class="c4"><div class="xs soft">Presupuesto</div><div class="mono" style="font-size:1.25rem">'+m0(p.pres)+'</div></div>'+
      '</div></div></div>';
  }).join('');
  $$('#pryList [data-p]').forEach(function(b){b.addEventListener('click',function(){showPry(b.getAttribute('data-p'));});});
}
function showPry(k){
  var p=pry(k);
  var libres=UNI[p.k].filter(function(u){return u.st==='disponible';}).length;
  var res=UNI[p.k].filter(function(u){return u.st==='reservado';}).length;
  open(p.n,
   '<div class="dl"><dt>Ubicación</dt><dd>'+esc(p.ub)+'</dd></div>'+
   '<div class="dl"><dt>Fase actual</dt><dd>'+FASES[p.fase]+'</dd></div>'+
   '<div class="dl"><dt>Avance</dt><dd>'+p.av+'%</dd></div>'+
   '<div class="dl"><dt>Unidades</dt><dd>'+p.un+' en '+p.pisos+' pisos</dd></div>'+
   '<div class="dl"><dt>Disponibles</dt><dd>'+libres+' · reservadas '+res+'</dd></div>'+
   '<div class="dl" style="border-bottom:0"><dt>Presupuesto</dt><dd>'+m0(p.pres)+'</dd></div>'+
   '<p class="xs soft" style="margin-top:20px">El avance se calcula con los rubros aprobados en planilla, no con la percepción de obra.</p>',
   '<button class="btn btn-2 btn-s" data-act="Planilla de avance exportada">Exportar planilla</button>'+
   '<button class="btn btn-1 btn-s" data-act="Matriz de unidades abierta">Ver unidades</button>');
}

/* ───────── matriz de unidades ───────── */
function matrix(){
  var p=pry(S.pry), us=UNI[S.pry];
  var h='<div class="mh">Piso</div>';
  for(var i=0;i<p.porPiso;i++) h+='<div class="mh">Unidad '+'ABCD'.charAt(i)+'</div>';
  for(var f=p.pisos;f>=1;f--){
    h+='<div class="mf">'+f+'</div>';
    for(var u=0;u<p.porPiso;u++){
      var idx=-1;
      for(var j=0;j<us.length;j++){ if(us[j].piso===f && us[j].letra==='ABCD'.charAt(u)){ idx=j; break; } }
      var it=us[idx];
      h+='<button class="un" data-i="'+idx+'" data-s="'+it.st+'" aria-label="Unidad '+f+it.letra+', '+NB[it.st]+', '+it.area+' metros cuadrados">'+
         '<span class="g">'+GL[it.st]+'</span>'+
         '<span class="n">'+f+it.letra+'</span>'+
         '<span class="a">'+it.area+' m² · '+NB[it.st]+'</span></button>';
    }
  }
  $('#matrix').innerHTML=h;
  $('#matrix').style.gridTemplateColumns='72px repeat('+p.porPiso+',1fr)';
  var libres=us.filter(function(x){return x.st==='disponible';}).length;
  $('#uniFree').textContent=libres+' disponibles';
  $$('#matrix .un').forEach(function(b){b.addEventListener('click',function(){
    var i=parseInt(b.getAttribute('data-i'),10), u=UNI[S.pry][i];
    open('Unidad '+u.piso+u.letra,
     '<div class="dl"><dt>Proyecto</dt><dd>'+esc(p.n)+'</dd></div>'+
     '<div class="dl"><dt>Estado</dt><dd>'+NB[u.st]+'</dd></div>'+
     '<div class="dl"><dt>Área</dt><dd>'+u.area+' m²</dd></div>'+
     '<div class="dl"><dt>Dormitorios</dt><dd>'+u.dorm+'</dd></div>'+
     '<div class="dl"><dt>Piso</dt><dd>'+u.piso+' de '+p.pisos+'</dd></div>'+
     '<div class="dl" style="border-bottom:0"><dt>Precio</dt><dd>'+m0(u.precio)+'</dd></div>'+
     '<p class="xs soft" style="margin-top:20px">Los acabados de esta unidad se eligen en el showroom y quedan ligados al lote reservado.</p>',
     '<button class="btn btn-2 btn-s" data-act="Ficha de la unidad enviada al cliente">Enviar ficha</button>'+
     '<button class="btn btn-1 btn-s" data-cyc="'+S.pry+'|'+i+'">Cambiar estado</button>');
  });});
}
$('#selPry').innerHTML=PRY.map(function(p){return '<option value="'+p.k+'">'+p.n+'</option>';}).join('');
$('#selPry').addEventListener('change',function(e){S.pry=e.target.value;matrix();});

/* ───────── catálogo ───────── */
function cat(f){
  f=(f||'').toLowerCase();
  $('#catList').innerHTML=MAT.filter(function(m){return !f||m.n.toLowerCase().indexOf(f)>-1||m.ac.toLowerCase().indexOf(f)>-1;}).map(function(m){
    var low=m.stock-m.comp<60;
    return '<article class="item"><div class="ch" style="background:'+m.css+'"></div>'+
      '<div class="tx"><h4>'+esc(m.n)+'</h4>'+
      '<span class="xs soft">'+m.f+' · '+m.ac+'</span>'+
      '<span class="xs soft">'+m.us+' · '+n2(m.box)+' m² por caja</span>'+
      '<span class="pr" style="margin-top:6px">'+money(m.p)+' <span class="xs soft">/ m²</span></span></div>'+
      '<div class="ac"><span class="tag '+(low?'on':'ring')+'">Lote '+m.lote+'</span>'+
      '<button class="btn btn-2 btn-s" data-k="'+m.k+'" style="margin-left:auto">Usar</button></div></article>';
  }).join('');
  $$('#catList [data-k]').forEach(function(b){b.addEventListener('click',function(){
    S.mat=b.getAttribute('data-k'); swatches(); applyMat(); calc();
    view('site');
    var el=$('#showroom'); if(el) el.scrollIntoView({behavior:RM?'auto':'smooth'});
    note(mat(S.mat).n+' cargado en el visualizador');
  });});
}
$('#qCat').addEventListener('input',function(e){cat(e.target.value);});

/* ───────── stock ───────── */
function stk(){
  $('#tbStk').innerHTML=MAT.map(function(m){
    var libre=m.stock-m.comp, pc=Math.round(libre/m.stock*100), low=pc<35;
    return '<tr><td>'+esc(m.n)+'<br><span class="xs soft">'+m.f+'</span></td>'+
      '<td class="mono soft">'+m.lote+'</td><td class="mono soft">'+m.tono+'</td>'+
      '<td class="mono">'+m.stock+'</td>'+
      '<td><span class="lvl '+(low?'low':'')+'"><span class="tr"><i style="width:'+pc+'%"></i></span><span class="xs soft mono">'+pc+'% libre</span></span></td>'+
      '<td class="mono">'+m.comp+' m²</td>'+
      '<td><span class="tag '+(pc<20?'on':(low?'ring':'sq'))+'">'+(pc<20?'Reponer':(low?'Ajustado':'Suficiente'))+'</span></td></tr>';
  }).join('');
}

/* ───────── cotización ───────── */
function cot(){
  var area=0,boxes=0,sub=0;
  $('#tbCot').innerHTML=S.cot.length?S.cot.map(function(it,i){
    area+=it.area; boxes+=it.boxes; sub+=it.sub;
    return '<tr><td>'+esc(it.n)+'</td><td class="mono soft">'+it.lote+'</td>'+
      '<td class="mono">'+n2(it.real)+'</td><td class="mono">'+it.boxes+'</td>'+
      '<td class="mono">'+money(it.sub)+'</td>'+
      '<td style="text-align:right"><button class="del" data-d="'+i+'">Quitar</button></td></tr>';
  }).join(''):'<tr><td colspan="6"><span class="small soft">Sin ítems. Use la calculadora del showroom o el botón «Usar» del catálogo.</span></td></tr>';
  $$('#tbCot [data-d]').forEach(function(b){b.addEventListener('click',function(){S.cot.splice(parseInt(b.getAttribute('data-d'),10),1);cot();});});
  $('#qCount').textContent=S.cot.length+(S.cot.length===1?' ítem':' ítems');
  $('#tArea').textContent=n2(area)+' m²';
  $('#tBoxes').textContent=boxes;
  $('#tSub').textContent=money(sub);
  $('#tIva').textContent=money(sub*IVA);
  $('#tTot').textContent=money(sub*(1+IVA));
}
$('#bSend').addEventListener('click',function(){
  if(!S.cot.length){note('Agregue al menos un material antes de enviar');return;}
  note('Cotización enviada y lotes reservados por 15 días');
});

/* ───────── configuración ───────── */
function cfg(){
  var t=[['--bg','#F2F5F9'],['--surface','#E4EAF2'],['--surface-2','#D6DFEB'],['--ink','#0F1C2E'],['--ink-soft','#4A5A70'],['--line','#C9D4E2'],['--line-ui','#6F8299'],['--accent','#1D5FA8'],['--accent-2','#C4622E']];
  $('#tok').innerHTML=t.map(function(x){return '<div><div class="sw2" style="background:'+x[1]+'"></div><div class="m">'+x[0]+'<br>'+x[1]+'</div></div>';}).join('');
  var sw=[['Reserva de lote desde cotización',1],['Facturación electrónica (SRI)',1],['Portal del propietario',1],['Planilla de avance firmada',0],['Escena 3D con texturas reales',0],['Aviso de tono mezclado',1]];
  $('#sws2').innerHTML=sw.map(function(s){
    return '<div class="sw-row"><span>'+s[0]+'</span><span class="tgl" role="switch" tabindex="0" aria-checked="'+(s[1]?'true':'false')+'" aria-label="'+s[0]+'"></span></div>';
  }).join('');
  $$('#sws2 .tgl').forEach(function(el){
    function t2(){el.setAttribute('aria-checked', el.getAttribute('aria-checked')==='true'?'false':'true');}
    el.addEventListener('click',t2);
    el.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();t2();}});
  });
}

swatches();applyMat();calc();dash();pryList();matrix();cat('');stk();cot();cfg();

/* ───────── recorrido con scroll: la torre se construye y el fondo se mueve ───────── */
(function(){
  var acts=document.getElementById('recorrido');
  if(!acts) return;
  var BASE=620, DX=152, DY=78, H=25, N=15, CX=600;
  var FASES=[['Cimentación',170],['Estructura',420],['Acabados',560],['Entrega de llaves',640]];

  /* terreno */
  document.getElementById('scGround').innerHTML =
    '<path d="M'+CX+' '+(BASE-DY-6)+' L'+(CX+DX+70)+' '+(BASE+34)+' L'+CX+' '+(BASE+DY+74)+' L'+(CX-DX-70)+' '+(BASE+34)+' Z" fill="#E0E8F2" stroke="#9FB2C8"/>'+
    '<path d="M'+CX+' '+(BASE-DY+10)+' L'+(CX+DX+40)+' '+(BASE+34)+' L'+CX+' '+(BASE+DY+58)+' L'+(CX-DX-40)+' '+(BASE+34)+' Z" fill="none" stroke="#9FB2C8" stroke-dasharray="6 5" opacity=".8"/>';

  /* plantas */
  var html='';
  for(var k=0;k<N;k++){
    var yt=BASE-(k+1)*H;
    html+='<g class="fl" data-k="'+k+'" opacity="0">'
      +'<path d="M'+CX+' '+(yt-DY)+' L'+(CX+DX)+' '+yt+' L'+CX+' '+(yt+DY)+' L'+(CX-DX)+' '+yt+' Z" fill="#DCE6F2" stroke="#8FA6C2" stroke-width="1"/>'
      +'<path d="M'+(CX-DX)+' '+yt+' L'+CX+' '+(yt+DY)+' L'+CX+' '+(yt+DY+H)+' L'+(CX-DX)+' '+(yt+H)+' Z" fill="#B9CBE2" stroke="#7E97B8" stroke-width=".8"/>'
      +'<path d="M'+(CX+DX)+' '+yt+' L'+CX+' '+(yt+DY)+' L'+CX+' '+(yt+DY+H)+' L'+(CX+DX)+' '+(yt+H)+' Z" fill="#96ADC9" stroke="#6F8299" stroke-width=".8"/>'
      +'<g class="fin" opacity="0">'
        +'<path d="M'+(CX-DX+22)+' '+(yt+13)+' L'+(CX-16)+' '+(yt+DY+2)+'" stroke="#1D5FA8" stroke-width="2.4"/>'
        +'<path d="M'+(CX+DX-22)+' '+(yt+13)+' L'+(CX+16)+' '+(yt+DY+2)+'" stroke="#1D5FA8" stroke-width="2.4" opacity=".75"/>'
      +'</g>'
      +'<g class="lit" opacity="0">'
        +'<path d="M'+(CX-DX+40)+' '+(yt+16)+' l26 13M'+(CX-DX+86)+' '+(yt+39)+' l26 13" stroke="#C4622E" stroke-width="3"/>'
        +'<path d="M'+(CX+DX-40)+' '+(yt+16)+' l-26 13M'+(CX+DX-86)+' '+(yt+39)+' l-26 13" stroke="#C4622E" stroke-width="3" opacity=".8"/>'
      +'</g>'
      +'</g>';
  }
  document.getElementById('scBuild').innerHTML=html;

  /* grúa */
  document.getElementById('scCrane').innerHTML=
    '<g id="craneG" stroke="#5A7696" stroke-width="1.6" fill="none">'
     +'<path d="M250 640V150"/>'
     +'<path d="M226 640h48M234 560h32M234 450h32M234 340h32M234 230h32" opacity=".5"/>'
     +'<g id="craneJib"><path d="M120 150h320"/><path d="M250 104l-130 46M250 104l190 46" opacity=".6"/><path d="M250 104v46"/>'
       +'<g id="craneHook"><path d="M400 150v70" opacity=".85"/><path d="M378 220h44v26h-44z" stroke="#1D5FA8"/></g>'
     +'</g></g>';

  var floors=Array.prototype.slice.call(document.querySelectorAll('#scBuild .fl'));
  var jib=document.getElementById('craneJib'), hook=document.getElementById('craneHook');
  var craneG=document.getElementById('craneG');
  var dayEl=document.getElementById('scDay'), progEl=document.getElementById('actProg');
  var dusk=document.getElementById('skyDusk'), far=document.getElementById('bgFar'), near=document.getElementById('bgNear');

  document.getElementById('scFases').innerHTML=FASES.map(function(f){
    return '<div class="fase" data-d="'+f[1]+'"><span class="bx"></span><span>'+f[0]+'</span><span class="dd">día '+f[1]+'</span></div>';
  }).join('');
  var fases=Array.prototype.slice.call(document.querySelectorAll('#scFases .fase'));

  var lastP=-1;
  function draw(p){
    if(Math.abs(p-lastP)<0.0015) return;
    lastP=p;
    /* plantas: aparecen entre 22% y 72% del recorrido */
    var built=Math.round(Math.max(0,Math.min(1,(p-.22)/.5))*N);
    floors.forEach(function(g,k){
      g.setAttribute('opacity', k<built ? '1' : '0');
      var fin=g.querySelector('.fin'), lit=g.querySelector('.lit');
      /* acabados entre 68% y 88%; luces al final */
      var acab=Math.round(Math.max(0,Math.min(1,(p-.68)/.2))*N);
      fin.setAttribute('opacity', k<acab ? '1' : '0');
      lit.setAttribute('opacity', p>.9 && k<N ? String(Math.min(1,(p-.9)/.08)) : '0');
    });
    /* grúa: bascula, sube el gancho y se retira al final */
    var ang=-6+Math.sin(p*Math.PI*3)*9;
    jib.style.transformOrigin='250px 150px';
    jib.style.transform='rotate('+ang.toFixed(2)+'deg)';
    hook.style.transform='translateY('+(60*Math.abs(Math.cos(p*Math.PI*4))).toFixed(1)+'px)';
    craneG.setAttribute('opacity', p>.92 ? String(Math.max(0,1-(p-.92)/.06)) : '1');
    /* día de obra */
    var day=Math.round(50+p*590);
    dayEl.textContent=(day<100?'0':'')+day;
    fases.forEach(function(f){ f.classList.toggle('on', day >= parseInt(f.getAttribute('data-d'),10)); });
    progEl.style.width=(p*100).toFixed(1)+'%';
  }
  /* el fondo sigue al scroll de toda la pagina: atardece en el recorrido y vuelve al dia despues */
  function drawBg(p,after){
    dusk.style.opacity=(p*p*0.9*(1-after)).toFixed(3);
    var g=(window.scrollY||0)/600;
    far.style.transform='translate3d('+(-g*34).toFixed(1)+'px,'+(g*16).toFixed(1)+'px,0)';
    near.style.transform='translate3d('+(g*56).toFixed(1)+'px,'+(g*30).toFixed(1)+'px,0)';
  }

  var ticking=false;
  function onScroll(){
    if(ticking) return;
    ticking=true;
    window.requestAnimationFrame(function(){
      var r=acts.getBoundingClientRect();
      var total=acts.offsetHeight-window.innerHeight;
      var p=total>0 ? (-r.top)/total : 0;
      var cl=Math.max(0,Math.min(1,p));
      var after=Math.max(0,Math.min(1,(-r.top-total)/(window.innerHeight*0.9)));
      draw(cl); drawBg(cl,after);
      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  draw(0); onScroll();
})();

})();
