// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Hai yêu cầu của Nam ở Lesson 02 (minh họa), để chạy thử: node script.js
const draftRequest = `Thêm phần việc sắp đến hạn vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ.
Chỉ tính việc chưa xong, hạn từ thứ Bảy đến hết thứ Hai.
Mỗi dòng ghi tên việc, người phụ trách và ngày hạn.`;
const framedRequest = `Mục tiêu: Thêm phần "Sắp đến hạn" vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ. Chỉ tính việc chưa xong,
hạn từ thứ Bảy 12/12 đến hết thứ Hai 14/12; mỗi dòng: tên việc ·
người phụ trách · ngày hạn.
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo vào bảng
tính; bảng tính đọc số sau dấu hai chấm ở các dòng Tổng số việc,
Đã xong, Quá hạn.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên bốn dòng đầu (bảng tính
đọc chúng). Không sửa test/report.test.js, không cài thêm gói.
Tiêu chí hoàn thành:
- node src/app.js 2026-12-11: phần "Sắp đến hạn" đúng một dòng
  "- Chuẩn bị demo · Bình · 14/12"; bốn dòng đầu vẫn là "Báo cáo tuần
  đến 11/12/2026", "Tổng số việc: 7", "Đã xong: 1", "Quá hạn: 4".
- npm test: # pass 4, # fail 0.
- git status --short test/: không in gì.`;
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Soát yêu cầu theo khung bốn phần =====
// reviewRequest(text)
//   Đầu vào: text - đoạn yêu cầu, mỗi phần bắt đầu bằng nhãn ở đầu dòng ("Mục tiêu:", "Bối cảnh:", ...).
//   Đầu ra:  { missing, weak, ready } theo quy tắc trong đề.
function reviewRequest(text) {
  const labels = ['Mục tiêu', 'Bối cảnh', 'Ràng buộc', 'Tiêu chí hoàn thành'];
  const sections = new Map(labels.map(label => [label, []]));
  let active;

  for (const line of text.normalize('NFC').split(/\r?\n/)) {
    const start = line.trimStart();
    const label = labels.find(name => start.startsWith(name + ':'));
    if (label) {
      active = sections.get(label);
      active.push(start.slice(label.length + 1));
    } else if (active) {
      active.push(line);
    }
  }

  // Dùng ranh giới chữ Unicode vì \b không nhận diện đúng từ tiếng Việt.
  const purpose = /(^|[^\p{L}\p{N}_])để(?![\p{L}\p{N}_])/iu;
  const fileName = /[\p{L}\p{N}_-]+\.js(?:on)?(?![\p{L}\p{N}_/-]|\.[\p{L}\p{N}_])/u;
  const vague = /(^|[^\p{L}\p{N}_])(linh tinh|cẩn thận|cho đẹp)(?![\p{L}\p{N}_])/iu;
  const command = /(^|[^\p{L}\p{N}_-])(node|npm|git)[ \t]+\S/u;

  const missing = [];
  const weak = [];
  for (const label of labels) {
    const content = sections.get(label).join('\n').trim();
    if (content === '') {
      missing.push(label);
    } else if (label === 'Mục tiêu' && !purpose.test(content)) {
      weak.push(label);
    } else if (label === 'Ràng buộc') {
      if (!fileName.test(content) || vague.test(content.replace(/\s+/g, ' '))) {
        weak.push(label);
      }
    } else if (label === 'Tiêu chí hoàn thành' && !command.test(content)) {
      weak.push(label);
    }
  }
  return { missing, weak, ready: missing.length === 0 && weak.length === 0 };
}

module.exports = { draftRequest, framedRequest, reviewRequest };

if (require.main === module) {
  console.log(reviewRequest(draftRequest));
  console.log(reviewRequest(framedRequest));
}
