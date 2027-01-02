// ===== GIÁ ĐI GIAO THEO KG CẢ ĐƠN — hiện ngay trong màn chi tiết sản phẩm (2027) =====
// Giá giao /m² = giá nhận kho (trả trước) + % × giá lẻ; % theo tổng kg cả đơn:
//   < 200 kg +5% · 200–500 kg +4% · > 500 kg +3%   (TBKD 235)
// Tổng kg = kg của số lượng đang nhập + kg các mã gạch khác đã có trong đơn.
// Trả sau = giá nhận kho trả trước × 1,025 (làm tròn trăm) + cùng phụ phí.
(function(){
  function on(){ return typeof la2027==='function' && la2027(); }
  function r100(v){ return Math.round(v/100)*100; }
  function f(v){ return (Math.round(v)||0).toLocaleString('vi-VN')+'đ'; }
  var MUC=[{t:'Dưới 200 kg',p:0.05,max:200},{t:'200 – 500 kg',p:0.04,max:500},{t:'Trên 500 kg',p:0.03,max:1e12}];
  function mucCua(kg){ return kg<200?0:(kg<=500?1:2); }

  function kgDonKhac(ma){
    var s=0;
    try{ (window.donItems||[]).forEach(function(it){
      if(!it||it.ma===ma) return;
      var v=typeof tinhSoVien==='function'?tinhSoVien(it):null; if(v&&v.kg) s+=v.kg;
    }); }catch(e){}
    return s;
  }
  function kgDangNhap(p){
    var inp=document.getElementById('dp-qty-input'); if(!inp) return 0;
    var val=(typeof parseVN==='function'?parseVN(inp.value):parseFloat(inp.value))||0; if(val<=0) return 0;
    var qc=typeof getQuyCach==='function'?getQuyCach(p.kc,p.cat,p.ma):null; if(!qc||!qc.m2||!qc.kg) return 0;
    var m2=(window.dpUnit==='thung')?val*qc.m2:val;
    return m2*(qc.kg/qc.m2);
  }

  function ve(){
    var box=document.getElementById('gdp-box');
    var grid=document.querySelector('#dp-panel-gia .pr-grid');
    if(!grid) return;
    if(!box){ box=document.createElement('div'); box.id='gdp-box'; grid.parentNode.insertBefore(box, grid.nextSibling); }
    var p=(typeof DATA!=='undefined'&&window.curP_ma)?DATA.find(function(x){return x.ma===curP_ma;}):null;
    if(!on()||!p||!(p.le>0)||p.loai==='ngoi'||p.loai==='keo'||p.loai==='kinh'){ box.style.display='none'; return; }
    var gg=typeof GGF==='function'?GGF:function(x){return x;};
    var sale=(p._fromCT&&p.ns>0);
    var nk=gg(sale?p.ns:(p.nhan||0)); if(!(nk>0)){ box.style.display='none'; return; }
    var ts=r100(nk*1.025);
    var kgN=kgDangNhap(p), kgK=kgDonKhac(p.ma), kg=kgN+kgK, m=mucCua(kg);
    var h='<div class="gdp-h">GIÁ ĐI GIAO /m² THEO KHỐI LƯỢNG CẢ ĐƠN'+(sale?' · giá Sale':'')+'</div>';
    h+='<div class="gdp-kg">'+(kg>0?('Đơn đang tính: <b>'+Math.round(kg).toLocaleString('vi-VN')+' kg</b>'
        +(kgK>0?' <small>(mã này '+Math.round(kgN)+' kg + mã khác trong đơn '+Math.round(kgK)+' kg)</small>':'')):'Nhập số lượng bên dưới để app chọn đúng mức')+'</div>';
    MUC.forEach(function(o,i){
      var phu=r100(p.le*o.p), tt=nk+phu, sau=ts+phu, act=(kg>0&&i===m);
      h+='<div class="gdp-r'+(act?' on':'')+'"><span class="gdp-t">'+(act?'✔ ':'')+o.t+'<small>+'+Math.round(o.p*100)+'% giá lẻ</small></span>'
        +'<span class="gdp-g"><small>Trả trước</small><b>'+f(tt)+'</b></span>'
        +'<span class="gdp-g gdp-s"><small>Trả sau</small><b>'+f(sau)+'</b></span></div>';
    });
    if(kg>0&&m>0){ var thieu=Math.ceil(MUC[m-1].max-kg+ (m===2?0.001:0)); }
    if(kg>0&&m<2){ var can=Math.ceil((m===0?200:500.001)-kg); h+='<div class="gdp-goiy">💡 Thêm khoảng '+can.toLocaleString('vi-VN')+' kg nữa để xuống mức '+MUC[m+1].t.toLowerCase()+' (rẻ hơn '+f(r100(p.le*MUC[m].p)-r100(p.le*MUC[m+1].p))+'/m²)</div>'; }
    box.innerHTML=h; box.style.display='';
  }
  window.gdpVe=ve;

  var css=document.createElement('style');
  css.textContent='#gdp-box{margin:10px 0;border:1.5px solid #F3C6C8;border-radius:12px;padding:10px 12px;background:#FFF9F9}'
   +'.gdp-h{font-size:11.5px;font-weight:700;color:#C0232A;letter-spacing:.3px;margin-bottom:4px}'
   +'.gdp-kg{font-size:12.5px;color:#444;margin-bottom:6px}.gdp-kg small{color:#777}'
   +'.gdp-r{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;align-items:center;padding:7px 8px;border-radius:9px;margin-top:4px;background:#fff;border:1px solid #eee}'
   +'.gdp-r.on{border-color:#C0232A;background:#FFEDEE;box-shadow:0 0 0 1px #C0232A inset}'
   +'.gdp-t{font-size:13px;font-weight:600;color:#333}.gdp-t small{display:block;font-size:10.5px;font-weight:500;color:#888}'
   +'.gdp-g{text-align:right}.gdp-g small{display:block;font-size:10px;color:#888}.gdp-g b{font-size:15px;color:#C0232A;font-variant-numeric:tabular-nums}'
   +'.gdp-s b{font-size:12.5px;font-weight:600;color:#555}.gdp-r.on .gdp-g b{font-size:16px}.gdp-r.on .gdp-s b{font-size:13px}'
   +'#dp-panel-anh #dp-img-wrap{height:min(62vh,560px)!important;aspect-ratio:auto!important}#dp-panel-anh{padding-top:4px}'
   +'.gdp-goiy{margin-top:7px;font-size:12px;color:#8a5a00;background:#FFF6DD;border-radius:8px;padding:6px 8px}';
  document.head.appendChild(css);

  function boc(name){
    var cu=window[name]; if(typeof cu!=='function'||cu._gdp) return;
    var moi=function(){ var r=cu.apply(this,arguments); try{ ve(); }catch(e){ console.warn('gdp',e); } return r; };
    moi._gdp=1; window[name]=moi;
  }
  ['showDP','calcDpQty','stepDpQty','setDpUnit'].forEach(boc);
  document.addEventListener('input',function(e){ if(e.target&&e.target.id==='dp-qty-input') try{ ve(); }catch(x){} });
  document.addEventListener('click',function(e){ if(e.target&&e.target.closest&&e.target.closest('#dp')) setTimeout(function(){ try{ ve(); }catch(x){} },50); });
})();
