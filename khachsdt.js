// ===== KHÁCH VÃNG LAI ĐỂ LẠI SỐ ĐIỆN THOẠI TRƯỚC KHI CHIA SẺ ẢNH =====
// Không khoá: khách chưa đăng nhập bấm "Chia sẻ ảnh" lần đầu sẽ thấy khung xin SĐT.
// Nhập 1 lần -> lưu trên máy (localStorage) -> mở vĩnh viễn cho lần sau.
// SĐT gửi về máy chủ qua nhật ký (hành động "Khách để lại SĐT") -> tab KhachTiemNang.
(function(){
  var KEY='dt_khach_sdt';
  function daCo(){ try{ return !!localStorage.getItem(KEY); }catch(e){ return false; } }
  function daDangNhap(){ try{ return typeof checkSession==='function' && !!checkSession(); }catch(e){ return false; } }
  function canHoi(){ return !daDangNhap() && !daCo(); }
  function esc(s){ return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  var css=document.createElement('style');
  css.textContent=
    '#ks-ov{position:fixed;inset:0;z-index:10050;background:rgba(20,20,24,.55);display:flex;align-items:flex-end;justify-content:center;animation:ksF .18s ease}'
   +'@media(min-width:600px){#ks-ov{align-items:center}}'
   +'#ks-box{background:#fff;width:100%;max-width:420px;border-radius:18px 18px 0 0;padding:20px 18px 18px;box-shadow:0 -6px 30px rgba(0,0,0,.2);font-family:inherit;animation:ksU .22s ease}'
   +'@media(min-width:600px){#ks-box{border-radius:18px}}'
   +'#ks-box h3{margin:0 0 4px;font-size:18px;font-weight:900;color:#1d1d1f}'
   +'#ks-box p{margin:0 0 14px;font-size:14px;color:#555;line-height:1.45}'
   +'#ks-box label{display:block;font-size:13px;font-weight:700;color:#333;margin:10px 0 5px}'
   +'#ks-box input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #d5d5da;border-radius:10px;font-size:16px;font-family:inherit}'
   +'#ks-box input:focus{outline:none;border-color:#C0232A}'
   +'.ks-chips{display:flex;flex-wrap:wrap;gap:6px}'
   +'.ks-chip{border:1.5px solid #d5d5da;background:#fff;color:#333;border-radius:18px;padding:7px 13px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}'
   +'.ks-chip.on{background:#C0232A;border-color:#C0232A;color:#fff}'
   +'#ks-loi{color:#C0232A;font-size:13px;font-weight:700;min-height:18px;margin-top:6px}'
   +'.ks-nut{display:flex;gap:8px;margin-top:8px}'
   +'.ks-nut button{flex:1;padding:13px;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit;border:0}'
   +'#ks-ok{background:#C0232A;color:#fff;flex:2}'
   +'#ks-huy{background:#f0f0f3;color:#444}'
   +'.ks-ghi{font-size:12px;color:#888;margin-top:10px;text-align:center}'
   +'@keyframes ksF{from{opacity:0}}@keyframes ksU{from{transform:translateY(30px);opacity:0}}';
  document.head.appendChild(css);

  var vaiTro='';
  function moKhung(tiepTuc){
    var cu=document.getElementById('ks-ov'); if(cu) cu.remove();
    vaiTro='';
    var ov=document.createElement('div'); ov.id='ks-ov';
    ov.innerHTML='<div id="ks-box" role="dialog" aria-modal="true" aria-labelledby="ks-tt">'
      +'<h3 id="ks-tt">📲 Mở tính năng gửi ảnh</h3>'
      +'<p>Để lại số điện thoại <b>1 lần duy nhất</b> để dùng tính năng gửi ảnh mẫu gạch. Lần sau không cần nhập lại.</p>'
      +'<label for="ks-sdt">Số điện thoại *</label>'
      +'<input id="ks-sdt" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0912 345 678" maxlength="14">'
      +'<label for="ks-ten">Tên của bạn</label>'
      +'<input id="ks-ten" type="text" autocomplete="name" placeholder="Không bắt buộc" maxlength="40">'
      +'<label>Bạn là</label>'
      +'<div class="ks-chips">'+['Chủ nhà','Thợ / thầu','Cửa hàng VLXD','Khác'].map(function(v){ return '<button type="button" class="ks-chip" data-v="'+esc(v)+'">'+esc(v)+'</button>'; }).join('')+'</div>'
      +'<div id="ks-loi"></div>'
      +'<div class="ks-nut"><button type="button" id="ks-huy">Để sau</button><button type="button" id="ks-ok">Mở & gửi ảnh</button></div>'
      +'<div class="ks-ghi">Số điện thoại chỉ dùng để tư vấn sản phẩm, không chia sẻ cho bên khác.</div>'
      +'</div>';
    document.body.appendChild(ov);
    var sdt=document.getElementById('ks-sdt'), loi=document.getElementById('ks-loi');
    setTimeout(function(){ try{ sdt.focus(); }catch(e){} }, 250);
    ov.querySelectorAll('.ks-chip').forEach(function(b){
      b.onclick=function(){ ov.querySelectorAll('.ks-chip').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); vaiTro=b.getAttribute('data-v'); };
    });
    function dong(){ ov.remove(); }
    document.getElementById('ks-huy').onclick=function(){ try{ window.nk&&nk('Khách bỏ qua SĐT'); }catch(e){} dong(); };
    ov.addEventListener('click', function(e){ if(e.target===ov) dong(); });
    function gui(){
      var so=String(sdt.value||'').replace(/[\s.\-()]/g,'').replace(/^\+?84/,'0');
      if(!/^0[35789]\d{8}$/.test(so)){ loi.textContent='Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).'; sdt.focus(); return; }
      var ten=String(document.getElementById('ks-ten').value||'').trim();
      try{ localStorage.setItem(KEY, JSON.stringify({sdt:so, ten:ten, vt:vaiTro, t:Date.now()})); }catch(e){}
      try{ if(window.nk){ nk('Khách để lại SĐT', '', so+' | '+ten+' | '+vaiTro); if(window.nkGui) nkGui(); } }catch(e){}
      dong();
      if(typeof showToast==='function') showToast('✅ Đã mở tính năng gửi ảnh. Cảm ơn bạn!');
      tiepTuc();   // vẫn trong lượt chạm của nút -> bảng chia sẻ của điện thoại mở được
    }
    document.getElementById('ks-ok').onclick=gui;
    sdt.addEventListener('keydown', function(e){ if(e.key==='Enter') gui(); });
  }

  function chan(ten){
    var goc=window[ten]; if(typeof goc!=='function') return;
    window[ten]=function(){
      var th=this, a=arguments;
      if(!canHoi()) return goc.apply(th, a);
      moKhung(function(){ goc.apply(th, a); });
    };
  }
  chan('chiaSeAnhSanPham');
  chan('chiaSeGioAnh');
  window.ksDaCoSDT=daCo;
})();
