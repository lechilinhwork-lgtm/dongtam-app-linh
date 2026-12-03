// ===== NHẬT KÝ HOẠT ĐỘNG (ghi ngầm về tab "NhatKy" của Sheet chính) =====
// Gom hành động vào hàng đợi (lưu localStorage để tải lại trang / đăng xuất không mất),
// gửi theo lô ~20 giây/lần hoặc khi rời trang. Danh tính do máy chủ xác định từ mã phiên.
(function(){
  var URL_NK='https://script.google.com/macros/s/AKfycbyrO8symCYOkWsGG0nRWPF7gpndC3mzEVUk15UvWrA0O81ZUumW-kX_gEOZhtCJ34bMVQ/exec';
  var KQ='dt_nk_q', KID='dt_nk_id', dangGui=false, maDangXem='';
  function lay(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function dat(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function maTB(){
    var id=lay(KID);
    if(!id){ id=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); dat(KID,id); }
    return id;
  }
  function thietBi(){
    var u=navigator.userAgent||'', os=/iPhone|iPad/.test(u)?'iPhone/iPad':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Khác';
    var tr=/Zalo/i.test(u)?'Zalo':/FBAN|FBAV/.test(u)?'Facebook':/Edg\//.test(u)?'Edge':/CriOS|Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':/Firefox/.test(u)?'Firefox':'';
    return os+(tr?' · '+tr:'');
  }
  function tok(){ try{ return (typeof authTok==='function'&&authTok())||''; }catch(e){ return ''; } }
  function kenh(){ try{ return (typeof laBanRieng==='function'&&laBanRieng())?'riêng':'đại lý'; }catch(e){ return ''; } }
  function docQ(){ try{ return JSON.parse(lay(KQ)||'[]'); }catch(e){ return []; } }
  function ghiQ(q){ dat(KQ, JSON.stringify(q.slice(-300))); }

  // Ghi 1 hành động. h: tên hành động, m: mã SP, c: chi tiết
  window.nk=function(h,m,c){
    try{
      var q=docQ();
      q.push({h:String(h||''), m:String(m||''), c:String(c||'').slice(0,200), t:Date.now(), k:kenh(), tk:tok()});
      ghiQ(q);
      if(q.length>=20) guiNgay();
    }catch(e){}
  };

  function guiNgay(){
    if(dangGui) return;
    var q=docQ(); if(!q.length) return;
    var tk=q[0].tk, lo=[];
    for(var i=0;i<q.length&&lo.length<20;i++){ if(q[i].tk===tk) lo.push(q[i]); else break; }
    dangGui=true;
    var name='_nk'+Date.now()+Math.floor(Math.random()*1000), s=document.createElement('script'), xong=false;
    function ket(r){
      if(xong) return; xong=true; dangGui=false;
      try{ delete window[name]; }catch(e){ window[name]=undefined; }
      if(s.parentNode) s.parentNode.removeChild(s);
      if(r && r.status==='ok'){            // bỏ đúng các dòng đã gửi
        var con=docQ(), daGui={};
        lo.forEach(function(x){ daGui[x.t+'|'+x.h+'|'+x.m]=1; });
        ghiQ(con.filter(function(x){ return !daGui[x.t+'|'+x.h+'|'+x.m]; }));
      }
    }
    window[name]=ket;
    var d=JSON.stringify(lo.map(function(x){ return {h:x.h,m:x.m,c:x.c,t:x.t,k:x.k}; }));
    s.src=URL_NK+'?action=ghiNhatKy&d='+encodeURIComponent(d)+'&id='+encodeURIComponent(maTB())+'&tb='+encodeURIComponent(thietBi())+
      '&k='+encodeURIComponent(typeof APP_KEY!=='undefined'?APP_KEY:'')+'&t='+encodeURIComponent(tk||'')+'&callback='+name;
    s.onerror=function(){ ket(null); };
    document.head.appendChild(s);
    setTimeout(function(){ ket(null); }, 25000);
  }
  window.nkGui=guiNgay;
  setInterval(guiNgay, 20000);
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='hidden') guiNgay(); });

  // ---- Gắn vào các hàm có sẵn (không sửa code gốc) ----
  function boc(ten, truoc){
    var goc=window[ten]; if(typeof goc!=='function') return;
    window[ten]=function(){ try{ truoc.apply(this, arguments); }catch(e){} return goc.apply(this, arguments); };
  }
  function tenSP(ma){ try{ var p=(typeof DATA!=='undefined'&&DATA||[]).find(function(x){ return x.ma===ma; }); return p?(p.ten||''):''; }catch(e){ return ''; } }

  function ganHook(){
    boc('showDP', function(ma){ if(window._ggGiu) return; maDangXem=ma; nk('Xem sản phẩm', ma, tenSP(ma)); });
    boc('showNgoi', function(ma){ if(window._ggGiu) return; maDangXem=ma; nk('Xem ngói', ma); });
    boc('showKeo', function(ma){ if(window._ggGiu) return; maDangXem=ma; nk('Xem keo', ma); });
    boc('shareZalo', function(){ nk('Copy báo giá Zalo', maDangXem); });
    boc('shareZaloSale', function(p){ nk('Copy Zalo hàng Sale', p&&p.ma||''); });
    boc('shareZaloNgoi', function(ma){ nk('Copy Zalo ngói', ma); });
    boc('shareZaloKeo', function(ma){ nk('Copy Zalo keo', ma); });
    boc('shareZaloKinh', function(ma){ nk('Copy Zalo gạch kính', ma); });
    boc('shareZaloTBVS', function(ma){ nk('Copy Zalo TBVS', ma); });
    boc('chiaSeAnhSanPham', function(ma){ nk('Chia sẻ ảnh', ma); });
    boc('_guiAnhDaSan', function(){ var n=0; try{ n=(window.gioAnh||[]).length; }catch(e){} nk('Gửi giỏ ảnh', '', n?n+' mẫu':''); });
    boc('addToDon', function(ma,qty){ nk('Thêm vào đơn', ma, qty?'SL '+qty:''); });
    boc('addToDonWithQty', function(){ nk('Thêm vào đơn', maDangXem); });
    boc('addToDonNgoi', function(ma){ nk('Thêm ngói vào đơn', ma); });
    boc('addToDonKeo', function(ma){ nk('Thêm keo vào đơn', ma); });
    boc('themNgoiVaoDon', function(){ nk('Thêm ngói vào đơn', maDangXem); });
    boc('themKeoVaoDon', function(){ nk('Thêm keo vào đơn', maDangXem); });
    boc('addToDonKinh', function(ma){ nk('Thêm gạch kính vào đơn', ma); });
    boc('guiDonHang', function(){
      var n=0, kh=''; try{ n=donItems.length; kh=document.getElementById('don-ten').value.trim(); }catch(e){}
      nk('Lưu đơn hàng', '', n+' SP · KH: '+kh);
    });
    boc('xuatPDF', function(){ nk('Xuất PDF báo giá'); });
    boc('fetchTonKhoChiTiet', function(lanThu){ if(!lanThu) nk('Xem tồn kho', maDangXem); });
    boc('hoLuu', function(){ nk('Đăng hàng đại lý ôm', window._hoMa||''); });
    boc('hoDoiTT', function(id,hanh){ nk('Hàng ôm: '+hanh, '', 'ID '+id); });
    boc('ggChonDP', function(p){ nk('Chọn giảm giá', maDangXem, (window.ggNhanTxt&&ggNhanTxt(p))||'Không'); });
    boc('ggChonNK', function(l,p){ nk('Chọn giảm giá', maDangXem, (window.ggNhanTxt&&ggNhanTxt(p))||'Không'); });
    boc('ggDatTatCa', function(p){ nk('Giảm cả đơn', '', (window.ggNhanTxt&&ggNhanTxt(p))||'Không'); });
    boc('doLogout', function(){ nk('Đăng xuất'); });
    // đăng xuất xoá phiên rồi tải lại: gửi ngay trước (hàng đợi giữ mã phiên cũ nên vẫn đúng người)
    var goc=window.doLogout;
    if(typeof goc==='function') window.doLogout=function(){ var a=arguments, th=this; guiNgay(); setTimeout(function(){ goc.apply(th,a); }, 350); };
    boc('showApp', function(name){
      var s=(typeof checkSession==='function')&&checkSession();
      var key='dt_nk_mo';
      if(sessionStorage.getItem(key)) return;          // chỉ ghi 1 lần mỗi phiên trình duyệt
      try{ sessionStorage.setItem(key,'1'); }catch(e){}
      nk(s?'Mở app':'Mở app (chưa đăng nhập)', '', location.pathname);
    });

    // Tìm kiếm: ghi khi ngừng gõ 2 giây, từ 2 ký tự
    var hen={}, o={sq:'Tìm sản phẩm','tk-input':'Tìm kiếm','ssq':'Tìm hàng Sale','zn-input':'Zalo nhanh'};
    document.addEventListener('input', function(ev){
      var el=ev.target; if(!el||!o[el.id]) return;
      clearTimeout(hen[el.id]);
      hen[el.id]=setTimeout(function(){ var v=(el.value||'').trim(); if(v.length>=2) nk(o[el.id], '', v); }, 2000);
    }, true);
  }
  // Đăng nhập: bắt ở saveSession (chỉ gọi khi đăng nhập thành công)
  function ganDangNhap(){
    var goc=window.saveSession; if(typeof goc!=='function') return;
    window.saveSession=function(u){ var r=goc.apply(this, arguments); try{ nk('Đăng nhập', '', (u&&u.role)||''); }catch(e){} return r; };
  }
  ganHook(); ganDangNhap();
  try{
    if(!sessionStorage.getItem('dt_nk_mo')){
      sessionStorage.setItem('dt_nk_mo','1');
      nk((typeof checkSession==='function'&&checkSession())?'Mở app':'Mở app (chưa đăng nhập)');
    }
  }catch(e){}
  setTimeout(guiNgay, 4000);
})();
