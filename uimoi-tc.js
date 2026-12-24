// ===== GIAO DIỆN MỚI - TRANG CHỦ + THANH DƯỚI CHO SALE (bản thử) =====
// Chỉ bật ở bản test (linhikigaicvtts-ops.github.io) + máy em (localhost), hoặc thêm ?tc=moi. Tắt: ?tc=cu.
// Chỉ áp dụng cho Sale/admin đang đăng nhập; đại lý và khách lẻ giữ nguyên (đại lý sẽ có giao diện riêng).
//  - Thanh dưới theo VIỆC của Sale: Tìm · Chương trình · Zalo nhanh · Đơn · Tôi
//  - Trang chủ: ô tìm kiếm, hàng ngành hàng nhỏ gọn (cuộn ngang), banner chương trình.
(function(){
  var q=location.search;
  if(/[?&]tc=cu/.test(q)) { try{localStorage.setItem('tc_moi','0');}catch(e){} }
  if(/[?&]tc=moi/.test(q)) { try{localStorage.setItem('tc_moi','1');}catch(e){} }
  var ls=''; try{ ls=localStorage.getItem('tc_moi')||''; }catch(e){}
  var bat = ls==='1' || (ls!=='0' && /linhikigaicvtts-ops\.github\.io|localhost|127\.0\.0\.1/.test(location.hostname));
  if(!bat) return;

  var css=document.createElement('style');
  css.textContent=
   // Ngành hàng: từ lưới thẻ to -> hàng chip cuộn ngang
   '.tc-moi .nmuc-grid{display:flex!important;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:none}'
  +'.tc-moi .nmuc-grid::-webkit-scrollbar{display:none}'
  +'.tc-moi .nmuc-card{flex:0 0 auto;flex-direction:row!important;align-items:center;gap:8px;padding:6px 14px 6px 6px!important;min-height:0!important;border-radius:999px!important;grid-column:auto!important}'
  +'.tc-moi .nmuc-icon{width:32px!important;height:32px!important;font-size:16px!important;margin:0!important;border-radius:50%!important}'
  +'.tc-moi .nmuc-name{font-size:13px!important;margin:0!important;white-space:nowrap}'
  +'.tc-moi .nmuc-count,.tc-moi .nmuc-badge,.tc-moi .nmuc-lock,.tc-moi #nmuc-sub{display:none!important}'
  +'.tc-moi .nmuc-title:not(#dm-search-box){font-size:12px!important;letter-spacing:.05em;text-transform:uppercase;color:var(--t2)!important;margin:4px 0 8px!important}'
  +'.tc-moi #tab-danhmuc>button[onclick="openZaloNhanh()"]{display:none!important}'
  // Thanh dưới
  +'.tc-moi nav.bottom-nav .bn{flex:1 1 0}'
  +'.tc-moi nav.bottom-nav .bn .bn-icon{font-size:19px}.tc-moi nav.bottom-nav .bn span:last-child{font-size:11px;white-space:nowrap}';
  document.head.appendChild(css);

  var NGANH=['tra','ngoi','keo','kinh','tbvs','son','timkiem','video'];
  var navCu=null;
  function laSale(){ var s=(typeof checkSession==='function')&&checkSession(); return !!(s&&s.token&&(s.role==='nv'||s.role==='admin')); }

  function ap(){
    var nav=document.querySelector('nav.bottom-nav'); if(!nav) return;
    var sale=laSale();
    document.documentElement.classList.toggle('tc-moi', sale);
    if(sale && !nav.dataset.moi){
      if(navCu===null) navCu=nav.innerHTML;
      nav.innerHTML=
        '<button class="bn" id="bn-danhmuc" onclick="moDanhMuc()"><span class="bn-icon">🔍</span><span>Tìm</span></button>'
       +'<button class="bn" id="bn-sale" onclick="swTab(\'sale\')"><span class="bn-icon">🔥</span><span>Chương trình</span></button>'
       +'<button class="bn" id="bn-zalo" onclick="openZaloNhanh()"><span class="bn-icon">💬</span><span>Zalo nhanh</span></button>'
       +'<button class="bn" id="bn-don" onclick="swTab(\'don\')"><span class="bn-icon">🛒</span><span>Đơn</span></button>'
       +'<button class="bn" id="bn-toi" onclick="toggleMenuTaiKhoan()"><span class="bn-icon">👤</span><span>Tôi</span></button>';
      nav.dataset.moi='1';
      window.BOTTOM_NAV_TABS=['danhmuc','sale','don'];
      danhDau(document.querySelector('.tc.on'));
    } else if(!sale && nav.dataset.moi && navCu!==null){
      nav.innerHTML=navCu; delete nav.dataset.moi;
      window.BOTTOM_NAV_TABS=['danhmuc','tra','ngoi','keo','tbvs','son'];
    }
  }
  // Đang xem 1 ngành hàng (Gạch, Ngói...) thì nút "Tìm" sáng
  function danhDau(el){
    var t=el&&el.id?el.id.replace('tab-',''):'danhmuc';
    var b=document.getElementById('bn-danhmuc');
    if(b&&document.querySelector('nav.bottom-nav').dataset.moi) b.classList.toggle('on', t==='danhmuc'||NGANH.indexOf(t)>=0);
  }
  var sw=window.swTab;
  if(typeof sw==='function') window.swTab=function(t){ var r=sw.apply(this,arguments); try{ if(document.querySelector('nav.bottom-nav').dataset.moi) danhDau(document.getElementById('tab-'+t)); }catch(e){} return r; };
  var sa=window.showApp;
  if(typeof sa==='function') window.showApp=function(){ var r=sa.apply(this,arguments); try{ ap(); }catch(e){} return r; };
  ap();
  setInterval(ap, 3000);   // đăng xuất / đổi tài khoản
})();
