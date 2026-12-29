import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pptx.author = 'Giám đốc Hoàng Đức Anh & Phó Giám đốc Bùi Xuân Diệu';
pptx.company = 'Smart Enterprise AI';
pptx.title = 'Hệ thống Quản trị Doanh nghiệp Thông minh tích hợp Trí tuệ nhân tạo';

// Theme Palette (Cyber Blue + Executive Gold)
const C = {
  bg: '071124',
  bgAlt: '0B1833',
  card: '0F2142',
  cardDark: '0A162D',
  cyan: '00F5FF',
  sky: '38BDF8',
  blue: '2563EB',
  gold: 'FFB000',
  orange: 'F97316',
  green: '4ADE80',
  white: 'F8FAFC',
  muted: '94A3B8',
  border: '1E3A5F',
};

const FONT = 'Segoe UI';

const IMG_CONCEPT_1 =
  'C:/Users/Lenovo/.gemini/antigravity/brain/e8446418-2b3e-4059-a731-6a3e4f10620e/.user_uploaded/media_1796701954541_670fcc34.jpg';
const IMG_CONCEPT_2 =
  'C:/Users/Lenovo/.gemini/antigravity/brain/e8446418-2b3e-4059-a731-6a3e4f10620e/.user_uploaded/media_1797301961979_c936d609.jpg';

const hasImg1 = fs.existsSync(IMG_CONCEPT_1);
const hasImg2 = fs.existsSync(IMG_CONCEPT_2);

function addBaseChrome(slide, pageNum, kicker, title) {
  slide.background = { color: C.bg };

  // Subtle top neon accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.06,
    fill: { color: C.cyan },
    line: { color: C.cyan, width: 0 },
  });

  // Header kicker & title
  slide.addText(kicker.toUpperCase(), {
    x: 0.6,
    y: 0.32,
    w: 9.5,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: C.gold,
    charSpacing: 2,
  });

  slide.addText(title, {
    x: 0.6,
    y: 0.58,
    w: 11.8,
    h: 0.55,
    fontFace: FONT,
    fontSize: 24,
    bold: true,
    color: C.white,
  });

  // Header divider line
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.6,
    y: 1.2,
    w: 12.13,
    h: 0.02,
    fill: { color: C.border },
    line: { width: 0 },
  });

  // Footer
  slide.addText('SMART ENTERPRISE 3D  •  GĐ HOÀNG ĐỨC ANH  &  PGĐ BÙI XUÂN DIỆU', {
    x: 0.6,
    y: 7.05,
    w: 9.5,
    h: 0.3,
    fontFace: FONT,
    fontSize: 9.5,
    color: C.muted,
  });

  slide.addText(`${pageNum} / 12`, {
    x: 11.5,
    y: 7.05,
    w: 1.23,
    h: 0.3,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.cyan,
    align: 'right',
  });
}

function addCard(slide, { x, y, w, h, borderColor = C.border, fillColor = C.card }) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.14,
    fill: { color: fillColor },
    line: { color: borderColor, width: 1.2 },
  });
}

// ============================================================================
// SLIDE 1: TRANG BÌA (TITLE SLIDE)
// ============================================================================
{
  const slide = pptx.addSlide();
  slide.background = { color: C.bg };

  // Top & bottom glowing trim
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.cyan }, line: { width: 0 } });
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 7.42, w: 13.333, h: 0.08, fill: { color: C.gold }, line: { width: 0 } });

  // Left hero column
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.65,
    y: 0.85,
    w: 3.1,
    h: 0.42,
    rectRadius: 0.2,
    fill: { color: '0F2B52' },
    line: { color: C.cyan, width: 1.2 },
  });
  slide.addText('SMART ENTERPRISE 3D • DIGITAL TWIN', {
    x: 0.72,
    y: 0.9,
    w: 2.96,
    h: 0.32,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.cyan,
    align: 'center',
  });

  slide.addText('HỆ THỐNG QUẢN TRỊ\nDOANH NGHIỆP THÔNG MINH\nTÍCH HỢP TRÍ TUỆ NHÂN TẠO', {
    x: 0.65,
    y: 1.48,
    w: 5.9,
    h: 2.3,
    fontFace: FONT,
    fontSize: 30,
    bold: true,
    color: C.white,
    lineSpacingMultiple: 1.15,
  });

  slide.addText(
    'Mô hình làm việc 3D trực quan hóa toàn bộ hoạt động tập đoàn kết nối thời gian thực với Trung Tâm AI (Neural Core), tối ưu ra quyết định và tự động hóa 8 phân khu chức năng.',
    {
      x: 0.65,
      y: 3.85,
      w: 5.6,
      h: 1.1,
      fontFace: FONT,
      fontSize: 13.5,
      color: C.muted,
      lineSpacingMultiple: 1.3,
    }
  );

  // Leadership Executive Cards
  addCard(slide, { x: 0.65, y: 5.2, w: 2.75, h: 1.15, borderColor: C.gold, fillColor: C.cardDark });
  slide.addText('GIÁM ĐỐC ĐIỀU HÀNH', {
    x: 0.82,
    y: 5.34,
    w: 2.4,
    h: 0.25,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.gold,
  });
  slide.addText('Hoàng Đức Anh', {
    x: 0.82,
    y: 5.62,
    w: 2.4,
    h: 0.4,
    fontFace: FONT,
    fontSize: 16.5,
    bold: true,
    color: C.white,
  });
  slide.addText('Định hướng & Phê duyệt chiến lược', {
    x: 0.82,
    y: 6.0,
    w: 2.4,
    h: 0.25,
    fontFace: FONT,
    fontSize: 9.5,
    color: C.muted,
  });

  addCard(slide, { x: 3.55, y: 5.2, w: 2.75, h: 1.15, borderColor: C.cyan, fillColor: C.cardDark });
  slide.addText('PHÓ GIÁM ĐỐC', {
    x: 3.72,
    y: 5.34,
    w: 2.4,
    h: 0.25,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.cyan,
  });
  slide.addText('Bùi Xuân Diệu', {
    x: 3.72,
    y: 5.62,
    w: 2.4,
    h: 0.4,
    fontFace: FONT,
    fontSize: 16.5,
    bold: true,
    color: C.white,
  });
  slide.addText('Giám sát AI & Điều phối vận hành', {
    x: 3.72,
    y: 6.0,
    w: 2.4,
    h: 0.25,
    fontFace: FONT,
    fontSize: 9.5,
    color: C.muted,
  });

  // Right visual preview frame
  addCard(slide, { x: 6.55, y: 0.85, w: 6.2, h: 5.5, borderColor: C.cyan, fillColor: C.cardDark });
  if (hasImg2) {
    slide.addImage({ path: IMG_CONCEPT_2, x: 6.67, y: 0.97, w: 5.96, h: 4.55 });
  }
  slide.addText('MÔ HÌNH TÒA NHÀ 3 TẦNG DIGITAL TWIN • 8 PHÂN KHU • 45+ NHÂN SỰ • TRUNG TÂM AI', {
    x: 6.67,
    y: 5.68,
    w: 5.96,
    h: 0.5,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: C.sky,
    align: 'center',
  });
}

// ============================================================================
// SLIDE 2: BỐI CẢNH & BÀI TOÁN QUẢN TRỊ DOANH NGHIỆP
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 2, '01 • Bối cảnh & Mục tiêu', 'Thách thức Doanh nghiệp Truyền thống & Giải pháp Smart Enterprise AI');

  // Left: Challenges
  addCard(slide, { x: 0.6, y: 1.5, w: 5.85, h: 5.2, borderColor: C.orange, fillColor: C.cardDark });
  slide.addText('THÁCH THỨC QUẢN TRỊ TRUYỀN THỐNG', {
    x: 0.88,
    y: 1.75,
    w: 5.3,
    h: 0.4,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.orange,
  });

  const challenges = [
    ['Dữ liệu phân mảnh (Data Silos)', 'Phòng Nhân sự, Kế toán, Kinh doanh và Kho dùng công cụ rời rạc, khó tổng hợp báo cáo kịp thời.'],
    ['Ra quyết định chậm & thiếu dự báo', 'Ban Giám Đốc phải chờ báo cáo thủ công cuối tháng thay vì nhìn thấy biến động theo thời gian thực.'],
    ['Chi phí vận hành & tồn kho cao', 'Kiểm kê kho thủ công dễ sai lệch, chậm phát hiện thiếu hụt mã hàng hoặc lãng phí ngân sách.'],
    ['Thiếu trực quan tổng thể', 'Các bảng số liệu tĩnh khó bao quát đồng thời trạng thái vận hành liên phòng ban.'],
  ];
  challenges.forEach(([h, d], i) => {
    const yy = 2.3 + i * 1.05;
    slide.addText(`▸  ${h}`, { x: 0.88, y: yy, w: 5.3, h: 0.3, fontFace: FONT, fontSize: 13, bold: true, color: C.white });
    slide.addText(d, { x: 1.15, y: yy + 0.32, w: 5.0, h: 0.58, fontFace: FONT, fontSize: 11, color: C.muted });
  });

  // Right: Solution
  addCard(slide, { x: 6.85, y: 1.5, w: 5.88, h: 5.2, borderColor: C.cyan, fillColor: C.card });
  slide.addText('GIẢI PHÁP SMART ENTERPRISE 3D + AI', {
    x: 7.13,
    y: 1.75,
    w: 5.3,
    h: 0.4,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.cyan,
  });

  const solutions = [
    ['Trung Tâm AI Hợp nhất (Neural Core)', 'Thu thập dữ liệu 8 phân khu qua 9 luồng quang học với độ trễ chỉ 18ms, đồng bộ 24/7.'],
    ['Dự báo & Đề xuất Ký duyệt Thông minh', 'AI tự phân tích doanh thu, dòng tiền, tồn kho và gửi đề xuất sẵn sàng cho Ban Giám Đốc ký số.'],
    ['Tự động hóa Kho & Chấm công AI', 'Robot AGV, băng chuyền laser, cánh tay robot và cổng AI FaceID giảm tới 68% thao tác thủ công.'],
    ['Không gian Digital Twin 3D Tương tác', 'Trực quan hóa toàn bộ trụ sở, 45+ nhân sự và mô phỏng kịch bản nghiệp vụ sống động.'],
  ];
  solutions.forEach(([h, d], i) => {
    const yy = 2.3 + i * 1.05;
    slide.addText(`✓  ${h}`, { x: 7.13, y: yy, w: 5.3, h: 0.3, fontFace: FONT, fontSize: 13, bold: true, color: C.green });
    slide.addText(d, { x: 7.4, y: yy + 0.32, w: 5.0, h: 0.58, fontFace: FONT, fontSize: 11, color: C.white });
  });
}

// ============================================================================
// SLIDE 3: KIẾN TRÚC TỔNG THỂ & TRUNG TÂM AI (NEURAL CORE)
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 3, '02 • Kiến trúc Hệ thống', 'Trung Tâm AI (Neural Core) — Bộ não Điều phối Toàn Doanh nghiệp');

  // Visual on left
  addCard(slide, { x: 0.6, y: 1.48, w: 6.3, h: 5.25, borderColor: C.cyan, fillColor: C.cardDark });
  if (hasImg1) {
    slide.addImage({ path: IMG_CONCEPT_1, x: 0.72, y: 1.6, w: 6.06, h: 4.15 });
  }
  slide.addText('Sơ đồ bố trí trụ sở bát giác xoay quanh lõi Trung Tâm AI Hologram 3D', {
    x: 0.72,
    y: 5.95,
    w: 6.06,
    h: 0.5,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: C.sky,
    align: 'center',
  });

  // 3 Pillars of AI Center on right
  const pillars = [
    {
      tag: '01 • PHÂN TÍCH (ANALYTICS)',
      color: C.cyan,
      desc: 'Xử lý 14,820 luồng dữ liệu/giây từ Nhân sự, Kế toán, IT, Kinh doanh, Marketing, Kho, Phòng Họp và Lễ tân.',
    },
    {
      tag: '02 • DỰ BÁO (FORECASTING)',
      color: C.gold,
      desc: 'Mô hình học sâu đạt độ chính xác 96.4%: dự báo doanh thu 30 ngày (+22.8%), nhu cầu nhập kho và biến động dòng tiền.',
    },
    {
      tag: '03 • TỐI ƯU (OPTIMIZATION)',
      color: C.green,
      desc: 'Tự động điều phối 4,290 tác vụ/ngày: tối ưu lộ trình 2 Robot AGV, phân bổ ca trực nhân sự và cảnh báo rủi ro tức thì.',
    },
  ];

  pillars.forEach((p, idx) => {
    const yy = 1.48 + idx * 1.82;
    addCard(slide, { x: 7.15, y: yy, w: 5.58, h: 1.62, borderColor: p.color, fillColor: C.card });
    slide.addText(p.tag, { x: 7.4, y: yy + 0.2, w: 5.1, h: 0.32, fontFace: FONT, fontSize: 13.5, bold: true, color: p.color });
    slide.addText(p.desc, {
      x: 7.4,
      y: yy + 0.58,
      w: 5.1,
      h: 0.88,
      fontFace: FONT,
      fontSize: 11.8,
      color: C.white,
      lineSpacingMultiple: 1.25,
    });
  });
}

// ============================================================================
// SLIDE 4: BAN GIÁM ĐỐC — ĐIỀU HÀNH CHIẾN LƯỢC
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 4, '03 • Ban Giám Đốc', 'Trung tâm Điều hành Chiến lược — Ký duyệt Số & Trợ lý AI');

  // Director Card
  addCard(slide, { x: 0.6, y: 1.5, w: 5.9, h: 3.35, borderColor: C.gold, fillColor: C.card });
  slide.addText('GIÁM ĐỐC ĐIỀU HÀNH', { x: 0.88, y: 1.72, w: 5.3, h: 0.28, fontFace: FONT, fontSize: 11, bold: true, color: C.gold });
  slide.addText('HOÀNG ĐỨC ANH', { x: 0.88, y: 2.02, w: 5.3, h: 0.45, fontFace: FONT, fontSize: 22, bold: true, color: C.white });
  slide.addText(
    '•  Giám sát màn hình Bản đồ Toàn cầu (Global Telemetry) theo dõi mạng lưới khách hàng & KPI toàn tập đoàn.\n' +
      '•  Nhận báo cáo tổng hợp tự động và đề xuất ngân sách/chiến lược từ Trung Tâm AI.\n' +
      '•  Ký duyệt số trực tiếp trên giao diện 3D và điều khiển nhân vật di chuyển khảo sát từng phòng ban.',
    { x: 0.88, y: 2.6, w: 5.35, h: 2.05, fontFace: FONT, fontSize: 12, color: C.white, lineSpacingMultiple: 1.35 }
  );

  // Deputy Director Card
  addCard(slide, { x: 6.82, y: 1.5, w: 5.9, h: 3.35, borderColor: C.cyan, fillColor: C.card });
  slide.addText('PHÓ GIÁM ĐỐC', { x: 7.1, y: 1.72, w: 5.3, h: 0.28, fontFace: FONT, fontSize: 11, bold: true, color: C.cyan });
  slide.addText('BÙI XUÂN DIỆU', { x: 7.1, y: 2.02, w: 5.3, h: 0.45, fontFace: FONT, fontSize: 22, bold: true, color: C.white });
  slide.addText(
    '•  Trực tiếp theo dõi màn hình AI Neural Core, kiểm soát độ tin cậy mô hình dự báo và an toàn vận hành.\n' +
      '•  Điều phối liên thông 8 phòng ban, duy trì tỉ lệ hoàn thành SLA đạt 99.1%.\n' +
      '•  Phê duyệt phương án tối ưu 18 luồng quy trình nội bộ giúp tiết kiệm 32% thời gian xử lý.',
    { x: 7.1, y: 2.6, w: 5.35, h: 2.05, fontFace: FONT, fontSize: 12, color: C.white, lineSpacingMultiple: 1.35 }
  );

  // Bottom Executive Workflow Strip
  addCard(slide, { x: 0.6, y: 5.1, w: 12.12, h: 1.65, borderColor: C.border, fillColor: C.cardDark });
  slide.addText('CÔNG CỤ HỖ TRỢ RA QUYẾT ĐỊNH TỨC THỜI CHO BAN GIÁM ĐỐC', {
    x: 0.88,
    y: 5.26,
    w: 11.5,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: C.sky,
  });

  const execTools = [
    ['✍️ Phê duyệt Ký số', 'Duyệt nhập kho SKU, phân bổ ca nhân sự & ngân sách chỉ với 1 chạm'],
    ['🧠 Trợ lý AI Hỏi đáp', 'Hỏi trực tiếp về doanh thu, tồn kho, IT — camera 3D tự bay tới đúng phòng'],
    ['🔊 Thuyết minh & Tour', 'Chế độ tham quan tự động 14 điểm kèm thuyết minh giọng nói tiếng Việt'],
  ];
  execTools.forEach(([t, d], i) => {
    const xx = 0.88 + i * 3.95;
    slide.addText(t, { x: xx, y: 5.65, w: 3.7, h: 0.3, fontFace: FONT, fontSize: 12.5, bold: true, color: C.gold });
    slide.addText(d, { x: xx, y: 5.98, w: 3.7, h: 0.6, fontFace: FONT, fontSize: 10.8, color: C.muted });
  });
}

// ============================================================================
// SLIDE 5: KHỐI HẬU CẦN — NHÂN SỰ, KẾ TOÁN & CÔNG NGHỆ IT
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 5, '04 • Các Phân hệ Vận hành (Cánh Trái)', 'Phòng Nhân Sự • Phòng Kế Toán • Phòng Công Nghệ & IT');

  const cols = [
    {
      title: 'PHÒNG NHÂN SỰ',
      accent: C.cyan,
      stat: '148 nhân sự',
      sub: 'Chuyên cần FaceID 98.5%',
      bullets: [
        'Số hóa hồ sơ nhân sự & đánh giá KPI tự động.',
        'Chấm công AI FaceID 100% tại cổng chính.',
        '6 lớp đào tạo cá nhân hóa theo gợi ý AI.',
        'Chỉ số gắn kết nội bộ đạt 4.8 / 5.0.',
      ],
    },
    {
      title: 'PHÒNG KẾ TOÁN',
      accent: C.gold,
      stat: '18.4 tỷ VNĐ',
      sub: 'Tiết kiệm 420 triệu (-11.5% chi phí)',
      bullets: [
        'Quản lý tài chính, công nợ & dòng tiền dương.',
        'Xử lý 1,940 hóa đơn OCR chính xác 99.7%.',
        'Báo cáo thu chi hằng ngày gửi GĐ Hoàng Đức Anh.',
        'AI phát hiện bất thường & tối ưu chi phí.',
      ],
    },
    {
      title: 'PHÒNG CÔNG NGHỆ & IT',
      accent: C.green,
      stat: '99.99% Uptime',
      sub: '4 cụm Server AI • 40 Gbps',
      bullets: [
        'Trung tâm dữ liệu (Data Center) vận hành 24/7.',
        '18 kỹ sư giám sát hạ tầng Cloud AI.',
        'Tường lửa AI tự động chặn 142 nguy cơ/ngày.',
        'Sao lưu dữ liệu đa vùng an toàn tuyệt đối.',
      ],
    },
  ];

  cols.forEach((c, i) => {
    const xx = 0.6 + i * 4.15;
    addCard(slide, { x: xx, y: 1.5, w: 3.85, h: 5.2, borderColor: c.accent, fillColor: C.card });
    slide.addText(c.title, { x: xx + 0.22, y: 1.75, w: 3.4, h: 0.35, fontFace: FONT, fontSize: 14, bold: true, color: c.accent });

    addCard(slide, { x: xx + 0.22, y: 2.22, w: 3.4, h: 0.95, borderColor: C.border, fillColor: C.cardDark });
    slide.addText(c.stat, { x: xx + 0.35, y: 2.32, w: 3.15, h: 0.42, fontFace: FONT, fontSize: 20, bold: true, color: C.white });
    slide.addText(c.sub, { x: xx + 0.35, y: 2.76, w: 3.15, h: 0.3, fontFace: FONT, fontSize: 10.5, color: C.green });

    slide.addText(c.bullets.map((b) => `•  ${b}`).join('\n'), {
      x: xx + 0.22,
      y: 3.42,
      w: 3.4,
      h: 3.0,
      fontFace: FONT,
      fontSize: 11.8,
      color: C.white,
      lineSpacingMultiple: 1.4,
    });
  });
}

// ============================================================================
// SLIDE 6: KHỐI TĂNG TRƯỞNG — KINH DOANH & MARKETING CSKH
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 6, '05 • Các Phân hệ Tăng trưởng (Cánh Phải)', 'Phòng Kinh Doanh CRM & Phòng Marketing – Chăm sóc Khách hàng');

  // Sales Card
  addCard(slide, { x: 0.6, y: 1.5, w: 5.9, h: 5.2, borderColor: C.cyan, fillColor: C.card });
  slide.addText('PHÒNG KINH DOANH (CRM THÔNG MINH)', {
    x: 0.88,
    y: 1.75,
    w: 5.3,
    h: 0.35,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.cyan,
  });

  const salesKpis = [
    ['3,420', 'Khách hàng CRM (+215 mới)'],
    ['412 đơn', 'Đang xử lý (99.2% đúng hạn)'],
    ['38.6%', 'Tỉ lệ chốt đơn AI (+7.4%)'],
    ['112%', 'Hoàn thành mục tiêu tháng'],
  ];
  salesKpis.forEach(([v, l], idx) => {
    const cx = 0.88 + (idx % 2) * 2.75;
    const cy = 2.28 + Math.floor(idx / 2) * 1.05;
    addCard(slide, { x: cx, y: cy, w: 2.55, h: 0.9, borderColor: C.border, fillColor: C.cardDark });
    slide.addText(v, { x: cx + 0.14, y: cy + 0.1, w: 2.3, h: 0.38, fontFace: FONT, fontSize: 18, bold: true, color: C.cyan });
    slide.addText(l, { x: cx + 0.14, y: cy + 0.5, w: 2.3, h: 0.3, fontFace: FONT, fontSize: 9.8, color: C.muted });
  });

  slide.addText(
    '•  AI chấm điểm cơ hội bán hàng (Hot Leads) & đề xuất báo giá tối ưu.\n' +
      '•  Đơn hàng chốt tự động đồng bộ sang Phòng Kho và Phòng Kế Toán.\n' +
      '•  Màn hình biểu đồ tăng trưởng trực tiếp cập nhật doanh số thời gian thực.',
    { x: 0.88, y: 4.55, w: 5.35, h: 1.9, fontFace: FONT, fontSize: 11.8, color: C.white, lineSpacingMultiple: 1.4 }
  );

  // Marketing Card
  addCard(slide, { x: 6.82, y: 1.5, w: 5.9, h: 5.2, borderColor: C.gold, fillColor: C.card });
  slide.addText('PHÒNG MARKETING & CSKH 24/7', {
    x: 7.1,
    y: 1.75,
    w: 5.3,
    h: 0.35,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.gold,
  });

  const mktKpis = [
    ['14 kênh', 'Chiến dịch đang chạy'],
    ['4.8x ROAS', 'Hiệu quả đầu tư quảng cáo'],
    ['2.4 triệu', 'Lượt tiếp cận (+34%)'],
    ['97.4%', 'Hài lòng CSKH (AI 24/7)'],
  ];
  mktKpis.forEach(([v, l], idx) => {
    const cx = 7.1 + (idx % 2) * 2.75;
    const cy = 2.28 + Math.floor(idx / 2) * 1.05;
    addCard(slide, { x: cx, y: cy, w: 2.55, h: 0.9, borderColor: C.border, fillColor: C.cardDark });
    slide.addText(v, { x: cx + 0.14, y: cy + 0.1, w: 2.3, h: 0.38, fontFace: FONT, fontSize: 18, bold: true, color: C.gold });
    slide.addText(l, { x: cx + 0.14, y: cy + 0.5, w: 2.3, h: 0.3, fontFace: FONT, fontSize: 9.8, color: C.muted });
  });

  slide.addText(
    '•  AI tự động phân bổ ngân sách quảng cáo theo tỉ lệ chuyển đổi thực tế.\n' +
      '•  Chuyển tự động 1,280 khách hàng tiềm năng/tháng sang Phòng Kinh Doanh.\n' +
      '•  Trợ lý Chatbot đa kênh phản hồi khách hàng 24/7 và đồng bộ dữ liệu CRM.',
    { x: 7.1, y: 4.55, w: 5.35, h: 1.9, fontFace: FONT, fontSize: 11.8, color: C.white, lineSpacingMultiple: 1.4 }
  );
}

// ============================================================================
// SLIDE 7: KHO VẬN TỰ ĐỘNG, PHÒNG HỌP AI & SẢNH LỄ TÂN VIP
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 7, '06 • Tự động hóa & Không gian Thông minh', 'Kho vận Robot AGV • Phòng Họp Hologram AI • Sảnh Lễ Tân VIP');

  // Warehouse Highlight Card (larger left)
  addCard(slide, { x: 0.6, y: 1.5, w: 6.4, h: 5.2, borderColor: C.cyan, fillColor: C.card });
  slide.addText('PHÒNG KHO THÔNG MINH & LOGISTICS TỰ ĐỘNG', {
    x: 0.88,
    y: 1.75,
    w: 5.8,
    h: 0.35,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.cyan,
  });
  slide.addText(
    '•  Quy mô tồn kho: 12,680 sản phẩm với độ lệch kiểm kê cực thấp (chỉ 0.02%).\n' +
      '•  2 Robot tự hành AGV chạy trên luồng lộ trình phát sáng, tự động vận chuyển & kiểm kê liên tục.\n' +
      '•  Băng chuyền quét mã laser kết hợp 2 cánh tay robot công nghiệp phân loại kiện hàng tốc độ cao.\n' +
      '•  Xử lý 286 phiếu nhập – xuất/ngày, kết nối trực tiếp khu bãi xe tải giao nhận ngay sát phòng kho.\n' +
      '•  AI cảnh báo tồn kho tối thiểu (2 mã SKU) và tự tạo phiếu đề xuất nhập hàng gửi Giám đốc.',
    { x: 0.88, y: 2.3, w: 5.85, h: 4.1, fontFace: FONT, fontSize: 12.2, color: C.white, lineSpacingMultiple: 1.45 }
  );

  // Top-right: Smart Meeting Room
  addCard(slide, { x: 7.25, y: 1.5, w: 5.48, h: 2.48, borderColor: C.sky, fillColor: C.cardDark });
  slide.addText('PHÒNG HỌP THÔNG MINH (SMART MEETING)', {
    x: 7.5,
    y: 1.72,
    w: 5.0,
    h: 0.32,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: C.sky,
  });
  slide.addText(
    '•  Bàn họp lớn tích hợp quả cầu Hologram 3D trình chiếu số liệu trực tiếp.\n' +
      '•  6 quản lý họp giao ban kết nối trực tuyến với Ban Giám Đốc.\n' +
      '•  AI Note tự động ghi biên bản, phân công đầu việc và rút ngắn 30% thời lượng họp.',
    { x: 7.5, y: 2.15, w: 5.0, h: 1.65, fontFace: FONT, fontSize: 11.5, color: C.white, lineSpacingMultiple: 1.35 }
  );

  // Bottom-right: VIP Reception & FaceID
  addCard(slide, { x: 7.25, y: 4.22, w: 5.48, h: 2.48, borderColor: C.gold, fillColor: C.cardDark });
  slide.addText('SẢNH LỄ TÂN VIP & CỔNG AI FACEID', {
    x: 7.5,
    y: 4.44,
    w: 5.0,
    h: 0.32,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: C.gold,
  });
  slide.addText(
    '•  Đón tiếp 18 đối tác VIP/ngày với quầy lễ tân thông minh & khu sofa sang trọng.\n' +
      '•  Cổng an ninh AI FaceID quét nhận diện < 2 giây, tự động chấm công nhân viên.\n' +
      '•  Tự động thông báo lịch hẹn đối tác lên bảng điều khiển Ban Giám Đốc.',
    { x: 7.5, y: 4.87, w: 5.0, h: 1.65, fontFace: FONT, fontSize: 11.5, color: C.white, lineSpacingMultiple: 1.35 }
  );
}

// ============================================================================
// SLIDE 8: KHUÔN VIÊN XANH, BÃI XE ĐIỆN & KỊCH BẢN MÔ PHỎNG 3D
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 8, '07 • Digital Twin & Ngoại khu Xanh', 'Khuôn viên Năng lượng Mặt trời EV & Mô phỏng Kịch bản Nghiệp vụ');

  // Visual mockup on left
  addCard(slide, { x: 0.6, y: 1.48, w: 6.2, h: 5.25, borderColor: C.cyan, fillColor: C.cardDark });
  if (hasImg2) {
    slide.addImage({ path: IMG_CONCEPT_2, x: 0.72, y: 1.6, w: 5.96, h: 4.15 });
  }
  slide.addText('Khuôn viên Tập đoàn: Mái che năng lượng mặt trời EV, đường vành đai & ánh sáng Đêm 20:30', {
    x: 0.72,
    y: 5.95,
    w: 5.96,
    h: 0.55,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.sky,
    align: 'center',
  });

  // Right: 2 cards (Green Campus + Interactive Scenarios)
  addCard(slide, { x: 7.05, y: 1.48, w: 5.68, h: 2.5, borderColor: C.green, fillColor: C.card });
  slide.addText('KHUÔN VIÊN XANH & BÃI SẠC XE ĐIỆN EV', {
    x: 7.3,
    y: 1.68,
    w: 5.2,
    h: 0.32,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: C.green,
  });
  slide.addText(
    '•  2 khu bãi sạc xe điện EV có mái che pin năng lượng mặt trời (100% năng lượng xanh).\n' +
      '•  2 xe tải giao nhận kết nối trực tiếp bãi xuất hàng của Phòng Kho.\n' +
      '•  Chu kỳ ánh sáng thực 6:00 → 22:00 (Bình minh – Trưa – Hoàng hôn – Đêm sao).',
    { x: 7.3, y: 2.1, w: 5.2, h: 1.7, fontFace: FONT, fontSize: 11.5, color: C.white, lineSpacingMultiple: 1.35 }
  );

  addCard(slide, { x: 7.05, y: 4.22, w: 5.68, h: 2.5, borderColor: C.orange, fillColor: C.card });
  slide.addText('2 KỊCH BẢN MÔ PHỎNG LIÊN PHÒNG BAN TRỰC TIẾP', {
    x: 7.3,
    y: 4.42,
    w: 5.2,
    h: 0.32,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: C.orange,
  });
  slide.addText(
    '1. Kịch bản "Đơn hàng lớn mới" (1.8 tỷ VNĐ): Kinh doanh → Trung Tâm AI → tăng tốc AGV & băng chuyền Phòng Kho + Kế toán → báo cáo Ban Giám Đốc.\n' +
      '2. Kịch bản "Cảnh báo Kho & Nhân sự": Phát cảnh báo đỏ/cam → AI đề xuất phương án nhập kho & điều phối ca trực cho PGĐ Bùi Xuân Diệu & GĐ Hoàng Đức Anh.',
    { x: 7.3, y: 4.82, w: 5.2, h: 1.75, fontFace: FONT, fontSize: 11.3, color: C.white, lineSpacingMultiple: 1.35 }
  );
}

// ============================================================================
// SLIDE 9: HIỆU QUẢ VẬN HÀNH & BIỂU ĐỒ KPI
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 9, '08 • Hiệu quả & Chỉ số KPI', 'Tăng trưởng Hiệu suất Toàn Doanh nghiệp Khi Áp dụng AI');

  // Native editable PowerPoint Bar Chart on Left
  addCard(slide, { x: 0.6, y: 1.48, w: 7.1, h: 5.25, borderColor: C.cyan, fillColor: C.cardDark });
  slide.addText('CHỈ SỐ HIỆU SUẤT TỔNG HỢP THEO THÁNG (%)', {
    x: 0.85,
    y: 1.68,
    w: 6.5,
    h: 0.35,
    fontFace: FONT,
    fontSize: 13,
    bold: true,
    color: C.cyan,
  });

  slide.addChart(
    pptx.ChartType.bar,
    [
      {
        name: 'Hiệu suất (%)',
        labels: ['Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
        values: [81, 85, 88, 91, 95, 98.8],
      },
    ],
    {
      x: 0.85,
      y: 2.15,
      w: 6.6,
      h: 4.3,
      barDir: 'col',
      chartColors: [C.sky],
      showLegend: false,
      showValue: true,
      dataLabelColor: C.white,
      dataLabelFontSize: 11,
      valAxisMinVal: 60,
      valAxisMaxVal: 105,
      valAxisLabelColor: C.muted,
      catAxisLabelColor: C.white,
      valGridLine: { color: C.border, style: 'dash' },
      catGridLine: { style: 'none' },
      plotArea: { fill: { color: C.cardDark } },
    }
  );

  // 4 Gold Impact KPIs on Right
  const impacts = [
    ['98.8%', 'Hiệu suất vận hành tổng thể', 'Tăng +17.8% sau 6 tháng triển khai AI', C.cyan],
    ['18 ms', 'Tốc độ đồng bộ thời gian thực', 'Kết nối liên tục 8 phòng ban & Ban Giám Đốc', C.green],
    ['-11.5%', 'Tối ưu chi phí vận hành', 'Tiết kiệm trực tiếp 420 triệu VNĐ / tháng', C.gold],
    ['95.0%', 'Mức độ tự động hóa quy trình', 'Giảm 68% thao tác thủ công lặp lại', C.sky],
  ];

  impacts.forEach(([val, lbl, sub, col], i) => {
    const yy = 1.48 + i * 1.35;
    addCard(slide, { x: 7.95, y: yy, w: 4.78, h: 1.2, borderColor: col, fillColor: C.card });
    slide.addText(val, { x: 8.15, y: yy + 0.14, w: 1.65, h: 0.9, fontFace: FONT, fontSize: 26, bold: true, color: col, valign: 'middle' });
    slide.addText(lbl, { x: 9.85, y: yy + 0.2, w: 2.75, h: 0.32, fontFace: FONT, fontSize: 12.5, bold: true, color: C.white });
    slide.addText(sub, { x: 9.85, y: yy + 0.56, w: 2.75, h: 0.45, fontFace: FONT, fontSize: 10.5, color: C.muted });
  });
}

// ============================================================================
// SLIDE 10: CÁC CHỨC NĂNG ĐIỀU HÀNH THÔNG MINH NỔI BẬT
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(
    slide,
    10,
    '09 • Chức năng Thực thi Nổi bật',
    'Điều hành bằng Giọng nói, Trả lương & Tự động hóa Zalo Bot'
  );

  const features = [
    {
      title: '🎙️ Ra lệnh Giọng nói & Báo cáo Tầng 3',
      color: C.cyan,
      body: '• GĐ Hoàng Đức Anh ra lệnh tiếng Việt trực tiếp (Làm việc, Nghỉ ngơi, Tập trung, Báo cáo, Về chỗ).\n• Khi nói "Báo cáo": Nhân viên đi thang máy kính lên Tầng 3 đứng trước Phòng GĐ trình bày kết quả bằng giọng nói & khung 3D.',
    },
    {
      title: '🚨 Họp khẩn cấp tại Phòng Họp AI',
      color: C.orange,
      body: '• 1 cú bấm triệu tập GĐ Hoàng Đức Anh, PGĐ Bùi Xuân Diệu và các trưởng phòng di chuyển qua cầu kính vào Phòng Họp AI.\n• Nhân vật ngồi vào bàn hologram, cử chỉ trao đổi và thuyết minh nội dung cuộc họp theo thời gian thực.',
    },
    {
      title: '💰 Trả lương Nhân viên & Thưởng KPI',
      color: C.gold,
      body: '• Quản lý quỹ lương Tháng 12/2026: 1.485.000.000 đ cho 45 nhân sự ở 8 phòng ban, hỗ trợ cộng thưởng nóng AI KPI (+10%).\n• GĐ ký duyệt trả lương từng phòng hoặc toàn công ty — luồng dữ liệu vàng-xanh chạy qua Phòng Kế Toán & Trung tâm AI.',
    },
    {
      title: '🌡️ Bản đồ nhiệt 3D, Minimap 2D & LED',
      color: C.sky,
      body: '• Bản đồ nhiệt (Heatmap) hiển thị trực quan phòng ổn định (xanh) đến cảnh báo quá tải (đỏ).\n• Minimap 2D theo dõi vị trí GĐ, PGĐ, nhân viên, AGV theo tầng (All/T1/T2/T3) + màn hình LED mặt tiền chạy chữ realtime.',
    },
    {
      title: '📋 LabOps 17:00 & Quản trị Hạ tầng IT',
      color: C.green,
      body: '• Tự động tổng hợp báo cáo cuối ngày 17:00 ICT (CPU/RAM/GPU/Disk, sự cố P0/P1, hàng chờ SSH).\n• Tích hợp Console truy vấn nhanh (xem ssh, xem canh bao, chi tiet ws/rack, xem gpu, bao cao 24h) và xử lý sự cố 1 chạm.',
    },
    {
      title: '🤖 Zalo Bot Tự động (Bot HTQTDNTHAI)',
      color: C.cyan,
      body: '• Máy chủ Node.js kết nối trực tiếp Zalo Bot Platform (Long-Polling thời gian thực).\n• Tự động tổng hợp công việc lúc 17:00 hàng ngày và gửi báo cáo / bảng lương trực tiếp vào Zalo của GĐ Hoàng Đức Anh.',
    },
  ];

  features.forEach((f, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const xx = 0.6 + col * 4.15;
    const yy = 1.48 + row * 2.7;
    addCard(slide, { x: xx, y: yy, w: 3.88, h: 2.48, borderColor: f.color, fillColor: C.card });
    slide.addText(f.title, {
      x: xx + 0.2,
      y: yy + 0.16,
      w: 3.48,
      h: 0.42,
      fontFace: FONT,
      fontSize: 12.5,
      bold: true,
      color: f.color,
    });
    slide.addText(f.body, {
      x: xx + 0.2,
      y: yy + 0.62,
      w: 3.48,
      h: 1.72,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.white,
      lineSpacingMultiple: 1.32,
    });
  });
}

// ============================================================================
// SLIDE 11: SẢN PHẨM ĐẦU RA CỦA HỆ THỐNG (FINAL DELIVERABLES)
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(
    slide,
    11,
    '10 • Kết quả Hoàn thiện',
    'Sản phẩm Đầu ra của Hệ thống Quản trị Doanh nghiệp AI'
  );

  // Top highlight summary strip
  addCard(slide, { x: 0.6, y: 1.4, w: 12.13, h: 0.85, borderColor: C.gold, fillColor: C.cardDark });
  slide.addText(
    'SẢN PHẨM ĐẦU RA CỐT LÕI: Một hệ sinh thái Quản trị Doanh nghiệp Thông minh tích hợp AI hoàn chỉnh, chạy thực tế trên trình duyệt & kết nối Zalo, giúp Ban Giám Đốc giám sát — ra lệnh — ký duyệt — trả lương — nhận báo cáo tự động mỗi ngày.',
    {
      x: 0.82,
      y: 1.48,
      w: 11.7,
      h: 0.68,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.gold,
      valign: 'middle',
      lineSpacingMultiple: 1.25,
    }
  );

  const outputs = [
    {
      num: '01',
      title: 'Web App 3D Digital Twin (Tòa nhà 3 tầng)',
      desc: 'Ứng dụng web tương tác thời gian thực (Three.js + Vite) mô phỏng trụ sở kính 3 tầng, 8 phòng ban, 45+ nhân sự 3D, thang máy kính, AGV, EV, Bản đồ nhiệt 3D & Minimap 2D.',
      tag: 'http://127.0.0.1:5173',
      color: C.cyan,
    },
    {
      num: '02',
      title: 'Hệ thống Điều hành Giọng nói & AI Assistant',
      desc: 'Ra lệnh tiếng Việt điều phối nhân viên làm việc, gọi nhân viên đi thang máy lên Tầng 3 báo cáo, tổ chức họp khẩn cấp tự động và hỏi đáp phân tích số liệu AI.',
      tag: 'Web Speech API + TTS',
      color: C.sky,
    },
    {
      num: '03',
      title: 'Phân hệ Ký duyệt số & Trả lương Tự động',
      desc: 'Bảng lương 8 phòng ban (1.485 tỷ VNĐ / 45 NS), tính thưởng KPI +10%, quy trình GĐ ký duyệt chi trả lương kèm hiệu ứng dòng tiền 3D và lưu nhật ký chỉ đạo.',
      tag: 'Payroll & E-Approval',
      color: C.gold,
    },
    {
      num: '04',
      title: 'Backend Zalo Bot & Báo cáo LabOps 17:00',
      desc: 'Máy chủ Node.js kết nối Bot HTQTDNTHAI gửi báo cáo tổng kết cuối ngày 17:00 ICT, cảnh báo hạ tầng server và bảng lương trực tiếp tới Zalo GĐ Hoàng Đức Anh.',
      tag: 'Node.js + Zalo Bot API',
      color: C.green,
    },
    {
      num: '05',
      title: 'Dashboard KPI & Xuất Ảnh 3D Độ phân giải cao',
      desc: 'Giao diện Glassmorphism 3 chủ đề (Cyber / Gold / Light), biểu đồ hiệu suất 98.8%, chế độ trình chiếu toàn màn hình (Presentation) và chụp ảnh báo cáo PNG.',
      tag: 'Executive HUD 4K',
      color: C.orange,
    },
    {
      num: '06',
      title: 'Bộ Slide Báo cáo & Mã nguồn Hoàn chỉnh',
      desc: 'File thuyết trình PowerPoint 12 slide (Smart_Enterprise_AI_Presentation.pptx) cùng toàn bộ mã nguồn sạch, tối ưu FPS, sẵn sàng đóng gói triển khai thực tế.',
      tag: 'PPTX + Source Code',
      color: C.cyan,
    },
  ];

  outputs.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const xx = 0.6 + col * 6.22;
    const yy = 2.45 + row * 1.48;
    addCard(slide, { x: xx, y: yy, w: 5.9, h: 1.32, borderColor: item.color, fillColor: C.card });

    // Number badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: xx + 0.16,
      y: yy + 0.18,
      w: 0.56,
      h: 0.56,
      rectRadius: 0.12,
      fill: { color: C.cardDark },
      line: { color: item.color, width: 1.4 },
    });
    slide.addText(item.num, {
      x: xx + 0.16,
      y: yy + 0.18,
      w: 0.56,
      h: 0.56,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: item.color,
      align: 'center',
      valign: 'middle',
    });

    slide.addText(item.title, {
      x: xx + 0.86,
      y: yy + 0.14,
      w: 3.45,
      h: 0.32,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.white,
    });

    slide.addText(item.tag, {
      x: xx + 4.32,
      y: yy + 0.15,
      w: 1.44,
      h: 0.26,
      fontFace: FONT,
      fontSize: 8.5,
      bold: true,
      color: item.color,
      align: 'right',
    });

    slide.addText(item.desc, {
      x: xx + 0.86,
      y: yy + 0.48,
      w: 4.9,
      h: 0.74,
      fontFace: FONT,
      fontSize: 10,
      color: C.muted,
      lineSpacingMultiple: 1.22,
    });
  });
}

// ============================================================================
// SLIDE 12: LỘ TRÌNH PHÁT TRIỂN & LỜI CẢM ƠN
// ============================================================================
{
  const slide = pptx.addSlide();
  addBaseChrome(slide, 12, '11 • Định hướng Tương lai', 'Lộ trình Phát triển & Triển khai Thực tế');

  const phases = [
    {
      step: 'GIAI ĐOẠN 1',
      title: 'Chuẩn hóa & Digital Twin 3D',
      color: C.cyan,
      items: ['Số hóa toàn bộ dữ liệu 8 phòng ban.', 'Vận hành mô hình trụ sở 3D tương tác.', 'Áp dụng ký duyệt số & chấm công FaceID.'],
    },
    {
      step: 'GIAI ĐOẠN 2',
      title: 'Tích hợp AI Sâu & IoT Thực tế',
      color: C.gold,
      items: ['Kết nối dữ liệu ERP/CRM & cảm biến kho thực.', 'Tích hợp trợ lý AI tạo sinh (Gemini API).', 'Tự động hóa điều phối đội xe AGV & EV.'],
    },
    {
      step: 'GIAI ĐOẠN 3',
      title: 'Mở rộng Hệ sinh thái Tập đoàn',
      color: C.green,
      items: ['Nhân rộng mô hình sang các chi nhánh.', 'Quản trị đa trụ sở trên một bản đồ số.', 'Hướng tới doanh nghiệp xanh phát thải thấp.'],
    },
  ];

  phases.forEach((p, i) => {
    const xx = 0.6 + i * 4.15;
    addCard(slide, { x: xx, y: 1.55, w: 3.85, h: 3.15, borderColor: p.color, fillColor: C.card });
    slide.addText(p.step, { x: xx + 0.24, y: 1.75, w: 3.35, h: 0.28, fontFace: FONT, fontSize: 10.5, bold: true, color: p.color });
    slide.addText(p.title, { x: xx + 0.24, y: 2.05, w: 3.35, h: 0.45, fontFace: FONT, fontSize: 15, bold: true, color: C.white });
    slide.addText(p.items.map((it) => `▸  ${it}`).join('\n'), {
      x: xx + 0.24,
      y: 2.65,
      w: 3.35,
      h: 1.85,
      fontFace: FONT,
      fontSize: 11.8,
      color: C.muted,
      lineSpacingMultiple: 1.4,
    });
  });

  // Closing Thank-you Executive Banner
  addCard(slide, { x: 0.6, y: 5.0, w: 12.13, h: 1.78, borderColor: C.gold, fillColor: C.cardDark });
  slide.addText('TRÂN TRỌNG CẢM ƠN!', {
    x: 0.85,
    y: 5.18,
    w: 11.6,
    h: 0.55,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: C.cyan,
    align: 'center',
  });
  slide.addText('Giám đốc: HOÀNG ĐỨC ANH   •   Phó Giám đốc: BÙI XUÂN DIỆU', {
    x: 0.85,
    y: 5.78,
    w: 11.6,
    h: 0.38,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: C.gold,
    align: 'center',
  });
  slide.addText('Hệ thống Quản trị Doanh nghiệp Thông minh tích hợp Trí tuệ nhân tạo (Smart Enterprise 3D)', {
    x: 0.85,
    y: 6.2,
    w: 11.6,
    h: 0.35,
    fontFace: FONT,
    fontSize: 11.5,
    color: C.muted,
    align: 'center',
  });
}

const outPath = path.resolve('d:/BaiHTTQT/Smart_Enterprise_AI_Presentation.pptx');
await pptx.writeFile({ fileName: outPath });
console.log(`Generated presentation successfully: ${outPath}`);
