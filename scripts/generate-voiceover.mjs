import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('d:/BaiHTTQT/public/voiceover');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SCENES = [
  'Chào mừng đến với Smart Enterprise 3D, hệ thống quản trị doanh nghiệp thông minh tích hợp trí tuệ nhân tạo, điều hành bởi Giám đốc Hoàng Đức Anh và Phó Giám đốc Bùi Xuân Diệu.',
  'Trụ sở công ty được số hóa thành tòa nhà kính 3 tầng cắt lớp hiện đại, gồm 8 phòng ban, hơn 45 nhân sự 3D, màn hình LED mặt tiền, bản đồ 2D và chu kỳ thời tiết ngày đêm sống động.',
  'Tại tầng 3 là Phòng Giám đốc Hoàng Đức Anh và Phòng Phó Giám đốc Bùi Xuân Diệu, nơi ký duyệt số đề xuất AI và ra lệnh trực tiếp cho nhân viên bằng giọng nói tiếng Việt.',
  'Lõi Trung tâm AI xuyên 3 tầng đóng vai trò bộ não dữ liệu, đồng bộ toàn tập đoàn chỉ trong 18 mili giây, dự báo doanh thu 18,4 tỷ đồng với hiệu suất vận hành 98,8 phần trăm.',
  'Khi Giám đốc nói Báo cáo, nhân viên đi thang máy kính lên tầng 3 trình bày kết quả, cùng tính năng họp khẩn cấp tại Phòng Họp AI, kho robot AGV và 4 trạm sạc xe điện thông minh.',
  'Hệ thống tích hợp trả lương tự động cho 45 nhân sự với quỹ lương 1,485 tỷ đồng, bản đồ nhiệt hiệu suất 3D và tự động tổng hợp báo cáo cuối ngày gửi thẳng về Zalo Bot.',
  'Smart Enterprise 3D, giải pháp chuyển đổi số toàn diện cho doanh nghiệp hiện đại. Xin trân trọng cảm ơn quý thầy cô và ban lãnh đạo đã theo dõi.',
];

// Split long Vietnamese text into <=180 char chunks for Google TTS endpoint and concatenate MP3 buffers
function splitChunks(text, maxLen = 170) {
  const parts = text.split(/(?<=[,.!?;])\s+/);
  const chunks = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).trim().length > maxLen && cur) {
      chunks.push(cur.trim());
      cur = p;
    } else {
      cur = (cur + ' ' + p).trim();
    }
  }
  if (cur) chunks.push(cur.trim());
  return chunks;
}

async function fetchTtsChunk(text) {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

for (let i = 0; i < SCENES.length; i++) {
  const chunks = splitChunks(SCENES[i]);
  const bufs = [];
  for (const ch of chunks) {
    bufs.push(await fetchTtsChunk(ch));
  }
  const combined = Buffer.concat(bufs);
  const outPath = path.join(OUT_DIR, `scene_${i}.mp3`);
  fs.writeFileSync(outPath, combined);
  console.log(`Saved ${outPath} (${combined.length} bytes)`);
}
console.log('ALL_VOICEOVER_READY');
