/* pay-config.js · 爱发电支付通道配置（单一事实源）
 *
 * 通道开启方式：浏览器任务在 afdian.com 建好商品「号码吉凶深度报告 ¥9.9」后，
 * 把下单直达链接填入 orderUrl、创作者主页填入 homeUrl，一次提交即全站开启。
 * orderUrl 形如 https://afdian.com/order/create?product_type=1&plan_id=...&sku=[...]
 * orderUrl 为空 = 通道未开通，购买区自动显示「开通中」文案，不出现死链接。
 */
export const PAY = {
  orderUrl: '',
  homeUrl: '',
  price: '9.9',
};

export const channelOpen = () => /^https:\/\/afdian\.com\//.test(PAY.orderUrl);
