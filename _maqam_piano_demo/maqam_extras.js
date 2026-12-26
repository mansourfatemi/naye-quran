/* maqam_extras.js — افزونهٔ مشترک صفحههای آموزش تعاملی مقامات (الگوی صفحهٔ بیات، بهصورت دادهمحور)
   پیکربندی: window.MAQAM_EXTRAS = { key, title, tonicFreq, degrees:[{name,semis,p,acc}], intervals:[], jins:[{name,from,to,color,row}], ajnas:[{name,degs|pos,ivs,audio}] }
   کارها: (1) پنهانکردن کارت «فواصل موسیقایی» (DOM حفظ میشود)  (2) کارت SVG «ساختار جنسها» با نام درجات، پردهها و نمونهٔ آوایی هر درجه
          (3) کارت پیانو → «نمودار موسیقایی مقام ...» با خط حامل، دکمهٔ اکتاوخوانی و بخش اجناس؛ پیانو پنهان میشود.
   صدا: file:// → ../demo_voice/<key>/ ، وب → archive.org/naye-quran-audio/demo_voice/<key>/ ؛ در نبود فایل → نُت پیانو (playNote). */
(function(){
  var C=window.MAQAM_EXTRAS; if(!C||!C.degrees) return;
  var ns='http://www.w3.org/2000/svg';
  var BASE=(location.protocol==='file:')?('../demo_voice/'+C.key+'/'):('https://archive.org/download/naye-quran-audio/demo_voice/'+C.key+'/');
  var FA={'0':'۰','1':'۱','2':'۲','3':'۳','4':'۴','5':'۵','6':'۶','7':'۷','8':'۸','9':'۹'};
  function fa(s){ return String(s).replace(/[0-9]/g,function(d){return FA[d];}); }
  function faDec(n){ return fa(String(n).replace('.', '\u066B')); }
  function el(tag,a){ var e=document.createElementNS(ns,tag); for(var k in a) e.setAttribute(k,a[k]); return e; }
  function txt(x,y,s,fs,fw,fill,fam,anchor){ var t=el('text',{x:x,y:y,'font-size':fs||12,'font-weight':fw||'normal',fill:fill||'#222','text-anchor':anchor||'middle','dominant-baseline':'middle','font-family':fam||'Vazirmatn,Tahoma,sans-serif'}); t.textContent=s; return t; }
  var CLEF_D='M34 58 C34 66 24 66 24 59 C24 53 33 52 33 58 L28 -12 C27 -22 36 -24 36 -14 C36 -4 20 8 19 24 C18 38 34 46 42 36 C48 28 40 18 31 20 C25 22 22 30 28 34';
  function clef(svgEl,tx,ty,sc){ var g=el('g',{transform:'translate('+tx+' '+ty+') scale('+sc+')'}); g.appendChild(el('path',{d:CLEF_D,fill:'none',stroke:'#222','stroke-width':(2.2/sc).toFixed(2),'stroke-linecap':'round'})); svgEl.appendChild(g); }
  function ctx(){ try{ if(typeof ensureCtx==='function') ensureCtx(); }catch(e){} }
  function note(freq){ try{ if(typeof playNote==='function') playNote(freq,null); }catch(e){} }
  function freqOf(i){ var d=C.degrees[i]; return (C.tonicFreq||261.626)*Math.pow(2,(d.semis||0)/12); }
  var SEMI={'1':2,'1/2':1,'3/4':1.5,'1 1/2':3,'1\u00BD':3,'\u00BD':1,'\u00BE':1.5};
  function ivLabel(iv){ var v=iv==='1/2'?'\u00BD':iv==='3/4'?'\u00BE':iv==='1 1/2'?'1\u00BD':iv; return '\u2066'+v+'\u2069'; } /* LRI...PDI: جلوگیری از وارونگی «11⁄2» در بافت راستبهچپ */

  // ── صدای درجه: نمونهٔ آوایی یا پیانو ──
  var voiceAu=null;
  function playDegree(i, d){
    d=d||C.degrees[i]; ctx(); try{ if(voiceAu){ voiceAu._sup=true; voiceAu.onerror=null; voiceAu.pause(); } }catch(e){}
    var done=false, tries=0, f=(C.tonicFreq||261.626)*Math.pow(2,(d.semis||0)/12), src=BASE+(d.voice||('d'+(i<9?'0':'')+(i+1)+'.mp3'));
    function fb(){ if(done) return; done=true; note(f); }
    function start(){ var a=new Audio(src); voiceAu=a;
      var fail=function(err){ if(a._sup||done) return; if(err&&err.name==='AbortError') return; /* قطع توسط کلیک بعدی — پیانو نزن */
        if(tries<1){ tries++; setTimeout(function(){ if(!a._sup&&!done) start(); },900); } else fb(); };
      a.onerror=function(){ fail(null); };
      try{ var p=a.play(); if(p&&p.catch) p.catch(fail); }catch(e){ fail(e); } }
    start();
  }
  // پیشبارگذاری فایلهای آوایی این صفحه (در کش مرورگر/Service Worker) تا کلیک اول بیدرنگ و بدون افت به پیانو باشد
  (function prefetch(){ if(location.protocol==='file:') return; var L=[]; for(var i=0;i<C.degrees.length;i++) L.push(C.degrees[i].voice||('d'+(i<9?'0':'')+(i+1)+'.mp3'));
    if(C.descending&&C.descending.degrees) C.descending.degrees.forEach(function(d,i){ if(d.voice) L.push(d.voice); });
    (C.ajnas||[]).forEach(function(j){ if(j.audio) L.push(j.audio); }); (C.octaveFiles||[]).forEach(function(f){ L.push(f); });
    if(C.descending&&C.descending.degrees){ L.push(C.octaveAsc||'octave_asc.mp3'); L.push(C.octaveDesc||'octave_desc.mp3'); } else if(!C.octaveFiles) L.push('octave.mp3');
    var seen={}; L=L.filter(function(f){ if(seen[f]) return false; seen[f]=true; return true; });
    var k=0; function nx(){ if(k>=L.length) return; var f=L[k++]; try{ fetch(BASE+f,{mode:'no-cors'}).catch(function(){}).then(function(){ setTimeout(nx,120); }); }catch(e){ setTimeout(nx,120); } }
    window.addEventListener('load',function(){ setTimeout(nx,800); }); })();

  // ── (2) کارت ساختار جنسها ──
  function drawJinsSvg(svg, DEG, IVS, J, opts){
    opts=opts||{}; var N=DEG.length, step=52, startX=36, endPad=36, noteY=115, H=198, W=startX+step*(N-1)+endPad;
    svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    var X=function(i){ return startX+step*i; };
    J.forEach(function(j){ var y=14+(j.row||0)*27, x1=X(j.from-1), x2=X(j.to-1);
      [el('line',{x1:x1+1,y1:y,x2:x1+1,y2:y+12,stroke:j.color,'stroke-width':2.5}),el('line',{x1:x1,y1:y,x2:x2,y2:y,stroke:j.color,'stroke-width':2.5}),el('line',{x1:x2-1,y1:y,x2:x2-1,y2:y+12,stroke:j.color,'stroke-width':2.5}),txt((x1+x2)/2,y-8,j.name,10,'bold',j.color)].forEach(function(e){svg.appendChild(e);}); });
    svg.appendChild(el('line',{x1:X(0),y1:noteY,x2:X(N-1),y2:noteY,stroke:'#555','stroke-width':2}));
    DEG.forEach(function(d,i){
      var x=X(i), r=16, cols=J.filter(function(j){ return i+1>=j.from && i+1<=j.to; }).map(function(j){ return j.color; });
      if(!cols.length) cols=['#888'];
      if(cols.length===1){ svg.appendChild(el('circle',{cx:x,cy:noteY,r:r,fill:cols[0],stroke:'#fff','stroke-width':2})); }
      else { svg.appendChild(el('circle',{cx:x,cy:noteY,r:r,fill:cols[0]})); svg.appendChild(el('path',{d:'M '+x+' '+(noteY-r)+' A '+r+' '+r+' 0 0 1 '+x+' '+(noteY+r)+' Z',fill:cols[1]})); svg.appendChild(el('circle',{cx:x,cy:noteY,r:r,fill:'none',stroke:'#fff','stroke-width':1.5})); }
      svg.appendChild(txt(x,noteY,String(i+1),11,'bold','#fff'));
      svg.appendChild(txt(x,noteY+r+40,d.name||'',9.5,'bold','#a35a00'));
      svg.appendChild(txt(x,noteY+r+54,(i===0?'تونیک':faDec((d.semis||0)/2)+' پرده'),8.5,(i===0?'bold':'normal'),(i===0?'#c99b1f':'#777')));
      var hit=el('circle',{cx:x,cy:noteY,r:r,fill:'transparent'}); hit.style.cursor='pointer'; hit.addEventListener('click',function(){ playDegree(i, d); }); svg.appendChild(hit);
      if(opts.arrowTo===i+1){ var ax=x+step-18; svg.appendChild(el('line',{x1:x+step-20,y1:noteY,x2:x+22,y2:noteY,stroke:'#c62828','stroke-width':3})); svg.appendChild(el('path',{d:'M'+(x+22)+' '+noteY+' L'+(x+32)+' '+(noteY-6)+' L'+(x+32)+' '+(noteY+6)+' Z',fill:'#c62828'})); }
    });
    (IVS||[]).forEach(function(iv,i){ var x=X(i)+step/2, j=J.filter(function(jj){ return i+1>=jj.from && i+2<=jj.to; })[0], c=j?j.color:'#888';
      svg.appendChild(el('line',{x1:x,y1:noteY+18,x2:x,y2:noteY+26,stroke:c,'stroke-width':1.5,'stroke-dasharray':'3,2'}));
      svg.appendChild(el('rect',{x:x-14,y:noteY+27,width:28,height:20,rx:10,fill:c,opacity:0.2})); svg.appendChild(el('rect',{x:x-14,y:noteY+27,width:28,height:20,rx:10,fill:'none',stroke:c,'stroke-width':1.5}));
      svg.appendChild(txt(x,noteY+37,ivLabel(iv),11,'bold',c)); });
  }
  function buildJinsCard(){
    var card=document.createElement('div'); card.className='card'; card.id='mxJinsCard';
    var hasDesc=!!(C.descending&&C.descending.degrees);
    card.innerHTML='<h2>ساختار جنسهای مقام '+C.title+'</h2><div class="sub">'+(C.jinsSub||'جنسهای سازنده، نام اصیل درجات و پردهها — با لمس هر درجه، نمونهٔ آوایی آن پخش میشود')+'</div>'
      +(hasDesc?'<div class="mx-dir">⬆ در حالت صعودی</div>':'')
      +'<div style="overflow-x:auto;padding:4px 0;box-sizing:border-box;min-width:0;margin-top:8px"><svg xmlns="http://www.w3.org/2000/svg" class="mx-asc" style="display:block;overflow:hidden;max-width:100%;width:100%;height:auto"></svg></div>'
      +(hasDesc?'<div class="mx-dir">⬇ در حالت نزولی</div><div style="overflow-x:auto;padding:4px 0;box-sizing:border-box;min-width:0;margin-top:4px"><svg xmlns="http://www.w3.org/2000/svg" class="mx-desc" style="display:block;overflow:hidden;max-width:100%;width:100%;height:auto"></svg></div>':'');
    drawJinsSvg(card.querySelector('svg.mx-asc'), C.degrees, C.intervals, C.jins||[], {});
    if(hasDesc) drawJinsSvg(card.querySelector('svg.mx-desc'), C.descending.degrees, C.descending.intervals||C.intervals, C.descending.jins||C.jins||[], {arrowTo:C.degrees.length-1});
    return card;
  }

  // ── (3) کارت نمودار موسیقایی: خط حامل + اکتاوخوانی + اجناس ──
  var octAu=null, jinsAu=null, jinsTimer=null, jinsBtnOn=null;
  function drawStaff(svg,W,top,gap,x0,dx,items,withLabels,clefScale){
    for(var i=0;i<5;i++) svg.appendChild(el('line',{x1:14,y1:top+i*gap,x2:W-14,y2:top+i*gap,stroke:'#333','stroke-width':1}));
    svg.appendChild(el('line',{x1:14,y1:top,x2:14,y2:top+4*gap,stroke:'#333','stroke-width':1.5}));
    clef(svg,clefScale===1?0:8,top,clefScale);
    items.forEach(function(nt,i){
      var x=x0+i*dx, y=top+4*gap-nt.p*(gap/2), rx=gap*0.56, ry=gap*0.4;
      for(var L=-2; L>=nt.p; L-=2){ var ly=top+4*gap-L*(gap/2); svg.appendChild(el('line',{x1:x-rx-4,y1:ly,x2:x+rx+4,y2:ly,stroke:'#333','stroke-width':1})); }
      for(var U=10; U<=nt.p; U+=2){ var uy=top+4*gap-U*(gap/2); svg.appendChild(el('line',{x1:x-rx-4,y1:uy,x2:x+rx+4,y2:uy,stroke:'#333','stroke-width':1})); }
      if(nt.acc==='sharp'){ svg.appendChild(txt(x-rx-7,y,'\u266F',gap*1.4,'normal','#222','Segoe UI Symbol,Noto Sans Symbols,Arial,serif')); }
      else if(nt.acc){ svg.appendChild(txt(x-rx-7,y-1,'\u266D',gap*1.5,'normal','#222','Segoe UI Symbol,Noto Sans Symbols,Arial,serif')); if(nt.acc==='half') svg.appendChild(el('line',{x1:x-rx-12,y1:y+3,x2:x-rx-2,y2:y-gap*0.9,stroke:'#222','stroke-width':1.3})); }
      svg.appendChild(el('ellipse',{cx:x,cy:y,rx:rx,ry:ry,fill:'#222',transform:'rotate(-20 '+x+' '+y+')'}));
      var up=y>=top+2*gap, sx=up?x+rx-0.4:x-rx+0.4; svg.appendChild(el('line',{x1:sx,y1:y,x2:sx,y2:up?y-gap*2.7:y+gap*2.7,stroke:'#222','stroke-width':1.3}));
      if(withLabels){ svg.appendChild(txt(x,top+6.2*gap,nt.label||'',8.5,'normal','#8a6a1f')); svg.appendChild(txt(x,top+7.6*gap,String(nt.num||(i+1)),9,'normal','#1b5e20')); }
    });
    svg.appendChild(txt(W-20,top+2*gap,'\u2016',gap*1.2,'normal','#333'));
  }
  function fraction(svg,x,y,iv){ var mm=/^(\d+)\s+(\d+)\/(\d+)$/.exec(iv), m=/^(\d+)\/(\d+)$/.exec(iv);
    if(mm){ svg.appendChild(txt(x-9,y+6,fa(mm[1]),14)); x+=7; m=[null,mm[2],mm[3]]; }   // عدد مخلوط: ۱ + کسر پشتهای
    if(!m){ svg.appendChild(txt(x,y+6,fa(iv),13)); return; }
    svg.appendChild(txt(x,y-1,fa(m[1]),10)); svg.appendChild(el('line',{x1:x-6,y1:y+5,x2:x+6,y2:y+5,stroke:'#222','stroke-width':1})); svg.appendChild(txt(x,y+12,fa(m[2]),10)); }
  function jinsStop(){ try{ if(jinsAu) jinsAu.pause(); }catch(_){} if(jinsTimer) clearTimeout(jinsTimer); jinsTimer=null; if(jinsBtnOn){ jinsBtnOn.classList.remove('on'); jinsBtnOn.innerHTML='\u25B6'; } jinsBtnOn=null; }
  function jinsPlay(degs,btn,file){
    if(jinsBtnOn===btn){ jinsStop(); return; }
    jinsStop(); try{ if(octAu&&!octAu.paused){ octAu.pause(); } }catch(_){} octReset(); stopAllPlayers();
    jinsBtnOn=btn; btn.classList.add('on'); btn.innerHTML='\u23F8'; var k=0;
    function next(){ if(k>=degs.length||jinsBtnOn!==btn){ jinsStop(); return; } var d=degs[k++]; jinsAu=new Audio(BASE+'d'+(d<10?'0':'')+d+'.mp3');
      jinsAu.onended=function(){ jinsTimer=setTimeout(next,120); }; jinsAu.onerror=function(){ jinsTimer=setTimeout(next,300); }; var p=jinsAu.play(); if(p&&p.catch) p.catch(function(){ jinsTimer=setTimeout(next,300); }); }
    if(file){ jinsAu=new Audio(BASE+file); jinsAu.onended=function(){ jinsStop(); }; jinsAu.onerror=function(){ if(jinsBtnOn===btn) next(); }; var pp=jinsAu.play(); if(pp&&pp.catch) pp.catch(function(){ if(jinsBtnOn===btn) next(); }); return; }
    next();
  }
  var octBtn=null, octMsg=null;
  function octLabel(){ return '\u25B6 '+(C.octaveLabel||'پخش اکتاو\u200cخوانی'); }
  function octReset(){ if(!octBtn) return; octBtn.classList.remove('on'); octBtn.innerHTML=octLabel(); }
  // دکمهٔ پخش یک فایل (صعودی/نزولی) — با توقف سایر پخشها
  var players=[];
  function stopAllPlayers(){ players.forEach(function(p){ p.stop(); }); }
  function makePlayer(btn,msg,file,label){
    var a=null, on=false; function reset(){ on=false; btn.classList.remove('on'); btn.innerHTML='\u25B6 '+label; }
    var P={stop:function(){ try{ if(a) a.pause(); }catch(_){} reset(); }};
    btn.addEventListener('click',function(e){ e.stopPropagation(); if(on){ P.stop(); return; }
      jinsStop(); stopAllPlayers(); msg.textContent=''; on=true; btn.classList.add('on'); btn.innerHTML='\u23F8 \u062a\u0648\u0642\u0641';
      a=new Audio(BASE+file); a.onended=reset; var miss=function(){ reset(); msg.textContent='فایل صوتی هنوز در دسترس نیست'; }; a.onerror=miss; var pr=a.play(); if(pr&&pr.catch) pr.catch(miss); });
    players.push(P); return P;
  }
  function buildStaffBlock(){
    var wrap=document.createElement('div'); wrap.className=(C.foldStaff?'':'tz-keep ')+'staff-wrap'; wrap.id='mxStaffWrap'; // foldStaff: داخل بدنهٔ تاشو میرود
    var first=C.degrees[0], last=C.degrees[C.degrees.length-1];
    var hasDesc=!!(C.descending&&C.descending.degrees), ASC_L=C.ascLabel||'پخش آواخوانی صعودی', DESC_L=C.descLabel||'پخش آواخوانی نزولی';
    wrap.innerHTML='<div class="staff-title">🎼 '+(C.staffSub||('از '+(first.label||'')+' تا '+(last.label||'')+' — یک اکتاو'))+'</div>'
      +'<svg xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto"></svg>'
      +(C.octaveHint?'<div class="staff-hint">'+C.octaveHint+'</div>':'')
      +(hasDesc?'<div class="staff-ctrl"><button class="btn btn-octave" id="mxAscBtn">▶ '+ASC_L+'</button><span class="staff-note" id="mxAscMsg"></span></div>'
               :'<div class="staff-ctrl"><button class="btn btn-octave" id="mxOctaveBtn">'+octLabel()+'</button><span class="staff-note" id="mxOctaveMsg"></span></div>')
      +((C.ajnas&&C.ajnas.length)?'<div class="ajnas-title">اجناس مقام '+C.title+'</div><div id="mxAjnas"></div>':'');
    var svg=wrap.querySelector('svg'); var W=380,H=135,top=38,gap=10,x0=58,dx=37;
    svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    svg.appendChild(el('rect',{x:0,y:0,width:W,height:H,fill:'#fff',rx:8}));
    drawStaff(svg,W,top,gap,x0,dx,C.degrees.map(function(d){ return {p:d.p,acc:d.acc,label:d.label}; }),true,1);
    if(C.descending&&C.descending.degrees){
      var t2=document.createElement('div'); t2.className='staff-title'; t2.style.marginTop='8px'; t2.textContent='🎼 '+(C.descending.staffSub||'در حالت نزولی');
      var s2=el('svg',{viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'xMidYMid meet'}); s2.style.cssText='display:block;width:100%;height:auto';
      s2.appendChild(el('rect',{x:0,y:0,width:W,height:H,fill:'#fff',rx:8}));
      var dd=C.descending.degrees.map(function(d,i){ return {p:d.p,acc:d.acc,label:d.label,num:i+1}; }).reverse();
      drawStaff(s2,W,top,gap,x0,dx,dd,true,1);
      var ctrl=wrap.querySelector('.staff-ctrl'); ctrl.insertAdjacentElement('afterend',t2); t2.insertAdjacentElement('afterend',s2);
      var c2=document.createElement('div'); c2.className='staff-ctrl'; c2.innerHTML='<button class="btn btn-octave" id="mxDescBtn">▶ '+DESC_L+'</button><span class="staff-note" id="mxDescMsg"></span>'; s2.insertAdjacentElement('afterend',c2);
      makePlayer(c2.querySelector('#mxDescBtn'),c2.querySelector('#mxDescMsg'),C.octaveDesc||'octave_desc.mp3',DESC_L);
    }
    octBtn=wrap.querySelector('#mxOctaveBtn'); octMsg=wrap.querySelector('#mxOctaveMsg');
    var octOn=false;
    if(hasDesc){ makePlayer(wrap.querySelector('#mxAscBtn'),wrap.querySelector('#mxAscMsg'),C.octaveAsc||'octave_asc.mp3',ASC_L); }
    if(octBtn) octBtn.addEventListener('click',function(e){ e.stopPropagation();
      if(octOn){ octOn=false; try{ if(octAu) octAu.pause(); }catch(_){} octReset(); return; }
      jinsStop(); octMsg.textContent=''; octOn=true; octBtn.classList.add('on'); octBtn.innerHTML='\u23F8 \u062a\u0648\u0642\u0641';
      var files=(C.octaveFiles||['octave.mp3']).slice(), played=0;
      function finish(){ octOn=false; octReset(); if(!played) octMsg.textContent='فایل صوتی اکتاو\u200cخوانی هنوز در دسترس نیست'; }
      function nextFile(){ if(!octOn) return; if(!files.length){ finish(); return; } var f=files.shift(); octAu=new Audio(BASE+f);
        octAu.onplaying=function(){ played++; }; octAu.onended=function(){ setTimeout(nextFile,250); }; octAu.onerror=function(){ nextFile(); };
        var p=octAu.play(); if(p&&p.catch) p.catch(function(){ nextFile(); }); }
      nextFile(); });
    var aj=wrap.querySelector('#mxAjnas');
    if(aj){ C.ajnas.forEach(function(j){
      var box=document.createElement('div'); box.className='jins-box';
      box.innerHTML='<div class="jins-head"><span class="jins-name">'+j.name+'</span><button class="jins-play" title="پخش">\u25B6</button></div>';
      var items=(j.pos||[]).map(function(q){ return {p:q.p,acc:q.acc,label:q.n||q.label||''}; }); if(!j.pos) items=(j.degs||[]).map(function(d){ var dg=C.degrees[d-1]; return dg?{p:dg.p,acc:dg.acc,label:dg.label||''}:null; }).filter(Boolean);
      var n=items.length, JW=380, JH=166, jx0=70, jdx=n>1?(JW-140)/(n-1):0, s=el('svg',{viewBox:'0 0 '+JW+' '+JH,preserveAspectRatio:'xMidYMid meet'}); s.style.cssText='display:block;width:100%;height:auto';
      var ly=38; s.appendChild(el('line',{x1:jx0,y1:ly,x2:jx0+jdx*(n-1),y2:ly,stroke:'#222','stroke-width':2.5}));
      items.forEach(function(_,i){ var x=jx0+i*jdx; s.appendChild(el('line',{x1:x,y1:ly-7,x2:x,y2:ly+7,stroke:'#222','stroke-width':2.5})); s.appendChild(txt(x,ly-20,fa(i+1),13));
        if(i<n-1){ var ax=x+jdx-4; s.appendChild(el('path',{d:'M'+(ax-9)+' '+(ly-5)+' L'+ax+' '+ly+' L'+(ax-9)+' '+(ly+5)+' Z',fill:'#222'})); fraction(s,x+jdx/2,ly+20,(j.ivs||[])[i]||''); } });
      drawStaff(s,JW,92,8,jx0,jdx,items,false,0.8);
      items.forEach(function(nt,i){ if(nt.label) s.appendChild(txt(jx0+i*jdx,92+8*6.6,nt.label,9,'bold','#8a6a1f')); }); // نام نُت زیر خط حامل
      box.appendChild(s); box.querySelector('.jins-play').addEventListener('click',function(e){ e.stopPropagation(); jinsPlay(j.degs||[],this,j.audio); });
      aj.appendChild(box); }); }
    return wrap;
  }

  function injectCSS(){
    var st=document.createElement('style'); st.id='mxStyle';
    st.textContent='.staff-wrap{margin:8px 0 4px;padding:10px 8px 6px;border:1px solid #e3d5ad;border-radius:12px;background:#fffdf7}.staff-title{font-size:.82em;font-weight:bold;color:#1b5e20;text-align:center;margin-bottom:4px}'
      +'.mx-dir{font-size:.8em;font-weight:bold;color:#8a6a1f;text-align:right;margin:10px 6px 0}.staff-hint{font-size:.78em;color:#555;text-align:right;margin:4px 6px 0;line-height:1.7}.staff-ctrl{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:6px;flex-wrap:wrap}.btn-octave{background:#1b5e20;color:#fff;height:40px;font-size:.85em}.btn-octave.on{background:#c9962b;color:#1a1a2e}.staff-note{font-size:.72em;color:#8a6a1f}'
      +'.ajnas-title{font-size:.85em;font-weight:bold;color:#1b5e20;text-align:right;margin:14px 4px 6px;padding-top:10px;border-top:1px dashed #d8c48a}.jins-box{border:1px solid #e3d5ad;border-radius:10px;background:#fff;margin:8px 0;padding:8px}'
      +'.jins-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.jins-name{font-weight:bold;color:#8a6a1f;font-size:.9em}.jins-play{border:1px solid #c9962b;background:#fdf9ec;color:#1b5e20;border-radius:8px;width:34px;height:30px;cursor:pointer;font-size:.8em}.jins-play.on{background:#1b5e20;color:#fff}'
      +(C.foldStaff
        ? '#mxStaffCard .tz-fold-body > :not(.staff-wrap){display:none!important}#mxStaffCard .tz-fold-hint{display:block!important;margin:4px 0 8px}#mxStaffCard.tz-closed{padding-bottom:14px!important}#mxStaffCard .staff-wrap{margin-bottom:0}'
        : '#mxStaffCard .tz-fold-hint,#mxStaffCard .tz-fold-body{display:none!important}#mxStaffCard .staff-wrap{margin-bottom:0}#mxStaffCard > h2{cursor:default;padding-right:0}#mxStaffCard > h2::before{display:none}');
    document.head.appendChild(st);
  }

  function run(){
    if(document.getElementById('mxStyle')) return; injectCSS();
    var cards=Array.prototype.slice.call(document.querySelectorAll('.app > .card, #mainView > .card'));
    var ivCard=null, pianoCard=null, oldJins=null;
    cards.forEach(function(c){ var h2=c.querySelector(':scope > h2'); if(!h2) return; var t=h2.textContent.trim();
      if(/^فواصل موسیقایی/.test(t)) ivCard=c;
      if(/^ساختار جنس/.test(t) && c.id!=='mxJinsCard') oldJins=c;
      if(/شروع\s*می\u200c?شود|پیانوی تعاملی/.test(t) && !pianoCard) pianoCard=c; });
    if(ivCard) ivCard.style.display='none';
    if(oldJins) oldJins.style.display='none'; // کارت SVG قدیمی صفحه — DOM برای اسکریپتها میماند
    if(!document.getElementById('mxJinsCard')){ var anchor=oldJins||ivCard; if(anchor) anchor.insertAdjacentElement('afterend',buildJinsCard()); else if(pianoCard) pianoCard.insertAdjacentElement('beforebegin',buildJinsCard()); }
    if(pianoCard && !document.getElementById('mxStaffWrap')){
      pianoCard.id='mxStaffCard'; var h2=pianoCard.querySelector(':scope > h2'); h2.textContent='نمودار موسیقایی مقام '+C.title;
      h2.insertAdjacentElement('afterend',buildStaffBlock());
    }
    window.addEventListener('pagehide',function(){ try{ if(octAu) octAu.pause(); if(voiceAu) voiceAu.pause(); jinsStop(); stopAllPlayers(); }catch(_){} });
    if(C.foldStaff){ // کارت تاشو (پیشفرض بسته) — tazhib_demo.js آن را تا میکند؛ راهنمای «پیانو» به دکمه تبدیل میشود
      window.addEventListener('load',function(){ setTimeout(function(){
        var c=document.getElementById('mxStaffCard'); if(!c) return; var hint=c.querySelector(':scope > .tz-fold-hint'); if(!hint) return;
        var OPEN='▾ '+(C.foldLabel||('نمایش نمودار موسیقایی مقام '+C.title)), CLOSE='▴ بستن نمودار موسیقایی';
        hint.innerHTML=''; var b=document.createElement('button'); b.className='btn btn-octave'; b.style.margin='4px auto 0'; hint.appendChild(b);
        function upd(){ b.textContent=c.classList.contains('tz-closed')?OPEN:CLOSE; } upd();
        hint.addEventListener('click',upd); var h=c.querySelector(':scope > h2'); if(h) h.addEventListener('click',upd);
      },0); });
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
