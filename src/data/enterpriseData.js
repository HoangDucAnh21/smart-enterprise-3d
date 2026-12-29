export const ENTERPRISE_ZONES = {
  overview: {
    id: 'overview',
    badge: 'TỔNG QUAN TẬP ĐOÀN',
    title: 'Smart Enterprise Building',
    desc: 'Trụ sở Tập đoàn Thông minh dạng tòa nhà công nghệ 3 tầng tích hợp Phòng Giám Đốc, Phòng Phó Giám Đốc, Trung tâm AI xuyên tầng, các phòng ban và khuôn viên xanh - bãi xe tự hành.',
    cameraPos: [-21, 27, 36],
    target: [0, 4.2, -1.5],
    kpis: [
      { label: 'Quy mô nhân sự 3D', value: '45+ nhân sự', sub: '8 phân khu hoạt động' },
      { label: 'Tốc độ đồng bộ AI', value: '18 ms', sub: '10 luồng quang 3 tầng' },
      { label: 'Hiệu suất vận hành', value: '98.8%', sub: 'Tự động hóa 95%' },
      { label: 'Khuôn viên xanh', value: '4 EV • 2 Xe tải', sub: 'Chuỗi cung ứng khép kín' },
    ],
    features: [
      'Phòng Giám Đốc (Hoàng Đức Anh) & Phòng Phó Giám Đốc (Bùi Xuân Diệu) riêng biệt tại Tầng 3',
      'Tháp kính Trung tâm AI xuyên 3 tầng tỏa luồng dữ liệu tới tất cả phòng ban & bãi đáp Drone tầng thượng',
      'Khuôn viên xanh với 4 trạm sạc EV năng lượng mặt trời, bãi bốc dỡ & 2 xe tải giao nhận',
    ],
    tourText: 'Toàn cảnh tòa nhà công nghệ 3 tầng Smart Enterprise Building tích hợp Trí tuệ nhân tạo.',
  },
  board: {
    id: 'board',
    badge: 'TẦNG 3 • KHU VỰC LÃNH ĐẠO',
    title: 'Ban Giám Đốc (Tầng 3)',
    desc: 'Hai phòng kính riêng biệt trên Tầng 3 cho Giám đốc Hoàng Đức Anh & Phó Giám đốc Bùi Xuân Diệu, kết nối trực tiếp tháp Trung tâm AI.',
    cameraPos: [-6.5, 14.5, 1.5],
    target: [-6.5, 9.4, -11.8],
    kpis: [
      { label: 'Giám đốc điều hành', value: 'Hoàng Đức Anh', sub: 'Phê duyệt chiến lược' },
      { label: 'Phó Giám đốc', value: 'Bùi Xuân Diệu', sub: 'Điều phối vận hành' },
      { label: 'Báo cáo AI chờ duyệt', value: '3 bản', sub: 'Cập nhật lúc 10:50' },
      { label: 'Chỉ số hài lòng KPI', value: '96.8%', sub: 'Vượt mục tiêu Q4' },
    ],
    features: [
      'Giám đốc Hoàng Đức Anh theo dõi bản đồ kinh doanh toàn cầu & KPI tổng thể',
      'Phó Giám đốc Bùi Xuân Diệu giám sát chỉ số AI & điều phối liên phòng ban',
      'Phê duyệt tự động và ký số thông minh trực tiếp từ Trung tâm AI',
    ],
    tourText: 'Khu vực Ban Giám Đốc: Giám đốc Hoàng Đức Anh và Phó Giám đốc Bùi Xuân Diệu điều hành trực tiếp.',
  },
  director: {
    id: 'director',
    badge: 'TẦNG 3 • PHÒNG GIÁM ĐỐC',
    title: 'Phòng Giám Đốc — Hoàng Đức Anh',
    desc: 'Phòng kính riêng biệt của Giám đốc Hoàng Đức Anh trên Tầng 3 với bàn điều hành lớn, màn hình bản đồ toàn cầu, ghế tiếp khách và tủ cúp.',
    cameraPos: [-12.5, 13.2, -2.6],
    target: [-10.6, 9.3, -11.8],
    kpis: [
      { label: 'Chức vụ', value: 'GIÁM ĐỐC', sub: 'Ban Giám Đốc' },
      { label: 'Quyết định AI đề xuất', value: '12/12', sub: 'Độ tin cậy 97.5%' },
      { label: 'Tăng trưởng doanh thu', value: '+28.4%', sub: 'So với cùng kỳ' },
      { label: 'Trạng thái kết nối', value: 'Trực tuyến', sub: 'Đồng bộ Trung tâm AI' },
    ],
    features: [
      'Màn hình Bản đồ Toàn cầu theo dõi mạng lưới khách hàng & chi nhánh',
      'Nhận tóm tắt điều hành tự động mỗi sáng từ Trợ lý AI',
      'Điều phối mục tiêu tăng trưởng cùng Phó Giám đốc Bùi Xuân Diệu',
    ],
    tourText: 'Bàn làm việc của Giám đốc Hoàng Đức Anh với màn hình phân tích chiến lược toàn cầu.',
  },
  deputy: {
    id: 'deputy',
    badge: 'TẦNG 3 • PHÒNG PHÓ GIÁM ĐỐC',
    title: 'Phòng Phó Giám Đốc — Bùi Xuân Diệu',
    desc: 'Phòng kính riêng biệt kế bên của Phó Giám đốc Bùi Xuân Diệu trên Tầng 3 với màn hình phân tích AI Neural và điều phối vận hành 3 tầng.',
    cameraPos: [-0.8, 13.2, -2.6],
    target: [-2.4, 9.3, -11.8],
    kpis: [
      { label: 'Chức vụ', value: 'PHÓ GIÁM ĐỐC', sub: 'Ban Giám Đốc' },
      { label: 'Quy trình tối ưu hóa', value: '18 luồng', sub: 'Tiết kiệm 32% thời gian' },
      { label: 'Tỉ lệ hoàn thành SLA', value: '99.1%', sub: 'Liên phòng ban' },
      { label: 'Trạng thái kết nối', value: 'Trực tuyến', sub: 'Đồng bộ Trung tâm AI' },
    ],
    features: [
      'Màn hình AI Neural Core giám sát hiệu suất thuật toán & dự báo rủi ro',
      'Điều phối liên thông Nhân sự – Kế toán – Kinh doanh – Kho',
      'Kiểm duyệt kế hoạch triển khai tự động hóa cùng Giám đốc Hoàng Đức Anh',
    ],
    tourText: 'Bàn làm việc của Phó Giám đốc Bùi Xuân Diệu kết nối trực tiếp với hệ thống AI.',
  },
  ai: {
    id: 'ai',
    badge: 'LÕI TRÍ TUỆ NHÂN TẠO',
    title: 'Trung Tâm AI',
    desc: 'Bộ não trung tâm đảm nhiệm Phân tích dữ liệu lớn – Dự báo xu hướng – Tối ưu vận hành cho toàn bộ doanh nghiệp.',
    cameraPos: [-9.2, 11.2, 7.2],
    target: [0, 5.2, -3.2],
    kpis: [
      { label: 'Luồng dữ liệu/giây', value: '14,820', sub: 'Độ trễ < 20ms' },
      { label: 'Độ chính xác dự báo', value: '96.4%', sub: 'Mô hình học sâu' },
      { label: 'Tác vụ tự động/ngày', value: '4,290', sub: 'Giảm 68% thao tác tay' },
      { label: 'Năng lượng tính toán', value: '72%', sub: 'Tối ưu cân bằng tải' },
    ],
    features: [
      'Phân tích: Thu thập dữ liệu thời gian thực từ 4 phòng ban qua mạch dữ liệu quang',
      'Dự báo: Ước tính doanh số, nhu cầu nhập kho và biến động dòng tiền',
      'Tối ưu: Đề xuất lịch làm việc, phân bổ nhân lực và lộ trình robot AGV',
    ],
    tourText: 'Trung tâm AI ở chính giữa tòa nhà — phân tích, dự báo và tối ưu toàn bộ luồng dữ liệu.',
  },
  hr: {
    id: 'hr',
    badge: 'PHÂN HỆ NHÂN LỰC',
    title: 'Phòng Nhân Sự',
    desc: 'Quản lý hồ sơ nhân viên, chấm công thông minh bằng AI và xây dựng lộ trình đào tạo cá nhân hóa.',
    cameraPos: [-4.5, 11.0, 3.6],
    target: [-13.0, 5.4, -3.6],
    kpis: [
      { label: 'Tổng nhân sự', value: '148 người', sub: 'Tỉ lệ chuyên cần 98.5%' },
      { label: 'Chấm công AI FaceID', value: '100%', sub: 'Tự động tổng hợp công' },
      { label: 'Khóa đào tạo đang mở', value: '6 lớp', sub: '92% hoàn thành đúng hạn' },
      { label: 'Chỉ số gắn kết', value: '4.8 / 5', sub: 'Khảo sát nội bộ' },
    ],
    features: [
      'Quản lý nhân sự: Hồ sơ số hóa, đánh giá năng lực KPI tự động',
      'Chấm công: Nhận diện thông minh, tính tăng ca và nghỉ phép tức thời',
      'Đào tạo: AI gợi ý khóa học nâng cao kỹ năng cho từng vị trí',
    ],
    tourText: 'Phòng Nhân Sự: Số hóa quản lý nhân sự, chấm công tự động và đào tạo nâng cao năng lực.',
  },
  accounting: {
    id: 'accounting',
    badge: 'PHÂN HỆ TÀI CHÍNH',
    title: 'Phòng Kế Toán',
    desc: 'Tự động hóa hạch toán, lập báo cáo thu chi thời gian thực và phân tích tối ưu chi phí vận hành.',
    cameraPos: [-4.2, 10.8, 10.2],
    target: [-13.0, 5.4, 3.2],
    kpis: [
      { label: 'Doanh thu tháng này', value: '18.4 tỷ', sub: '+19.2% so với kế hoạch' },
      { label: 'Chi phí được AI tối ưu', value: '-11.5%', sub: 'Tiết kiệm 420 triệu' },
      { label: 'Hóa đơn xử lý OCR', value: '1,940', sub: 'Chính xác 99.7%' },
      { label: 'Dòng tiền ròng', value: 'Dương (+)', sub: 'Thanh khoản an toàn' },
    ],
    features: [
      'Quản lý tài chính: Theo dõi công nợ, dòng tiền và ngân sách tức thì',
      'Báo cáo thu chi: Tổng hợp báo cáo gửi Giám đốc Hoàng Đức Anh theo ngày',
      'Phân tích chi phí: AI phát hiện bất thường và đề xuất cắt giảm lãng phí',
    ],
    tourText: 'Phòng Kế Toán: Kiểm soát tài chính minh bạch, báo cáo thu chi và phân tích chi phí bằng AI.',
  },
  sales: {
    id: 'sales',
    badge: 'PHÂN HỆ TĂNG TRƯỞNG',
    title: 'Phòng Kinh Doanh',
    desc: 'Quản lý khách hàng CRM thông minh, theo dõi đơn hàng xuyên suốt và dự báo tăng trưởng doanh số.',
    cameraPos: [0.5, 7.6, 11.2],
    target: [7.2, 1.5, 3.4],
    kpis: [
      { label: 'Khách hàng CRM', value: '3,420', sub: '+215 khách hàng mới' },
      { label: 'Đơn hàng đang xử lý', value: '412 đơn', sub: '99.2% đúng tiến độ' },
      { label: 'Tỉ lệ chốt đơn AI', value: '38.6%', sub: '+7.4% nhờ gợi ý AI' },
      { label: 'Mục tiêu doanh số', value: '112%', sub: 'Vượt KPI tháng' },
    ],
    features: [
      'Quản lý khách hàng: Phân nhóm tiềm năng & nhắc chăm sóc tự động',
      'Theo dõi đơn hàng: Đồng bộ trực tiếp với Phòng Kho và Kế Toán',
      'Tăng doanh số: AI chấm điểm cơ hội bán hàng và đề xuất báo giá tối ưu',
    ],
    tourText: 'Phòng Kinh Doanh: Quản lý khách hàng CRM, theo dõi đơn hàng và bứt phá doanh số.',
  },
  warehouse: {
    id: 'warehouse',
    badge: 'KHO VẬN TỰ ĐỘNG',
    title: 'Phòng Kho & Robot AGV',
    desc: 'Quản lý tồn kho chính xác, điều phối nhập – xuất hàng tự động và kiểm kê bằng Robot AGV thông minh.',
    cameraPos: [4.8, 7.8, 17.8],
    target: [12.4, 1.6, 10.2],
    kpis: [
      { label: 'Tồn kho hiện tại', value: '12,680 SP', sub: 'Độ lệch kiểm kê 0.02%' },
      { label: 'Robot AGV hoạt động', value: '2 Robot', sub: 'Tự hành + Băng chuyền' },
      { label: 'Phiếu nhập/xuất hôm nay', value: '286 phiếu', sub: 'Kết nối xe tải ngoài sân' },
      { label: 'Cảnh báo thiếu hàng', value: '2 mã SKU', sub: 'AI đã tạo đề xuất nhập' },
    ],
    features: [
      'Quản lý tồn kho: Cảnh báo tồn tối thiểu & dự báo nhu cầu theo mùa',
      'Nhập - Xuất hàng: Quét mã tự động qua băng chuyền & bãi xe tải bên ngoài',
      'Kiểm kê tự động: 2 Robot AGV vận chuyển kiện hàng liên tục',
    ],
    tourText: 'Phòng Kho thông minh với hệ thống giá kệ, băng chuyền laser và 2 Robot tự hành AGV.',
  },
  it: {
    id: 'it',
    badge: 'HẠ TẦNG SỐ & DATA CENTER',
    title: 'Phòng Công Nghệ & IT',
    desc: 'Trung tâm dữ liệu với hệ thống máy chủ AI hoạt động 24/7, bảo mật an ninh mạng và phát triển nền tảng số toàn doanh nghiệp.',
    cameraPos: [4.0, 11.2, 4.2],
    target: [12.6, 5.4, -3.2],
    kpis: [
      { label: 'Uptime hệ thống', value: '99.99%', sub: '4 cụm Server AI' },
      { label: 'Kỹ sư trực chiến', value: '18 kỹ sư', sub: 'Giám sát 24/7' },
      { label: 'Băng thông xử lý', value: '40 Gbps', sub: 'An toàn tuyệt đối' },
      { label: 'Mối đe dọa bị chặn', value: '142 / ngày', sub: 'Tường lửa AI tự động' },
    ],
    features: [
      'Hạ tầng Cloud AI: Cụm Server Rack xử lý dữ liệu lớn cho Trung tâm AI',
      'Data Center 24/7: Giám sát nhiệt độ, hiệu năng và sao lưu tức thì',
      'An ninh mạng: Phát hiện & ngăn chặn xâm nhập bằng học máy',
    ],
    tourText: 'Phòng Công Nghệ & IT với hệ thống tủ máy chủ Server AI và đội ngũ kỹ sư trực 24/7.',
  },
  marketing: {
    id: 'marketing',
    badge: 'TRUYỀN THÔNG & CSKH',
    title: 'Phòng Marketing & CSKH',
    desc: 'Triển khai chiến dịch truyền thông thông minh bằng AI, phân tích hành vi khách hàng và chăm sóc khách hàng đa kênh 24/7.',
    cameraPos: [-3.2, 10.8, 16.5],
    target: [-11.4, 5.4, 9.8],
    kpis: [
      { label: 'Chiến dịch đang chạy', value: '14 kênh', sub: 'ROAS đạt 4.8x' },
      { label: 'Tỉ lệ hài lòng CSKH', value: '97.4%', sub: 'AI Chatbot hỗ trợ 24/7' },
      { label: 'Lượt tiếp cận tháng', value: '2.4 triệu', sub: '+34% so với tháng trước' },
      { label: 'Khách hàng tiềm năng', value: '1,280', sub: 'Chuyển tự động sang Sales' },
    ],
    features: [
      'Chiến dịch AI: Tự động tối ưu ngân sách quảng cáo theo tỉ lệ chuyển đổi',
      'Truyền thông số: Đo lường hiệu quả thương hiệu thời gian thực',
      'Chăm sóc 24/7: Phản hồi khách hàng tức thì và đồng bộ CRM',
    ],
    tourText: 'Phòng Marketing & CSKH điều phối chiến dịch truyền thông số và chăm sóc khách hàng bằng AI.',
  },
  meeting: {
    id: 'meeting',
    badge: 'CHIẾN LƯỢC & CỘNG TÁC',
    title: 'Phòng Họp Thông Minh',
    desc: 'Không gian họp chiến lược tích hợp bàn chiếu Hologram 3D, ghi biên bản tự động bằng AI và kết nối trực tuyến đa chi nhánh.',
    cameraPos: [10.5, 13.6, -2.2],
    target: [9.8, 9.5, -11.8],
    kpis: [
      { label: 'Nhân sự đang họp', value: '6 quản lý', sub: 'Họp giao ban Q4' },
      { label: 'Trợ lý ghi biên bản', value: 'AI Note', sub: 'Tự động tóm tắt hành động' },
      { label: 'Trình chiếu 3D', value: 'Hologram', sub: 'Đồng bộ số liệu trực tiếp' },
      { label: 'Lịch họp hôm nay', value: '5 phiên', sub: 'Tối ưu thời lượng -30%' },
    ],
    features: [
      'Bàn họp Hologram 3D trực quan hóa số liệu doanh nghiệp',
      'AI tự động chuyển giọng nói thành biên bản & phân công đầu việc',
      'Kết nối trực tuyến tức thì với Ban Giám Đốc và các đối tác',
    ],
    tourText: 'Phòng Họp Thông Minh với bàn chiếu Hologram 3D và 6 quản lý đang thảo luận chiến lược.',
  },
  reception: {
    id: 'reception',
    badge: 'ĐÓN TIẾP & ĐỐI TÁC VIP',
    title: 'Sảnh Lễ Tân & Tiếp Khách',
    desc: 'Khu vực đón tiếp đối tác hiện đại kết hợp quầy lễ tân thông minh, khu sofa VIP và cổng nhận diện khuôn mặt AI FaceID.',
    cameraPos: [-1.4, 7.2, 19.6],
    target: [-1.4, 1.4, 11.4],
    kpis: [
      { label: 'Khách VIP hôm nay', value: '18 đối tác', sub: 'Check-in FaceID < 2s' },
      { label: 'Lễ tân trực sảnh', value: '2 nhân sự', sub: 'Hỗ trợ đa ngôn ngữ' },
      { label: 'Đánh giá đón tiếp', value: '4.9 / 5', sub: 'Chuyên nghiệp & hiện đại' },
      { label: 'An ninh cổng chính', value: 'AI FaceID', sub: 'Tự động chấm công' },
    ],
    features: [
      'Quầy lễ tân thông minh đăng ký lịch hẹn tự động lên Ban Giám Đốc',
      'Khu sofa tiếp khách VIP tiện nghi ngay cạnh sảnh chính',
      'Cổng an ninh AI FaceID tự động quét nhận diện và chấm công',
    ],
    tourText: 'Sảnh Lễ Tân & Tiếp Khách VIP kết hợp cổng nhận diện khuôn mặt AI FaceID.',
  },
  campus: {
    id: 'campus',
    badge: 'NGOẠI KHU TẬP ĐOÀN',
    title: 'Khuôn Viên, Bãi Xe Điện & Giao Nhận',
    desc: 'Khuôn viên xanh hiện đại gồm Cổng chào Smart Enterprise, bãi đỗ xe tích hợp trạm sạc xe điện EV và khu xuất nhập hàng với xe tải giao nhận tự hành.',
    cameraPos: [-6, 16, 44],
    target: [0.5, 0.5, 24],
    kpis: [
      { label: 'Trạm sạc xe điện EV', value: '4 trụ sạc', sub: 'Năng lượng xanh 100%' },
      { label: 'Xe tải giao nhận', value: '2 xe tải', sub: '1 đang bốc xếp • 1 lưu thông' },
      { label: 'Cảnh quan sinh thái', value: '16 cây xanh', sub: 'Đèn LED thông minh' },
      { label: 'Cổng chào tập đoàn', value: 'Hoạt động', sub: 'Smart Enterprise HQ' },
    ],
    features: [
      'Bãi đỗ xe & 4 trạm sạc xe điện thông minh cho nhân sự và đối tác',
      'Khu xuất nhập hàng nối liền Phòng Kho với xe tải giao nhận tự hành',
      'Cổng chào SMART ENTERPRISE, hàng cây xanh và hệ thống đèn đường LED',
    ],
    tourText: 'Khuôn viên ngoại khu với Cổng chào Smart Enterprise, bãi sạc xe điện và khu xe tải giao nhận.',
  },
};

export const AI_QUERY_RESPONSES = {
  summary:
    'Kính báo Giám đốc <strong>Hoàng Đức Anh</strong> & Phó Giám đốc <strong>Bùi Xuân Diệu</strong>: Doanh thu lũy kế đạt <strong>18.4 tỷ VNĐ</strong> (+19.2%), 412 đơn hàng đang lưu thông đúng tiến độ, tồn kho an toàn 98% và chuyên cần nhân sự đạt 98.5%. Đề xuất phê duyệt gói nhập bổ sung 2 mã SKU bán chạy.',
  forecast:
    'Mô hình dự báo AI cho thấy doanh số 30 ngày tới dự kiến tăng <strong>+22.8%</strong> nhờ nhóm khách hàng doanh nghiệp. Phòng Kinh Doanh cần ưu tiên 48 khách hàng điểm cao (Hot Leads) để tối đa hóa tỉ lệ chốt đơn.',
  warehouse:
    'Phòng Kho đang vận hành ổn định với <strong>12,680 đơn vị hàng hóa</strong>. Robot AGV-01 đang thực hiện chu trình vận chuyển – kiểm kê tự động tại dãy kệ A-B với độ chính xác 99.98%, mức pin 88%.',
  hr:
    'Phòng Nhân Sự ghi nhận <strong>148 nhân sự</strong> đồng bộ chấm công FaceID AI, tỉ lệ đúng giờ 98.5%. AI đề xuất phân bổ thêm 2 chuyên viên hỗ trợ ca chiều cho Phòng Kinh Doanh nhằm đáp ứng lượng đơn tăng cao.',
};

export const TOUR_SEQUENCE = [
  'overview',
  'board',
  'director',
  'deputy',
  'ai',
  'hr',
  'accounting',
  'it',
  'sales',
  'marketing',
  'warehouse',
  'meeting',
  'reception',
  'campus',
];

export const ZONE_CHARTS = {
  overview: { title: 'Chỉ số hiệu suất tổng hợp (%)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [81, 85, 88, 91, 95, 98.8] },
  board: { title: 'Tỉ lệ hoàn thành mục tiêu Q1–Q4 (%)', labels: ['Q1', 'Q2', 'Q3', 'Q4', 'AI-Est'], values: [88, 92, 95, 97, 99] },
  director: { title: 'Tăng trưởng doanh thu dưới điều hành (Tỷ)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [12.1, 13.8, 15.2, 16.5, 17.6, 18.4] },
  deputy: { title: 'Tỉ lệ tự động hóa quy trình (%)', labels: ['NS', 'KT', 'IT', 'KD', 'Kho'], values: [91, 95, 98, 92, 96] },
  ai: { title: 'Độ chính xác mô hình dự báo (%)', labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Hiện tại'], values: [91.5, 93.2, 94.8, 95.9, 96.4] },
  hr: { title: 'Tỉ lệ chuyên cần FaceID (%)', labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7'], values: [97, 98, 98.5, 99, 98.2, 98.5] },
  accounting: { title: 'Tối ưu chi phí vận hành (Triệu)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [180, 220, 290, 340, 390, 420] },
  it: { title: 'Uptime cụm Server AI (%)', labels: ['S1', 'S2', 'S3', 'S4', 'Cloud'], values: [99.9, 100, 99.98, 100, 99.99] },
  sales: { title: 'Doanh số theo tháng (Tỷ VNĐ)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [10.4, 11.9, 13.5, 15.1, 16.8, 18.4] },
  marketing: { title: 'Hiệu quả chiến dịch ROAS (x)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [3.2, 3.6, 4.0, 4.3, 4.6, 4.8] },
  warehouse: { title: 'Đơn xuất kho tự động/ngày', labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7'], values: [210, 235, 250, 268, 275, 286] },
  meeting: { title: 'Phiên họp chiến lược / tuần', labels: ['T2', 'T3', 'T4', 'T5', 'T6'], values: [4, 6, 5, 7, 5] },
  reception: { title: 'Lượt đối tác VIP ghé thăm', labels: ['T2', 'T3', 'T4', 'T5', 'T6'], values: [12, 15, 18, 14, 18] },
  campus: { title: 'Công suất sạc EV & Giao nhận (%)', labels: ['EV1', 'EV2', 'EV3', 'EV4', 'Dock'], values: [88, 92, 76, 95, 90] },
};

export const EXECUTIVE_PROPOSALS = [
  {
    id: 'prop-sku',
    title: 'Nhập bổ sung 2 mã SKU chủ lực (+450 SP)',
    author: 'Đề xuất bởi Trung Tâm AI • Phòng Kho',
    signer: 'GĐ Hoàng Đức Anh',
    impact: '+4.2% sẵn sàng giao hàng',
    approved: false,
  },
  {
    id: 'prop-hr',
    title: 'Điều chuyển 2 nhân sự hỗ trợ ca chiều KD',
    author: 'Đề xuất bởi Trung Tâm AI • Phòng Nhân Sự',
    signer: 'PGĐ Bùi Xuân Diệu',
    impact: 'Giảm 25% thời gian xử lý đơn',
    approved: false,
  },
  {
    id: 'prop-cost',
    title: 'Tối ưu ngân sách quảng cáo & logistics Q4',
    author: 'Đề xuất bởi Trung Tâm AI • Phòng Kế Toán',
    signer: 'GĐ Hoàng Đức Anh',
    impact: 'Tiết kiệm 420 triệu VNĐ/tháng',
    approved: false,
  },
];

export const BUSINESS_SCENARIOS = {
  orderFlow: {
    id: 'orderFlow',
    name: 'Kịch bản: Đơn hàng lớn mới',
    steps: [
      {
        zoneId: 'sales',
        highlights: { sales: 0x22c55e },
        routes: ['sales'],
        agvBoost: 1,
        text: 'Bước 1/4: Phòng Kinh Doanh tiếp nhận đơn hàng doanh nghiệp trị giá 1.8 tỷ VNĐ và đẩy về Trung Tâm AI.',
      },
      {
        zoneId: 'ai',
        highlights: { ai: 0x00e5ff, sales: 0x38bdf8 },
        routes: ['sales', 'warehouse', 'accounting'],
        agvBoost: 1.8,
        text: 'Bước 2/4: Trung Tâm AI phân tích tồn kho, tách lệnh xuất hàng cho Phòng Kho và hạch toán cho Phòng Kế Toán.',
      },
      {
        zoneId: 'warehouse',
        highlights: { warehouse: 0x22c55e, accounting: 0x38bdf8 },
        routes: ['warehouse', 'accounting'],
        agvBoost: 2.8,
        text: 'Bước 3/4: Robot AGV tăng tốc lấy hàng trên kệ và đưa qua băng chuyền quét mã xuất kho tự động.',
      },
      {
        zoneId: 'board',
        highlights: { board: 0xfbbf24, director: 0xfbbf24, deputy: 0x38bdf8 },
        routes: ['board'],
        agvBoost: 1.2,
        text: 'Bước 4/4: Báo cáo doanh thu & tiến độ giao hàng cập nhật trực tiếp lên màn hình Giám đốc Hoàng Đức Anh & Phó Giám đốc Bùi Xuân Diệu.',
      },
    ],
  },
  alertFlow: {
    id: 'alertFlow',
    name: 'Kịch bản: Cảnh báo tồn kho & nhân sự',
    steps: [
      {
        zoneId: 'warehouse',
        highlights: { warehouse: 0xef4444, hr: 0xf59e0b },
        routes: ['warehouse', 'hr'],
        agvBoost: 0.5,
        text: 'Cảnh báo 1/3: Phòng Kho phát hiện 2 mã SKU sắp chạm ngưỡng tối thiểu và ca chiều thiếu nhân lực đóng gói.',
      },
      {
        zoneId: 'ai',
        highlights: { ai: 0xf59e0b, warehouse: 0xf59e0b, hr: 0xf59e0b },
        routes: ['warehouse', 'hr', 'board'],
        agvBoost: 1.0,
        text: 'Cảnh báo 2/3: Trung Tâm AI tính toán phương án nhập hàng khẩn & điều phối nhân sự dự phòng.',
      },
      {
        zoneId: 'deputy',
        highlights: { board: 0x38bdf8, deputy: 0x00e5ff, director: 0xfbbf24 },
        routes: ['board'],
        agvBoost: 1.5,
        text: 'Hoàn tất 3/3: Đề xuất đã gửi tới Phó Giám đốc Bùi Xuân Diệu & Giám đốc Hoàng Đức Anh — bấm Ký duyệt ở bảng bên phải để thực thi!',
      },
    ],
  },
};

/**
 * Smart Vietnamese local AI assistant responder (works offline & instant).
 */
export function answerFreeformAiQuery(rawText) {
  const q = rawText.toLowerCase().trim();
  if (!q) return { text: AI_QUERY_RESPONSES.summary, zone: 'board' };

  if (q.includes('hoàng đức anh') || q.includes('giám đốc') || q.includes('tổng quan') || q.includes('báo cáo')) {
    return {
      text: `Kính báo <strong>Giám đốc Hoàng Đức Anh</strong>: Hệ thống ghi nhận doanh thu <strong>18.4 tỷ VNĐ</strong> (+19.2%), 412 đơn hàng đang xử lý, độ chính xác kiểm kê kho 99.98%. Hiện có các đề xuất đang chờ Giám đốc ký duyệt ở mục phía dưới.`,
      zone: 'director',
    };
  }
  if (q.includes('bùi xuân diệu') || q.includes('phó giám đốc') || q.includes('quy trình') || q.includes('vận hành')) {
    return {
      text: `Báo cáo <strong>Phó Giám đốc Bùi Xuân Diệu</strong>: Tỉ lệ hoàn thành SLA liên phòng ban đạt <strong>99.1%</strong>. 18 luồng công việc đã được AI tự động hóa, tiết kiệm 32% thời gian xử lý nội bộ.`,
      zone: 'deputy',
    };
  }
  if (q.includes('kho') || q.includes('tồn') || q.includes('agv') || q.includes('robot') || q.includes('hàng')) {
    return { text: AI_QUERY_RESPONSES.warehouse, zone: 'warehouse' };
  }
  if (q.includes('nhân sự') || q.includes('chấm công') || q.includes('faceid') || q.includes('đào tạo')) {
    return { text: AI_QUERY_RESPONSES.hr, zone: 'hr' };
  }
  if (q.includes('kế toán') || q.includes('tài chính') || q.includes('chi phí') || q.includes('thu chi')) {
    return {
      text: `Phòng Kế Toán báo cáo: Tổng thu tháng đạt <strong>18.4 tỷ VNĐ</strong>, chi phí vận hành giảm <strong>11.5%</strong> (tiết kiệm 420 triệu) nhờ AI rà soát hóa đơn OCR và tối ưu logistics.`,
      zone: 'accounting',
    };
  }
  if (q.includes('kinh doanh') || q.includes('doanh thu') || q.includes('doanh số') || q.includes('khách hàng') || q.includes('đơn')) {
    return { text: AI_QUERY_RESPONSES.forecast, zone: 'sales' };
  }
  if (q.includes('it') || q.includes('server') || q.includes('công nghệ') || q.includes('máy chủ') || q.includes('bảo mật')) {
    return {
      text: 'Phòng Công Nghệ & IT báo cáo 4 cụm Server AI đạt <strong>Uptime 99.99%</strong>, băng thông 40 Gbps và tường lửa AI đã chặn tự động 142 nguy cơ hôm nay.',
      zone: 'it',
    };
  }
  if (q.includes('marketing') || q.includes('quảng cáo') || q.includes('truyền thông') || q.includes('cskh')) {
    return {
      text: 'Phòng Marketing & CSKH đang vận hành 14 chiến dịch đa kênh với <strong>ROAS 4.8x</strong>, tiếp cận 2.4 triệu lượt và chuyển 1,280 khách hàng tiềm năng sang Phòng Kinh Doanh.',
      zone: 'marketing',
    };
  }
  if (q.includes('họp') || q.includes('hologram') || q.includes('chiến lược')) {
    return {
      text: 'Phòng Họp Thông Minh đang diễn ra phiên giao ban Q4 với 6 quản lý quanh bàn Hologram 3D; AI Note đang tự động tổng hợp biên bản gửi Ban Giám Đốc.',
      zone: 'meeting',
    };
  }
  if (q.includes('lễ tân') || q.includes('tiếp khách') || q.includes('vip')) {
    return {
      text: 'Sảnh Lễ Tân hôm nay đã đón tiếp <strong>18 đối tác VIP</strong> qua cổng AI FaceID trong chưa đầy 2 giây với mức đánh giá 4.9/5.',
      zone: 'reception',
    };
  }
  if (q.includes('xe điện') || q.includes('xe tải') || q.includes('khuôn viên') || q.includes('bãi đỗ')) {
    return {
      text: 'Khuôn viên tập đoàn đang vận hành 4 trụ sạc xe điện EV (100% năng lượng xanh) và 2 xe tải giao nhận kết nối trực tiếp với khu xuất hàng của Phòng Kho.',
      zone: 'campus',
    };
  }
  return {
    text: `<strong>Trung Tâm AI đã phân tích câu hỏi:</strong> "<em>${rawText}</em>" — Hiện tại 5 phân hệ đang đồng bộ 99.4%. Đề xuất ưu tiên tăng tốc xử lý đơn hàng ở Phòng Kinh Doanh & Kho vận để đạt vượt mức KPI +22% tháng này.`,
    zone: 'ai',
  };
}
