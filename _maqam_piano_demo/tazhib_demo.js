/* تذهیب — کارت پیانوی تعاملی را تاشو (پیشفرض بسته) میکند. فقط کارت ایستای صفحه؛ کارتهای ترکیبات دست نمیخورند. */
window.addEventListener('load', function(){
  try{
    var cards = document.querySelectorAll('.app > .card, #mainView > .card');
    var re = /شروع\s*می\u200c?شود|پیانوی تعاملی|نمودار موسیقایی/;
    for(var i=0;i<cards.length;i++){
      var c = cards[i], h2 = c.querySelector(':scope > h2');
      if(!h2 || !re.test(h2.textContent) || c.classList.contains('tz-fold-card')) continue;
      c.classList.add('tz-fold-card','tz-closed');
      var body = document.createElement('div'); body.className = 'tz-fold-body';
      var kids = Array.prototype.slice.call(c.childNodes);
      for(var k=0;k<kids.length;k++){ if(kids[k]===h2) continue; if(kids[k].classList && kids[k].classList.contains('tz-keep')) continue; body.appendChild(kids[k]); }
      c.appendChild(body);
      var keeps=c.querySelectorAll(':scope > .tz-keep'), after=h2; for(var q=0;q<keeps.length;q++){ after.insertAdjacentElement('afterend', keeps[q]); after=keeps[q]; }
      var hint = document.createElement('div'); hint.className = 'tz-fold-hint'; hint.textContent = 'پیانو — شنیدن درجه\u200cها و سیر مقام (برای باز کردن لمس کنید)';
      after.insertAdjacentElement('afterend', hint);
      h2.addEventListener('click', function(){ c.classList.toggle('tz-closed'); });
      hint.addEventListener('click', function(){ c.classList.toggle('tz-closed'); });
      break;
    }
  }catch(e){ console.warn('tz-fold', e); }
});

/* حذف نمایشی «لیست کامل ۸ نُت ...» (تکراری با دیاگرام فواصل) — عنوان «مقام X و ترکیبات آن» دست نمیخورد */
(function(){
  function hideNoteLists(root){
    var ts = (root.querySelectorAll ? root : document).querySelectorAll('.legend-title');
    for(var i=0;i<ts.length;i++){
      var t = ts[i]; if(!/لیست کامل/.test(t.textContent)) continue;
      t.style.display = 'none';
      var n = t.nextElementSibling; if(n && n.classList.contains('legend-list')) n.style.display = 'none';
    }
  }
  window.addEventListener('load', function(){
    hideNoteLists(document);
    try{ new MutationObserver(function(){ hideNoteLists(document); }).observe(document.body, {childList:true, subtree:true}); }catch(e){}
  });
})();

/* دیاگرام فواصل: شمارهها و نام درجهها قابل پخش میشوند (در همهٔ صفحات یکسان).
   آفست هر درجه از جمع برچسبهای فاصله (frac-chip) محاسبه و با freqFromOffset(0) صفحه به فرکانس تبدیل میشود. */
(function(){
  function parseTones(t){
    t = (t||'').replace(/(\d)\s*([\u00BC-\u00BE])/g,'$1 $2').replace(/\u00BD/g,'1/2').replace(/\u00BE/g,'3/4').replace(/\u00BC/g,'1/4').replace(/[\u2044\u2215]/g,'/').replace(/[\u06F0-\u06F9]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-0x06F0+48);}).trim();
    var sum = 0, ok = false, parts = t.split(/\s+/);
    for(var i=0;i<parts.length;i++){ var m = parts[i].match(/^(\d+)(?:\/(\d+))?$/); if(!m) return null; sum += m[2] ? (+m[1])/(+m[2]) : (+m[1]); ok = true; }
    return ok ? sum : null;
  }
  function tonic(){ return (typeof freqFromOffset === 'function') ? freqFromOffset(0) : 293.665; }
  function hit(el){ el.classList.add('tz-hit'); setTimeout(function(){ el.classList.remove('tz-hit'); }, 350); }
  function bind(el, semi){
    if(!el || el.onclick || el.getAttribute('data-tz')) return;
    el.setAttribute('data-tz','1'); el.style.cursor = 'pointer'; el.title = 'پخش این درجه';
    el.addEventListener('click', function(e){
      e.stopPropagation();
      try{ if(typeof ensureCtx === 'function') ensureCtx(); if(typeof playNote === 'function') playNote(tonic()*Math.pow(2, semi/12), null); hit(el); }catch(err){}
    });
  }
  function enhance(){
    var rows = document.querySelectorAll('.numrow:not([data-tz-row])');
    for(var r=0;r<rows.length;r++){
      var nr = rows[r], par = nr.parentNode; if(!par) continue;
      var chips = par.querySelectorAll('.frac-chip'); if(!chips.length) continue;
      var offs = [0], bad = false;
      for(var i=0;i<chips.length;i++){ var tn = parseTones(chips[i].textContent); if(tn === null){ bad = true; break; } offs.push(offs[offs.length-1] + tn*2); }
      if(bad) continue;
      nr.setAttribute('data-tz-row','1');
      var nums = nr.querySelectorAll('span'); for(i=0;i<nums.length && i<offs.length;i++) bind(nums[i], offs[i]);
      var names = par.querySelector('.namerow'); if(names){ var ns = names.querySelectorAll('span'); for(i=0;i<ns.length && i<offs.length;i++) bind(ns[i], offs[i]); }
      for(i=0;i<chips.length && i+1<offs.length;i++) bind(chips[i], offs[i+1]);
    }
  }
  window.addEventListener('load', function(){
    enhance();
    try{ new MutationObserver(function(){ enhance(); }).observe(document.body, {childList:true, subtree:true}); }catch(e){}
  });
})();

/* دکمهٔ «← بازگشت» در هدر صفحههای آموزش تعاملی (مثل هدر برنامهٔ اصلی). history.back اگر ممکن بود، وگرنه برگشت به برنامه. */
(function(){
  function appUrl(){
    var p=location.pathname||'';
    return (/\/MadreseTelavat_MultiQari\/_maqam_piano_demo\//i.test(p)&&!/MadreseTelavat_Android/i.test(p))?'../MadreseTelavat_Android/index.html':'../index.html';
  }
  function goBack(){
    try{ if(window._hcAudio) window._hcAudio.pause(); }catch(e){}
    if(document.referrer || history.length>1){ history.back(); setTimeout(function(){ location.href=appUrl(); },700); }
    else { location.href=appUrl(); }
  }
  window.addEventListener('load', function(){
    try{
      var h=document.querySelector('.header'); if(!h || h.querySelector('.tz-back-btn')) return;
      var st=document.createElement('style');
      st.textContent='.header{position:relative}'+
        '.tz-back-btn{position:absolute;left:12px;top:50%;transform:translateY(-50%);border:1px solid #c9962b;background:#fffdf7;color:#1b5e20;border-radius:20px;padding:6px 14px;font-size:.8em;font-weight:bold;cursor:pointer;font-family:inherit;box-shadow:0 1px 4px rgba(0,0,0,.12);white-space:nowrap}'+
        '.tz-back-btn:active{background:#1b5e20;color:#fff}'+
        '@media (max-width:360px){.tz-back-btn{padding:5px 10px;font-size:.74em}}';
      document.head.appendChild(st);
      var b=document.createElement('button'); b.className='tz-back-btn'; b.type='button'; b.innerHTML='\u2190 \u0628\u0627\u0632\u06af\u0634\u062a'; b.title='بازگشت';
      b.addEventListener('click', goBack);
      h.appendChild(b);
      var h1=h.querySelector('h1'); if(h1){ h1.style.padding='0 96px'; }
    }catch(e){ console.warn('tz-back', e); }
  });
})();
