import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3001;
const CONFIG_PATH = path.resolve('d:/BaiHTTQT/.zalo-bot.json');

const DEFAULT_CONFIG = {
  botToken: '',
  chatId: '',
  senderName: '',
  scheduleTime: '17:00',
  autoEnabled: true,
  lastSentDate: '',
  lastSentAt: '',
  latestReportText: '',
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) };
    }
  } catch {
    // ignore corrupt config
  }
  return { ...DEFAULT_CONFIG };
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
}

let config = loadConfig();

async function callZaloBotApi(token, method, payload = null) {
  const url = `https://bot-api.zapps.me/bot${encodeURIComponent(token.trim())}/${method}`;
  const opts = payload
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    : { method: 'GET' };

  const resp = await fetch(url, opts);
  const text = await resp.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { ok: false, raw: text };
  }
  return { status: resp.status, data: json };
}

function buildFallbackReport() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return (
    `SMART ENTERPRISE | BÁO CÁO NGÀY ${dd}/${mm}/${yyyy}\n` +
    `Kính gửi Giám đốc Hoàng Đức Anh\n` +
    `Phó Giám đốc Bùi Xuân Diệu • Tổng hợp tự động\n\n` +
    `Kinh doanh & Kho: Doanh thu 18.4 tỷ VNĐ (+19.2%); 412 đơn hàng; 12,680 SP (2 AGV).\n` +
    `LabOps & Server: Cụm 1/2 online (workstation ONLINE; track OFFLINE); 3 sự cố mở (P0: 1).\n` +
    `Nhân sự & 3D: 148 nhân sự (FaceID 98.5%); Hiệu suất tổng hợp 98.8%.\n\n` +
    `Nguồn: Smart Enterprise 3D Digital Twin.\n` +
    `Đồng bộ cuối: ${dd}/${mm} ${hhmm}.`
  );
}

async function sendZaloReport(text, overrideToken = '', overrideChatId = '') {
  const token = (overrideToken || config.botToken || '').trim();
  const chatId = (overrideChatId || config.chatId || '').trim();
  if (!token) {
    return { ok: false, error: 'Chưa nhập Zalo Bot Token.' };
  }
  if (!chatId) {
    return { ok: false, error: 'Chưa có Chat ID. Hãy nhắn "hi" cho Bot HTQTDNTHAI trên Zalo rồi bấm lại!' };
  }

  const res = await callZaloBotApi(token, 'sendMessage', {
    chat_id: chatId,
    text,
  });

  if (res.data?.ok || res.status === 200) {
    const now = new Date();
    config.lastSentDate = now.toISOString().slice(0, 10);
    config.lastSentAt = now.toLocaleString('vi-VN');
    saveConfig(config);
    return { ok: true, zalo: res.data, sentAt: config.lastSentAt };
  }
  return { ok: false, error: res.data?.description || res.data?.message || `Zalo API HTTP ${res.status}`, zalo: res.data };
}

// ============================================================================
// CONTINUOUS REAL-TIME LONG-POLLING LISTENER FOR ZALO BOT MESSAGES
// ============================================================================
async function pollUpdatesLoop() {
  while (true) {
    if (!config.botToken) {
      await new Promise((r) => setTimeout(r, 2000));
      continue;
    }
    try {
      const updates = await callZaloBotApi(config.botToken, 'getUpdates', { timeout: '25' });
      const result = updates.data?.result;
      const list = Array.isArray(result) ? result : result ? [result] : [];

      for (const item of list) {
        const msg = item?.message || item;
        const cid = msg?.chat?.id || msg?.from?.id || item?.chat?.id;
        const sender = msg?.from?.display_name || msg?.from?.name || msg?.chat?.title || 'Hoàng Đức Anh';
        const incomingText = (msg?.text || '').trim();

        if (cid) {
          const isNew = config.chatId !== String(cid);
          config.chatId = String(cid);
          config.senderName = sender;
          saveConfig(config);
          console.log(`[Zalo Bot] Received message from ${sender} (chat_id=${cid}): "${incomingText}"`);

          // Auto-reply inside Zalo!
          const lower = incomingText.toLowerCase();
          if (lower.includes('bao cao') || lower.includes('báo cáo')) {
            await sendZaloReport(config.latestReportText || buildFallbackReport());
          } else if (isNew || lower === 'hi' || lower === 'hello' || lower.includes('xin chào')) {
            await sendZaloReport(
              `✅ Đã kết nối thành công Smart Enterprise 3D với Zalo của Giám đốc Hoàng Đức Anh!\n` +
                `• Chat ID của bạn: ${cid}\n` +
                `• Lịch gửi tự động: ${config.scheduleTime} hàng ngày\n` +
                `• Gõ "bao cao" bất cứ lúc nào để nhận báo cáo tổng hợp ngay!`
            );
          }
        }
      }
    } catch (err) {
      // 408 timeout is normal for long polling
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}
pollUpdatesLoop();

// Built-in Daily 17:00 ICT Auto-Scheduler (checks every 30s)
setInterval(async () => {
  if (!config.autoEnabled || !config.botToken || !config.chatId) return;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = now.toISOString().slice(0, 10);

  if (hhmm === config.scheduleTime && config.lastSentDate !== today) {
    try {
      const r = await sendZaloReport(config.latestReportText || buildFallbackReport());
      console.log('[Zalo Bot Scheduler 17:00]', r.ok ? 'Sent successfully!' : r.error);
    } catch (err) {
      console.error('[Zalo Bot Scheduler error]', err.message);
    }
  }
}, 30000);

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }

  try {
    if (req.url === '/api/zalo/status' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        configured: Boolean(config.botToken && config.chatId),
        hasToken: Boolean(config.botToken),
        chatId: config.chatId,
        senderName: config.senderName,
        scheduleTime: config.scheduleTime,
        autoEnabled: config.autoEnabled,
        lastSentAt: config.lastSentAt,
      });
    }

    if (req.url === '/api/zalo/config' && req.method === 'POST') {
      const body = await readBody(req);
      if (typeof body.botToken === 'string' && body.botToken.trim()) config.botToken = body.botToken.trim();
      if (typeof body.chatId === 'string') config.chatId = body.chatId.trim();
      if (typeof body.scheduleTime === 'string' && body.scheduleTime) config.scheduleTime = body.scheduleTime;
      if (typeof body.autoEnabled === 'boolean') config.autoEnabled = body.autoEnabled;
      if (typeof body.latestReportText === 'string') config.latestReportText = body.latestReportText;
      saveConfig(config);
      return sendJson(res, 200, { ok: true, chatId: config.chatId, scheduleTime: config.scheduleTime, autoEnabled: config.autoEnabled });
    }

    if (req.url === '/api/zalo/detect-chat' && req.method === 'POST') {
      const body = await readBody(req);
      if (body.botToken && body.botToken.trim()) {
        config.botToken = body.botToken.trim();
        saveConfig(config);
      }
      if (config.chatId) {
        return sendJson(res, 200, { ok: true, chatId: config.chatId, senderName: config.senderName });
      }
      return sendJson(res, 200, {
        ok: false,
        error: 'Bot đang lắng nghe trực tiếp! Hãy nhắn lại chữ "hi" cho Bot HTQTDNTHAI ngay bây giờ rồi bấm lại "Lấy ID".',
      });
    }

    if (req.url === '/api/zalo/send' && req.method === 'POST') {
      const body = await readBody(req);
      if (body.botToken) config.botToken = body.botToken.trim();
      if (body.chatId) config.chatId = body.chatId.trim();
      if (body.text) config.latestReportText = body.text;
      saveConfig(config);

      const result = await sendZaloReport(body.text || config.latestReportText || buildFallbackReport(), body.botToken, body.chatId);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Smart Enterprise Zalo Bot Server (with live polling) running on http://127.0.0.1:${PORT}`);
});
