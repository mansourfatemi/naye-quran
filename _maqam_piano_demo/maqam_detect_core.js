/* maqam_detect_core.js — موتور تشخیص گام/جنس از روی زیروبمی صدا (فاز ۱ آزمایشی)
   ورودی: نمونههای PCM (Float32Array) + sampleRate  →  خروجی: رتبهبندی مقامها، استقرار، جنس اصل/فرع، هیستوگرام.
   روش: YIN (همان تیونر، با اصلاح اکتاو) → پاکسازی → هیستوگرام ۱ اکتاو (سِنت) → تطبیق با الگوی فواصل هر مقام (جدولهای اپ). */
(function(root){
  // ── جدول فواصل (نیمپرده از استقرار) — دقیقاً مطابق MAQAM_EXTRAS صفحات مقام ──
  // ── جدول فواصل (نیمپرده از استقرار) — مطابق صفحات مقام (MAQAM_EXTRAS + *_COMBOS). هر خانواده چند «فرم» دارد؛ فرم اول = اصلی ──
  var MAQAMS=[
    {key:'hijaz',   name:'حجاز',    forms:[
      {n:'حجاز (نزولی)',r:0,s:[0,1,4,5,7,8,10]},   {n:'حجاز (صعودی، فرع بیات)',r:1,s:[0,1,4,5,7,8.5,10]},
      {n:'حجازکار / شهناز',r:1,s:[0,1,4,5,7,8,11]},   {n:'حجازین',r:2,s:[0,1,4,5,6,9,10]},
      {n:'زنکران (فرع عجم)',r:2,s:[0,1,4,5,7,9,11]}]},
    {key:'bayati',  name:'بیات',    forms:[
      {n:'بیات (اصلی)',r:0,s:[0,1.5,3,5,7,8,10]}, {n:'حسینی (فرع راست)',r:1,s:[0,1.5,3,5,7,9,10.5]},
      {n:'بیات شوری (حجاز بر ۴)',r:1,s:[0,1.5,3,5,6,9,10]},{n:'نهفت (فرع عجم)',r:2,s:[0,1.5,3,5,7,9,11]}]},
    {key:'saba',    name:'صبا',     forms:[{n:'صبا',r:0,s:[0,1.5,3,4,7,8,10]}]},
    {key:'saba_zamzam',name:'صبا زمزم',forms:[{n:'صبا زمزم',r:0,s:[0,1,3,4,7,8,10]}]},
    {key:'nahawand',name:'نهاوند',  forms:[
      {n:'نهاوند (اصلی)',r:0,s:[0,2,3,5,7,8,10]},   {n:'نهاوند با حسّاس (حجاز بر ۵)',r:1,s:[0,2,3,5,7,8,11]},
      {n:'عشاق مصری (فرع بیات)',r:1,s:[0,2,3,5,7,8.5,10]},{n:'نهاوند مرصّع (حجاز بر ۴)',r:2,s:[0,2,3,5,6,9,10]}]},
    {key:'ajam',    name:'عجم',     forms:[
      {n:'عجم (اصلی)',r:0,s:[0,2,4,5,7,9,11]},   {n:'شوقآور (فرع حجاز)',r:1,s:[0,2,4,5,7,8,11]},
      {n:'جهارکاه (فرع راست)',r:2,s:[0,2,4,5,7,9,10.5]}]},
    {key:'segah',   name:'سهگاه',  forms:[
      {n:'سهگاه (اصلی)',r:0,s:[0,1.5,3.5,5.5,7,8.5,10.5]}, {n:'سهگاه (فرم ۲)',r:1,s:[0,1.5,3.5,5.5,6.5,8.5,10.5]},
      {n:'هزام',r:1,s:[0,1.5,3.5,4.5,7.5,8.5,10.5]},{n:'بستهنگار',r:2,s:[0,1.5,3.5,5,6.5,7.5,10.5]},
      {n:'مستعار',r:2,s:[0,2.5,3.5,5.5,6.5,8.5,10.5]},{n:'عراق',r:2,s:[0,1.5,3.5,5,6.5,8.5,10.5]}]},
    {key:'rast',    name:'رست',     forms:[
      {n:'رست (اصلی)',r:0,s:[0,2,3.5,5,7,9,10.5]},{n:'رست (نزولی، فرع نهاوند)',r:1,s:[0,2,3.5,5,7,9,10]},
      {n:'سوزناک (فرع حجاز)',r:1,s:[0,2,3.5,5,7,8,11]},  {n:'ماهور (فرع عجم)',r:2,s:[0,2,3.5,5,7,9,11]},
      {n:'نیروز / یکاه (فرع بیات)',r:2,s:[0,2,3.5,5,7,8.5,10]}]},
    {key:'kurd',    name:'کرد',     forms:[{n:'کرد (اصلی)',r:0,s:[0,1,3,5,7,8,10]},{n:'کرد (فرع حجاز)',r:2,s:[0,1,3,5,7,8,11]}]},
    {key:'nikriz',  name:'نکریز',   forms:[{n:'نکریز (اصلی)',r:0,s:[0,2,3,6,7,9,10]},{n:'نوی اثر (فرع حجازکار)',r:2,s:[0,2,3,6,7,8,11]}]}
  ];
  MAQAMS.forEach(function(M){ M.scales=M.forms.map(function(f){return f.s;}); });
  var AJNAS=[
    {key:'bayati',  name:'جنس بیات',   semis:[0,1.5,3,5]},
    {key:'rast',    name:'جنس رست',    semis:[0,2,3.5,5]},
    {key:'nahawand',name:'جنس نهاوند', semis:[0,2,3,5]},
    {key:'kurd',    name:'جنس کرد',    semis:[0,1,3,5]},
    {key:'hijaz',   name:'جنس حجاز',   semis:[0,1,4,5]},
    {key:'ajam',    name:'جنس عجم',    semis:[0,2,4,5]},
    {key:'saba',    name:'جنس صبا',    semis:[0,1.5,3,4]},
    {key:'zamzam',  name:'جنس زمزم',   semis:[0,1,3,4]},
    {key:'segah',   name:'ثلاثی سهگاه',semis:[0,1.5,3.5]},
    {key:'mustaar', name:'جنس مستعار', semis:[0,2.5,3.5]},
    {key:'nikriz',  name:'جنس نکریز',  semis:[0,2,3,6,7]},
    {key:'athar_kurd',name:'جنس اثر کرد',semis:[0,1,3,6,7]}
  ];
  var NOTE_FA=['دو','دو دیز','ر','میبمل','می','فا','فا دیز','سل','لابمل','لا','سیبمل','سی'];

  // ── YIN (پورت تیونر) ──
  function yin(buf,sr,rmsTh){
    var rms=0,i; for(i=0;i<buf.length;i++) rms+=buf[i]*buf[i]; if(Math.sqrt(rms/buf.length)<(rmsTh||0.008)) return -1;
    var half=buf.length>>>1, tauMin=Math.max(2,Math.floor(sr/700)), tauMax=Math.min(half-1,Math.floor(sr/80));
    var d=new Float32Array(tauMax+1), tau;
    for(tau=1;tau<=tauMax;tau++){ var s=0; for(i=0;i<half;i++){ var v=buf[i]-buf[i+tau]; s+=v*v; } d[tau]=s; }
    var cm=new Float32Array(tauMax+1); cm[0]=1; var run=0;
    for(tau=1;tau<=tauMax;tau++){ run+=d[tau]; cm[tau]=run>0?(d[tau]*tau)/run:1; }
    var best=-1;
    for(var th=0.10;th<=0.25&&best===-1;th+=0.025){ for(tau=tauMin;tau<tauMax-1;tau++){ if(cm[tau]<th){ while(tau+1<tauMax&&cm[tau+1]<cm[tau]) tau++; best=tau; break; } } }
    if(best===-1){ var mv=Infinity; for(tau=tauMin;tau<tauMax;tau++){ if(cm[tau]<mv){ mv=cm[tau]; best=tau; } } if(mv>0.4) return -1; }
    // اصلاح اکتاو: اگر در 2τ هم افت مشابهی هست، بنیادی واقعی پایینتر است
    var dt=best*2; if(dt<tauMax){ var lo=Math.max(tauMin,Math.floor(dt*0.95)), hi=Math.min(tauMax-1,Math.ceil(dt*1.05)), m2=Infinity, t2=-1;
      for(tau=lo;tau<=hi;tau++){ if(cm[tau]<m2){ m2=cm[tau]; t2=tau; } } if(t2>0&&m2<cm[best]+0.10) best=t2; }
    // درونیابی سهموی
    var x0=cm[best-1]||cm[best], x1=cm[best], x2=cm[best+1]||cm[best], den=(x0-2*x1+x2), bt=den!==0?best+(x0-x2)/(2*den):best;
    return sr/bt;
  }

  // ── استخراج مسیر زیروبمی از PCM (با نرخ ۱۶ک) ──
  function track(pcm,sr,opt){
    opt=opt||{}; var target=16000, data=pcm;
    if(sr>target+1){ var r=sr/target, n=Math.floor(pcm.length/r), out=new Float32Array(n); for(var i=0;i<n;i++){ var a=Math.floor(i*r), b=Math.min(pcm.length,Math.floor((i+1)*r)), s=0; for(var j=a;j<b;j++) s+=pcm[j]; out[i]=s/(b-a||1); } data=out; sr=target; }
    var win=opt.win||1024, hop=opt.hop||256, f0=[], t=[];
    for(var p=0;p+win<=data.length;p+=hop){ f0.push(yin(data.subarray(p,p+win),sr,opt.rmsTh)); t.push(p/sr); }
    return {f0:f0,t:t,hop:hop/sr};
  }

  // ── پاکسازی: فیلتر میانه + حذف قطعات کوتاه ──
  function clean(f0,hopSec,minDurSec){
    minDurSec=minDurSec||0.06; var n=f0.length, c=new Array(n), i;
    for(i=0;i<n;i++) c[i]=f0[i]>0?1200*Math.log2(f0[i]/55):NaN;
    var med=new Array(n);
    for(i=0;i<n;i++){ var w=[]; for(var k=-2;k<=2;k++){ var v=c[i+k]; if(typeof v==='number'&&v===v) w.push(v); } if(w.length<3){ med[i]=NaN; continue; } w.sort(function(a,b){return a-b;}); med[i]=w[w.length>>1]; }
    // قطعات پیوسته (پرش > ۱۲۰ سِنت = قطعه جدید)؛ قطعات کوتاهتر از minDur حذف
    var out=new Array(n).fill(NaN), st=0, minN=Math.max(2,Math.round(minDurSec/hopSec));
    for(i=1;i<=n;i++){ var brk=(i===n)||!(typeof med[i]==='number'&&med[i]===med[i])||!(typeof med[i-1]==='number'&&med[i-1]===med[i-1])||Math.abs(med[i]-med[i-1])>120;
      if(brk){ if(typeof med[st]==='number'&&med[st]===med[st]&&i-st>=minN) for(var q=st;q<i;q++) out[q]=med[q]; st=i; } }
    // اصلاح پرش اکتاو: قطعاتی که ~۱۲۰۰ سِنت دورتر از میانهٔ کل هستند، به داخل محدوده برگردانده میشوند
    var vals=out.filter(function(v){return typeof v==='number'&&isFinite(v);}); if(vals.length>20){ var sv=vals.slice().sort(function(a,b){return a-b;}), gm=sv[sv.length>>1];
      for(i=0;i<n;i++){ var v=out[i]; if(typeof v==='number'&&isFinite(v)){ if(v-gm>850) out[i]=v-1200; else if(gm-v>850) out[i]=v+1200; } } }
    return out;
  }

  // ── هیستوگرام ۱ اکتاو با کرنل گاوسی ──
  var BIN=5, NB=1200/BIN;
  function histogram(cents,sigma){
    sigma=sigma||12; var h=new Float64Array(NB), tot=0, R=Math.ceil(3*sigma/BIN);
    for(var i=0;i<cents.length;i++){ var v=cents[i]; if(!(typeof v==='number'&&isFinite(v))) continue; var f=((v%1200)+1200)%1200, b0=Math.round(f/BIN);
      for(var k=-R;k<=R;k++){ var b=((b0+k)%NB+NB)%NB, dc=(b0+k)*BIN-f, w=Math.exp(-dc*dc/(2*sigma*sigma)); h[b]+=w; tot+=w; } }
    if(tot>0) for(var j=0;j<NB;j++) h[j]/=tot;
    return h;
  }
  function peaks(h,minMass){ var out=[]; for(var i=0;i<NB;i++){ var p=h[(i-1+NB)%NB], n=h[(i+1)%NB]; if(h[i]>=p&&h[i]>n&&h[i]>minMass){ // مرکز ثقل محلی ±۴ بین
        var m=0,s=0; for(var k=-4;k<=4;k++){ var b=((i+k)%NB+NB)%NB; m+=h[b]; s+=h[b]*(i+k); } out.push({cents:((s/m)*BIN%1200+1200)%1200,mass:m}); } }
    return out.sort(function(a,b){return b.mass-a.mass;});
  }
  function circDist(a,b){ var d=Math.abs(((a-b)%1200+1200)%1200); return Math.min(d,1200-d); }

  // پوشش: چه کسری از جرم هیستوگرام روی درجات الگو مینشیند (کرنل σ=28 سِنت) — منهای جریمهٔ درجات اضافی
  function coverage(h,degCents,sigma){
    sigma=sigma||28; var s=0; for(var i=0;i<NB;i++){ if(h[i]<1e-6) continue; var c=i*BIN, best=0;
      for(var k=0;k<degCents.length;k++){ var d=circDist(c,degCents[k]), w=Math.exp(-d*d/(2*sigma*sigma)); if(w>best) best=w; } s+=h[i]*best; }
    return s;
  }
  // درجاتِ الگو که واقعاً خوانده شدهاند (برای گزارش)
  function sungDegrees(h,degCents){ return degCents.map(function(dc){ var m=0; for(var i=0;i<NB;i++){ if(circDist(i*BIN,dc)<=45) m+=h[i]; } return m; }); }

  function analyze(pcm,sr,opt){ opt=opt||{}; return analyzeTrack(track(pcm,sr,opt),opt); }
  // پایانهای عبارت (قبل از هر سکوت/نفس ≥ ۰٫۳ ثانیه): در تلاوت معمولاً روی قرار یا غمّاز مینشینند
  function cadences(cents,hopSec){ var out=[], n=cents.length, gap=Math.round(0.3/hopSec), run=0, lastV=-1, segLen=0;
    for(var i=0;i<=n;i++){ var v=i<n?cents[i]:NaN, ok=(typeof v==='number'&&isFinite(v));
      if(ok){ if(run>=gap&&lastV>=0&&segLen>=gap){ out.push({c:lastV,w:segLen}); } run=0; lastV=v; segLen++; } else { run++; if(i===n&&lastV>=0&&segLen>=gap) out.push({c:lastV,w:segLen}); if(run===gap) segLen=0; } }
    // نُت پایانی هر قطعه = میانهٔ ۸ فریم آخر آن قطعه — سادهسازی: همان آخرین مقدار معتبر
    return out; }
  function analyzeTrack(tr,opt){
    opt=opt||{}; var SIG=opt.sigma||36, cents=clean(tr.f0,tr.hop,opt.minDur), voiced=cents.filter(function(v){return typeof v==='number'&&isFinite(v);});
    if(voiced.length<10) return {ok:false,reason:'صدای کافی تشخیص داده نشد',voicedSec:voiced.length*tr.hop};
    var h=histogram(voiced), pk=peaks(h,0.02);
    // کاندیداهای استقرار: نُت پایانی (۴۰۰ms آخر) + قلهها
    var fold=function(x){return ((x%1200)+1200)%1200;}, medOf=function(arr){ var a=arr.slice().sort(function(x,y){return x-y;}); return a[a.length>>1]; };
    var nT=Math.max(3,Math.round(0.4/tr.hop)), finalC=fold(medOf(voiced.slice(-nT))), firstC=fold(medOf(voiced.slice(0,nT)));
    var maxMass=pk.length?pk[0].mass:1, cands=pk.slice(0,7).map(function(p){return {c:p.cents,mass:p.mass};});
    [finalC,firstC].forEach(function(x){ if(!cands.some(function(cd){return circDist(cd.c,x)<40;})) cands.push({c:x,mass:0}); });
    var cad=cadences(cents,tr.hop), cadTot=cad.reduce(function(a,x){return a+x.w;},0)||1;
    // پایینترین نُت پرکاربرد (بدون تاخوردگی اکتاو): در تلاوتِ «قرار» معمولاً همان استقرار است
    var uh={}, uTot=voiced.length; voiced.forEach(function(v){ var b=Math.round(v/25); uh[b]=(uh[b]||0)+1; });
    var lowC=null, keys=Object.keys(uh).map(Number).sort(function(a,b){return a-b;}); for(var ki=0;ki<keys.length;ki++){ var mass=0; for(var kk=-2;kk<=2;kk++) mass+=(uh[keys[ki]+kk]||0); if(mass/uTot>=0.06){ lowC=fold(keys[ki]*25); break; } }
    cands.forEach(function(cd){ cd.fin=circDist(cd.c,finalC)<40; cd.first=circDist(cd.c,firstC)<40; cd.cad=cad.reduce(function(a,x){return a+(circDist(x.c,cd.c)<40?x.w:0);},0)/cadTot;
      cd.low=(lowC!=null&&circDist(cd.c,lowC)<50); cd.ev=(opt.wLow!=null?opt.wLow:0.6)*(cd.low?1:0)+(opt.wFinal!=null?opt.wFinal:0.2)*(cd.fin?1:0)+(opt.wFirst!=null?opt.wFirst:0.1)*(cd.first?1:0)+(opt.wMass!=null?opt.wMass:0.2)*(cd.mass/maxMass)+(opt.wCad!=null?opt.wCad:0.5)*cd.cad; });
    var TONIC_W=(opt.tonicWeight!=null?opt.tonicWeight:0.15);
    var results=[];
    MAQAMS.forEach(function(M){ var best=null;
      M.scales.forEach(function(sc,si){ var degs=sc.map(function(x){return x*100;});
        cands.forEach(function(cd){ var dc=degs.map(function(x){return (x+cd.c)%1200;}); var sc_=coverage(h,dc,SIG)+TONIC_W*cd.ev;
          sc_-= (M.forms[si].r||0)*(opt.formPen!=null?opt.formPen:0.01); // فرمهای فرعی/نادر: جریمهٔ کوچک تا فرم اصلی در تساوی برنده شود
          if(!best||sc_>best.score) best={score:sc_,tonic:cd.c,variant:si,formName:M.forms[si].n,degCents:dc,fromFinal:cd.fin}; }); });
      best.key=M.key; best.name=M.name; best.sung=sungDegrees(h,best.degCents); results.push(best); });
    results.sort(function(a,b){return b.score-a.score;});
    var top=results[0], conf=results.length>1?Math.max(0,Math.min(1,(top.score-results[1].score)/0.12)):1;
    // اجناس: ریشه = استقرار (اصل) و ریشه = درجات ۳/۴/۵ (فرع)؛ فقط جرمِ محدودهٔ همان جنس
    function jinsAt(rootC,ev){ var out=[]; AJNAS.forEach(function(J){ var dc=J.semis.map(function(x){return (x*100+rootC)%1200;}), span=J.semis[J.semis.length-1]*100;
        var hm=new Float64Array(NB), tot=0; for(var i=0;i<NB;i++){ var rel=((i*BIN-rootC)%1200+1200)%1200; if(rel<=span+45||rel>=1155){ hm[i]=h[i]; tot+=h[i]; } }
        if(tot<0.12) return; for(var j=0;j<NB;j++) hm[j]/=tot; var cov=coverage(hm,dc,Math.max(20,SIG-2));
        var sd=sungDegrees(hm,dc), present=sd.filter(function(m){return m>=0.05;}).length, compl=present/dc.length; // درجات خواندهنشدهٔ الگو جریمه میشوند
        out.push({key:J.key,name:J.name,cov:+cov.toFixed(3),compl:+compl.toFixed(2),score:cov*(0.55+0.45*compl)*Math.sqrt(Math.min(1,tot/0.45))+TONIC_W*(ev||0),mass:+tot.toFixed(3),root:rootC,sung:sd.map(function(x){return +x.toFixed(2);})}); });
      return out; }
    // جنس اصل: بهترین ریشه میان کاندیداها (ریشهٔ جنس = قرار)؛ جنس فرع: ریشه روی درجهٔ ۴/۵/۳ نسبت به قرارِ جنس اصل
    var lowerAll=[]; cands.forEach(function(cd){ lowerAll=lowerAll.concat(jinsAt(cd.c,cd.ev)); }); lowerAll.sort(function(a,b){return b.score-a.score;});
    var lower=[], seenJ={}; lowerAll.forEach(function(x){ if(!seenJ[x.key]){ seenJ[x.key]=1; lower.push(x); } });
    var jRoot=lower.length?lower[0].root:top.tonic, upper=[], upperRoots=[[500,'۴'],[700,'۵'],[300,'۳']];
    upperRoots.forEach(function(ur){ var r=jinsAt((jRoot+ur[0])%1200,0); r.forEach(function(x){ x.rootDeg=ur[1]; }); upper=upper.concat(r); });
    upper.sort(function(a,b){return b.score-a.score;});
    var tonicHz=55*Math.pow(2,top.tonic/1200), nn=Math.round(top.tonic/100), q=top.tonic-nn*100, name=NOTE_FA[((nn%12)+12)%12]+(Math.abs(q)>=35?(q>0?' (ربعپرده بالاتر)':' (ربعپرده پایینتر)'):'');
    return {ok:true,voicedSec:+(voiced.length*tr.hop).toFixed(1),hist:Array.from(h),bin:BIN,peaks:pk.slice(0,10),tonicCents:top.tonic,tonicName:name,tonicHz:tonicHz,
      ranking:results.map(function(r){return {key:r.key,name:r.name,form:r.formName,score:+r.score.toFixed(3),variant:r.variant,sung:r.sung.map(function(x){return +x.toFixed(2);}),tonic:r.tonic};}),
      confidence:+conf.toFixed(2),lowerJins:lower.slice(0,3),upperJins:upper.slice(0,3),finalCents:finalC,firstCents:firstC,f0:tr.f0,hop:tr.hop,cents:cents};
  }
  var api={MAQAMS:MAQAMS,AJNAS:AJNAS,yin:yin,track:track,analyzeTrack:analyzeTrack,cadences:cadences,clean:clean,histogram:histogram,peaks:peaks,coverage:coverage,analyze:analyze,BIN:BIN};
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.MaqamDetect=api;
})(typeof window!=='undefined'?window:this);
