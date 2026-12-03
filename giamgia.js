// ===== GIẢM GIÁ – chỉ TÀI KHOẢN ĐẶC BIỆT =====
// Một nút "🎯 Giảm giá" (thu gọn). Bấm mở ra, chọn 1 trong 2 cách:
//   1) TRÊN GIÁ ĐẠI LÝ 1–9%: trừ % lên giá nhận kho / đi giao (kể cả giá Sale, vét kho). Gạch, Ngói, Keo.
//   2) TRÊN GIÁ NIÊM YẾT 18–27%: giá = giá niêm yết × (1 − %), dùng chung cho nhận kho và đi giao.
//      Gạch + Keo. Hàng Sale (CT1/CT2) thì TỰ ĐIỀN %. Zalo ghi "Giá em xin sếp ưu đãi đặc biệt (chờ duyệt)".
// Hai cách không chồng nhau. KHÔNG làm tròn tiền (chỉ làm sạch nhiễu số thực).
// Mã hóa giá trị đã chọn (1 con số, để các chỗ cũ truyền đi không phải đổi):
//   0 = không giảm · 1..9 = % trên giá đại lý · 100+X = X% trên giá niêm yết (vd 122 = 22%).
// Quyền: máy chủ báo giamGia=1 khi đăng nhập (admin, hoặc cột "Quyền giảm giá" = Có trong tab Users).
var GG_TOI_DA=9, GG_NY_MIN=18, GG_NY_MAX=27, GG_NY_SALE_MAX=70;
var GG_FIELDS=['nhan','giao','nhan2','giao2','nhan3','giao3','ns','gs','ct150nk','ct150gh'];
var GGSEL={};          // mã -> giá trị đang chọn trong chi tiết sản phẩm (chỉ trong lúc mở popup)
var _ggTamThoi=null;   // giá trị kèm theo lần "Thêm vào đơn" từ chi tiết sản phẩm (dùng 1 lần)
var _ggGiu=false;
var GGMO=false, GGTAB=null, _ggCtx=null;   // trạng thái khung chọn trong chi tiết SP

function ggDuocDung(){
  var s=checkSession();
  return !!(s && s.gg && (s.role==='admin'||s.role==='nv') && !(typeof laBanRieng==='function'&&laBanRieng()));
}
function ggLaNY(v){ v=Number(v)||0; return v>100 && v<=100+GG_NY_SALE_MAX; }
function ggPctNY(v){ return ggLaNY(v)?(Number(v)-100):0; }
function ggSach(n){ return Math.round(n*1e6)/1e6; }
function ggK(pct){ pct=Number(pct)||0; return (pct>0&&pct<=GG_TOI_DA)?(1-pct/100):1; }
function ggSel(ma){ return ggDuocDung()?(Number(GGSEL[ma])||0):0; }
function ggFactorCho(ma){ return ggK(ggSel(ma)); }   // ngói (chỉ có cách giảm trên giá đại lý)
// Hàm đổi giá theo lựa chọn hiện tại của mã: v = giá gốc (nhận kho / đi giao / sale...)
function ggHamGia(ma, le){
  var s=ggSel(ma);
  if(ggLaNY(s) && le>0){ var g=ggSach(le*(1-ggPctNY(s)/100)); return function(v){ return v>0?g:v; }; }
  var k=ggK(s); return function(v){ return ggSach((Number(v)||0)*k); };
}
function ggNhanTxt(v){
  v=Number(v)||0;
  if(ggLaNY(v)) return '⭐ −'+ggPctNY(v)+'% giá niêm yết · chờ duyệt';
  if(v>0) return '🎯 −'+v+'% giá đại lý';
  return '';
}
function fmtGG(n){ return (Number(n)||0).toLocaleString('vi-VN')+'đ'; }

// Thông tin SP cho khung chọn: giá niêm yết, đơn vị, có phải hàng Sale, có được giảm trên niêm yết không
function ggThongTin(ma){
  var p=(typeof DATA!=='undefined')?DATA.find(function(x){ return x.ma===ma; }):null;
  if(p){
    var sale=p._fromCT==='CT1'||p._fromCT==='CT2'||
      (typeof CT1_DATA!=='undefined'&&CT1_DATA.some(function(x){ return x.ma===ma; }))||
      (typeof CT2_DATA!=='undefined'&&CT2_DATA.some(function(x){ return x.ma===ma; }));
    return {le:p.le||0, dv:'m²', sale:!!sale, loai:'gach', choNY:(p.le||0)>0};
  }
  var k=(typeof KEO!=='undefined')?KEO.find(function(x){ return x.ma===ma; }):null;
  if(k) return {le:k.le||0, dv:'bao', sale:false, loai:'keo', choNY:(k.le||0)>0};
  return {le:0, dv:'', sale:false, loai:'ngoi', choNY:false};
}
// Giá trị có hợp lệ cho SP này không
function ggHopLe(v, tt){
  v=Number(v)||0;
  if(v===0) return true;
  if(v>=1&&v<=GG_TOI_DA) return true;
  if(!ggLaNY(v)||!tt||!tt.choNY) return false;
  var x=ggPctNY(v);
  return tt.sale ? (x>=1&&x<=GG_NY_SALE_MAX) : (x>=GG_NY_MIN&&x<=GG_NY_MAX);
}

// Tin nhắn Zalo khi giảm trên giá niêm yết
function ggZaloNY(tieuDe, ma, dong1, dong2, le, pct, dv){
  var g=ggSach(le*(1-pct/100)), f=function(n){ return n.toLocaleString('vi-VN')+dv; };
  var L=[tieuDe, '📌 Mã: '+ma];
  if(dong1) L.push(dong1);
  if(dong2) L.push(dong2);
  L.push('━━━━━━━━━━━━━━');
  L.push('⭐ GIÁ EM XIN SẾP ƯU ĐÃI ĐẶC BIỆT (chờ duyệt)');
  L.push('');
  L.push('💰 Giá niêm yết: '+f(le));
  L.push('🔻 Giảm '+pct+'% trên giá niêm yết');
  L.push('');
  L.push('✅ Giá ưu đãi nhận tại kho: '+f(g));
  L.push('✅ Giá ưu đãi đi giao: '+f(g));
  L.push('━━━━━━━━━━━━━━');
  L.push('⏳ Giá này em đang xin duyệt, em báo lại anh/chị ngay khi sếp đồng ý ạ.');
  return L.join('\n');
}

// ----- Giỏ đơn: tính lại 1 dòng từ giá GỐC (item._goc) -----
var ggDonAll=0;
try{ ggDonAll=Number(localStorage.getItem('dt_gg_don_all'))||0; if(!ggHopLe(ggDonAll,{choNY:true,sale:false})) ggDonAll=0; }catch(e){}
function ggAnhHuong(item){ var l=item&&item.loai||'gach'; return l==='gach'||l==='ngoi'||l==='keo'; }
function ggItemTT(item){
  var l=item&&item.loai||'gach';
  if(l==='ngoi') return {choNY:false, sale:false};
  var tt=ggThongTin(item.ma);
  return {choNY:(item.le||0)>0, sale:l==='gach'&&tt.sale, le:item.le||0, dv:l==='keo'?'bao':'m²'};
}
// Quy tắc: dòng chọn riêng "giá niêm yết" -> dùng mức của dòng (không cộng mức cả đơn).
// Dòng chọn riêng "giá đại lý" -> nhân với mức cả đơn nếu cả đơn cũng là "giá đại lý".
// Dòng không chọn riêng -> theo mức cả đơn (mức niêm yết cả đơn không áp cho hàng Sale: hàng Sale tự điền ở từng dòng).
function ggTinhItem(item){
  if(!item||!ggAnhHuong(item)) return;
  if(!item._goc){
    item._goc={};
    GG_FIELDS.forEach(function(f){ if(typeof item[f]==='number') item._goc[f]=item[f]; });
  }
  var tt=ggItemTT(item), dong=Number(item.ggDL)||0, all=ggDonAll, ny=0, k=1;
  if(ggLaNY(dong) && tt.choNY) ny=ggPctNY(dong);
  else if(dong>0) k=ggK(dong)*(ggLaNY(all)?1:ggK(all));
  else if(ggLaNY(all) && tt.choNY && !tt.sale) ny=ggPctNY(all);
  else k=ggK(all);
  GG_FIELDS.forEach(function(f){
    var g=item._goc[f]; if(typeof g!=='number') return;
    item[f]= ny>0 ? (g>0?ggSach(item.le*(1-ny/100)):g) : ggSach(g*k);
  });
}
function ggApDung(item, v){
  if(!item||!ggAnhHuong(item)) return;
  v=Number(v)||0;
  if(!ggHopLe(v, ggItemTT(item))) v=0;
  item.ggDL=v>0?v:0;
  ggTinhItem(item);
}
function ggSauThem(ma){
  var it=donItems.find(function(x){ return x.ma===ma; });
  if(it && !it._goc && ggDonAll>0 && ggDuocDung()) ggTinhItem(it);
}

// ----- Giao diện (CSS dùng chung) -----
(function(){
  if(document.getElementById('gg-css')) return;
  var st=document.createElement('style'); st.id='gg-css';
  st.textContent=
   '.gg-box{border:1.5px solid #E1BEE7;border-radius:14px;background:#fff;overflow:hidden;margin:4px 0 10px}'
  +'.gg-box.ny-on{border-color:#FFCC80}'
  +'.gg-head{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 12px;cursor:pointer;font-family:inherit}'
  +'.gg-head:focus-visible{outline:3px solid #CE93D8;outline-offset:-3px}'
  +'.gg-ic{font-size:20px;line-height:1}'
  +'.gg-tt{flex:1;min-width:0;font-weight:800;font-size:14px;color:#4A148C;line-height:1.2}'
  +'.gg-tt small{display:block;font-weight:500;font-size:11px;color:#8E8E93;margin-top:2px}'
  +'.gg-st{font-size:12px;font-weight:800;padding:5px 10px;border-radius:999px;white-space:nowrap;background:#F2F2F7;color:#6E6E73}'
  +'.gg-st.dl{background:#6A1B9A;color:#fff}.gg-st.ny{background:#E65100;color:#fff}'
  +'.gg-cv{font-size:14px;color:#8E8E93;transition:transform .2s}.gg-box.mo .gg-cv{transform:rotate(180deg)}'
  +'.gg-body{display:none;padding:2px 12px 12px;border-top:1px solid #F3E5F5}.gg-box.mo .gg-body{display:block}'
  +'.gg-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#F2F2F7;border-radius:12px;padding:4px;margin:10px 0}'
  +'.gg-seg button{all:unset;box-sizing:border-box;text-align:center;border-radius:9px;padding:8px 6px;min-height:48px;cursor:pointer;font-family:inherit;font-weight:800;font-size:13px;color:#3A3A3C;line-height:1.25}'
  +'.gg-seg button small{display:block;font-weight:500;font-size:11px;color:#8E8E93}'
  +'.gg-seg button.on{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12);color:#6A1B9A}'
  +'.gg-seg button.on.ny{color:#BF360C}.gg-seg button:focus-visible{outline:2px solid #CE93D8}'
  +'.gg-chips{display:flex;flex-wrap:wrap;gap:6px}'
  +'.gg-chip{all:unset;box-sizing:border-box;min-width:48px;min-height:44px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;border:1.5px solid #CE93D8;color:#6A1B9A;background:#fff;font-variant-numeric:tabular-nums}'
  +'.gg-chip.on{background:#6A1B9A;border-color:#6A1B9A;color:#fff}'
  +'.gg-chips.ny .gg-chip{border-color:#FFB74D;color:#BF360C}.gg-chips.ny .gg-chip.on{background:#E65100;border-color:#E65100;color:#fff}'
  +'.gg-chip:focus-visible{outline:3px solid #FFCC80;outline-offset:1px}'
  +'.gg-nhap{display:flex;gap:8px;align-items:center}'
  +'.gg-nhap input{width:96px;min-height:46px;border:1.5px solid #FFB74D;border-radius:10px;padding:0 10px;font-size:18px;font-weight:800;color:#BF360C;font-family:inherit;text-align:center;font-variant-numeric:tabular-nums}'
  +'.gg-nhap input:focus{outline:none;border-color:#E65100;box-shadow:0 0 0 3px #FFE0B2}'
  +'.gg-btn{all:unset;box-sizing:border-box;min-height:46px;padding:0 16px;border-radius:10px;background:#E65100;color:#fff;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}'
  +'.gg-btn.phu{background:#fff;color:#BF360C;border:1.5px solid #FFB74D}'
  +'.gg-note{font-size:12.5px;line-height:1.5;border-radius:10px;padding:9px 11px;margin-top:10px}'
  +'.gg-note.dl{background:#F3E5F5;color:#4A148C}.gg-note.ny{background:#FFF3E0;color:#7A2E00}.gg-note.mo{background:#F7F7F9;color:#6E6E73}'
  +'.gg-note b{font-variant-numeric:tabular-nums}'
  +'.gg-gia{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-top:2px}'
  +'.gg-gia s{color:#8E8E93}.gg-gia strong{font-size:17px;color:#BF360C}';
  document.head.appendChild(st);
})();

// ----- Chi tiết sản phẩm -----
function ggVaoSP(ma){
  if(!_ggGiu){ GGSEL={}; GGMO=false; GGTAB=null; }
  ggRenderChips(ma);
}
function ggVaoNK(ma, wrapId, ham){
  if(!_ggGiu){ GGSEL={}; GGMO=false; GGTAB=null; }
  ggRenderChips(ma, wrapId, ham);
}
function ggRenderChips(ma, wrapId, ham){
  wrapId=wrapId||'dp-gg-wrap'; ham=ham||'ggChonDP';
  _ggCtx={ma:ma, wrapId:wrapId, ham:ham};
  var w=document.getElementById(wrapId); if(!w) return;
  if(!ggDuocDung()){ w.style.display='none'; w.innerHTML=''; return; }
  var tt=ggThongTin(ma), cur=ggSel(ma);
  if(!tt.choNY) GGTAB='dl';
  var tab=GGTAB||(ggLaNY(cur)?'ny':'dl');
  var st=cur>0?(ggLaNY(cur)?'<span class="gg-st ny">−'+ggPctNY(cur)+'% niêm yết</span>':'<span class="gg-st dl">−'+cur+'% giá ĐL</span>'):'<span class="gg-st">Chưa giảm</span>';
  var h='<div class="gg-box'+(GGMO?' mo':'')+(ggLaNY(cur)?' ny-on':'')+'">'
    +'<button type="button" class="gg-head" aria-expanded="'+GGMO+'" onclick="ggMoDong()"><span class="gg-ic">🎯</span>'
    +'<span class="gg-tt">Giảm giá<small>Tài khoản đặc biệt'+(cur>0?'':' · bấm để chọn')+'</small></span>'+st+'<span class="gg-cv">▾</span></button>'
    +'<div class="gg-body">';
  if(tt.choNY){
    h+='<div class="gg-seg" role="tablist">'
      +'<button type="button" role="tab" aria-selected="'+(tab==='dl')+'" class="'+(tab==='dl'?'on':'')+'" onclick="ggDoiTab(\'dl\')">Trên giá đại lý<small>1–9%</small></button>'
      +'<button type="button" role="tab" aria-selected="'+(tab==='ny')+'" class="ny'+(tab==='ny'?' on':'')+'" onclick="ggDoiTab(\'ny\')">Trên giá niêm yết<small>'+(tt.sale?'Hàng Sale · tự điền %':GG_NY_MIN+'–'+GG_NY_MAX+'% · chờ duyệt')+'</small></button>'
      +'</div>';
  } else h+='<div style="height:10px"></div>';
  var chip=function(v,txt){ return '<button type="button" class="gg-chip'+(cur===v?' on':'')+'" onclick="'+ham+'('+v+')">'+txt+'</button>'; };
  if(tab==='dl'){
    h+='<div class="gg-chips">'+chip(0,'Không');
    for(var i=1;i<=GG_TOI_DA;i++) h+=chip(i,i+'%');
    h+='</div>';
    h+= (cur>0&&!ggLaNY(cur))
      ? '<div class="gg-note dl">Đang báo giá <b>giảm thêm '+cur+'%</b> trên giá nhận kho / đi giao (kể cả giá Sale). Zalo và "Thêm vào đơn" dùng giá này.</div>'
      : '<div class="gg-note mo">Trừ % lên giá đại lý nhận kho / đi giao. Tin nhắn Zalo giữ mẫu như cũ.'+(ggLaNY(cur)?' <b>Chọn ở đây sẽ bỏ mức giảm trên giá niêm yết.</b>':'')+'</div>';
  } else if(tt.sale){
    var x=ggLaNY(cur)?ggPctNY(cur):'';
    h+='<div style="font-size:12.5px;font-weight:700;color:#7A2E00;margin-bottom:6px">Hàng Sale: điền % giảm trên giá niêm yết</div>'
      +'<div class="gg-nhap"><input id="gg-ny-in" type="number" inputmode="decimal" min="1" max="'+GG_NY_SALE_MAX+'" step="0.5" placeholder="%" value="'+x+'" aria-label="% giảm trên giá niêm yết" oninput="ggXemTruoc(this.value)" onkeydown="if(event.key===\'Enter\'){ggApNhap();}">'
      +'<span style="font-weight:800;color:#BF360C;font-size:18px">%</span>'
      +'<button type="button" class="gg-btn" onclick="ggApNhap()">Áp dụng</button>'
      +(cur>0?'<button type="button" class="gg-btn phu" onclick="'+ham+'(0)">Bỏ</button>':'')+'</div>'
      +'<div id="gg-xem" class="gg-note '+(x?'ny':'mo')+'">'+ggHtmlXem(tt, x, ggLaNY(cur))+'</div>';
  } else {
    h+='<div class="gg-chips ny">'+chip(0,'Không');
    for(var j=GG_NY_MIN;j<=GG_NY_MAX;j++) h+=chip(100+j,j+'%');
    h+='</div><div class="gg-note '+(ggLaNY(cur)?'ny':'mo')+'">'+ggHtmlXem(tt, ggLaNY(cur)?ggPctNY(cur):'', ggLaNY(cur))+'</div>';
  }
  h+='</div></div>';
  w.innerHTML=h; w.style.display='block';
}
function ggHtmlXem(tt, x, dangAp){
  x=Number(x)||0;
  if(!x) return 'Giá ưu đãi = giá niêm yết × (100% − %). Dùng chung cho nhận kho và đi giao. Zalo ghi <b>“Giá em xin sếp ưu đãi đặc biệt (chờ duyệt)”</b>.';
  var g=ggSach(tt.le*(1-x/100));
  return '<div class="gg-gia"><s>'+fmtGG(tt.le)+'/'+tt.dv+'</s><span>→ giảm '+x+'% →</span><strong>'+fmtGG(g)+'/'+tt.dv+'</strong></div>'
    +'<div style="margin-top:4px">'+(dangAp?'Đang áp cho nhận kho và đi giao. Zalo + "Thêm vào đơn" dùng giá này, ghi <b>chờ duyệt</b>.':'Bấm <b>Áp dụng</b> để dùng giá này.')+'</div>';
}
function ggMoDong(){ GGMO=!GGMO; if(_ggCtx) ggRenderChips(_ggCtx.ma,_ggCtx.wrapId,_ggCtx.ham); }
function ggDoiTab(t){ GGTAB=t; GGMO=true; if(_ggCtx) ggRenderChips(_ggCtx.ma,_ggCtx.wrapId,_ggCtx.ham); }
function ggXemTruoc(v){
  if(!_ggCtx) return; var el=document.getElementById('gg-xem'); if(!el) return;
  var tt=ggThongTin(_ggCtx.ma), x=Number(v)||0, ok=x>=1&&x<=GG_NY_SALE_MAX;
  el.className='gg-note '+(ok?'ny':'mo');
  el.innerHTML=ok?ggHtmlXem(tt,x,false):(v===''?ggHtmlXem(tt,0,false):'Điền từ 1 đến '+GG_NY_SALE_MAX+'%.');
}
function ggApNhap(){
  if(!_ggCtx) return; var inp=document.getElementById('gg-ny-in'); if(!inp) return;
  var x=Math.round((Number(String(inp.value).replace(',','.'))||0)*100)/100;
  if(!(x>=1&&x<=GG_NY_SALE_MAX)){ inp.focus(); ggXemTruoc('x'); return; }
  window[_ggCtx.ham](100+x);
}
function ggChonNK(loai, v){
  if(!ggDuocDung()) return;
  var ngoi=(loai==='ngoi'), ma=ngoi?curNgoiMa:curKeoMa; if(!ma) return;
  if(!ggHopLe(v, ggThongTin(ma))) return;
  var inpId=ngoi?'nd-soluong':'kd-soluong', inp=document.getElementById(inpId), val=inp?inp.value:'';
  GGSEL[ma]=Number(v)||0; GGMO=true;
  _ggGiu=true; try{ if(ngoi) showNgoi(ma); else showKeo(ma); }finally{ _ggGiu=false; }
  var i2=document.getElementById(inpId); if(i2&&val){ i2.value=val; if(ngoi) tinhTienNgoi(); else tinhTienKeo(); }
}
function ggChonNgoi(v){ ggChonNK('ngoi',v); }
function ggChonKeo(v){ ggChonNK('keo',v); }
function ggChonDP(v){
  if(!ggDuocDung()||!curP_ma) return;
  var ma=curP_ma; if(!ggHopLe(v, ggThongTin(ma))) return;
  var sc=document.getElementById('dp-scroll'), top=sc?sc.scrollTop:0;
  var q=document.getElementById('dp-qty-input'), qv=q?q.value:'1', unit=(typeof dpUnit!=='undefined')?dpUnit:'m2';
  GGSEL[ma]=Number(v)||0; GGMO=true;
  _ggGiu=true; try{ showDP(ma); }finally{ _ggGiu=false; }
  setTimeout(function(){
    if(unit==='thung' && typeof setDpUnit==='function') setDpUnit('thung');
    var q2=document.getElementById('dp-qty-input'); if(q2){ q2.value=qv; if(typeof calcDpQty==='function') calcDpQty(); }
    var s2=document.getElementById('dp-scroll'); if(s2) s2.scrollTop=top;
  },40);
}
function ggDongDP(){ GGSEL={}; GGMO=false; GGTAB=null; }

// ----- Giỏ đơn hàng: chọn cho từng dòng -----
var _ggNhapDong={};   // mã -> đang mở ô tự điền % (hàng Sale)
function ggHtmlDong(item){
  if(!ggDuocDung()||!ggAnhHuong(item)) return '';
  var tt=ggItemTT(item), cur=Number(item.ggDL)||0, ny=ggLaNY(cur), ma=hoEscGG(item.ma);
  var op='<option value="0">Không giảm</option><optgroup label="Trên giá đại lý">';
  for(var i=1;i<=GG_TOI_DA;i++) op+='<option value="'+i+'"'+(cur===i?' selected':'')+'>−'+i+'% giá đại lý</option>';
  op+='</optgroup>';
  if(tt.choNY){
    op+='<optgroup label="Trên giá niêm yết (chờ duyệt)">';
    if(tt.sale){
      if(ny) op+='<option value="'+cur+'" selected>−'+ggPctNY(cur)+'% niêm yết</option>';
      op+='<option value="tu"'+(_ggNhapDong[item.ma]&&!ny?' selected':'')+'>Hàng Sale: tự điền %…</option>';
    } else for(var j=GG_NY_MIN;j<=GG_NY_MAX;j++) op+='<option value="'+(100+j)+'"'+(cur===100+j?' selected':'')+'>−'+j+'% niêm yết</option>';
    op+='</optgroup>';
  }
  var mau=ny?'#E65100':'#6A1B9A', nen=cur>0?(ny?'#FFF3E0':'#F3E5F5'):'var(--bg1)', vien=ny?'#FFB74D':'#CE93D8';
  var h='<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:'+nen+';border:1px dashed '+vien+'">'
    +'<div style="display:flex;align-items:center;gap:8px"><span style="font-size:12.5px;font-weight:800;color:'+mau+';flex:1">'+(ny?'⭐ Ưu đãi đặc biệt':'🎯 Giảm giá')+'</span>'
    +'<select data-ggdl="'+ma+'" aria-label="Giảm giá cho '+ma+'" style="min-height:44px;max-width:62%;padding:0 10px;border-radius:9px;border:1.5px solid '+vien+';font-size:15px;font-weight:700;color:'+mau+';background:#fff;font-family:inherit">'+op+'</select></div>';
  if(tt.sale && (_ggNhapDong[item.ma]||ny)){
    h+='<div class="gg-nhap" style="margin-top:8px"><input type="number" inputmode="decimal" min="1" max="'+GG_NY_SALE_MAX+'" step="0.5" placeholder="%" value="'+(ny?ggPctNY(cur):'')+'" aria-label="% giảm trên giá niêm yết" id="gg-dn-'+ma+'" onkeydown="if(event.key===\'Enter\'){ggApNhapDong(\''+ma+'\');}">'
      +'<span style="font-weight:800;color:#BF360C">%</span><button type="button" class="gg-btn" onclick="ggApNhapDong(\''+ma+'\')">Áp dụng</button></div>';
  }
  if(ny) h+='<div style="font-size:12px;color:#7A2E00;margin-top:6px">Giá niêm yết '+fmtGG(item.le)+' → <b>'+fmtGG(ggSach(item.le*(1-ggPctNY(cur)/100)))+'/'+tt.dv+'</b> · chờ duyệt</div>';
  return h+'</div>';
}
function ggApNhapDong(ma){
  var inp=document.getElementById('gg-dn-'+ma); if(!inp) return;
  var x=Math.round((Number(String(inp.value).replace(',','.'))||0)*100)/100;
  if(!(x>=1&&x<=GG_NY_SALE_MAX)){ inp.focus(); inp.style.borderColor='#D32F2F'; return; }
  delete _ggNhapDong[ma];
  ggDatDong(ma, 100+x);
}
// Khung chọn CẢ ĐƠN (phía trên danh sách sản phẩm trong giỏ)
var GGTAB_DON=null;
function ggRenderDonAll(){
  var w=document.getElementById('don-ggdl-all'); if(!w) return;
  if(!ggDuocDung()||!donItems.length){ w.style.display='none'; w.innerHTML=''; return; }
  var tab=GGTAB_DON||(ggLaNY(ggDonAll)?'ny':'dl'), ny=ggLaNY(ggDonAll);
  var chip=function(v,txt){ return '<button type="button" class="gg-chip'+(ggDonAll===v?' on':'')+'" onclick="ggDatTatCa('+v+')">'+txt+'</button>'; };
  var st=ggDonAll>0?(ny?'<span class="gg-st ny">−'+ggPctNY(ggDonAll)+'% niêm yết</span>':'<span class="gg-st dl">−'+ggDonAll+'% giá ĐL</span>'):'<span class="gg-st">Chưa giảm</span>';
  var h='<div class="gg-box mo'+(ny?' ny-on':'')+'" style="margin:0"><div class="gg-head" style="cursor:default"><span class="gg-ic">🎯</span><span class="gg-tt">Giảm giá cả đơn<small>Tài khoản đặc biệt</small></span>'+st+'</div><div class="gg-body">'
    +'<div class="gg-seg"><button type="button" class="'+(tab==='dl'?'on':'')+'" onclick="GGTAB_DON=\'dl\';ggRenderDonAll()">Trên giá đại lý<small>1–9%</small></button>'
    +'<button type="button" class="ny'+(tab==='ny'?' on':'')+'" onclick="GGTAB_DON=\'ny\';ggRenderDonAll()">Trên giá niêm yết<small>'+GG_NY_MIN+'–'+GG_NY_MAX+'% · chờ duyệt</small></button></div>';
  if(tab==='dl'){
    h+='<div class="gg-chips">'+chip(0,'Không'); for(var i=1;i<=GG_TOI_DA;i++) h+=chip(i,i+'%'); h+='</div>'
      +'<div class="gg-note '+(ggDonAll>0&&!ny?'dl':'mo')+'">Áp cho Gạch, Ngói, Keo (cả giá Sale). Dòng nào chọn riêng "giá đại lý" thì <b>nhân thêm</b> với mức này. Không áp cho gạch kính, thiết bị vệ sinh.</div>';
  } else {
    h+='<div class="gg-chips ny">'+chip(0,'Không'); for(var j=GG_NY_MIN;j<=GG_NY_MAX;j++) h+=chip(100+j,j+'%'); h+='</div>'
      +'<div class="gg-note '+(ny?'ny':'mo')+'">Áp cho Gạch và Keo <b>không thuộc hàng Sale</b>: giá = giá niêm yết × (100% − %), chung cho nhận kho và đi giao. Hàng Sale và dòng đã chọn riêng giữ mức của dòng. Đơn sẽ ghi <b>chờ duyệt</b>.</div>';
  }
  w.innerHTML=h+'</div></div>';
  w.style.cssText='display:block;margin-bottom:10px';
}
function ggDatTatCa(v){
  if(!ggDuocDung()) return;
  v=Number(v)||0; if(!ggHopLe(v,{choNY:true,sale:false})) v=0;
  ggDonAll=v;
  try{ localStorage.setItem('dt_gg_don_all', String(v)); }catch(e){}
  donItems.forEach(ggTinhItem);
  if(typeof saveDonItemsToStorage==='function') saveDonItemsToStorage();
  renderDon();
  if(typeof calcAndShowTotals==='function') calcAndShowTotals();
}
function ggReset(){ ggDonAll=0; GGTAB_DON=null; _ggNhapDong={}; try{ localStorage.removeItem('dt_gg_don_all'); }catch(e){} }
function hoEscGG(s){ return String(s===null||s===undefined?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/'/g,'&#39;'); }
function ggDatDong(ma, v){
  var it=donItems.find(function(x){ return x.ma===ma; }); if(!it) return;
  if(v==='tu'){ _ggNhapDong[ma]=true; renderDon(); setTimeout(function(){ var i=document.getElementById('gg-dn-'+ma); if(i) i.focus(); },30); return; }
  delete _ggNhapDong[ma];
  ggApDung(it, v);
  if(typeof saveDonItemsToStorage==='function') saveDonItemsToStorage();
  renderDon();
  if(typeof calcAndShowTotals==='function') calcAndShowTotals();
}
// Ghi chú cho đơn lưu
function ggGhiChuDon(){
  if(!ggDuocDung()) return '';
  var dl=[], ny=[];
  donItems.forEach(function(x){
    if(!ggAnhHuong(x)) return; var v=Number(x.ggDL)||0;
    if(ggLaNY(v)) ny.push(x.ma+' '+ggPctNY(v)+'%');
    else if(v>0) dl.push(x.ma+' '+v+'%');
    else if(ggLaNY(ggDonAll)){ var t=ggItemTT(x); if(t.choNY&&!t.sale) ny.push(x.ma+' '+ggPctNY(ggDonAll)+'%'); }
  });
  var s='';
  if(ny.length) s+=' | ⭐ ƯU ĐÃI ĐẶC BIỆT (CHỜ DUYỆT) – giảm trên giá niêm yết: '+ny.join('; ');
  if(dl.length || (ggDonAll>0&&!ggLaNY(ggDonAll)))
    s+=' | Giảm thêm cho đại lý:'+(ggDonAll>0&&!ggLaNY(ggDonAll)?' cả đơn '+ggDonAll+'%':'')+(dl.length?((ggDonAll>0&&!ggLaNY(ggDonAll))?';':'')+' '+dl.join('; '):'');
  return s;
}
