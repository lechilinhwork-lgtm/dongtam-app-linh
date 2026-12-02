// GIỮ TRANG KHI ĐIỆN THOẠI TẮT APP NỀN
// Điện thoại (nhất là Android ít RAM) hay tắt trang web khi mình qua Zalo / nghe máy / mở camera,
// vào lại là trang tải lại từ đầu. File này nhớ:
//   - Giỏ ảnh (các mẫu đã ✓) + đã gửi Zalo tới đợt nào  -> localStorage, giữ 24 giờ
//   - Đang ở tab nào, đang mở sản phẩm nào, đang cuộn tới đâu -> sessionStorage (chỉ trong lần mở app này)
// Giỏ hàng (đơn) và đăng nhập đã được lưu sẵn từ trước trong script.js.
(function(){
  var GA_KEY='dt_gio_anh_v1', MAN_KEY='dt_man_v1';
  function doc(s,k){ try{ return JSON.parse(s.getItem(k)||'null'); }catch(e){ return null; } }
  function ghi(s,k,v){ try{ if(v==null) s.removeItem(k); else s.setItem(k,JSON.stringify(v)); }catch(e){} }

  // ---------- Giỏ ảnh ----------
  function luuGA(){ ghi(localStorage, GA_KEY, (typeof gioAnh!=='undefined'&&gioAnh.length)?{t:Date.now(), ds:gioAnh, td:(typeof _gaTienDo!=='undefined'?_gaTienDo:0)}:null); }
  if(typeof capNhatGioAnhFab==='function'){
    var _fab=capNhatGioAnhFab;
    window.capNhatGioAnhFab=function(){ var r=_fab.apply(this,arguments); luuGA(); return r; };
  }
  var ga=doc(localStorage, GA_KEY);
  if(ga && Array.isArray(ga.ds) && ga.ds.length && Date.now()-ga.t<24*3600e3 && typeof gioAnh!=='undefined' && !gioAnh.length){
    ga.ds.forEach(function(x){ gioAnh.push(x); });
    setTimeout(function(){
      capNhatGioAnhFab();                                       // hiện nút giỏ ảnh + số mẫu (hàm này đặt lại đợt về 0)
      if(ga.td>0 && ga.td<gioAnh.length){ _gaTienDo=ga.td; luuGA(); if(typeof _gaLenLichNen==='function') _gaLenLichNen(); }
      document.querySelectorAll('.gioanh-chk').forEach(function(b){ var on=trongGioAnh(b.dataset.ma); b.classList.toggle('on',on); b.textContent=on?'✓':''; });
      if(typeof showToast==='function') showToast('🧺 Giỏ ảnh còn '+gioAnh.length+' mẫu'+(ga.td>0&&ga.td<gioAnh.length?' (đã gửi '+ga.td+')':''));
    }, 600);
  }

  // ---------- Màn hình đang xem ----------
  var man=doc(sessionStorage, MAN_KEY)||{};
  var dangKhoiPhuc=!!(man.tab||man.sp) && !new URLSearchParams(location.search).get('ma');
  var khoa=dangKhoiPhuc;   // đang mở lại thì chưa ghi đè trạng thái cũ
  function luuMan(){ if(!khoa) ghi(sessionStorage, MAN_KEY, man); }
  function boc(ten, f){
    var goc=window[ten]; if(typeof goc!=='function') return;
    window[ten]=function(){ var r=goc.apply(this,arguments); try{ f.apply(this,arguments); }catch(e){} return r; };
  }
  boc('swTab', function(t){ man.tab=t; luuMan(); });
  boc('showDP', function(ma){ man.sp={l:'gach', ma:ma}; luuMan(); });
  boc('showNgoi', function(ma){ man.sp={l:'ngoi', ma:ma}; luuMan(); });
  boc('showKeo', function(ma){ man.sp={l:'keo', ma:ma}; luuMan(); });
  ['closeDp','closeNgoiDetail','closeKeoDetail'].forEach(function(n){ boc(n, function(){ man.sp=null; luuMan(); }); });
  function luuCuon(){ if(khoa) return; man.y=window.scrollY||0; ghi(sessionStorage, MAN_KEY, man); }
  document.addEventListener('visibilitychange', function(){ if(document.hidden){ luuCuon(); luuGA(); } });
  window.addEventListener('pagehide', function(){ luuCuon(); luuGA(); });

  if(!dangKhoiPhuc) return;
  var daTab=false, daSP=!man.sp;
  function moTab(){ if(daTab||!man.tab) { daTab=true; return; } daTab=true; try{ swTab(man.tab); }catch(e){} }
  function xong(){ khoa=false; luuMan(); if(man.y && !man.sp) setTimeout(function(){ window.scrollTo(0, man.y); }, 400); }
  // Gạch: mở khi dữ liệu gạch đã về (cùng chỗ với link ?ma=)
  boc('tryOpenDeepLink', function(){
    moTab();
    if(daSP || man.sp.l!=='gach' || typeof DATA==='undefined') { if(daSP) xong(); return; }
    if(DATA.some(function(x){ return x.ma===man.sp.ma; })){ daSP=true; setTimeout(function(){ showDP(man.sp.ma); xong(); }, 80); }
  });
  boc('tryOpenDeepLinkNgoiKeo', function(){
    moTab();
    if(daSP) { xong(); return; }
    var l=man.sp.l, ds=l==='ngoi'?(typeof NGOI!=='undefined'&&NGOI):l==='keo'?(typeof KEO!=='undefined'&&KEO):null;
    if(ds && ds.some(function(x){ return x.ma===man.sp.ma; })){ daSP=true; setTimeout(function(){ if(l==='ngoi') showNgoi(man.sp.ma); else showKeo(man.sp.ma); xong(); }, 80); }
    else if(l==='gach' && !daSP) return;
    else { daSP=true; xong(); }   // không còn mã đó: bỏ qua
  });
  // dự phòng: mạng chậm quá 20 giây thì thôi, không giữ khoá
  setTimeout(function(){ moTab(); if(khoa){ khoa=false; luuMan(); } }, 20000);
  setTimeout(moTab, 900);
})();
