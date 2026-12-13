// Quét thư mục Drive "Hình ảnh CTY sửa bổ sung thêm thông tin" -> anhcongty.json { khoá mã: id ảnh }
// Chạy: node cong-cu/cap-nhat-anh-cong-ty.cjs
const fs = require('fs'), path = require('path');
const GOC = '1MjfkF8ZPnock7g_b2SwLXIVk_VdDVTEy';
// Tệp đặt sai tên: đã soi mã IN TRÊN ẢNH (2026-12-13), dùng mã in trên ảnh
const SUA = {
  '60120_60120LANGBIANG003FP-H+ copy.png': '60120LANGBIANG004FP-H+',
  '60120_60120LANGBIANG007FP-H+ copy.png': '60120LANGBIANG008FP-H+',
  '60120_60120NILE005-H+ copy.png': '60120NILE005-H+',
  '3060DELUXE004-02.jpg': '3060DELUXE004',
  '3060DELUXE004-03.jpg': '3060DELUXE005',
  '8080_DONGVAN010-FP-H+-08.jpg': '8080DONGVAN009-FP-H+',
  '8080_DONGVAN010-FP-H+-09.jpg': '8080DONGVAN010-FP-H+',
  'VAMCOTAY005.jpg': '3060VAMCOTAY005',
  '4040_COTTOLA.jpg': 'COTTOLA',
  // Cùng mẫu, app ghi mã khác (anh Linh xác nhận 2026-12-13)
  '8080_FANSIPAN001-FP-H+.jpg': 'DTD8080FANSIPAN001-FP-H+',
  '8080_NAPOLEON003-H+.jpg': 'DTD8080NAPOLEON003-H+',
  '8080_NAPOLEON004-H+.jpg': 'DTD8080NAPOLEON004-H+',
  '8080_TRUONGSON002-FP-H+.jpg': 'DTD8080TRUONGSON002-FP-H+',
  'D3060ROXY003.jpg': 'D3060AROXY003'
};
// GIỮ LẠI, không đưa lên: hình khác hẳn viên gạch thật có tem mã đó (so với ảnh chụp trong app 2026-12-13).
// Công ty sửa ảnh xong thì xoá mã khỏi danh sách này rồi chạy lại.
const GIU = ['8080DONGVAN009-FP-H+', '8080DONGVAN010-FP-H+', '4080FAME002-H+'];
// Phải giống hàm khoa() trong anhcongty.js
const khoa = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'D').toUpperCase().replace(/-H\+?$/, '').replace(/[^A-Z0-9]/g, '');
const ds = [];
async function quet(id, p) {
  const r = await fetch('https://drive.google.com/embeddedfolderview?id=' + id + '#list');
  if (!r.ok) throw new Error('Không đọc được thư mục ' + p + ' (' + r.status + ')');
  const h = await r.text(), re = /<a href="([^"]+)"[^>]*>[\s\S]*?flip-entry-title">([^<]*)</g;
  let m; const con = [];
  while ((m = re.exec(h))) {
    const t = m[2].replace(/&amp;/g, '&'), f = m[1].match(/folders\/([\w-]+)/), d = m[1].match(/file\/d\/([\w-]+)/);
    if (f) { if (!/thiết kế/i.test(t.normalize('NFC'))) con.push([f[1], t]); }
    else if (d && /\.(jpe?g|png|webp)$/i.test(t)) ds.push({ id: d[1], t });
  }
  for (const c of con) await quet(c[0], p + '/' + c[1]);
}
(async () => {
  await quet(GOC, '');
  if (ds.length < 100) throw new Error('Chỉ thấy ' + ds.length + ' ảnh - dừng, không ghi đè');
  const out = {}, boQua = [];
  ds.forEach(x => {
    if (/^NGOIPHUKIEN_NGOI(NOC|RIA)\./.test(x.t)) return;   // ảnh chung không ghi màu: anh Linh bảo bỏ
    let ten = SUA[x.t];
    if (!ten) {
      ten = x.t.replace(/\.\w+$/, '').trim();
      if (/copy|\(\d+\)|-\d\d$/i.test(ten)) { boQua.push(x.t); return; }   // tên đáng ngờ: cần soi mã in trên ảnh
      ten = ten.replace(/^(\d+)_+\s*\1/, '$1').replace(/^NGOI(PHANG|SONG)_/, 'NGOILOP').replace(/^NGOIPHUKIEN_/, '');
    }
    const k = khoa(ten);
    if (GIU.some(g => khoa(g) === k)) return;
    if (!out[k]) out[k] = x.id;
  });
  fs.writeFileSync(path.join(__dirname, '..', 'anhcongty.json'), JSON.stringify(out));
  console.log(ds.length + ' ảnh, ' + Object.keys(out).length + ' mã. Tên đáng ngờ, chưa đưa lên: ' + (boQua.join(', ') || 'không có'));
})().catch(e => { console.error('LỖI: ' + e.message); process.exit(1); });
