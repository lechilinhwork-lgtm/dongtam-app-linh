// ===== ẢNH CÔNG TY (bản công ty phát hành, đã có sẵn mã + thông tin) =====
// Gửi NGUYÊN BẢN: không đóng dải giá, không thêm chữ. Tách hẳn khỏi giỏ ảnh thường:
// khung chọn riêng, không đụng gioAnh / _ghepNhanLenAnh. Chỉ nhân viên thấy (ảnh có logo công ty).
// Danh sách ảnh: anhcongty.json, tạo bằng cong-cu/cap-nhat-anh-cong-ty.cjs.
(function(){
  var MAP=null, DOT=10, BYTES=20*1000*1000;
  function duoc(){ try{ var s=checkSession(); return !!(s && s.role!=='khachhang'); }catch(e){ return false; } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function khoa(s){ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'D').toUpperCase().replace(/-H\+?$/,'').replace(/[^A-Z0-9]/g,''); }
  function idCua(ma){
    if(!MAP||!ma) return '';
    var k=MAP[khoa(ma)]; if(k) return k;
    var n=(typeof NGOI!=='undefined'?NGOI:[]).find(function(x){ return x&&x.ma===ma; });   // ngói: mã SAP -> tra theo tên
    return n?(MAP[khoa(n.ten)]||''):'';
  }
  function tenCua(ma){ var n=(typeof NGOI!=='undefined'?NGOI:[]).find(function(x){ return x&&x.ma===ma; }); return (n&&n.ten)||ma; }
  function src(id,c){ return 'https://lh3.googleusercontent.com/d/'+id+(c||''); }

  var css=document.createElement('style');
  css.textContent='#act-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9990;display:flex;align-items:flex-end;justify-content:center}'
   +'#act-box{background:var(--bg1);border-radius:16px 16px 0 0;width:100%;max-width:520px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;font-family:var(--f)}'
   +'@media(min-width:768px){#act-ov{align-items:center}#act-box{border-radius:16px}}'
   +'#act-dau{display:flex;align-items:center;justify-content:space-between;padding:12px 16px 4px;font-size:15px;font-weight:700;color:var(--t1)}'
   +'#act-dau button{border:0;background:none;font-size:26px;min-width:44px;min-height:44px;margin-right:-10px;cursor:pointer;color:var(--t2)}'
   +'#act-ghi{font-size:12px;color:var(--t2);padding:0 16px 10px;border-bottom:1px solid var(--bd);line-height:1.45}'
   +'#act-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;padding:12px;overflow-y:auto;flex:1}'
   +'#act-luoi.mot{grid-template-columns:1fr}'
   +'.act-o{position:relative;padding:0;border:2.5px solid var(--bd);border-radius:10px;overflow:hidden;background:#e7e7e7;cursor:pointer;aspect-ratio:1;display:block}'
   +'.act-o.on{border-color:var(--red)}.act-o img{width:100%;height:100%;object-fit:contain;display:block}'
   +'.act-o i{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.85);border:1px solid #bbb;font-style:normal;font-size:14px;line-height:22px;text-align:center;color:#fff}'
   +'.act-o.on i{background:var(--red);border-color:var(--red)}.act-o.gui{opacity:.45}'
   +'#act-chan{padding:10px 16px 18px;border-top:1px solid var(--bd)}'
   +'#act-gui{width:100%;min-height:48px;border:0;border-radius:10px;background:var(--red);color:#fff;font-size:15px;font-weight:700;cursor:pointer;font-family:var(--f)}'
   +'#act-gui:disabled{background:#999}'
   +'.act-nut{border:1.5px solid var(--red)!important;background:transparent!important;color:var(--red)!important}';
  document.head.appendChild(css);

  function mo(mas){
    if(!duoc()) return;
    var co=[], thieu=[];
    mas.forEach(function(m){ var id=idCua(m); id?co.push({ma:m,ten:tenCua(m),id:id,on:true,gui:false}):thieu.push(tenCua(m)); });
    if(!co.length){ showToast('Chưa có ảnh công ty cho '+(mas.length>1?'các mẫu này':'mẫu này')); return; }
    var pc=laMayTinhBan(), share=!pc&&navigator.share&&navigator.canShare, cache={}, san=null, vong=0, dot=DOT;
    var ov=document.createElement('div'); ov.id='act-ov';
    ov.innerHTML='<div id="act-box" role="dialog" aria-modal="true" aria-label="Ảnh công ty"><div id="act-dau"><span>🏢 Ảnh công ty</span><button type="button" aria-label="Đóng">×</button></div>'
      +'<div id="act-ghi">Gửi nguyên bản, không thêm giá hay chữ.'+(thieu.length?'<br>⚠️ Chưa có ảnh công ty: <b>'+esc(thieu.join(', '))+'</b>':'')+'</div>'
      +'<div id="act-luoi"'+(co.length===1?' class="mot"':'')+'>'+co.map(function(x,i){ return '<button type="button" class="act-o on" data-i="'+i+'" aria-label="'+esc(x.ten)+'"><img loading="lazy" src="'+src(x.id,'=s600')+'" alt="'+esc(x.ten)+'">'+(co.length>1?'<i>✓</i>':'')+'</button>'; }).join('')+'</div>'
      +'<div id="act-chan"><button type="button" id="act-gui"></button></div></div>';
    document.body.appendChild(ov);
    var nut=ov.querySelector('#act-gui');
    function dong(){ vong++; cache={}; san=null; ov.remove(); }
    ov.querySelector('#act-dau button').onclick=dong;
    ov.addEventListener('click',function(e){ if(e.target===ov) dong(); });
    function conLai(){ return co.filter(function(x){ return x.on&&!x.gui; }); }
    function ve(){
      ov.querySelectorAll('.act-o').forEach(function(o){ var x=co[+o.dataset.i]; o.classList.toggle('on',x.on); o.classList.toggle('gui',x.gui); });
      var cl=conLai(), n=cl.length; san=null;
      if(!n){ nut.disabled=true; nut.textContent='Chưa chọn ảnh nào'; return; }
      if(!share){ nut.disabled=false; nut.textContent=pc?'📋 Copy '+n+' ảnh để dán vào Zalo':'Mở '+n+' ảnh'; return; }
      var lo=cl.slice(0,dot), xong=lo.filter(function(x){ return cache[x.id]&&cache[x.id].st; });
      if(xong.length<lo.length){ nut.disabled=true; nut.textContent='⏳ Đang chuẩn bị '+xong.length+'/'+lo.length+'…'; return; }
      var f=[],it=[],b=0,loi=[];
      lo.some(function(x){ var c=cache[x.id]; if(c.st==='loi'){ loi.push(x.ten); return false; } if(f.length&&b+c.file.size>BYTES) return true; f.push(c.file); it.push(x); b+=c.file.size; return false; });
      nut.disabled=false;
      if(!f.length){ nut.textContent='⚠️ Không tải được ảnh — bấm để thử lại'; return; }
      san={files:f,items:it,loi:loi};
      nut.textContent='📤 Gửi '+f.length+' ảnh qua Zalo'+(n>f.length?' (còn '+(n-f.length)+' ảnh đợt sau)':'');
    }
    function tai(){
      if(!share){ ve(); return; }
      var v=++vong, hang=conLai().slice(0,dot).filter(function(x){ return !(cache[x.id]&&cache[x.id].st==='xong'); });
      hang.forEach(function(x){ delete cache[x.id]; }); ve();
      function chay(){
        var x=hang.shift(); if(!x||v!==vong) return;
        _taiAnhCoThuLai(src(x.id), gaCL().s).then(function(b){
          cache[x.id]={st:'xong',file:new File([b],x.ten.replace(/[\\\/:*?"<>|]/g,'')+(b.type==='image/png'?'.png':'.jpg'),{type:b.type||'image/jpeg'})};
        }).catch(function(){ cache[x.id]={st:'loi'}; }).then(function(){ if(v===vong){ ve(); chay(); } });
      }
      chay(); chay(); chay();
    }
    ov.querySelector('#act-luoi').onclick=function(e){
      var o=e.target.closest('.act-o'); if(!o||co.length===1) return;
      var x=co[+o.dataset.i]; if(x.gui){ x.gui=false; x.on=true; } else x.on=!x.on;
      tai();
    };
    nut.onclick=function(){
      var cl=conLai(); if(!cl.length) return;
      if(pc){ dong(); moCopyPasteZalo(cl.map(function(x){ return {ma:null,ten:x.ten+' (ảnh công ty)',url:src(x.id)}; }), false); ghi(cl.length,cl); return; }   // ma:null -> không đóng dải thông tin
      if(!share){ cl.forEach(function(x){ window.open(src(x.id,'=s0'),'_blank'); }); return; }
      if(!san){ tai(); return; }
      var s=san;
      function giam(){
        if(s.files.length<=1){ showToast('⚠️ Ảnh quá nặng, máy không mở được bảng chia sẻ'); return; }
        dot=Math.floor(s.files.length/2); showToast('Ảnh nặng, tự giảm còn '+dot+' ảnh mỗi đợt'); tai();
      }
      if(!navigator.canShare({files:s.files})){ giam(); return; }
      navigator.share({files:s.files}).then(function(){
        s.items.forEach(function(x){ x.gui=true; delete cache[x.id]; }); ghi(s.files.length,s.items);
        showToast('✅ Đã chuyển '+s.files.length+' ảnh công ty sang Zalo'+(s.loi.length?' — không tải được: '+s.loi.join(', '):''));
        if(conLai().length) tai(); else dong();
      }).catch(function(err){ if(err&&err.name==='AbortError') return; giam(); });
    };
    tai();
  }
  function ghi(n,ds){ try{ window.nk&&nk('Gửi ảnh công ty', ds.length===1?ds[0].ma:'', n+' ảnh'); }catch(e){} }
  window.anhCtyMo=mo;

  // ---- Nút trong giỏ ảnh + trong chi tiết gạch / ngói ----
  function nutMoi(id, sau, kieu, f){
    var b=document.getElementById(id);
    if(!b){ if(!sau) return null; b=document.createElement('button'); b.type='button'; b.id=id; b.style.cssText=kieu; b.classList.add('act-nut'); b.onclick=f; sau.parentNode.insertBefore(b,sau.nextSibling); }
    return b;
  }
  function boc(ten,f){ var g=window[ten]; if(typeof g!=='function') return; window[ten]=function(){ var r=g.apply(this,arguments); try{ f.apply(this,arguments); }catch(e){} return r; }; }
  var K='width:100%;min-height:42px;margin-top:8px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;font-family:var(--f)';
  function capGio(){
    var b=nutMoi('act-gio', (document.getElementById('gioanh-btn-gui')||{}).parentNode, K.replace('width:100%','width:calc(100% - 32px)').replace('margin-top:8px','margin:-8px 16px 16px;flex-shrink:0'), function(){ var m=gioAnh.map(function(x){return x.ma;}); dongGioAnhSheet(); mo(m); });
    if(!b) return;
    var n=duoc()?gioAnh.filter(function(x){ return idCua(x.ma); }).length:0;
    b.style.display=n?'':'none'; b.textContent='🏢 Gửi ảnh công ty, không in giá ('+n+'/'+gioAnh.length+' mẫu)';
  }
  function capDP(ma){
    var b=nutMoi('act-dp', document.querySelector('#dp-footer .dp-footer-btns'), K, function(){ mo([curP_ma]); });
    if(b) b.style.display=(duoc()&&idCua(ma))?'':'none', b.textContent='🏢 Gửi ảnh công ty';
  }
  function capNgoi(ma){
    var a=document.querySelector('button[onclick^="themNgoiVaoDon"]');
    var b=nutMoi('act-ngoi', a&&a.parentNode, K, function(){ mo([curNgoiMa]); });
    if(b) b.style.display=(duoc()&&idCua(ma))?'':'none', b.textContent='🏢 Gửi ảnh công ty';
  }
  boc('renderGioAnhSheet',capGio); boc('showDP',capDP); boc('showNgoi',capNgoi);
  fetch('anhcongty.json',{cache:'no-cache'}).then(function(r){ return r.json(); }).then(function(j){
    MAP=j;
    try{ if(typeof curP_ma!=='undefined'&&curP_ma) capDP(curP_ma); capGio(); }catch(e){}
  }).catch(function(){});
})();
