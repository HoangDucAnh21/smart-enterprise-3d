export const LABOPS_BRIEF_INITIAL = {
  title: 'LABOPS | DAILY EXECUTIVE BRIEF',
  summaryTime: 'Tổng kết cuối ngày 17:00 ICT (2026-12-14)',
  briefTime: '14/12/2026 08:00 ICT',
  recipient: 'Hoàng Đức Anh | Giám đốc & Admin • PGĐ Bùi Xuân Diệu',
  period: '13/12 08:00 → 14/12 08:00 GMT+7',
  trackOnline: false,
  slaCleared: false,
  nodes: {
    track: {
      name: 'track (aiotlab-rack)',
      status: 'OFFLINE',
      cpu: 'N/A',
      ram: 'N/A',
      gpu: 'N/A',
      disk: 'N/A',
      jobs: 'N/A',
      note: 'Mất kết nối — Chưa xác minh kết nối tới máy chủ từ xa',
    },
    workstation: {
      name: 'workstation',
      status: 'ONLINE',
      cpu: '4%',
      ram: '31.8 / 125.5 GiB',
      gpu: '1 GPU (14.0%, 74.0°C)',
      disk: '2.15 / 6.18 TB',
      jobs: '8 chạy / 0 lỗi',
    },
  },
  delta24h: {
    samples: '5348 mẫu vs 5378 mẫu',
    cpu: '-6.4%',
    ram: '+5.7 GiB',
    gpu: '-4.7%',
    disk: '+2222.08 GB',
    repoCloned: 0,
    pendingReview: 0,
    training: '8 chạy / 0 lỗi',
  },
  ssh: {
    pending: 0,
    overdue24h: 9,
    expiringSoon: 0,
  },
  incidents: [
    {
      id: 'inc-260542ac66',
      severity: 'P0',
      node: 'track',
      text: 'Máy chủ aiotlab-rack (track) trạng thái OFFLINE (inc-260542ac66)',
      resolved: false,
    },
    {
      id: 'mram-ssh-queue',
      severity: 'P1',
      node: 'cluster',
      text: '0 đơn SSH chờ duyệt, 9 quá hạn SLA 24h (mram-ssh-queue)',
      resolved: false,
    },
    {
      id: 'node-track',
      severity: 'P1',
      node: 'track',
      text: 'Máy chủ aiotlab-rack trạng thái OFFLINE (node-track)',
      resolved: false,
    },
  ],
};

export const LABOPS_QUICK_COMMANDS = [
  'xem ssh',
  'xem canh bao',
  'chi tiet ws',
  'chi tiet rack',
  'xem gpu',
  'xem repo',
  'xem jobs',
  'bao cao 24h',
];

/**
 * Evaluates LabOps quick commands and returns structured Vietnamese telemetry.
 */
export function runLabOpsCommand(rawCmd, state) {
  const cmd = rawCmd.toLowerCase().trim();
  const openIncs = state.incidents.filter((i) => !i.resolved);
  const p0Count = openIncs.filter((i) => i.severity === 'P0').length;
  const trackStatus = state.trackOnline ? 'ONLINE' : 'OFFLINE';

  if (cmd === 'xem ssh' || cmd.includes('ssh')) {
    return {
      title: 'TRẠNG THÁI HÀNG ĐỢI SSH (mram-ssh-queue)',
      zone: 'it',
      lines: [
        `• Đơn SSH chờ duyệt: ${state.ssh.pending}`,
        `• Quá hạn SLA 24h: ${state.slaCleared ? 0 : state.ssh.overdue24h} đơn`,
        `• Sắp hết hạn: ${state.ssh.expiringSoon}`,
        state.slaCleared
          ? '• Trạng thái: ✓ Đã dọn hàng đợi quá hạn SLA 24h.'
          : '• Khuyến nghị: Admin cần xử lý 9 đơn quá hạn SLA 24h.',
      ],
    };
  }

  if (cmd === 'xem canh bao' || cmd.includes('canh bao') || cmd.includes('cảnh báo')) {
    return {
      title: `CẢNH BÁO ĐANG MỞ (${openIncs.length} sự cố | P0: ${p0Count})`,
      zone: 'it',
      lines:
        openIncs.length === 0
          ? ['✓ Không còn sự cố đang mở. Toàn bộ cụm 2/2 ONLINE!']
          : openIncs.map((inc, idx) => `${idx + 1}. [${inc.severity}][${inc.node}] ${inc.text}`),
    };
  }

  if (cmd === 'chi tiet ws' || cmd.includes('ws') || cmd.includes('workstation')) {
    const ws = state.nodes.workstation;
    return {
      title: 'CHI TIẾT MÁY CHỦ WORKSTATION (ONLINE)',
      zone: 'it',
      lines: [
        `• Trạng thái: ${ws.status} • Uptime ổn định`,
        `• CPU: ${ws.cpu} | RAM: ${ws.ram}`,
        `• GPU: ${ws.gpu}`,
        `• Disk: ${ws.disk} | Jobs: ${ws.jobs}`,
      ],
    };
  }

  if (cmd === 'chi tiet rack' || cmd.includes('rack') || cmd.includes('track')) {
    return {
      title: `CHI TIẾT MÁY CHỦ AIOTLAB-RACK (${trackStatus})`,
      zone: 'it',
      lines: state.trackOnline
        ? [
            '• Trạng thái: ONLINE (Đã khôi phục kết nối từ xa)',
            '• CPU: 12% | RAM: 44.2 / 256 GiB',
            '• GPU: 2 GPU (22%, 61°C) | Disk: 3.4 / 12 TB',
            '• Sự cố inc-260542ac66 & node-track đã được đóng.',
          ]
        : [
            '• Trạng thái: OFFLINE — Mất kết nối tới máy chủ từ xa',
            '• CPU / RAM / GPU / Disk: N/A',
            '• Sự cố liên quan: [P0] inc-260542ac66 & [P1] node-track',
            '• Hành động: Kiểm tra nguồn/SSH hoặc bấm "Khôi phục Node track".',
          ],
    };
  }

  if (cmd === 'xem gpu' || cmd.includes('gpu')) {
    return {
      title: 'GIÁM SÁT GPU TOÀN CỤM',
      zone: 'it',
      lines: [
        `• workstation: 1 GPU — Tải 14.0% | Nhiệt độ 74.0°C (An toàn)`,
        `• track (aiotlab-rack): ${state.trackOnline ? '2 GPU — Tải 22.0% | 61.0°C' : 'N/A (OFFLINE)'}`,
        `• Biến động 24h: GPU TB ${state.delta24h.gpu} so với kỳ trước.`,
      ],
    };
  }

  if (cmd === 'xem repo' || cmd.includes('repo')) {
    return {
      title: 'BẢO MẬT REPOSITORY & KIỂM DUYỆT MÃ NGUỒN',
      zone: 'it',
      lines: [
        `• Repo mới clone trong 24h: ${state.delta24h.repoCloned}`,
        `• Số repo cần kiểm duyệt: ${state.delta24h.pendingReview}`,
        '• Trạng thái bảo mật: ✓ Không phát hiện truy cập trái phép.',
      ],
    };
  }

  if (cmd === 'xem jobs' || cmd.includes('jobs')) {
    return {
      title: 'TIẾN TRÌNH TRAINING & JOBS AI',
      zone: 'ai',
      lines: [
        `• Tổng Training Jobs trên workstation: ${state.delta24h.training}`,
        '• Phân bổ: 8 tiến trình học sâu đang chạy song song, 0 tiến trình lỗi.',
        '• Đồng bộ kết quả trực tiếp về Trung Tâm AI (18ms).',
      ],
    };
  }

  if (cmd === 'bao cao 24h' || cmd.includes('24h') || cmd.includes('báo cáo')) {
    return {
      title: 'THAY ĐỔI 24H & SECURITY (13/12 08:00 → 14/12 08:00)',
      zone: 'board',
      lines: [
        `• Mẫu thu thập: ${state.delta24h.samples}`,
        `• CPU TB: ${state.delta24h.cpu} | RAM TB: ${state.delta24h.ram}`,
        `• GPU TB: ${state.delta24h.gpu} | Disk: ${state.delta24h.disk}`,
        `• Repo mới: ${state.delta24h.repoCloned} | Cần duyệt: ${state.delta24h.pendingReview} | Training: ${state.delta24h.training}`,
      ],
    };
  }

  return null;
}
