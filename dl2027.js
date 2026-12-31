// ===== CHÍNH SÁCH BÁN HÀNG 2027 (TBKD 235/2026/TB-KD/TMĐT, hiệu lực 01/01/2027) =====
// - Giá ĐL nhận kho gạch = giá trả trước = 80% giá lẻ (Sheet cột "Nhận kho" đã hẹn giờ đổi).
// - Giá đi giao = giá nhận kho DC + % × giá lẻ niêm yết, theo KHỐI LƯỢNG CẢ ĐƠN:
//   < 200 kg +5% · 200–500 kg +4% · > 500 kg +3% (PL03).
// - Ngói tráng men, keo + chà ron, gạch kính: mức giá theo GIÁ TRỊ ĐƠN tính theo giá lẻ niêm yết
//   (không còn theo số viên / bao / thùng). Ngói: giá nhà máy, nhận ở kho DC HCM +550 đ/viên.
// Mọi thứ trong file chỉ chạy khi la2027() (từ 00:00 01/01/2027 giờ VN).
var DL27={
  ngoiDC:550,
  ngoiMoc:[55000000,165000000,330000000],
  ngoiMocTxt:['Đơn dưới 55 triệu','Từ 55 đến dưới 165 triệu','Từ 165 đến dưới 330 triệu','Từ 330 triệu trở lên'],
  // giá trả trước, nhận tại nhà máy (đ/viên)
  ngoi:{
    'NLL-TITAN':[27200,26100,24300,22400], 'NLL-ALPHA':[35200,33800,31400,29100],
    NRK:[32100,30800,28700,26500], CCR:[21400,20500,19100,17700], NNG:[34400,33000,30700,28400],
    CCN:[30800,29500,27500,25400], CBK:[275000,264000,245700,227400], CBY:[275000,264000,245700,227400],
    NCT:[275000,264000,245700,227400], CTK:[351400,337300,313900,290500]
  },
  keoMoc:[11000000,44000000],
  keoMocTxt:['Đơn dưới 11 triệu','Từ 11 đến dưới 44 triệu','Từ 44 triệu trở lên'],
  keo:{ GEW0000T:[212900,198700,184500], GEF0000T:[179000,167100,155200], GEP0000T:[721900,673800,625600], GES0000T:[433100,404300,375400] },
  // chà ron: [kháng khuẩn?][nhóm mã][1kg|5kg]
  choron:{
    kk:{ a:{1:[35400,33000,30700],5:[152900,142700,132500]}, b:{1:[41900,39100,36300],5:[180200,168200,156200]}, c:{1:[49800,46500,43200],5:[223700,208700,193800]} },
    th:{ a:{1:[23600,22100,20500],5:[101900,95100,88300]}, b:{1:[27900,26000,24200],5:[120100,112100,104100]}, c:{1:[33200,31000,28800],5:[149100,139200,129200]} }
  },
  kinhMoc:[5500000,16500000],
  kinhMocTxt:['Đơn dưới 5,5 triệu','Từ 5,5 đến dưới 16,5 triệu','Từ 16,5 triệu trở lên'],
  kinh:[265800,259100,249200],
  kinhKgThung:16.02,
  tbvsKg:{K7530AGTT:51.5,K7530AN2T:51.5,K7530HGTT:51.5,K7530HN2T:51.5,K7730HN2T:51.5,K8030ST:40,UT75XTT:26.5,BD7500T:21.3,LB77NUT:9,LB80NUT:8,LB11NUT:10,LB75NUT:14.4,'WSC7500-TH':3,'BSC7500-TH':3,USC4546D331F:3,'KL-02-EN':6,WSCH549:2}
};
var DL27_NOTE_GIAO='🚚 Giá đi giao tùy thuộc khối lượng đơn hàng. Quý khách cho em thông tin số lượng/khối lượng để em tính và báo giá giao ạ.';

function dl27On(){ return typeof la2027==='function' && la2027(); }
function dl27Muc(v,moc){ var i=0; while(i<moc.length && v>=moc[i]) i++; return i; }
function dl27Pct(kg){ return kg<200?0.05:(kg<=500?0.04:0.03); }
function dl27PctTxt(kg){ return kg<200?'dưới 200 kg (+5% giá lẻ)':(kg<=500?'200–500 kg (+4% giá lẻ)':'trên 500 kg (+3% giá lẻ)'); }
function dl27Giao(nhan, le, kg){ return nhan>0 ? nhan+Math.round((le||0)*dl27Pct(kg)) : 0; }

// ---- nhận diện sản phẩm ----
function dl27NgoiInfo(o){
  var s=[o&&o.ten,o&&o.tenHD,o&&o.ma].join(' | ');
  var m=s.match(/NTM\s+([A-Z]{3})\s*,\s*(TITAN|ALPHA)\s*0*(\d{1,3})/i);
  var t=null, ser=null, n=null;
  if(m){ t=m[1].toUpperCase(); ser=m[2].toUpperCase(); n=+m[3]; }
  else {
    var m2=s.match(/(TITAN|ALPHA)\s*0*(\d{1,3})/i); if(m2){ ser=m2[1].toUpperCase(); n=+m2[2]; }
    var u=s.toLowerCase();
    if(/chặn cuối rìa|chan-cuoi-ria/.test(u)) t='CCR';
    else if(/chặn cuối nóc|chan-cuoi-noc/.test(u)) t='CCN';
    else if(/ngói rìa|ngoi-ria/.test(u)) t='NRK';
    else if(/nóc có gờ|noc-co-go/.test(u)) t='NNG';
    else if(/chạc chữ t|chac-chu-t/.test(u)) t='NCT';
    else if(/chạc tư|chac-tu/.test(u)) t='CTK';
    else if(/chạc ba|chac-ba/.test(u)) t=/cby/.test(u)?'CBY':'CBK';
    else if(/ngói lợp|ngói titan|ngói alpha|^titan|^alpha/.test(u)||ser) t='NLL';
  }
  if(!t) return null;
  if(!ser) ser=/alpha/i.test(s)?'ALPHA':'TITAN';
  return {t:t, ser:ser, n:n||1};
}
function dl27NgoiGia(o){            // [4 mức] giá nhận kho DC HCM (đ/viên)
  var i=dl27NgoiInfo(o); if(!i) return null;
  var g=DL27.ngoi[i.t==='NLL'?('NLL-'+i.ser):i.t]; if(!g) return null;
  return g.map(function(v){ return v+DL27.ngoiDC; });
}
function dl27NgoiKgVien(o){
  var i=dl27NgoiInfo(o); if(!i) return 0; var n=i.n, T=i.ser==='TITAN', v, k;
  if(i.t==='NLL'){ v=6; k=T?(n===6?18:(n===8||n===10||n===11)?17.6:18.74):((n===2||n===4||n===6)?21.96:19.8); }
  else if(i.t==='NRK'){ v=10; k=16.27; } else if(i.t==='CCR'){ v=10; k=2.15; }
  else if(i.t==='NNG'){ v=10; k=(T||[6,10,11,12,13,14].indexOf(n)>=0)?15.5:(n===5?16.5:18); }
  else if(i.t==='CCN'){ v=10; k=T?6.6:6.8; }
  else if(i.t==='CBK'||i.t==='CBY'){ v=5; k=T?17.5:16.5; }
  else if(i.t==='NCT'){ v=5; k=T?((n===10||n===11)?14.5:15):15.5; }
  else if(i.t==='CTK'){ v=3; k=T?12.3:11.46; }
  return v?k/v:0;
}
function dl27KeoGia(o){             // [3 mức] đ/bao
  var s=[o&&o.ten,o&&o.tenHD,o&&o.ma,o&&o.kc,o&&o.qc].join(' | ');
  var m=s.match(/GE[WFPS]0000T/i); if(m) return DL27.keo[m[0].toUpperCase()]||null;
  var u=s.toLowerCase();
  if(/wall/.test(u)) return DL27.keo.GEW0000T; if(/floor/.test(u)) return DL27.keo.GEF0000T;
  if(/gecko pro|keo-pro/.test(u)) return DL27.keo.GEP0000T; if(/super/.test(u)) return DL27.keo.GES0000T;
  if(/chà ron|cha ron|groutex|gro0|bcr/.test(u)){
    var kk=/kháng khuẩn|-kk-/.test(u)?'kk':'th';
    var kg=/5\s*kg|5kg|0001h/i.test(s)?5:1;
    var nm=(s.match(/mã\s*(?:số\s*)?0*(\d{1,2})/i)||[])[1];
    var g='a';
    if(nm){ nm=+nm; if([5,6,11,14].indexOf(nm)>=0) g='b'; else if([8,9,12,15].indexOf(nm)>=0) g='c'; }
    else if(/-m-/i.test(s)) g='b'; else if(/-l-/i.test(s)) g='c';
    return DL27.choron[kk][g][kg];
  }
  return null;
}
function dl27KeoKg(o){
  var s=[o&&o.ten,o&&o.tenHD,o&&o.ma,o&&o.kc,o&&o.qc].join(' ');
  var m=s.match(/(\d+(?:[.,]\d+)?)\s*kg/i); return m?parseFloat(m[1].replace(',','.')):(/GE[WFPS]0000T|gecko/i.test(s)?25:0);
}
function dl27TbvsKg(o){
  var s=JSON.stringify(o||{}); var best=0;
  Object.keys(DL27.tbvsKg).forEach(function(k){ if(s.indexOf(k)>=0) best=Math.max(best,DL27.tbvsKg[k]); });
  return best;
}
function dl27Loai(it){ return it.loai||(it.cat==='ngoi'?'ngoi':it.cat==='keo'?'keo':it.cat==='kinh'?'kinh':'gach'); }
function dl27Tim(it){
  var L=dl27Loai(it), arr=L==='ngoi'?(typeof NGOI!=='undefined'?NGOI:[]):L==='keo'?(typeof KEO!=='undefined'?KEO:[]):L==='kinh'?(typeof KINH!=='undefined'?KINH:[]):L==='tbvs'?(typeof TBVS!=='undefined'?TBVS:[]):(typeof DATA!=='undefined'?DATA:[]);
  return arr.find(function(x){ return x.ma===it.ma; })||null;
}
// kg của 1 dòng đơn
function dl27KgDong(it){
  var q=parseFloat(it.qty)||0, L=dl27Loai(it);
  if(L==='ngoi'){ var p=dl27Tim(it)||it; return q*dl27NgoiKgVien(p)||q*dl27NgoiKgVien(it); }
  if(L==='keo'){ return q*(dl27KeoKg(it)||dl27KeoKg(dl27Tim(it))); }
  if(L==='kinh'){ return q*DL27.kinhKgThung; }
  if(L==='tbvs'){ return q*(dl27TbvsKg(it)||dl27TbvsKg(dl27Tim(it))); }
  try{ var v=tinhSoVien(it); return v&&v.kg?v.kg:0; }catch(e){ return 0; }
}
function dl27TongKg(items){ return (items||[]).reduce(function(s,it){ return s+dl27KgDong(it); },0); }
function dl27GiaTri(items,L){ return (items||[]).reduce(function(s,it){ return s+(dl27Loai(it)===L?(it.le||0)*(parseFloat(it.qty)||0):0); },0); }

// ---- định giá lại toàn bộ đơn (gọi trước khi hiện / tính tổng / xuất đơn) ----
function dl27ApGia(items){
  if(!dl27On()) return null;
  items=items||(typeof donItems!=='undefined'?donItems:[]);
  var kg=dl27TongKg(items);
  var gtNgoi=dl27GiaTri(items,'ngoi'), gtKeo=dl27GiaTri(items,'keo'), gtKinh=dl27GiaTri(items,'kinh');
  items.forEach(function(it){
    var L=dl27Loai(it), p=dl27Tim(it), le=it.le||(p&&p.le)||0, b={};
    if(L==='ngoi'){
      var g=dl27NgoiGia(p||it)||dl27NgoiGia(it); var nk=g?g[dl27Muc(gtNgoi,DL27.ngoiMoc)]:(p?p.nhan:it.nhan);
      b={nhan:nk, giao:dl27Giao(nk,le,kg)};
    } else if(L==='keo'){
      var gk=dl27KeoGia(it)||dl27KeoGia(p); var nk2=gk?gk[dl27Muc(gtKeo,DL27.keoMoc)]:(p?p.nhan:it.nhan);
      b={nhan:nk2, giao:dl27Giao(nk2,le,kg)};
    } else if(L==='kinh'){
      var nk3=DL27.kinh[dl27Muc(gtKinh,DL27.kinhMoc)];
      b={nhan:nk3, giao:dl27Giao(nk3,le,kg)};
    } else {
      var nk4=(p&&p.nhan>0)?p.nhan:(it._nk27||it.nhan||0);
      if(!it._nk27) it._nk27=nk4;
      b={nhan:nk4, giao:dl27Giao(nk4,le,kg)};
      var ns=(it._goc&&typeof it._goc.ns==='number')?it._goc.ns:it.ns;
      if(ns>0){ b.ns=ns; b.gs=dl27Giao(ns,le,kg); }
    }
    b.nhan2=b.nhan3=b.nhan; b.giao2=b.giao3=b.giao;
    if(it._goc){ Object.keys(b).forEach(function(f){ it._goc[f]=b[f]; }); if(typeof ggTinhItem==='function') ggTinhItem(it); else Object.keys(b).forEach(function(f){ it[f]=b[f]; }); }
    else Object.keys(b).forEach(function(f){ it[f]=b[f]; });
    it._pct27=dl27Pct(kg);
  });
  return {kg:kg, pct:dl27Pct(kg), gtNgoi:gtNgoi, gtKeo:gtKeo, gtKinh:gtKinh};
}

// ---- tin Zalo 1 sản phẩm (2027) ----
function dl27DongMuc(txts, gia, f){ return gia.map(function(v,i){ return '   '+txts[i]+': '+f(v); }); }
function dl27ZaloNgoi(p, k, tenHienThi){
  var f=function(n){ return n>0?Math.round(n*(k||1)).toLocaleString('vi-VN')+'đ/viên':'–'; };
  var g=dl27NgoiGia(p)||[p.nhan,p.nhan,p.nhan2,p.nhan2];
  var L=['🏠 NGÓI ĐỒNG TÂM','📌 Mã: '+(tenHienThi||p.ten),'📐 Quy cách: '+p.kc+' · '+p.dong_goi,'━━━━━━━━━━━━━━'];
  if(p.le>0){ L.push('1. Giá niêm yết: '+f(p.le/(k||1))); L.push(''); }
  L.push('2. Giá đại lý nhận tại kho (theo giá trị đơn, tính theo giá niêm yết):');
  L=L.concat(dl27DongMuc(DL27.ngoiMocTxt,g,f));
  L.push(''); L.push(DL27_NOTE_GIAO);
  return L.join('\n');
}
function dl27ZaloKeo(p, k){
  var f=function(n){ return n>0?Math.round(n*(k||1)).toLocaleString('vi-VN')+'đ/bao':'–'; };
  var g=dl27KeoGia(p)||[p.nhan,p.nhan,p.nhan2];
  var L=['🧱 KEO ĐỒNG TÂM','📌 Mã: '+p.ten,'📐 Quy cách: '+(p.qc||p.kc||''),'━━━━━━━━━━━━━━'];
  if(p.le>0){ L.push('1. Giá niêm yết: '+f(p.le/(k||1))); L.push(''); }
  L.push('2. Giá đại lý nhận tại kho (theo giá trị đơn keo + chà ron, tính theo giá niêm yết):');
  L=L.concat(dl27DongMuc(DL27.keoMocTxt,g,f));
  L.push(''); L.push(DL27_NOTE_GIAO);
  return L.join('\n');
}
function dl27ZaloKinh(p){
  var vt=(typeof kinhVienTxt==='function')?function(n){ return kinhVienTxt(n,p); }:function(){ return ''; };
  var f=function(n){ return n>0?n.toLocaleString('vi-VN')+'đ/thùng'+vt(n):'–'; };
  var L=['💎 GẠCH KÍNH ĐỒNG TÂM','📌 Mã: '+p.ten,'📐 Kích cỡ: '+p.kc+'cm · '+p.dong_goi,'📏 Độ dày: 9.5cm','━━━━━━━━━━━━━━'];
  if(p.le>0){ L.push('1. Giá niêm yết: '+f(p.le)); L.push(''); }
  L.push('2. Giá đại lý nhận tại kho (theo giá trị đơn, tính theo giá niêm yết):');
  L=L.concat(dl27DongMuc(DL27.kinhMocTxt,DL27.kinh,f));
  L.push(''); L.push(DL27_NOTE_GIAO);
  return L.join('\n');
}

// ---- nhãn mức giá trên màn hình (2027) ----
var DL27_NHAN={ ngoi1:'Đơn <55tr', ngoi2:'Đơn ≥330tr', keo1:'Đơn <11tr', keo2:'Đơn ≥44tr', kinh1:'Đơn <5,5tr', kinh2:'5,5–16,5tr', kinh3:'Đơn ≥16,5tr' };
function dl27DoiNhanTinh(){
  if(!dl27On()) return;
  var doi=[['ĐẠI LÝ – DƯỚI 1.500 VIÊN','ĐẠI LÝ – ĐƠN DƯỚI 55 TRIỆU (THEO GIÁ NIÊM YẾT)'],['ĐẠI LÝ – TỪ 1.500 VIÊN','ĐẠI LÝ – ĐƠN TỪ 330 TRIỆU'],['< 50 bao','Đơn <11 triệu'],['≥ 50 bao','Đơn ≥44 triệu']];
  document.querySelectorAll('p').forEach(function(el){
    var t=(el.textContent||'').trim();
    doi.forEach(function(d){ if(t===d[0]) el.textContent=d[1]; });
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',dl27DoiNhanTinh); else setTimeout(dl27DoiNhanTinh,0);
setInterval(dl27DoiNhanTinh,300000);

// ---- ô "Tính giá giao" nhanh: mã + số lượng → kg, mức giao, giá ----
function dl27TimSP(q){
  q=String(q||'').trim().toUpperCase(); if(!q) return [];
  var out=[], add=function(arr,L){ (arr||[]).forEach(function(p){ var s=((p.ma||'')+' '+(p.ten||'')+' '+(p.tenHD||'')).toUpperCase(); if(s.indexOf(q)>=0) out.push({p:p,L:L}); }); };
  add(typeof DATA!=='undefined'?DATA:[],'gach'); add(typeof NGOI!=='undefined'?NGOI:[],'ngoi'); add(typeof KEO!=='undefined'?KEO:[],'keo');
  add(typeof KINH!=='undefined'?KINH:[],'kinh'); add(typeof TBVS!=='undefined'?TBVS:[],'tbvs');
  return out.slice(0,8);
}
var _dl27Sel=null;
function moTinhGiaGiao(){
  var bg=document.getElementById('dl27-bg');
  if(!bg){
    bg=document.createElement('div'); bg.id='dl27-bg';
    bg.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9990;display:flex;align-items:flex-end;justify-content:center';
    bg.innerHTML='<div id="dl27-box" style="background:var(--bg1,#fff);color:var(--t1,#222);width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:16px 16px 0 0;padding:16px 16px 22px;box-sizing:border-box;font-family:inherit">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:16px">🚚 Tính giá giao theo khối lượng</b><button type="button" onclick="dongTinhGiaGiao()" style="border:none;background:none;font-size:22px;cursor:pointer">✕</button></div>'
      +'<input id="dl27-q" placeholder="Gõ mã sản phẩm (VD 3060CLOUD011)" style="width:100%;box-sizing:border-box;padding:10px;border:1.5px solid #ccc;border-radius:10px;font-size:16px;font-family:inherit" oninput="dl27Goi()">'
      +'<div id="dl27-ds" style="margin-top:6px"></div>'
      +'<div id="dl27-sl-wrap" style="display:none;margin-top:10px"><div id="dl27-ten" style="font-weight:700;margin-bottom:6px"></div>'
      +'<div style="display:flex;gap:8px;align-items:center"><input id="dl27-sl" type="text" inputmode="decimal" placeholder="Số lượng" style="flex:1;padding:10px;border:1.5px solid #ccc;border-radius:10px;font-size:16px;font-family:inherit" oninput="dl27Tinh()"><span id="dl27-dv" style="font-size:13px;color:#666"></span></div>'
      +'<div id="dl27-kq" style="margin-top:10px;font-size:14px;line-height:1.6"></div>'
      +'<button type="button" id="dl27-copy" onclick="dl27Copy()" style="display:none;margin-top:10px;width:100%;padding:11px;border:none;border-radius:10px;background:#0068FF;color:#fff;font-weight:700;font-size:15px;cursor:pointer">📋 Copy báo giá giao gửi Zalo</button></div>'
      +'</div>';
    bg.addEventListener('click',function(e){ if(e.target===bg) dongTinhGiaGiao(); });
    document.body.appendChild(bg);
  }
  bg.style.display='flex'; _dl27Sel=null;
  document.getElementById('dl27-q').value=''; document.getElementById('dl27-ds').innerHTML='';
  document.getElementById('dl27-sl-wrap').style.display='none';
  setTimeout(function(){ var i=document.getElementById('dl27-q'); if(i) i.focus(); },50);
}
function dongTinhGiaGiao(){ var bg=document.getElementById('dl27-bg'); if(bg) bg.style.display='none'; }
function dl27Goi(){
  var ds=dl27TimSP(document.getElementById('dl27-q').value), el=document.getElementById('dl27-ds');
  el.innerHTML=ds.map(function(x,i){ return '<div onclick="dl27Chon('+i+')" style="padding:8px 6px;border-bottom:1px solid #eee;cursor:pointer;font-size:14px"><b>'+(x.p.ma||'')+'</b> <span style="color:#777">'+((x.L==='gach'?x.p.kc:x.p.ten)||'')+'</span></div>'; }).join('')||'<div style="font-size:12px;color:#888;padding:6px 2px">Không thấy mã nào khớp</div>';
  el._ds=ds;
}
function dl27Chon(i){
  var x=document.getElementById('dl27-ds')._ds[i]; if(!x) return; _dl27Sel=x;
  document.getElementById('dl27-ds').innerHTML='';
  document.getElementById('dl27-q').value=x.p.ma;
  document.getElementById('dl27-sl-wrap').style.display='block';
  document.getElementById('dl27-ten').textContent=(x.p.ma||'')+(x.p.ten&&x.p.ten!==x.p.ma?' – '+x.p.ten:'');
  document.getElementById('dl27-dv').textContent=x.L==='gach'?'m²':x.L==='ngoi'?'viên':x.L==='keo'?'bao':x.L==='kinh'?'thùng':(x.p.dvt||'cái');
  document.getElementById('dl27-sl').value=''; document.getElementById('dl27-kq').innerHTML=''; document.getElementById('dl27-copy').style.display='none';
  setTimeout(function(){ document.getElementById('dl27-sl').focus(); },50);
}
var _dl27Msg='';
function dl27Tinh(){
  var x=_dl27Sel; if(!x) return;
  var q=parseFloat(String(document.getElementById('dl27-sl').value).replace(',','.'))||0;
  var kq=document.getElementById('dl27-kq'), btn=document.getElementById('dl27-copy');
  if(!(q>0)){ kq.innerHTML=''; btn.style.display='none'; return; }
  var p=x.p, it={ma:p.ma, ten:p.tenHD||p.ten, kc:p.kc||p.qc||'', cat:p.cat, le:p.le||0, nhan:p.nhan||0, giao:p.giao||0, ns:0, gs:0, qty:q, loai:(x.L==='gach'?undefined:x.L)};
  var on=dl27On(), r=on?dl27ApGia([it]):null;
  var kg=dl27KgDong(it), pct=dl27Pct(kg), dv=document.getElementById('dl27-dv').textContent;
  var nk=it.nhan, gh=on?it.giao:dl27Giao(it.nhan,it.le,kg);
  var fm=function(n){ return Math.round(n).toLocaleString('vi-VN')+'đ'; };
  kq.innerHTML='Khối lượng: <b>'+(kg>0?Math.round(kg*10)/10+' kg':'chưa có số kg')+'</b> → mức giao <b>'+dl27PctTxt(kg)+'</b><br>'
    +'Nhận tại kho: <b>'+fm(nk)+'/'+dv+'</b> · tổng '+fm(nk*q)+'<br>'
    +'Đi giao: <b style="color:#0D47A1">'+fm(gh)+'/'+dv+'</b> · tổng '+fm(gh*q)
    +(on?'':'<br><span style="color:#E65100;font-size:12px">Chính sách giao theo kg áp dụng từ 01/01/2027.</span>')
    +'<br><span style="font-size:12px;color:#777">Tính cho riêng số lượng này. Đơn nhiều mã thì app cộng kg cả đơn ở màn Đơn hàng.</span>';
  _dl27Msg=['ĐỒNG TÂM – BÁO GIÁ ĐI GIAO','📌 Mã: '+p.ma,'📦 Số lượng: '+q.toLocaleString('vi-VN')+' '+dv+(kg>0?' (khoảng '+Math.round(kg).toLocaleString('vi-VN')+' kg)':''),'━━━━━━━━━━━━━━',
    '1. Giá nhận tại kho: '+fm(nk)+'/'+dv,'2. Giá đi giao: '+fm(gh)+'/'+dv,'   Thành tiền đi giao: '+fm(gh*q)].join('\n');
  btn.style.display='block';
}
function dl27Copy(){ if(_dl27Msg&&typeof copyZaloMsg==='function') copyZaloMsg(_dl27Msg); }
