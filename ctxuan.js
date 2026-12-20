// ===== CT BÁN HÀNG "NHÀ ĐẸP ĐÓN XUÂN 2027" (TB 219/2026) - 15/12/2026 → 30/01/2027 =====
// Đại lý C2, 28 mã gạch 60x60. Giảm thêm trên giá bán lẻ: Dotalia -5% nhận NM / -3% nhận kho DC,
// Miền Trung -10%. Đơn tối thiểu 100 thùng mã CT (cộng chung 2 nhà máy, không gộp nhiều đơn).
// Được áp dụng đồng thời CTKM khác. Không áp dụng trả/đổi hàng, điều chuyển kho DC.
// Giá NET lấy từ máy chủ (tab "CT Xuân 2027") - chỉ người đăng nhập mới có, khách lẻ không thấy gì.
(function(){
  var HET=new Date('2027-01-31T00:00:00+07:00'), TOI_THIEU=100, CT={}, coDL=false;
  var URL_GAS='https://script.google.com/macros/s/AKfycbyrO8symCYOkWsGG0nRWPF7gpndC3mzEVUk15UvWrA0O81ZUumW-kX_gEOZhtCJ34bMVQ/exec';
  function conHan(){ return new Date()<HET; }
  function f(n){ return Math.round(n||0).toLocaleString('vi-VN')+'đ'; }
  function pc(x){ return Math.round(x*100)+'%'; }
  function laDL(){ var s=checkSession(); return !!(s&&s.token&&['admin','nv','khachhang'].indexOf(s.role)>=0); }
  function ct(ma){ return (coDL&&conHan()&&CT[ma])||null; }
  window.ctxLay=ct;
  function nhan(x){ return x.pNM===x.pDC?'−'+pc(x.pNM):'−'+pc(x.pNM)+' NM / −'+pc(x.pDC)+' DC'; }

  var css=document.createElement('style');
  css.textContent='.ctx-badge{display:inline-block;background:#C62828;color:#fff;font-size:10px;font-weight:800;padding:2px 7px;border-radius:4px;margin:4px 0 0;white-space:nowrap}'
    +'.ctx-box{margin:10px 0;border:1.5px solid #E53935;border-radius:12px;background:#FFF5F5;padding:10px 12px;font-family:var(--f)}'
    +'.ctx-box h4{margin:0 0 6px;font-size:13px;color:#B71C1C}.ctx-row{display:flex;gap:8px}.ctx-row>div{flex:1;background:#fff;border-radius:8px;padding:7px 9px}'
    +'.ctx-row small{display:block;font-size:11px;color:#777}.ctx-row b{font-size:16px;color:#C62828}.ctx-note{font-size:11.5px;color:#555;margin-top:6px;line-height:1.45}'
    +'#ctx-chip{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:8px 14px;border-radius:20px;border:1.5px solid #C62828;background:#fff;color:#C62828;font-weight:800;font-size:13px;cursor:pointer;font-family:var(--f);min-height:40px}'
    +'#ctx-chip.on{background:#C62828;color:#fff}';
  document.head.appendChild(css);

  // 1. Nhãn trên thẻ + nút lọc "CT Xuân 2027"
  function veThe(){
    var pl=document.getElementById('plist'); if(!pl) return;
    var chip=document.getElementById('ctx-chip');
    if(!coDL||!conHan()){ if(chip) chip.remove(); return; }
    if(!chip){
      chip=document.createElement('button'); chip.type='button'; chip.id='ctx-chip';
      chip.onclick=function(){ curLocCT.xuan=!curLocCT.xuan; curPage=0; render(); };
      pl.parentNode.insertBefore(chip,pl);
    }
    chip.classList.toggle('on',!!curLocCT.xuan);
    chip.textContent=(curLocCT.xuan?'✓ ':'')+'🎉 CT Nhà đẹp đón Xuân 2027 ('+Object.keys(CT).length+' mã)';
    pl.querySelectorAll('.mk[data-ma]').forEach(function(d){
      var x=ct(d.dataset.ma); if(!x||d.querySelector('.ctx-badge')) return;
      var b=document.createElement('span'); b.className='ctx-badge'; b.textContent='🎉 Xuân 2027 '+nhan(x);
      var dich=d.querySelector('div:last-child')||d; dich.appendChild(b);
    });
  }
  var khopCu=window.khopLocCT;
  window.khopLocCT=function(p){
    if(curLocCT.xuan && !ct(p.ma)) return false;
    if(curLocCT.xuan && !curLocCT.cl && !curLocCT.sale) return true;
    return khopCu(p);
  };

  // 2. Ô giá CT trong chi tiết sản phẩm
  function veChiTiet(ma){
    var cu=document.getElementById('ctx-dp'); if(cu) cu.remove();
    var x=ct(ma), neo=document.getElementById('dp-sale-section'); if(!x||!neo) return;
    var box=document.createElement('div'); box.id='ctx-dp'; box.className='ctx-box';
    box.innerHTML='<h4>🎉 CT Nhà đẹp đón Xuân 2027 · '+nhan(x)+' trên giá lẻ</h4>'
      +'<div class="ctx-row"><div><small>NET nhận nhà máy</small><b>'+f(x.netNM)+'</b><small>chưa VAT '+f(x.netNM/1.08)+'</small></div>'
      +'<div><small>NET nhận kho DC</small><b>'+f(x.netDC)+'</b><small>chưa VAT '+f(x.netDC/1.08)+'</small></div></div>'
      +'<div class="ctx-note">Giá đã có VAT 8%, đồng/m² · '+x.nm+' · '+x.gio+'<br>Đơn tối thiểu <b>100 thùng</b> mã CT (cộng chung 2 nhà máy, không gộp nhiều đơn). Được áp dụng đồng thời CTKM khác. Không áp dụng trả/đổi hàng, điều chuyển kho DC. Đến hết <b>30/01/2027</b>.</div>';
    neo.parentNode.insertBefore(box,neo);
  }

  // 3. Giỏ đơn: tự kiểm 100 thùng
  function veDon(){
    var cu=document.getElementById('ctx-don'); if(cu) cu.remove();
    if(!coDL||!conHan()||typeof donItems==='undefined') return;
    var thung=0, gNM=0, gDC=0, ds=[];
    donItems.forEach(function(it){
      var x=ct(it.ma); if(!x||(it.loai&&it.loai!=='gach')) return;
      var t=tinhThung(it); thung+=t&&t.thung?t.thung:0; ds.push(it.ma);
      var m2=parseFloat(it.qty)||0; gNM+=m2*x.le*x.pNM; gDC+=m2*x.le*x.pDC;
    });
    if(!ds.length) return;
    var neo=document.getElementById('don-list'); if(!neo) return;
    var dat=thung>=TOI_THIEU-1e-9, box=document.createElement('div'); box.id='ctx-don'; box.className='ctx-box';
    box.style.borderColor=dat?'#2E7D32':'#E53935'; box.style.background=dat?'#F1F8E9':'#FFF5F5';
    box.innerHTML='<h4 style="color:'+(dat?'#1B5E20':'#B71C1C')+'">'+(dat?'✅ Đơn đạt CT Xuân 2027':'⚠️ Chưa đạt CT Xuân 2027 — còn thiếu '+Math.ceil(TOI_THIEU-thung)+' thùng')+'</h4>'
      +'<div class="ctx-note" style="margin-top:0">'+ds.length+' mã CT · tổng <b>'+(Math.round(thung*100)/100)+' / '+TOI_THIEU+' thùng</b><br>'
      +(dat?'Giảm thêm (có VAT): <b>'+f(gNM)+'</b> nếu nhận nhà máy · <b>'+f(gDC)+'</b> nếu nhận kho DC':'Đủ 100 thùng sẽ giảm thêm khoảng '+f(gDC)+' – '+f(gNM))+'<br>Chỉ tính trong 1 đơn, không gộp nhiều đơn.</div>';
    neo.parentNode.insertBefore(box,neo.nextSibling);
  }

  // 4. Báo giá Zalo: thêm dòng CT
  var bgCu=window.layNoiDungBaoGia;
  window.layNoiDungBaoGia=function(ma){
    var s=bgCu.apply(this,arguments), x=ct(ma);
    if(!s||!x) return s;
    return s+'\n\n🎉 CT "Nhà đẹp đón Xuân 2027" (đại lý C2, đến 30/01/2027) — giảm thêm '+nhan(x)+' trên giá lẻ:\n'
      +'• Giá NET nhận nhà máy: '+f(x.netNM)+'/m²\n• Giá NET nhận kho DC: '+f(x.netDC)+'/m² (đã gồm VAT)\n'
      +'Điều kiện: đơn tối thiểu 100 thùng mã thuộc chương trình.';
  };

  function boc(ten,fn){ var g=window[ten]; if(typeof g!=='function') return; window[ten]=function(){ var r=g.apply(this,arguments); try{ fn.apply(this,arguments); }catch(e){} return r; }; }
  boc('render',veThe); boc('showDP',veChiTiet); boc('renderDon',veDon); boc('renderDonTotals',veDon);

  // 5. Tải dữ liệu (chỉ khi đã đăng nhập). 6. Hết 30/01/2027 tự tắt.
  function tai(){
    if(!conHan()||!laDL()) return;
    var n='_ctx_'+Date.now(), sc=document.createElement('script');
    window[n]=function(r){
      delete window[n]; sc.remove();
      if(!r||r.status!=='ok') return;
      CT={}; (r.data||[]).forEach(function(x){ CT[x.ma]=x; }); coDL=true;
      try{ veThe(); if(typeof curP_ma!=='undefined'&&curP_ma) veChiTiet(curP_ma); veDon(); }catch(e){}
    };
    sc.onerror=function(){ delete window[n]; sc.remove(); };
    sc.src=URL_GAS+'?action=getCTXuan&k='+encodeURIComponent(APP_KEY)+'&t='+encodeURIComponent(checkSession().token)+'&callback='+n;
    document.head.appendChild(sc);
  }
  boc('showApp',function(){ setTimeout(tai,500); });
  tai();
})();
