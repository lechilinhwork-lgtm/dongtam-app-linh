// ===== GIAO DIỆN MỚI - MÀN CHI TIẾT SẢN PHẨM (đã chốt) =====
// Đã chốt 21/12/2026: bật cho cả bản test và bản chính. Tắt trên 1 máy: thêm ?ui=cu (bật lại: ?ui=moi).
//  1. Ô "Giá tốt nhất hiện có" trên cùng (tự chọn giá thấp nhất trong Sale CT1/CT2, xả kho, CT Xuân).
//  2. Hàng "Báo giá thường": Niêm yết · Nhận kho · Đi giao (luôn hiện).
//  3. Giá chi tiết các chương trình gom vào 1 mục bấm mở.
//  4. Chân màn chỉ còn Zalo + Thêm vào đơn + nút ⋯ (các việc còn lại).
(function(){
  var q=location.search;
  if(/[?&]ui=cu/.test(q)) { try{localStorage.setItem('ui_moi','0');}catch(e){} }
  if(/[?&]ui=moi/.test(q)) { try{localStorage.setItem('ui_moi','1');}catch(e){} }
  var ls=''; try{ ls=localStorage.getItem('ui_moi')||''; }catch(e){}
  var bat = ls!=='0';   // đã chốt 21/12/2026: bật cho mọi trang
  if(!bat) return;
  document.documentElement.classList.add('ui-moi');

  var css=document.createElement('style');
  css.textContent=
   '.ui-moi #dp-panel-gia .pr-grid{grid-template-columns:1fr 1fr 1fr;gap:6px}'
  +'.ui-moi #dp-panel-gia .pr-grid .pr-box.full{grid-column:auto}'
  +'.ui-moi #dp-panel-gia .pr-box{padding:8px 6px;text-align:center}'
  +'.ui-moi #dp-panel-gia .pr-box p:last-child{font-size:13.5px;font-variant-numeric:tabular-nums}'
  +'.ui-moi #dp-gia-dl-label{font-size:11px!important;letter-spacing:.05em;color:var(--t2)!important}'
  +'.uim-best{background:var(--bg1);border:1.5px solid var(--red);border-radius:12px;padding:10px 12px;margin:2px 0 10px}'
  +'.uim-best .l{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--red);font-weight:800}'
  +'.uim-best .p{font-size:26px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--t1)}'
  +'.uim-best .p small{font-size:13px;font-weight:600;color:var(--t2)}.uim-best .c{font-size:12px;color:var(--t2);margin-top:2px}'
  +'.uim-acc{border:1px solid var(--bd);border-radius:10px;background:var(--bg1);margin:0 0 8px}'
  +'.uim-acc>summary{padding:10px 12px;font-weight:700;font-size:13px;cursor:pointer;list-style:none;display:flex;justify-content:space-between}'
  +'.uim-acc>summary::-webkit-details-marker{display:none}.uim-acc>summary::after{content:"▾";color:var(--t2)}.uim-acc[open]>summary::after{content:"▴"}'
  +'.uim-acc>div{padding:0 10px 8px}'
  +'.ui-moi #ctx-dp{display:none!important}'
  +'#uim-ct{background:var(--bg1);border:1.5px solid #F3C4C6;border-radius:12px;padding:8px 10px;margin:0 0 10px}'
  +'.uim-h{font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--red);margin-bottom:4px}'
  +'.uim-r{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;align-items:center;padding:7px 0;border-top:1px solid var(--bd)}.uim-r:first-of-type{border-top:0}'
  +'.uim-t{font-weight:700;font-size:13px;line-height:1.3}.uim-t small{display:block;font-weight:400;font-size:11px;color:var(--t2)}'
  +'.uim-g{text-align:right}.uim-g small{display:block;font-size:10.5px;color:var(--t2)}.uim-g b{font-size:14.5px;color:var(--red2);font-variant-numeric:tabular-nums}.uim-nho b{font-size:12px;font-weight:500;color:var(--t2)}'
  +'.ui-moi #dp-footer>*:not(.dp-footer-btns){display:none!important}'
  +'.ui-moi #dp-footer .dp-footer-btns>*{display:none!important}'
  +'.ui-moi #dp-footer .dp-footer-btns>#dp-zalo-btn,.ui-moi #dp-footer .dp-footer-btns>.uim-them,.ui-moi #dp-footer .dp-footer-btns>.uim-more{display:flex!important}'
  +'.ui-moi #dp-zalo-btn{background:var(--bg1)!important;color:var(--t1)!important;border:1.5px solid var(--bd2)!important;flex:1}'
  +'.ui-moi .uim-them{flex:1.4}.uim-more{flex:0 0 48px!important;justify-content:center;align-items:center;background:var(--bg2)!important;color:var(--t1)!important;font-size:20px!important;border:0}'
  +'#uim-sheet-bg{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:99998;display:none}'
  +'#uim-sheet{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:var(--bg1);border-radius:16px 16px 0 0;padding:8px 14px calc(14px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;box-shadow:0 -8px 30px rgba(0,0,0,.2);transform:translateY(105%);transition:transform .2s}'
  +'#uim-sheet.on{transform:none}#uim-sheet .bar{width:38px;height:4px;border-radius:2px;background:var(--bd2);margin:0 auto 8px}'
  +'#uim-sheet button{display:flex;width:100%;align-items:center;min-height:48px;border:0;border-bottom:1px solid var(--bd);background:none;font:600 15px var(--f);color:var(--t1);text-align:left;padding:0 4px;cursor:pointer}'
  +'#uim-sheet button:last-child{border:0}'
  +'@media (prefers-reduced-motion:reduce){#uim-sheet{transition:none}}';
  document.head.appendChild(css);

  function so(id){ var e=document.getElementById(id); if(!e) return 0; if(e.dataset&&e.dataset.gia) return +e.dataset.gia||0; var n=parseInt((e.textContent||'').split('/')[0].replace(/\D/g,''),10); return n>0?n:0; }
  function hien(id){ var e=document.getElementById(id); return !!(e && e.style.display!=='none' && e.offsetParent!==null); }
  function f(n){ return Math.round(n).toLocaleString('vi-VN')+'đ'; }

  function dungKhung(){
    var pg=document.getElementById('dp-panel-gia'); if(!pg||document.getElementById('uim-best')) return;
    var best=document.createElement('div'); best.id='uim-best'; best.className='uim-best'; best.style.display='none';
    var lab=document.getElementById('dp-gia-dl-label');
    pg.insertBefore(best, lab||pg.firstChild);
    var acc=document.createElement('details'); acc.id='uim-acc'; acc.className='uim-acc';
    acc.innerHTML='<summary>Chi tiết giá các chương trình</summary><div></div>';
    var sale=document.getElementById('dp-sale-section');
    sale.parentNode.insertBefore(acc, sale); acc.lastChild.appendChild(sale);
    // Chân màn
    var row=document.querySelector('#dp-footer .dp-footer-btns'); if(!row) return;
    var them=[].slice.call(row.children).filter(function(b){ return /addToDonWithQty/.test(b.getAttribute('onclick')||''); })[0];
    if(them){ them.classList.add('uim-them'); them.textContent='Thêm vào đơn'; row.appendChild(them); }
    var z=document.getElementById('dp-zalo-btn'); if(z){ z.textContent='Zalo'; row.insertBefore(z,row.firstChild); }
    var m=document.createElement('button'); m.type='button'; m.className='dp-btn uim-more'; m.textContent='⋯'; m.setAttribute('aria-label','Việc khác');
    m.onclick=moSheet; row.appendChild(m);
  }

  function moSheet(){
    var bg=document.getElementById('uim-sheet-bg'), sh=document.getElementById('uim-sheet');
    if(!sh){
      bg=document.createElement('div'); bg.id='uim-sheet-bg'; bg.onclick=dongSheet; document.body.appendChild(bg);
      sh=document.createElement('div'); sh.id='uim-sheet'; document.body.appendChild(sh);
    }
    sh.innerHTML='<div class="bar"></div>';
    var ds=[].slice.call(document.querySelectorAll('#dp-footer button')).filter(function(b){
      if(b.id==='dp-zalo-btn'||b.classList.contains('uim-them')||b.classList.contains('uim-more')) return false;
      return b.style.display!=='none';   // nút bị ẩn theo quyền (vd Hàng đại lý ôm) thì không đưa vào
    });
    ds.forEach(function(b){
      var n=document.createElement('button'); n.type='button';
      n.textContent=(b.textContent||'').replace(/^[^\wÀ-ỹ]+/,'').trim();
      n.onclick=function(){ dongSheet(); b.click(); };
      sh.appendChild(n);
    });
    bg.style.display='block'; requestAnimationFrame(function(){ sh.classList.add('on'); });
  }
  function dongSheet(){ var bg=document.getElementById('uim-sheet-bg'), sh=document.getElementById('uim-sheet'); if(sh) sh.classList.remove('on'); if(bg) bg.style.display='none'; }

  function ts27(v){ return v?Math.round(v*1.025/100)*100:0; }
  function veGiaTot(ma){
    dungKhung(); dongSheet();
    var best=document.getElementById('uim-best'), acc=document.getElementById('uim-acc'); if(!best) return;
    acc.style.display='none';   // chi tiết cũ giữ ẩn - đã có bảng giá chương trình luôn hiện
    var lab=document.getElementById('dp-gia-dl-label'); if(lab) lab.textContent='BÁO GIÁ THƯỜNG (GIÁ BẢNG)';
    var nk=so('dp-nhan'), L=[];
    var saleHien=document.getElementById('dp-sale-section').style.display!=='none';
    if(saleHien && document.getElementById('dp-sale-grid-wrap').style.display!=='none'){
      var p=(typeof DATA!=='undefined')&&DATA.find(function(x){return x.ma===ma;});
      var t27=typeof la2027==='function'&&la2027(), tc=typeof thangCT==='function'?thangCT():thangHienTai();
      var ten=(p&&p._fromCT==='CT2')?'Xả kho T'+tc:'Sale T'+tc;
      if(so('dp-ns')||so('dp-gs')) L.push(t27?{t:'🔥 '+ten,a:'Trả trước',ga:so('dp-ns'),b:'Trả sau',gb:ts27(so('dp-ns')),nho:1,dk:'Thanh toán ngay · đến 28/02'}:{t:'🔥 '+ten,a:'Nhận kho',ga:so('dp-ns'),b:'Giao',gb:so('dp-gs'),dk:'Hết tháng '+thangHienTai()});
    }
    if(saleHien && document.getElementById('dp-xakho-wrap').style.display!=='none' && (so('dp-xk-nk')||so('dp-xk-gh')))
      L.push((typeof la2027==='function'&&la2027())?{t:'📦 Xả kho đặc biệt',a:'Trả trước',ga:so('dp-xk-nk'),b:'Trả sau',gb:ts27(so('dp-xk-nk')),nho:1,dk:''}:{t:'📦 Xả kho đặc biệt',a:'Nhận kho',ga:so('dp-xk-nk'),b:'Giao',gb:so('dp-xk-gh'),dk:''});
    var x=window.ctxLay&&window.ctxLay(ma);
    if(x) L.push({t:'🎉 Xuân 2027 −'+Math.round(x.pNM*100)+'%'+(x.pNM!==x.pDC?' / −'+Math.round(x.pDC*100)+'%':''),a:'Nhận NM',ga:x.netNM,b:'Kho DC',gb:x.netDC,dk:'Đơn ≥ 100 thùng mã CT · đến 30/01 · cộng dồn CTKM khác'});
    // Bảng giá chương trình: luôn hiện, mỗi chương trình 1 dòng
    var bang=document.getElementById('uim-ct');
    if(!bang){ bang=document.createElement('div'); bang.id='uim-ct'; acc.parentNode.insertBefore(bang,acc); }
    if(L.length){
      bang.innerHTML='<div class="uim-h">GIÁ CHƯƠNG TRÌNH ĐANG CHẠY</div>'+L.map(function(o){
        return '<div class="uim-r"><div class="uim-t">'+o.t+(o.dk?'<small>'+o.dk+'</small>':'')+'</div>'
          +'<div class="uim-g"><small>'+o.a+'</small><b>'+(o.ga?f(o.ga):'–')+'</b></div>'
          +'<div class="uim-g'+(o.nho?' uim-nho':'')+'"><small>'+o.b+'</small><b>'+(o.gb?f(o.gb):'–')+'</b></div></div>';
      }).join('');
      bang.style.display='';
    } else bang.style.display='none';
    // Ô giá tốt nhất
    var c=[]; L.forEach(function(o){ if(o.ga) c.push({g:o.ga,d:o.a==='Nhận NM'?'nhận nhà máy':'nhận kho',t:o.t}); });
    c=c.filter(function(o){ return !nk || o.g<nk; }).sort(function(a,b){ return a.g-b.g; });
    if(!c.length){ best.style.display='none'; return; }
    var b=c[0];
    best.innerHTML='<div class="l">Giá tốt nhất hiện có</div><div class="p">'+f(b.g)+' <small>/m² · '+b.d+'</small></div><div class="c">'+((typeof la2027==='function'&&la2027()&&b.d==='nhận kho')?'Trả trước · trả sau '+f(ts27(b.g))+' · ':'')+b.t.replace(/^\S+ /,'')+(nk?' · rẻ hơn giá nhận kho '+f(nk-b.g):'')+'</div>';
    best.style.display='';
  }
  var cu=window.showDP;
  if(typeof cu==='function') window.showDP=function(ma){ var r=cu.apply(this,arguments); try{ veGiaTot(ma); }catch(e){ console.warn('uimoi',e); } return r; };
  // CT Xuân tải xong sau khi đã mở chi tiết -> vẽ lại
  setInterval(function(){ var dp=document.getElementById('dp'); if(window.curP_ma&&dp&&dp.style.display!=='none'){ var x=window.ctxLay&&window.ctxLay(curP_ma), b=document.getElementById('uim-best'); if(x&&b&&b.style.display==='none') veGiaTot(curP_ma); } },1500);
})();
