/* report-buy.js · 报告说明页购买区：通道开启后显示下单按钮，未开启显示开通中文案 */
import { PAY, channelOpen } from './pay-config.js?v=20261210c';

const zone = document.getElementById('buy-zone');
if (zone && channelOpen()) {
  zone.innerHTML = `
    <div class="about">
      <p><b>第一步</b>　在报告购买页购买「号码吉凶深度报告」（¥${PAY.price}，一次付清）。</p>
      <p><b>第二步</b>　付款后回到本站，输入订单号（27 位数字）与要测算的手机号。</p>
      <p><b>第三步</b>　立即生成深度报告：一份订单对应一个手机号的一份报告，报告页可收藏保存。</p>
    </div>
    <a class="btn-main btn-link" href="${PAY.orderUrl}" target="_blank" rel="noopener">去报告购买页购买 · ¥${PAY.price}</a>
    <a class="btn-sub btn-link" href="/report-gen">已购买，输入订单号生成报告</a>
    <p class="tip">订单号将与订单后台记录抽查核对，未实际付款的订单号生成的报告不予认可。虚拟商品一经生成不支持退款。</p>`;
}
