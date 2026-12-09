/* order-check.js · 爱发电订单号校验（纯函数，可单测）
 *
 * 爱发电订单号（out_trade_no）为 27 位纯数字：前 14 位是下单时间
 * YYYYMMDDHHmmss，后 13 位为平台序号（官方 Webhook 文档示例
 * 202106232138371083454010626）。
 *
 * 本站为静态站、无后端，校验分两层：
 * 1) 前端格式校验（本文件）：长度、时间戳真实性、时间不超前——挡住随手编的号码。
 * 2) 人工抽查：订单号将与爱发电后台订单核对，未实际付款的订单号
 *    生成的报告不予认可（一份订单对应一个手机号的一份报告）。
 *    抽查口径在购买页明示，属防白嫖的第二道闸。
 */

const ORDER_RE = /^\d{27}$/;

/* 时间戳下限：爱发电 2019 年上线，取 2019-01-01 为界 */
const MIN_TS = Date.UTC(2019, 0, 1);
/* 允许的时钟偏差：用户设备时间可能快几分钟 */
const FUTURE_SKEW_MS = 10 * 60 * 1000;

export function parseOrderTs(no) {
  const y = +no.slice(0, 4), mo = +no.slice(4, 6), d = +no.slice(6, 8);
  const h = +no.slice(8, 10), mi = +no.slice(10, 12), s = +no.slice(12, 14);
  /* 平台时间戳为北京时间（UTC+8），按 +08:00 解析 */
  const ts = Date.UTC(y, mo - 1, d, h - 8, mi, s);
  /* 回读校验：拒绝 20261340 这类不存在的日期（Date 会自动进位） */
  const back = new Date(ts + 8 * 3600 * 1000);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d
      || back.getUTCHours() !== h || back.getUTCMinutes() !== mi || back.getUTCSeconds() !== s) {
    return null;
  }
  return ts;
}

export function validateOrderNo(raw, now = Date.now()) {
  const no = String(raw || '').replace(/[\s-]/g, '');
  if (!no) return { ok: false, err: '请输入爱发电订单号' };
  if (!/^\d+$/.test(no)) return { ok: false, err: '订单号为纯数字，请核对后重试' };
  if (!ORDER_RE.test(no)) {
    return { ok: false, err: `爱发电订单号为 27 位数字，当前 ${no.length} 位` };
  }
  const ts = parseOrderTs(no);
  if (ts === null) return { ok: false, err: '订单号时间段不成立，请从爱发电订单页复制完整订单号' };
  if (ts < MIN_TS) return { ok: false, err: '订单号时间段不成立，请从爱发电订单页复制完整订单号' };
  if (ts > now + FUTURE_SKEW_MS) return { ok: false, err: '订单号时间在未来，请核对后重试' };
  return { ok: true, no, ts };
}

/* 订单↔号码绑定记录的键（localStorage）：同一订单只生成同一号码的报告 */
export const BIND_KEY = 'hm-report-binds-v1';

export function bindCheck(binds, orderNo, phone) {
  const prev = binds && binds[orderNo];
  if (prev && prev !== phone) {
    return { ok: false, err: '该订单号已绑定另一号码的报告（一份订单对应一份报告）。如填错号码请联系我们处理' };
  }
  return { ok: true, reused: !!prev };
}
