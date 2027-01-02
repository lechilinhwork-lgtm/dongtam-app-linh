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
// Giá TRẢ SAU theo từng bảng giá trả trước (TBKD 235, PL05). Khoá = dãy giá trả trước.
var DL27_TS={
  '27200,26100,24300,22400':[27900,26800,25000,23200], '35200,33800,31400,29100':[36100,34700,32400,30000],
  '32100,30800,28700,26500':[33000,31700,29500,27400], '21400,20500,19100,17700':[21900,21100,19700,18200],
  '34400,33000,30700,28400':[35300,33900,31600,29300], '30800,29500,27500,25400':[31600,30300,28300,26200],
  '275000,264000,245700,227400':[282400,271400,253000,234700], '351400,337300,313900,290500':[360700,346700,323300,299800],
  '212900,198700,184500':[218500,204300,190100], '179000,167100,155200':[183800,171900,159900],
  '721900,673800,625600':[741100,693000,644900], '433100,404300,375400':[444700,415800,386900],
  '35400,33000,30700':[36300,34000,31600], '152900,142700,132500':[156900,146700,136500],
  '41900,39100,36300':[43000,40200,37400], '180200,168200,156200':[185000,173000,161000],
  '49800,46500,43200':[51100,47800,44500], '223700,208700,193800':[229600,214700,199800],
  '23600,22100,20500':[24300,22700,21100], '101900,95100,88300':[104600,97800,91100],
  '27900,26000,24200':[28600,26800,24900], '120100,112100,104100':[123300,115300,107300],
  '33200,31000,28800':[34100,31900,29700], '149100,139200,129200':[153100,143100,133200],
  '265800,259100,249200':[272400,265800,255800]
};
function dl27TsCua(tt){ return tt?(DL27_TS[tt.join(',')]||null):null; }
// Giá nhận kho TRẢ SAU của 1 dòng (đã định giá trả trước bằng dl27ApGia).
// Gạch, TBVS: trả sau = trả trước × 1,025 làm tròn trăm (đúng với toàn bộ bảng in).
function dl27NhanTraSau(it,p){
  var L=dl27Loai(it), q=parseFloat(it.qty)||0, le=it.le||(p&&p.le)||0, tt=null, moc=null, them=0;
  if(L==='ngoi'){ var i=dl27NgoiInfo(p||it)||dl27NgoiInfo(it); tt=i?DL27.ngoi[i.t==='NLL'?('NLL-'+i.ser):i.t]:null; moc=DL27.ngoiMoc; them=DL27.ngoiDC; }
  else if(L==='keo'){ tt=dl27KeoGia(it)||dl27KeoGia(p); moc=DL27.keoMoc; }
  else if(L==='kinh'){ tt=DL27.kinh; moc=DL27.kinhMoc; }
  var ts=dl27TsCua(tt);
  if(ts) return ts[dl27Muc(le*q,moc)]+them;
  return dl27TS(it.nhan||0);
}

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
  try{ dl27SuaGiaGach(); }catch(e){}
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

// ---- Sửa giá nhận kho gạch về giá TRẢ TRƯỚC (TBKD 235: trả trước = 80% giá lẻ, trả sau = trả trước × 1,025 làm tròn trăm).
// Nguồn giá của app (tab "Tổng hợp") đang ghi giá TRẢ SAU vào cột nhận kho. Chỉ sửa mã có giá nhận kho đúng bằng giá trả sau
// tính từ giá lẻ, để không đụng giá riêng/giá đặc biệt nào khác. Giá đi giao mặc định = trả trước + 3% giá lẻ (đơn > 500 kg).
function dl27TT(le){ return Math.round((le||0)*0.8); }
function dl27TS(tt){ return Math.round((tt||0)*1.025/100)*100; }
function dl27SuaGiaGach(){
  if(!dl27On()||typeof DATA==='undefined') return 0;
  try{ if(typeof laBanRieng==='function'&&laBanRieng()) return 0; }catch(e){}
  var n=0;
  DATA.forEach(function(p){
    if(!p||!(p.le>0)||!(p.nhan>0)||p._fromCT) return;
    var tt=dl27TT(p.le), ts=dl27TS(tt);
    if(Math.abs(p.nhan-ts)<=100 && p.nhan!==tt){ p.nhan=tt; p.giao=tt+Math.round(p.le*0.03); p._dl27sua=1; n++; }
  });
  return n;
}
(function(){
  if(typeof applyGiaGach==='function' && !applyGiaGach._dl27){
    var goc=applyGiaGach;
    var moi=function(res){ var r=goc.apply(this,arguments); try{ dl27SuaGiaGach(); }catch(e){} return r; };
    moi._dl27=1; window.applyGiaGach=moi;
  }
  try{ dl27SuaGiaGach(); }catch(e){}
  setInterval(function(){ try{ dl27SuaGiaGach(); }catch(e){} },60000);
})();

// ---- ô "Tính giá giao" nhanh: mã + số lượng → kg, mức giao, giá (giao diện điện thoại) ----
(function(){
  if(document.getElementById('dl27-css')) return;
  var c=document.createElement('style'); c.id='dl27-css';
  c.textContent=
   '#dl27-bg{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.45);display:none;justify-content:center;align-items:flex-start}'
  +'#dl27-box{background:var(--bg1,#fff);color:var(--t1,#1a1a1a);width:100%;max-width:560px;height:100%;height:100dvh;display:flex;flex-direction:column;box-sizing:border-box;font-family:inherit;overflow:hidden}'
  +'@media(min-width:620px){#dl27-bg{align-items:center}#dl27-box{height:auto;max-height:90vh;border-radius:16px}}'
  +'#dl27-hd{display:flex;align-items:center;gap:8px;padding:10px 8px 10px 16px;border-bottom:1px solid var(--bd,#eee);flex:0 0 auto}'
  +'#dl27-hd b{flex:1;font-size:17px}'
  +'.dl27-x{width:44px;height:44px;border:none;background:var(--bg2,#f3f3f3);border-radius:50%;font-size:20px;line-height:44px;cursor:pointer;color:inherit}'
  +'#dl27-bd{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px 18px}'
  +'#dl27-ft{flex:0 0 auto;padding:10px 16px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--bd,#eee);display:none;gap:8px;background:var(--bg1,#fff)}'
  +'.dl27-lb{font-size:12px;font-weight:700;color:var(--t2,#666);text-transform:uppercase;letter-spacing:.04em;margin:0 0 6px}'
  +'.dl27-srch{position:relative}'
  +'.dl27-srch input{width:100%;box-sizing:border-box;height:48px;padding:0 44px 0 40px;border:1.5px solid var(--bd2,#ccc);border-radius:12px;font-size:16px;font-family:inherit;background:var(--bg1,#fff);color:inherit}'
  +'.dl27-srch input:focus{outline:none;border-color:#1976D2}'
  +'.dl27-srch .ic{position:absolute;left:13px;top:13px;font-size:16px;opacity:.6}'
  +'.dl27-srch .cl{position:absolute;right:4px;top:4px;width:40px;height:40px;border:none;background:none;font-size:18px;color:var(--t3,#999);cursor:pointer;display:none}'
  +'.dl27-it{display:flex;align-items:center;gap:10px;width:100%;text-align:left;min-height:56px;padding:8px 10px;margin:0 0 6px;border:1px solid var(--bd,#e6e6e6);border-radius:12px;background:var(--bg1,#fff);color:inherit;font-family:inherit;cursor:pointer}'
  +'.dl27-it:active{background:var(--bg2,#f3f3f3)}'
  +'.dl27-tag{flex:0 0 auto;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:#E3F2FD;color:#0D47A1}'
  +'.dl27-it .m{flex:1;min-width:0}.dl27-it .m b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  +'.dl27-it .m span{display:block;font-size:12px;color:var(--t2,#666);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  +'.dl27-it .g{flex:0 0 auto;font-size:13px;font-weight:700;text-align:right}'
  +'.dl27-hint{font-size:13px;color:var(--t2,#666);padding:10px 2px;line-height:1.5}'
  +'.dl27-sp{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--bg2,#f5f5f5);margin-bottom:14px}'
  +'.dl27-sp .m{flex:1;min-width:0}.dl27-sp b{display:block;font-size:15px;word-break:break-all}.dl27-sp span{display:block;font-size:12px;color:var(--t2,#666);margin-top:2px}'
  +'.dl27-doi{flex:0 0 auto;height:36px;padding:0 12px;border:1.5px solid var(--bd2,#ccc);border-radius:999px;background:var(--bg1,#fff);color:inherit;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer}'
  +'.dl27-seg{display:flex;gap:6px;margin-bottom:8px}.dl27-seg button{flex:1;height:38px;border:1.5px solid var(--bd2,#ccc);border-radius:10px;background:var(--bg1,#fff);color:inherit;font-size:14px;font-weight:600;font-family:inherit;cursor:pointer}'
  +'.dl27-seg button.on{border-color:#1976D2;background:#E3F2FD;color:#0D47A1}'
  +'.dl27-step{display:flex;align-items:stretch;gap:8px}'
  +'.dl27-step button{flex:0 0 52px;height:52px;border:1.5px solid var(--bd2,#ccc);border-radius:12px;background:var(--bg1,#fff);color:inherit;font-size:24px;font-weight:700;cursor:pointer;font-family:inherit}'
  +'.dl27-step .wrap{flex:1;position:relative}'
  +'.dl27-step input{width:100%;box-sizing:border-box;height:52px;text-align:center;font-size:22px;font-weight:700;border:1.5px solid var(--bd2,#ccc);border-radius:12px;font-family:inherit;padding:0 46px 0 10px;background:var(--bg1,#fff);color:inherit}'
  +'.dl27-step input:focus{outline:none;border-color:#1976D2}'
  +'.dl27-step .dv{position:absolute;right:12px;top:16px;font-size:14px;color:var(--t2,#666);pointer-events:none}'
  +'.dl27-chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 2px}.dl27-chips button{height:34px;padding:0 12px;border:1px solid var(--bd,#ddd);border-radius:999px;background:var(--bg2,#f5f5f5);color:inherit;font-size:13px;font-family:inherit;cursor:pointer}'
  +'.dl27-qd{font-size:12px;color:var(--t2,#666);margin-top:6px;min-height:16px}'
  +'.dl27-kq{margin-top:14px;border:1.5px solid #BBDEFB;border-radius:14px;overflow:hidden}'
  +'.dl27-top{background:#E3F2FD;padding:12px 14px}.dl27-top .l{font-size:12px;color:#0D47A1;font-weight:700}'
  +'.dl27-top .v{font-size:26px;font-weight:800;color:#0D47A1;line-height:1.2}.dl27-top .v small{font-size:14px;font-weight:600}'
  +'.dl27-top .t{font-size:13px;color:#1565C0;margin-top:2px}'
  +'.dl27-bar{display:flex;gap:3px;margin:10px 0 4px}.dl27-bar div{flex:1;height:6px;border-radius:3px;background:#BBDEFB}.dl27-bar div.on{background:#1565C0}'
  +'.dl27-barl{display:flex;font-size:11px;color:#1565C0}.dl27-barl span{flex:1;text-align:center}'
  +'.dl27-rows{padding:6px 14px 10px}.dl27-r{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--bd,#e6e6e6);font-size:14px}.dl27-r:last-child{border-bottom:none}'
  +'.dl27-r span{color:var(--t2,#666)}.dl27-r b{text-align:right}'
  +'.dl27-tip{margin:0 14px 12px;padding:8px 10px;border-radius:10px;background:#FFF8E1;color:#8D6E00;font-size:13px;line-height:1.45}'
  +'.dl27-note{font-size:12px;color:var(--t3,#999);margin-top:10px;line-height:1.45}'
  +'#dl27-copy{flex:1;height:50px;border:none;border-radius:12px;background:#0068FF;color:#fff;font-size:16px;font-weight:700;font-family:inherit;cursor:pointer}';
  document.head.appendChild(c);
})();
var DL27_TAG={gach:'Gạch',ngoi:'Ngói',keo:'Keo',kinh:'Gạch kính',tbvs:'TBVS'};
function dl27Fm(n){ return Math.round(n||0).toLocaleString('vi-VN')+'đ'; }
function dl27Chuan(s){ return String(s||'').toUpperCase().replace(/[\s\-_.]/g,''); }
function dl27TimSP(q){
  var k=dl27Chuan(q); if(k.length<2) return [];
  var out=[], add=function(arr,L){ (arr||[]).forEach(function(p){ if(!p||!p.ma) return; var s=dl27Chuan((p.ma||'')+'|'+(p.ten||'')+'|'+(p.tenHD||'')+'|'+(p.kc||'')); if(s.indexOf(k)>=0) out.push({p:p,L:L,dau:dl27Chuan(p.ma).indexOf(k)===0||dl27Chuan(p.ten).indexOf(k)===0}); }); };
  add(typeof DATA!=='undefined'?DATA:[],'gach'); add(typeof NGOI!=='undefined'?NGOI:[],'ngoi'); add(typeof KEO!=='undefined'?KEO:[],'keo');
  add(typeof KINH!=='undefined'?KINH:[],'kinh'); add(typeof TBVS!=='undefined'?TBVS:[],'tbvs');
  out.sort(function(a,b){ return (b.dau?1:0)-(a.dau?1:0); });
  return out.slice(0,15);
}
var _dl27Sel=null, _dl27DonVi='m2', _dl27Msg='', _dl27Hist=false, _dl27TT='truoc';
function dl27DoiTT(t){ _dl27TT=(t==='sau')?'sau':'truoc'; document.getElementById('dl27-tt-truoc').classList.toggle('on',_dl27TT==='truoc'); document.getElementById('dl27-tt-sau').classList.toggle('on',_dl27TT==='sau'); dl27Tinh(); }
function dl27Dv(x){ if(!x) return ''; return x.L==='gach'?'m²':x.L==='ngoi'?'viên':x.L==='keo'?'bao':x.L==='kinh'?'thùng':(x.p.dvt||'cái'); }
function dl27Qc(x){ try{ return x&&x.L==='gach'&&typeof getQuyCach==='function'?getQuyCach(x.p.kc,x.p.cat,x.p.ma):null; }catch(e){ return null; } }
function moTinhGiaGiao(){
  var bg=document.getElementById('dl27-bg');
  if(!bg){
    bg=document.createElement('div'); bg.id='dl27-bg';
    bg.innerHTML='<div id="dl27-box" role="dialog" aria-label="Tính giá giao">'
      +'<div id="dl27-hd"><b>🚚 Tính giá giao</b><button type="button" class="dl27-x" onclick="dongTinhGiaGiao()" aria-label="Đóng">✕</button></div>'
      +'<div id="dl27-bd">'
        +'<div id="dl27-b1"><p class="dl27-lb">1. Chọn sản phẩm</p>'
          +'<div class="dl27-srch"><span class="ic">🔍</span><input id="dl27-q" type="search" autocomplete="off" autocapitalize="characters" enterkeyhint="search" placeholder="Gõ mã hoặc tên, VD CLOUD011" oninput="dl27Goi()"><button type="button" class="cl" id="dl27-cl" onclick="dl27XoaQ()" aria-label="Xoá">✕</button></div>'
          +'<div id="dl27-ds" style="margin-top:10px"></div></div>'
        +'<div id="dl27-b2" style="display:none">'
          +'<div class="dl27-sp"><div class="m"><b id="dl27-ten"></b><span id="dl27-sub"></span></div><button type="button" class="dl27-doi" onclick="dl27DoiMa()">Đổi mã</button></div>'
          +'<p class="dl27-lb">2. Số lượng khách lấy</p>'
          +'<div class="dl27-seg" id="dl27-seg" style="display:none"><button type="button" id="dl27-u-m2" onclick="dl27DoiDv(\'m2\')">Theo m²</button><button type="button" id="dl27-u-th" onclick="dl27DoiDv(\'thung\')">Theo thùng</button></div>'
          +'<div class="dl27-step"><button type="button" onclick="dl27Nhich(-1)" aria-label="Bớt">−</button><div class="wrap"><input id="dl27-sl" type="text" inputmode="decimal" enterkeyhint="done" placeholder="0" oninput="dl27Tinh()" onkeydown="if(event.key===\'Enter\')this.blur()"><span class="dv" id="dl27-dv"></span></div><button type="button" onclick="dl27Nhich(1)" aria-label="Thêm">+</button></div>'
          +'<div class="dl27-chips" id="dl27-chips"></div>'
          +'<p class="dl27-lb" style="margin-top:14px">3. Thanh toán</p>'
          +'<div class="dl27-seg" id="dl27-tt"><button type="button" id="dl27-tt-truoc" class="on" onclick="dl27DoiTT(\'truoc\')">Trả trước</button><button type="button" id="dl27-tt-sau" onclick="dl27DoiTT(\'sau\')">Trả sau</button></div>'
          +'<div class="dl27-qd" id="dl27-qd"></div>'
          +'<div id="dl27-kq"></div>'
        +'</div>'
      +'</div>'
      +'<div id="dl27-ft"><button type="button" id="dl27-copy" onclick="dl27Copy()">📋 Copy báo giá giao gửi Zalo</button></div>'
      +'</div>';
    bg.addEventListener('click',function(e){ if(e.target===bg) dongTinhGiaGiao(); });
    document.body.appendChild(bg);
    window.addEventListener('popstate',function(){ var b=document.getElementById('dl27-bg'); if(b&&b.style.display==='flex'){ _dl27Hist=false; dongTinhGiaGiao(true); } });
  }
  bg.style.display='flex'; document.body.style.overflow='hidden';
  try{ if(!_dl27Hist){ history.pushState({dl27:1},''); _dl27Hist=true; } }catch(e){}
  dl27DoiMa();
}
function dongTinhGiaGiao(tuBack){
  var bg=document.getElementById('dl27-bg'); if(bg) bg.style.display='none';
  document.body.style.overflow='';
  if(!tuBack && _dl27Hist){ _dl27Hist=false; try{ history.back(); }catch(e){} }
}
function dl27XoaQ(){ var q=document.getElementById('dl27-q'); q.value=''; dl27Goi(); q.focus(); }
function dl27DoiMa(){
  _dl27Sel=null; _dl27Msg='';
  document.getElementById('dl27-b1').style.display='block';
  document.getElementById('dl27-b2').style.display='none';
  document.getElementById('dl27-ft').style.display='none';
  document.getElementById('dl27-q').value=''; dl27Goi();
  setTimeout(function(){ var i=document.getElementById('dl27-q'); if(i) i.focus(); },80);
}
function dl27Goi(){
  var q=document.getElementById('dl27-q').value, el=document.getElementById('dl27-ds');
  document.getElementById('dl27-cl').style.display=q?'block':'none';
  var ds=dl27TimSP(q); el._ds=ds;
  if(dl27Chuan(q).length<2){ el.innerHTML='<div class="dl27-hint">Gõ ít nhất 2 ký tự của mã hoặc tên. Có đủ gạch, ngói, keo, gạch kính và thiết bị vệ sinh.</div>'; return; }
  if(!ds.length){ el.innerHTML='<div class="dl27-hint">Không thấy sản phẩm nào khớp. Bạn thử gõ ngắn hơn, VD chỉ phần số hoặc tên dòng.</div>'; return; }
  el.innerHTML=ds.map(function(x,i){
    var p=x.p, sub=[x.L==='gach'?p.kc:(p.kc||p.qc||''), p.ten&&p.ten!==p.ma?p.ten:''].filter(Boolean).join(' · ');
    return '<button type="button" class="dl27-it" onclick="dl27Chon('+i+')"><span class="dl27-tag">'+DL27_TAG[x.L]+'</span>'
      +'<span class="m"><b>'+(p.ma||'')+'</b><span>'+sub+'</span></span>'
      +'<span class="g">'+(p.le>0?dl27Fm(p.le):'')+'<br><span style="font-size:11px;font-weight:400;color:var(--t2,#666)">/'+dl27Dv(x)+'</span></span></button>';
  }).join('');
}
function dl27Chon(i){
  var x=document.getElementById('dl27-ds')._ds[i]; if(!x) return; _dl27Sel=x;
  var p=x.p, qc=dl27Qc(x);
  document.getElementById('dl27-b1').style.display='none';
  document.getElementById('dl27-b2').style.display='block';
  document.getElementById('dl27-ten').textContent=p.ma||'';
  document.getElementById('dl27-sub').textContent=[DL27_TAG[x.L], x.L==='gach'?p.kc:(p.kc||p.qc||''), p.le>0?'Niêm yết '+dl27Fm(p.le)+'/'+dl27Dv(x):''].filter(Boolean).join(' · ');
  _dl27DonVi=(x.L==='gach'&&qc&&qc.m2>0)?'thung':'sp';
  document.getElementById('dl27-seg').style.display=(x.L==='gach'&&qc&&qc.m2>0)?'flex':'none';
  document.getElementById('dl27-sl').value='';
  dl27DatDv();
  document.getElementById('dl27-kq').innerHTML='';
  document.getElementById('dl27-ft').style.display='none';
  setTimeout(function(){ document.getElementById('dl27-sl').focus(); },80);
}
function dl27DatDv(){
  var x=_dl27Sel; if(!x) return;
  var th=_dl27DonVi==='thung';
  document.getElementById('dl27-u-m2').classList.toggle('on',!th);
  document.getElementById('dl27-u-th').classList.toggle('on',th);
  document.getElementById('dl27-dv').textContent=th?'thùng':dl27Dv(x);
  var goi={gach:th?[5,10,30,100]:[10,50,100,300],ngoi:[500,1000,2000,5000],keo:[10,20,50,100],kinh:[10,20,50,100],tbvs:[1,2,5,10]}[x.L]||[1,5,10];
  document.getElementById('dl27-chips').innerHTML=goi.map(function(n){ return '<button type="button" onclick="dl27Dat('+n+')">'+n.toLocaleString('vi-VN')+' '+(th?'thùng':dl27Dv(x))+'</button>'; }).join('');
}
function dl27DoiDv(u){
  var x=_dl27Sel, qc=dl27Qc(x); if(!x||!qc||!(qc.m2>0)) return;
  var v=dl27SoNhap(); var cu=_dl27DonVi;
  _dl27DonVi=(u==='thung')?'thung':'sp';
  if(v>0 && cu!==_dl27DonVi){ var nv=_dl27DonVi==='thung'?Math.ceil(v/qc.m2-1e-9):Math.round(v*qc.m2*100)/100; document.getElementById('dl27-sl').value=String(nv).replace('.',','); }
  dl27DatDv(); dl27Tinh();
}
function dl27SoNhap(){
  var t=String(document.getElementById('dl27-sl').value||'').replace(/\s/g,'');
  if(t.indexOf(',')>=0) t=t.replace(/\./g,'').replace(',','.');          // 1.234,5 hoặc 10,8
  else if(/^\d{1,3}(\.\d{3})+$/.test(t)) t=t.replace(/\./g,'');        // 1.000 = một nghìn
  return parseFloat(t)||0;                                                // 10.8 = mười phẩy tám
}
function dl27Dat(n){ document.getElementById('dl27-sl').value=String(n); dl27Tinh(); }
function dl27Nhich(d){
  var x=_dl27Sel; if(!x) return;
  var v=dl27SoNhap(), qc=dl27Qc(x), buoc=1;
  if(x.L==='gach'&&_dl27DonVi!=='thung'&&qc&&qc.m2>0) buoc=qc.m2;
  else if(x.L==='ngoi'){ var pk=String(x.p.dong_goi||'').match(/(\d+)\s*v/i); buoc=pk?parseInt(pk[1]):1; }
  var nv=Math.max(0,Math.round((v+d*buoc)*100)/100);
  document.getElementById('dl27-sl').value=nv?String(nv).replace('.',','):''; dl27Tinh();
}
function dl27Tinh(){
  var x=_dl27Sel; if(!x) return;
  var nhap=dl27SoNhap(), qc=dl27Qc(x), th=_dl27DonVi==='thung'&&qc&&qc.m2>0;
  var q=th?Math.round(nhap*qc.m2*10000)/10000:nhap;
  var kq=document.getElementById('dl27-kq'), ft=document.getElementById('dl27-ft'), qd=document.getElementById('dl27-qd');
  qd.textContent='';
  if(!(q>0)){ kq.innerHTML=''; ft.style.display='none'; _dl27Msg=''; return; }
  var p=x.p, it={ma:p.ma, ten:p.tenHD||p.ten, kc:p.kc||p.qc||'', cat:p.cat, le:p.le||0, nhan:p.nhan||0, giao:p.giao||0, ns:0, gs:0, qty:q, loai:(x.L==='gach'?undefined:x.L)};
  var on=dl27On(); if(on) dl27ApGia([it]);
  var kg=dl27KgDong(it), pct=dl27Pct(kg), dv=dl27Dv(x);
  var sau=_dl27TT==='sau';
  var nk=sau?dl27NhanTraSau(it,p):it.nhan, gh=(on&&!sau)?it.giao:dl27Giao(nk,it.le||p.le||0,kg);
  var ttTxt=sau?'trả sau':'trả trước';
  if(x.L==='gach'){ try{ var sv=tinhSoVien(it); if(sv&&sv.soVien){ qd.textContent=(th?'= '+String(q).replace('.',',')+' m² · ':'')+(qc&&qc.m2>0?'≈ '+(Math.round(q/qc.m2*10)/10).toString().replace('.',',')+' thùng · ':'')+sv.soVien.toLocaleString('vi-VN')+' viên'; } }catch(e){} }
  var muc=kg<200?0:(kg<=500?1:2);
  var moc='';
  if(on&&x.L==='ngoi') moc=DL27.ngoiMocTxt[dl27Muc((p.le||0)*q,DL27.ngoiMoc)];
  else if(on&&x.L==='keo') moc=DL27.keoMocTxt[dl27Muc((p.le||0)*q,DL27.keoMoc)];
  else if(on&&x.L==='kinh') moc=DL27.kinhMocTxt[dl27Muc((p.le||0)*q,DL27.kinhMoc)];
  var tip='';
  if(kg>0&&muc<2){ var kgDv=kg/q, can=(muc===0?200:500.01)-kg, them=Math.ceil(can/kgDv*(th?1/qc.m2:1)); if(them>0&&isFinite(them)) tip='💡 Lấy thêm khoảng <b>'+them.toLocaleString('vi-VN')+' '+(th?'thùng':dv)+'</b> (≈ '+Math.ceil(can).toLocaleString('vi-VN')+' kg) là đơn xuống mức <b>+'+(muc===0?'4':'3')+'%</b>.'; }
  kq.innerHTML='<div class="dl27-kq">'
    +'<div class="dl27-top"><div class="l">GIÁ ĐI GIAO · '+ttTxt.toUpperCase()+'</div><div class="v">'+dl27Fm(gh)+'<small>/'+dv+'</small></div>'
    +'<div class="t">Thành tiền '+dl27Fm(gh*q)+'</div>'
    +'<div class="dl27-bar"><div class="'+(muc===0?'on':'')+'"></div><div class="'+(muc===1?'on':'')+'"></div><div class="'+(muc===2?'on':'')+'"></div></div>'
    +'<div class="dl27-barl"><span>&lt;200 kg · +5%</span><span>200–500 kg · +4%</span><span>&gt;500 kg · +3%</span></div></div>'
    +'<div class="dl27-rows">'
      +'<div class="dl27-r"><span>Khối lượng</span><b>'+(kg>0?(Math.round(kg*10)/10).toLocaleString('vi-VN')+' kg':'chưa có số kg')+'</b></div>'
      +'<div class="dl27-r"><span>Nhận tại kho ('+ttTxt+')</span><b>'+dl27Fm(nk)+'/'+dv+'</b></div>'
      +'<div class="dl27-r"><span>Tổng nhận kho</span><b>'+dl27Fm(nk*q)+'</b></div>'
      +'<div class="dl27-r"><span>Chênh lệch đi giao</span><b>+'+dl27Fm((gh-nk)*q)+'</b></div>'
      +(moc?'<div class="dl27-r"><span>Mốc giá đại lý</span><b>'+moc+'</b></div>':'')
    +'</div>'
    +(tip?'<div class="dl27-tip">'+tip+'</div>':'')
    +'</div>'
    +'<div class="dl27-note">'+(on?'':'Chính sách giao theo kg áp dụng từ 01/01/2027. ')+'Tính riêng cho mã này. Đơn nhiều mã thì app cộng kg cả đơn ở màn Đơn hàng.</div>';
  var slTxt=th?nhap.toLocaleString('vi-VN')+' thùng ('+String(q).replace('.',',')+' m²)':q.toLocaleString('vi-VN')+' '+dv;
  _dl27Msg=['ĐỒNG TÂM – BÁO GIÁ ĐI GIAO','📌 Mã: '+p.ma,'📦 Số lượng: '+slTxt+(kg>0?' · khoảng '+Math.round(kg).toLocaleString('vi-VN')+' kg':''),'━━━━━━━━━━━━━━',
    '💳 Thanh toán: '+(sau?'Trả sau':'Trả trước'),'1. Giá nhận tại kho: '+dl27Fm(nk)+'/'+dv,'2. Giá đi giao: '+dl27Fm(gh)+'/'+dv,'   Thành tiền đi giao: '+dl27Fm(gh*q)].join('\n');
  ft.style.display='flex';
}
function dl27Copy(){ if(_dl27Msg&&typeof copyZaloMsg==='function') copyZaloMsg(_dl27Msg); }
