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
