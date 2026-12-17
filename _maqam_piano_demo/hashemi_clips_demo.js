/* قطعات آموزشی استاد هاشمی در صفحههای آموزش تعاملی مقامات.
   داده: hashemi_clips_data.js (تولیدشده توسط fix_and_build.py از hashemi_maqam_clips.json).
   کارت پیش از عنوان «مقام X و ترکیبات آن» درج میشود؛ اگر نبود، بعد از کارت پیانو. */
(function(){
  var PAGE2MAQAM={ 'bayati':'بیات','rast':'رست','saba':'صبا','nahawand':'نهاوند','segah':'سه گاه','index':'حجاز','ajam':'عجم','kurd':'کرد' };
  function pageKey(){
    var p=(location.pathname||'').split('/').pop()||'index.html';
    return p.replace(/\.html?$/i,'').toLowerCase();
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function injectCSS(){
    if(document.getElementById('hcStyle')) return;
    var st=document.createElement('style'); st.id='hcStyle';
    st.textContent=
      '.hc-card{text-align:right}'+
      '.hc-card h2{display:flex;align-items:center;justify-content:center;gap:8px}'+
      '.hc-list{margin:12px 0 0;padding:0;list-style:none}'+
      '.hc-row{display:flex;align-items:center;gap:10px;padding:10px 6px;border-bottom:1px solid rgba(0,0,0,.07);cursor:pointer}'+
      '.hc-row:last-child{border-bottom:none}'+
      '.hc-row.playing{background:rgba(201,168,76,.12);border-radius:10px}'+
      '.hc-num{flex:none;width:30px;height:30px;border-radius:50%;background:#00897B;color:#fff;font-weight:bold;font-size:.85em;display:flex;align-items:center;justify-content:center}'+
      '.hc-txt{flex:1;min-width:0}'+
      '.hc-ar{font-family:"Amiri","Scheherazade New",serif;font-size:1.25em;line-height:1.9;color:#1a1a2e}'+
      '.hc-fa{font-size:.78em;color:#555;line-height:1.7;margin-top:2px}'+
      '.hc-mq{font-size:.76em;color:#8a6d1f;font-weight:bold;margin-top:2px}'+
      '.hc-play{flex:none;width:40px;height:40px;border-radius:50%;border:none;background:#c9a84c;color:#1a1a2e;font-size:1em;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}'+
      '.hc-play:active{transform:scale(.95)}'+
      '.hc-all{margin:10px auto 0;display:flex;justify-content:center;gap:8px}'+
      '.hc-all .btn{background:#00897B;color:#fff;height:40px;font-size:.85em}';
    document.head.appendChild(st);
  }
  function build(maqam, clips){
    injectCSS();
    var card=document.createElement('div'); card.className='card hc-card'; card.id='hashemiClipsCard';
    card.innerHTML='<h2>🎙️ قطعات آموزشی استاد هاشمی — مقام '+esc(maqam)+'</h2>'+
      '<div class="sub" style="text-align:center">'+clips.length+' قطعه — اجرای درجهها و سیر مقام با صدای استاد سید حمیدالله هاشمی</div>'+
      '<ul class="hc-list" id="hcList"></ul>'+
      '<div class="hc-all"><button class="btn" id="hcPlayAll">▶ پخش پیدرپی همهٔ قطعات</button></div>';
    var ul=card.querySelector('#hcList');
    var audio=new Audio(); var cur=-1; var seq=false;
    function setBtn(i,on){ var r=ul.children[i]; if(!r) return; r.classList.toggle('playing',on); r.querySelector('.hc-play').innerHTML=on?'&#9208;':'&#9654;'; }
    function stop(){ audio.pause(); if(cur>=0) setBtn(cur,false); cur=-1; seq=false; }
    function play(i){
      if(cur===i && !audio.paused){ audio.pause(); setBtn(i,false); seq=false; return; }
      if(cur>=0) setBtn(cur,false);
      cur=i; audio.src=clips[i].url; audio.play().catch(function(){}); setBtn(i,true);
    }
    audio.onended=function(){ var i=cur; setBtn(i,false); cur=-1; if(seq && i+1<clips.length){ play(i+1); } else { seq=false; } };
    clips.forEach(function(c,i){
      var v=(c.verses&&c.verses[0])||{ar:'',fa:''};
      var li=document.createElement('li'); li.className='hc-row';
      li.innerHTML='<div class="hc-num">'+(i+1)+'</div><div class="hc-txt"><div class="hc-ar">'+esc(v.ar)+'</div>'+
        (v.fa?'<div class="hc-fa">'+esc(v.fa)+'</div>':'')+
        '<div class="hc-mq">'+esc(c.name||'')+(c.duration?' · '+esc(c.duration):'')+'</div></div>'+
        '<button class="hc-play" title="پخش">&#9654;</button>';
      li.addEventListener('click',function(){ seq=false; play(i); });
      ul.appendChild(li);
    });
    card.querySelector('#hcPlayAll').addEventListener('click',function(){ if(seq){ stop(); this.textContent='▶ پخش پیدرپی همهٔ قطعات'; return; } seq=true; play(0); });
    window.addEventListener('pagehide',stop);
    return card;
  }
  window.addEventListener('load',function(){
    try{
      var data=window.HASHEMI_MAQAM_CLIPS||{}; var maqam=PAGE2MAQAM[pageKey()]; if(!maqam) return;
      var clips=data[maqam]||[]; if(!clips.length) return;
      if(document.getElementById('hashemiClipsCard')) return;
      var card=build(maqam,clips);
      var titles=document.querySelectorAll('.legend-title'), anchor=null;
      for(var i=0;i<titles.length;i++){ if(/ترکیبات آن/.test(titles[i].textContent)){ anchor=titles[i]; break; } }
      if(anchor){ anchor.parentNode.insertBefore(card,anchor); return; }
      var cards=document.querySelectorAll('.app > .card'), piano=null;
      for(var j=0;j<cards.length;j++){ var h2=cards[j].querySelector(':scope > h2'); if(h2 && /شروع\s*می\u200c?شود|پیانوی تعاملی/.test(h2.textContent)){ piano=cards[j]; break; } }
      if(piano){ piano.insertAdjacentElement('afterend',card); return; }
      var app=document.querySelector('.app')||document.body; app.appendChild(card);
    }catch(e){ console.warn('hashemi clips', e); }
  });
})();
