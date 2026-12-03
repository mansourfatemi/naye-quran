/* تذهیب — کارت پیانوی تعاملی را تاشو (پیشفرض بسته) میکند. فقط کارت ایستای صفحه؛ کارتهای ترکیبات دست نمیخورند. */
window.addEventListener('load', function(){
  try{
    var cards = document.querySelectorAll('.app > .card, #mainView > .card');
    var re = /شروع\s*می\u200c?شود|پیانوی تعاملی/;
    for(var i=0;i<cards.length;i++){
      var c = cards[i], h2 = c.querySelector(':scope > h2');
      if(!h2 || !re.test(h2.textContent) || c.classList.contains('tz-fold-card')) continue;
      c.classList.add('tz-fold-card','tz-closed');
      var body = document.createElement('div'); body.className = 'tz-fold-body';
      var kids = Array.prototype.slice.call(c.childNodes);
      for(var k=0;k<kids.length;k++){ if(kids[k]!==h2) body.appendChild(kids[k]); }
      c.appendChild(body);
      var hint = document.createElement('div'); hint.className = 'tz-fold-hint'; hint.textContent = 'پیانو — شنیدن درجه\u200cها و سیر مقام (برای باز کردن لمس کنید)';
      h2.insertAdjacentElement('afterend', hint);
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
