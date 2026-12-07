import { PUBLIC_DEMO_CONFIG, runBrowserLiveScan } from './browser-engine.js';

let snapshot = null;
let fullConfig = null;
let isStaticDemo = false;
let visitorPaywallPreview = false;
let currentLang =
  localStorage.getItem('radar_lang') ||
  (location.hostname.endsWith('github.io') ? 'en' : 'zh');
let countdown = 20;

const I18N = {
  zh: {
    livePill: 'LIVE 实时行情',
    paywallBtn: '访客付费墙',
    on: '开启中',
    off: '关闭',
    refresh: '刷新',
    kpiContracts: '全网实时监控合约',
    kpiAssets: (n) => `覆盖 ${n} 个独立加密资产`,
    kpiTopApr: '当前最高跨所净年化',
    kpiTopSym: (s) => `当前最优标的: #${s}`,
    kpiAnom: '实时逼空 / 巨量异动',
    kpiSubAnom: '多空挤压与高换手信号',
    kpiBench: 'BTC / ETH 市场情绪基准',
    kpiBenchFund: (v) => `BTC 基准资费年化: ${v}`,
    tabArb: '⚡ 跨所费率套利榜',
    tabCc: '🏦 单所期现吃息',
    tabAnom: '🚨 逼空与巨鲸异动',
    tabStudio: '💰 商业变现与贴牌后台',
    lblCapital: '测算本金 (USDT)',
    lblLeverage: '合约杠杆',
    lblMinVol: '最低24h流动性',
    lblSearch: '搜索币种',
    arbBanner:
      '<strong>💡 跨所无方向套利原理：</strong>在同一时刻，于<strong>低/负费率交易所做多 (Long)</strong> + 于<strong>高费率交易所等额做空 (Short)</strong>。币价涨跌盈亏完全对冲，纯赚双边资金费率差。',
    copyDailyBtn: '📣 一键复制今日 Top3 吸粉战报',
    vipBannerTitle: (n) => `当前处于「免费访客预览模式」：排名前 ${n} 的超高息套利标的已自动打码锁定`,
    vipUnlockBtn: '立即开通 VIP 解锁',
    arbHeaders: ['排名', '标的币种', '综合净年化 (1x)', '预计你的收益 (日 / 月)', '🟢 做多端 (Long)', '🔴 做空端 (Short)', '开仓价差', '手续费回本', '最小单边24h量', '一键操作'],
    ccBanner:
      '<strong>🏦 单所期现套利：</strong>在同一个交易所内<strong>买入 1 份现货 + 开 1 倍等额永续合约空单</strong>。涨跌净值恒定，稳拿正资金费率利息！',
    ccHeaders: ['排名', '币种', '所在交易所', '当前价格 (24h)', '单次费率 (周期)', '期现年化', '预计日息 / 月息', '24h 成交额', '直达交易'],
    anomBanner:
      '<strong>🚨 多空挤压与巨鲸换手监控：</strong>实时捕捉「负费率逆势拉升逼空」、「多头极度拥挤过热」及「成交额远超持仓量数倍的巨鲸换手」。',
    hedgesCount: (n) => `${n} 所可对冲`,
    perDay: '/ 天',
    perMo: '/ 月',
    singleSide: '单边',
    settleH: (h) => `${h}h结算`,
    rateLbl: '费率',
    hours: '小时',
    btnGuide: '📖 拆解',
    btnWatch: '🔔 盯盘',
    btnWatched: '✅ 盯盘中',
    btnPost: '📋 战报',
    btnTg: '✈️ TG',
    btnTrade: '去开单 ↗',
    vipLocked: '🔒 VIP标的',
    unlockVip: '🔒 解锁 VIP',
    spotPerpSub: '期现对冲',
    anomPrice: '当前价格 (24h)',
    anomFund: (h) => `资费年化 (${h}h)`,
    anomVol: '24h 成交额',
    openChart: (ex) => `前往 ${ex} 看盘 ↗`,
    copyAnomBtn: '📋 复制文案',
    watchTitle: (exitApr, rebPct) =>
      `🔔 实盘持仓平仓与风控盯盘中（净年化低于 ${exitApr}% / 反转倒扣 / 币价偏移超 ${rebPct}% 时自动标红并推送 TG 平仓提醒）`,
    nfaFooter:
      '⚠️ <strong>合规与风险免责声明 (Disclaimer · NFA)：</strong>本系统仅提供公开市场实时数据聚合与统计计算辅助工具，不托管任何用户资金、不提供代客交易，所有内容均<strong>不构成任何投资建议 (Not Financial Advice)</strong> 且不承诺任何收益。实盘对冲请务必控制低杠杆（建议 1x）、留意开平仓手续费/滑点磨损及费率反转风控，交易盈亏风险自担。'
  },
  en: {
    livePill: 'LIVE FEED',
    paywallBtn: 'VIP Paywall',
    on: 'ON',
    off: 'OFF',
    refresh: 'Refresh',
    kpiContracts: 'Contracts Scanned Live',
    kpiAssets: (n) => `Across ${n} unique crypto assets`,
    kpiTopApr: 'Highest Net Arbitrage APR',
    kpiTopSym: (s) => `Top Pair: #${s}`,
    kpiAnom: 'Squeeze & Whale Alerts',
    kpiSubAnom: 'Short squeezes & abnormal turnover',
    kpiBench: 'BTC / ETH Market Benchmark',
    kpiBenchFund: (v) => `BTC Funding APR: ${v}`,
    tabArb: '⚡ Cross-Exchange Arbitrage',
    tabCc: '🏦 Spot-Perp Carry',
    tabAnom: '🚨 Short Squeeze & Anomalies',
    tabStudio: '💰 White-Label Studio',
    lblCapital: 'Capital (USDT)',
    lblLeverage: 'Leverage',
    lblMinVol: 'Min 24h Volume',
    lblSearch: 'Search Ticker',
    arbBanner:
      '<strong>💡 Delta-Neutral Funding Arbitrage:</strong> Simultaneously go <strong>Long on the lower/negative funding venue</strong> and <strong>Short an equal size on the higher funding venue</strong>. Price exposure is hedged while harvesting funding spread.',
    copyDailyBtn: '📣 Copy Top-3 X / TG Thread',
    vipBannerTitle: (n) => `Free Visitor Preview Active: Top ${n} highest-yield arbitrage pairs are blurred for non-VIPs`,
    vipUnlockBtn: 'Unlock VIP Access',
    arbHeaders: ['Rank', 'Asset', 'Net Spread APR', 'Est. Profit (Day / Mo)', '🟢 Long Venue', '🔴 Short Venue', 'Entry Spread', 'Breakeven', 'Min 24h Vol', 'Actions'],
    ccBanner:
      '<strong>🏦 Single-Exchange Cash & Carry:</strong> Buy <strong>1x Spot + Short 1x Perpetual</strong> on the same exchange to collect positive funding delta-neutrally.',
    ccHeaders: ['Rank', 'Asset', 'Exchange', 'Price (24h)', 'Funding (Interval)', 'Annualized APR', 'Est. Day / Mo', '24h Volume', 'Trade'],
    anomBanner:
      '<strong>🚨 Short Squeeze & Whale Scanner:</strong> Real-time detection of negative-funding short squeezes, overheated FOMO longs, and extreme Volume/OI turnover spikes.',
    hedgesCount: (n) => `${n} venues`,
    perDay: '/ day',
    perMo: '/ mo',
    singleSide: 'Leg',
    settleH: (h) => `${h}h`,
    rateLbl: 'Rate',
    hours: 'hrs',
    btnGuide: '📖 Guide',
    btnWatch: '🔔 Watch',
    btnWatched: '✅ Watching',
    btnPost: '📋 Post',
    btnTg: '✈️ TG',
    btnTrade: 'Trade ↗',
    vipLocked: '🔒 VIP Pair',
    unlockVip: '🔒 Unlock',
    spotPerpSub: 'Spot+Short',
    anomPrice: 'Price (24h)',
    anomFund: (h) => `Funding APR (${h}h)`,
    anomVol: '24h Volume',
    openChart: (ex) => `Trade on ${ex} ↗`,
    copyAnomBtn: '📋 Copy Alert',
    watchTitle: (exitApr, rebPct) =>
      `🔔 Active Position Exit Monitor (Auto-alerts via UI & Telegram if Net APR drops <${exitApr}%, flips negative, or price drifts >${rebPct}%)`,
    nfaFooter:
      '⚠️ <strong>Legal & Risk Disclaimer (NFA):</strong> This terminal is strictly a non-custodial public market data analytics tool. Nothing herein constitutes financial, investment, or trading advice (Not Financial Advice), nor any guarantee of returns. Always use low leverage (1x recommended) and monitor trading fees, slippage, margin buffers, and funding rate reversals at your own risk.'
  }
};

const els = {
  brandName: document.getElementById('brandName'),
  brandTagline: document.getElementById('brandTagline'),
  livePillText: document.getElementById('livePillText'),
  exchangeStatusRow: document.getElementById('exchangeStatusRow'),
  langToggleBtn: document.getElementById('langToggleBtn'),
  togglePaywallBtn: document.getElementById('togglePaywallBtn'),
  paywallBtnLabel: document.getElementById('paywallBtnLabel'),
  paywallStateText: document.getElementById('paywallStateText'),
  refreshBtn: document.getElementById('refreshBtn'),
  refreshBtnLabel: document.getElementById('refreshBtnLabel'),
  countdownText: document.getElementById('countdownText'),
  communityCtaBtn: document.getElementById('communityCtaBtn'),

  kpiContracts: document.getElementById('kpiContracts'),
  kpiAssets: document.getElementById('kpiAssets'),
  kpiTopApr: document.getElementById('kpiTopApr'),
  kpiTopSymbol: document.getElementById('kpiTopSymbol'),
  kpiAnomalies: document.getElementById('kpiAnomalies'),
  kpiBenchmarks: document.getElementById('kpiBenchmarks'),
  kpiBenchmarkFunding: document.getElementById('kpiBenchmarkFunding'),

  arbCountBadge: document.getElementById('arbCountBadge'),
  ccCountBadge: document.getElementById('ccCountBadge'),
  anomCountBadge: document.getElementById('anomCountBadge'),

  capitalInput: document.getElementById('capitalInput'),
  leverageSelect: document.getElementById('leverageSelect'),
  minVolSelect: document.getElementById('minVolSelect'),
  searchInput: document.getElementById('searchInput'),
  calculatorBar: document.getElementById('calculatorBar'),

  vipPaywallBanner: document.getElementById('vipPaywallBanner'),
  vipBannerTitle: document.getElementById('vipBannerTitle'),
  vipBannerSub: document.getElementById('vipBannerSub'),
  vipUnlockBtn: document.getElementById('vipUnlockBtn'),

  arbTableHead: document.getElementById('arbTableHead'),
  arbTableBody: document.getElementById('arbTableBody'),
  ccTableHead: document.getElementById('ccTableHead'),
  ccTableBody: document.getElementById('ccTableBody'),
  anomalyGrid: document.getElementById('anomalyGrid'),
  copyDailyReportBtn: document.getElementById('copyDailyReportBtn'),

  guideModal: document.getElementById('guideModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalBody: document.getElementById('modalBody'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  toast: document.getElementById('toast')
};

function t() {
  return I18N[currentLang] || I18N.zh;
}

function showToast(msg, isError = false) {
  els.toast.textContent = msg;
  els.toast.style.borderColor = isError ? '#f43f5e' : '#10b981';
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

function fmtUsd(n) {
  if (!Number.isFinite(n)) return '-';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toFixed(2)}`;
}

function fmtPrice(p) {
  if (!Number.isFinite(p)) return '-';
  if (p >= 1000) return `$${p.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (p >= 1) return `$${p.toFixed(4)}`;
  if (p >= 0.01) return `$${p.toFixed(5)}`;
  return `$${p.toPrecision(4)}`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadSnapshot(force = false) {
  if (isStaticDemo) {
    try {
      snapshot = await runBrowserLiveScan(fullConfig || PUBLIC_DEMO_CONFIG);
      countdown = Number(snapshot?.scanner?.refreshIntervalSec) || 20;
      renderStaticLangText();
      renderAll();
    } catch (err) {
      showToast(`Live feed error: ${err.message}`, true);
    }
    return;
  }

  try {
    const res = await fetch(force ? './api/refresh' : './api/snapshot', {
      method: force ? 'POST' : 'GET'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    snapshot = data;
    countdown = Number(data?.scanner?.refreshIntervalSec) || 20;
    renderStaticLangText();
    renderAll();
  } catch (_err) {
    // Seamless fallback to Browser-Side Live Engine (e.g. GitHub Pages public demo)
    isStaticDemo = true;
    fullConfig = JSON.parse(localStorage.getItem('demo_custom_cfg') || 'null') || structuredClone(PUBLIC_DEMO_CONFIG);
    populateStudioForm(fullConfig);
    await loadSnapshot(true);
  }
}

async function loadStudioConfig() {
  if (location.hostname.endsWith('github.io')) {
    isStaticDemo = true;
    fullConfig = JSON.parse(localStorage.getItem('demo_custom_cfg') || 'null') || structuredClone(PUBLIC_DEMO_CONFIG);
    visitorPaywallPreview = Boolean(fullConfig?.branding?.freePreviewMode);
    populateStudioForm(fullConfig);
    renderStaticLangText();
    return;
  }
  try {
    const res = await fetch('./api/config');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fullConfig = await res.json();
    visitorPaywallPreview = Boolean(fullConfig?.branding?.freePreviewMode);
    populateStudioForm(fullConfig);
    renderStaticLangText();
  } catch (err) {
    isStaticDemo = true;
    fullConfig = structuredClone(PUBLIC_DEMO_CONFIG);
    populateStudioForm(fullConfig);
    renderStaticLangText();
  }
}

function renderStaticLangText() {
  const L = t();
  const b = snapshot?.branding || fullConfig?.branding || {};
  const isEn = currentLang === 'en';

  const brandTitle = isEn ? b.brandNameEn || 'AlphaPulse Arbitrage Radar' : b.brandName || 'AlphaPulse 极速套利雷达';
  const tagline = isEn
    ? b.taglineEn || '24/7 Cross-Exchange Funding Arbitrage & Short-Squeeze Terminal'
    : b.tagline || '7×24h 跨所资金费率套利 · 逼空异动实时监控终端';
  const commName = isEn ? b.communityNameEn || 'Join VIP Channel' : b.communityName || '加入 VIP 社群';
  const vipSub = isEn
    ? b.vipPriceTextEn || '$29 / mo · Unlock 0-Latency Signals & Instant Telegram Alerts'
    : b.vipPriceText || '$29 / 月 · 解锁 0 延迟全量信号与 TG 实时推送';

  document.title = brandTitle;
  els.brandName.textContent = brandTitle;
  els.brandTagline.textContent = tagline;
  els.livePillText.textContent = L.livePill;
  els.langToggleBtn.textContent = isEn ? '🌐 切换中文' : '🌐 English UI';
  els.paywallBtnLabel.textContent = L.paywallBtn;
  els.paywallStateText.textContent = visitorPaywallPreview ? L.on : L.off;
  els.refreshBtnLabel.textContent = L.refresh;
  els.communityCtaBtn.textContent = `💎 ${commName}`;
  els.communityCtaBtn.href = b.communityUrl || '#';

  document.getElementById('kpiLblContracts').textContent = L.kpiContracts;
  document.getElementById('kpiLblTopApr').textContent = L.kpiTopApr;
  document.getElementById('kpiLblAnom').textContent = L.kpiAnom;
  document.getElementById('kpiSubAnom').textContent = L.kpiSubAnom;
  document.getElementById('kpiLblBench').textContent = L.kpiBench;

  document.getElementById('tabLblArb').textContent = L.tabArb;
  document.getElementById('tabLblCc').textContent = L.tabCc;
  document.getElementById('tabLblAnom').textContent = L.tabAnom;
  document.getElementById('tabLblStudio').textContent = L.tabStudio;

  document.getElementById('lblCapital').textContent = L.lblCapital;
  document.getElementById('lblLeverage').textContent = L.lblLeverage;
  document.getElementById('lblMinVol').textContent = L.lblMinVol;
  document.getElementById('lblSearch').textContent = L.lblSearch;

  document.getElementById('arbBannerDesc').innerHTML = L.arbBanner;
  els.copyDailyReportBtn.textContent = L.copyDailyBtn;
  document.getElementById('ccBannerDesc').innerHTML = L.ccBanner;
  document.getElementById('anomBannerDesc').innerHTML = L.anomBanner;

  els.vipPaywallBanner.classList.toggle('hidden', !visitorPaywallPreview);
  els.vipBannerTitle.textContent = L.vipBannerTitle(b.freePreviewBlurCount || 3);
  els.vipBannerSub.textContent = vipSub;
  els.vipUnlockBtn.textContent = L.vipUnlockBtn;
  els.vipUnlockBtn.href = b.communityUrl || '#';

  els.arbTableHead.innerHTML = `<tr>${L.arbHeaders.map((h) => `<th>${h}</th>`).join('')}</tr>`;
  els.ccTableHead.innerHTML = `<tr>${L.ccHeaders.map((h) => `<th>${h}</th>`).join('')}</tr>`;

  const sc = snapshot?.scanner || fullConfig?.scanner || {};
  document.getElementById('watchlistTitle').textContent = L.watchTitle(
    sc.exitAprThresholdPct ?? 15,
    sc.rebalanceMovePct ?? 25
  );
  document.getElementById('nfaFooterText').innerHTML = L.nfaFooter;
}

function renderAll() {
  if (!snapshot || !snapshot.ready) return;
  const L = t();

  els.exchangeStatusRow.innerHTML = (snapshot.status || [])
    .map((s) =>
      s.ok
        ? `<span class="ex-pill ok"><span class="dot-ok">●</span>${escapeHtml(s.exchange)} ${s.latencyMs}ms</span>`
        : `<span class="ex-pill fail">✕ ${escapeHtml(s.exchange)}</span>`
    )
    .join('');

  const sum = snapshot.summary || {};
  els.kpiContracts.textContent = (sum.totalContractsScanned || 0).toLocaleString();
  els.kpiAssets.textContent = L.kpiAssets(sum.uniqueAssetsCount || 0);
  els.kpiTopApr.textContent = sum.topNetAprPct ? `+${sum.topNetAprPct.toFixed(1)}%` : '--%';
  els.kpiTopSymbol.textContent = L.kpiTopSym(sum.topArbSymbol || '-');
  els.kpiAnomalies.textContent = `${sum.anomaliesCount || 0}`;

  const btcStr = sum.btcPrice ? `BTC ${fmtPrice(sum.btcPrice)}` : 'BTC --';
  const ethStr = sum.ethPrice ? `ETH ${fmtPrice(sum.ethPrice)}` : 'ETH --';
  els.kpiBenchmarks.innerHTML = `${btcStr}<br/>${ethStr}`;
  els.kpiBenchmarkFunding.textContent =
    sum.btcFundingAprPct !== null && sum.btcFundingAprPct !== undefined
      ? L.kpiBenchFund(`${sum.btcFundingAprPct >= 0 ? '+' : ''}${sum.btcFundingAprPct.toFixed(1)}%`)
      : '';

  renderWatchlist();
  renderArbTable();
  renderCashCarryTable();
  renderAnomalies();
}

function renderWatchlist() {
  const panel = document.getElementById('watchlistPanel');
  const grid = document.getElementById('watchlistGrid');
  const list = snapshot?.watchedStatuses || [];
  if (!list.length) {
    panel.classList.add('hidden');
    return;
  }
  panel.classList.remove('hidden');
  const isEn = currentLang === 'en';

  grid.innerHTML = list
    .map((w) => {
      const reason = isEn ? w.alertReasonEn || w.alertReason : w.alertReason;
      const aprNowStr = w.online ? `${w.currentNetAprPct >= 0 ? '+' : ''}${w.currentNetAprPct.toFixed(1)}% APR` : '--';
      const driftStr = w.online ? `${w.priceMovePct >= 0 ? '+' : ''}${w.priceMovePct.toFixed(1)}%` : '--';
      return `
        <div class="watch-card ${escapeHtml(w.status)}">
          <div class="watch-top">
            <strong>#${escapeHtml(w.base)} <span style="font-weight:400;color:#94a3b8">(Long ${escapeHtml(w.longExchange)} / Short ${escapeHtml(w.shortExchange)})</span></strong>
            <button class="btn btn-ghost btn-xs" data-action="unwatch" data-id="${escapeHtml(w.id)}">✕ ${isEn ? 'Remove' : '移除'}</button>
          </div>
          <div class="watch-meta">
            ${isEn ? 'Entry APR' : '建仓年化'}: +${Number(w.entryAprPct || 0).toFixed(1)}% ➔ <b>${isEn ? 'Now' : '当前'}: ${aprNowStr}</b> | ${isEn ? 'Price Drift' : '币价偏移'}: <b>${driftStr}</b>
          </div>
          <div class="watch-reason">${escapeHtml(reason)}</div>
        </div>
      `;
    })
    .join('');
}

function getFilterParams() {
  const capital = Math.max(100, Number(els.capitalInput.value) || 10000);
  const leverage = Math.max(1, Number(els.leverageSelect.value) || 1);
  const minVol = Number(els.minVolSelect.value) || 2000000;
  const q = (els.searchInput.value || '').trim().toUpperCase();
  return { capital, leverage, minVol, q };
}

function renderArbTable() {
  const L = t();
  const { capital, leverage, minVol, q } = getFilterParams();
  const list = (snapshot.crossExchangeArbs || []).filter((item) => {
    if (item.minLegVolumeUsd < minVol) return false;
    if (q && !item.base.includes(q)) return false;
    return true;
  });

  els.arbCountBadge.textContent = list.length;

  if (!list.length) {
    els.arbTableBody.innerHTML = `<tr><td colspan="10" class="empty-cell">${
      currentLang === 'en' ? 'No pairs match current filter. Try lowering Min 24h Volume.' : '当前筛选条件下暂无套利对，可调低最低24h流动性门槛。'
    }</td></tr>`;
    return;
  }

  const blurCount = Number(snapshot?.branding?.freePreviewBlurCount) || 3;

  els.arbTableBody.innerHTML = list
    .map((arb, idx) => {
      const rank = idx + 1;
      const isBlurred = visitorPaywallPreview && rank <= blurCount;
      const perSideNotional = (capital / 2) * leverage;
      const effectiveAprOnTotalCapital = (arb.netSpreadAprPct / 2) * leverage;
      const dailyUsd = (capital * (effectiveAprOnTotalCapital / 100)) / 365;
      const monthlyUsd = dailyUsd * 30;

      const spreadClass = arb.entryPriceSpreadPct >= 0 ? 'text-green' : 'text-muted';
      const rankClass = rank <= 3 ? `rank-${rank}` : '';

      return `
        <tr class="${isBlurred ? 'blurred-row' : ''}">
          <td><span class="rank-badge ${rankClass}">${rank}</span></td>
          <td>
            <div class="coin-symbol">${isBlurred ? L.vipLocked : escapeHtml(arb.base)}</div>
            <small style="color:#64748b">${L.hedgesCount(arb.allQuotesCount)}</small>
          </td>
          <td>
            <span class="apr-pill ${arb.netSpreadAprPct >= 80 ? 'mega' : ''}">+${arb.netSpreadAprPct.toFixed(1)}%</span>
          </td>
          <td class="profit-cell">
            <strong>+$${dailyUsd.toFixed(2)} ${L.perDay}</strong>
            <small>+$${monthlyUsd.toFixed(0)} ${L.perMo} (${L.singleSide} $${perSideNotional.toLocaleString()})</small>
          </td>
          <td>
            <div class="leg-box">
              <div class="leg-top">
                <a class="ex-link" href="${escapeHtml(arb.longLeg.tradeUrl)}" target="_blank" rel="noopener">${escapeHtml(arb.longLeg.exchange)} ↗</a>
                <span class="interval-tag">${L.settleH(arb.longLeg.intervalHours)}</span>
              </div>
              <div class="leg-sub">
                ${fmtPrice(arb.longLeg.price)} · ${L.rateLbl} <span class="${arb.longLeg.fundingRatePct < 0 ? 'text-green' : ''}">${arb.longLeg.fundingRatePct >= 0 ? '+' : ''}${arb.longLeg.fundingRatePct.toFixed(4)}%</span>
              </div>
            </div>
          </td>
          <td>
            <div class="leg-box">
              <div class="leg-top">
                <a class="ex-link" href="${escapeHtml(arb.shortLeg.tradeUrl)}" target="_blank" rel="noopener">${escapeHtml(arb.shortLeg.exchange)} ↗</a>
                <span class="interval-tag">${L.settleH(arb.shortLeg.intervalHours)}</span>
              </div>
              <div class="leg-sub">
                ${fmtPrice(arb.shortLeg.price)} · ${L.rateLbl} <span class="${arb.shortLeg.fundingRatePct >= 0 ? 'text-green' : 'text-amber'}">${arb.shortLeg.fundingRatePct >= 0 ? '+' : ''}${arb.shortLeg.fundingRatePct.toFixed(4)}%</span>
              </div>
            </div>
          </td>
          <td class="${spreadClass}">
            ${arb.entryPriceSpreadPct >= 0 ? '+' : ''}${arb.entryPriceSpreadPct.toFixed(3)}%
          </td>
          <td>~${arb.breakevenHours.toFixed(1)} ${L.hours}</td>
          <td>${fmtUsd(arb.minLegVolumeUsd)}</td>
          <td>
            ${
              isBlurred
                ? `<a href="${escapeHtml(snapshot?.branding?.communityUrl || '#')}" target="_blank" class="btn btn-primary btn-xs">${L.unlockVip}</a>`
                : `
                <div class="action-group">
                  <button class="btn btn-secondary btn-xs" data-action="watch-arb" data-id="${escapeHtml(arb.id)}">${
                    (snapshot.watchedStatuses || []).some((w) => w.id === arb.id) ? L.btnWatched : L.btnWatch
                  }</button>
                  <button class="btn btn-secondary btn-xs" data-action="guide" data-id="${escapeHtml(arb.id)}">${L.btnGuide}</button>
                  <button class="btn btn-secondary btn-xs" data-action="copy-arb" data-id="${escapeHtml(arb.id)}">${L.btnPost}</button>
                  <button class="btn btn-accent btn-xs" data-action="push-arb" data-id="${escapeHtml(arb.id)}">${L.btnTg}</button>
                </div>`
            }
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderCashCarryTable() {
  const L = t();
  const { capital, minVol, q } = getFilterParams();
  const list = (snapshot.cashAndCarryList || []).filter((item) => {
    if (item.volume24hUsd < minVol) return false;
    if (q && !item.base.includes(q)) return false;
    return true;
  });

  els.ccCountBadge.textContent = list.length;

  if (!list.length) {
    els.ccTableBody.innerHTML = `<tr><td colspan="9" class="empty-cell">${
      currentLang === 'en' ? 'No high positive funding pairs match current filters.' : '暂无符合过滤条件的单所高正费率标的。'
    }</td></tr>`;
    return;
  }

  els.ccTableBody.innerHTML = list
    .map((item, idx) => {
      const effectiveApr = item.fundingAprPct * 0.5;
      const dailyUsd = (capital * (effectiveApr / 100)) / 365;
      const monthlyUsd = dailyUsd * 30;
      const chgClass = item.change24hPct >= 0 ? 'text-green' : 'text-red';

      return `
        <tr>
          <td><span class="rank-badge">${idx + 1}</span></td>
          <td><strong class="coin-symbol">${escapeHtml(item.base)}</strong></td>
          <td><strong>${escapeHtml(item.exchange)}</strong></td>
          <td>
            ${fmtPrice(item.price)}
            <small class="${chgClass}">(${item.change24hPct >= 0 ? '+' : ''}${item.change24hPct.toFixed(1)}%)</small>
          </td>
          <td>+${item.fundingRatePct.toFixed(4)}% <span class="interval-tag">${item.intervalHours}h</span></td>
          <td><span class="apr-pill">+${item.fundingAprPct.toFixed(1)}%</span></td>
          <td class="profit-cell">
            <strong>+$${dailyUsd.toFixed(2)} ${L.perDay}</strong>
            <small>+$${monthlyUsd.toFixed(0)} ${L.perMo} (${L.spotPerpSub})</small>
          </td>
          <td>${fmtUsd(item.volume24hUsd)}</td>
          <td>
            <a href="${escapeHtml(item.tradeUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-xs">${L.btnTrade}</a>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderAnomalies() {
  const L = t();
  const isEn = currentLang === 'en';
  const { q } = getFilterParams();
  const list = (snapshot.anomalies || []).filter((item) => !q || item.base.includes(q));
  els.anomCountBadge.textContent = list.length;

  if (!list.length) {
    els.anomalyGrid.innerHTML = `<div class="empty-cell">${
      isEn ? 'Market calm—no extreme short squeezes right now.' : '当前盘面平稳，暂未触发极端逼空或巨量换手阈值。'
    }</div>`;
    return;
  }

  els.anomalyGrid.innerHTML = list
    .map((item) => {
      const chgClass = item.change24hPct >= 0 ? 'text-green' : 'text-red';
      const fundClass = item.fundingAprPct < 0 ? 'text-red' : 'text-green';
      const badge = isEn ? item.badgeEn || item.badge : item.badge;
      const thesis = isEn ? item.thesisEn || item.thesis : item.thesis;

      return `
        <div class="anomaly-card ${escapeHtml(item.type)}">
          <div class="anom-top">
            <div>
              <strong class="coin-symbol" style="font-size:17px">#${escapeHtml(item.base)}</strong>
              <span style="color:#94a3b8;font-size:12px;margin-left:6px">${escapeHtml(item.exchange)}</span>
            </div>
            <span class="anom-badge">${escapeHtml(badge)}</span>
          </div>

          <div class="anom-metrics">
            <div>
              <span>${L.anomPrice}</span>
              <strong class="${chgClass}">${fmtPrice(item.price)} (${item.change24hPct >= 0 ? '+' : ''}${item.change24hPct.toFixed(1)}%)</strong>
            </div>
            <div>
              <span>${L.anomFund(item.intervalHours)}</span>
              <strong class="${fundClass}">${item.fundingAprPct >= 0 ? '+' : ''}${item.fundingAprPct.toFixed(0)}% APR</strong>
            </div>
            <div>
              <span>${L.anomVol}</span>
              <strong>${fmtUsd(item.volume24hUsd)}</strong>
            </div>
          </div>

          <p class="anom-thesis">${escapeHtml(thesis)}</p>

          <div class="anom-footer">
            <a href="${escapeHtml(item.tradeUrl)}" target="_blank" rel="noopener" class="ex-link">${L.openChart(escapeHtml(item.exchange))}</a>
            <div class="action-group">
              <button class="btn btn-secondary btn-xs" data-action="copy-anom" data-id="${escapeHtml(item.id)}">${L.copyAnomBtn}</button>
              <button class="btn btn-accent btn-xs" data-action="push-anom" data-id="${escapeHtml(item.id)}">✈️ TG</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function openExecutionGuide(arb) {
  const { capital, leverage } = getFilterParams();
  const perLegMargin = (capital / 2).toFixed(0);
  const perLegNotional = ((capital / 2) * leverage).toFixed(0);

  if (currentLang === 'en') {
    els.modalTitle.textContent = `#${arb.base} Delta-Neutral Execution Guide (+${arb.netSpreadAprPct.toFixed(1)}% Net APR)`;
    els.modalBody.innerHTML = `
      <div class="step-item">
        <strong>Step 1: Split Capital ($${capital.toLocaleString()} Total)</strong>
        <p>Deposit <b>$${perLegMargin} USDT</b> on <b>${escapeHtml(arb.longLeg.exchange)}</b> Futures and <b>$${perLegMargin} USDT</b> on <b>${escapeHtml(arb.shortLeg.exchange)}</b> Futures.</p>
      </div>
      <div class="step-item">
        <strong>Step 2: Open Equal & Opposite Legs Simultaneously</strong>
        <p>🟢 Open <b>Long $${perLegNotional}</b> ${escapeHtml(arb.base)} Perp on <a class="ex-link" href="${escapeHtml(arb.longLeg.tradeUrl)}" target="_blank">${escapeHtml(arb.longLeg.exchange)}</a> (Rate: ${arb.longLeg.fundingRatePct >= 0 ? '+' : ''}${arb.longLeg.fundingRatePct.toFixed(4)}% / ${arb.longLeg.intervalHours}h).</p>
        <p>🔴 Open <b>Short $${perLegNotional}</b> ${escapeHtml(arb.base)} Perp on <a class="ex-link" href="${escapeHtml(arb.shortLeg.tradeUrl)}" target="_blank">${escapeHtml(arb.shortLeg.exchange)}</a> (Rate: ${arb.shortLeg.fundingRatePct >= 0 ? '+' : ''}${arb.shortLeg.fundingRatePct.toFixed(4)}% / ${arb.shortLeg.intervalHours}h).</p>
      </div>
      <div class="step-item">
        <strong>Step 3: Collect Funding & Risk Management</strong>
        <p>• Trading fees break even in ~<b>${arb.breakevenHours.toFixed(1)} hours</b>. Every subsequent settlement is net yield.</p>
        <p>• Monitor margin buffers on sharp moves (>25% when using ${leverage}x leverage) and close both legs simultaneously when Net APR drops below 15%.</p>
      </div>
    `;
  } else {
    els.modalTitle.textContent = `#${arb.base} 跨所无方向套利实操拆解（净年化 +${arb.netSpreadAprPct.toFixed(1)}%）`;
    els.modalBody.innerHTML = `
      <div class="step-item">
        <strong>第一步：资金分配（总本金 $${capital.toLocaleString()} USDT）</strong>
        <p>在 <b>${escapeHtml(arb.longLeg.exchange)}</b> 合约账户划转 <b>$${perLegMargin} USDT</b>；同时在 <b>${escapeHtml(arb.shortLeg.exchange)}</b> 合约账户划转 <b>$${perLegMargin} USDT</b>。</p>
      </div>
      <div class="step-item">
        <strong>第二步：双边同时等额建仓（Delta 中性锁死涨跌）</strong>
        <p>🟢 在 <a class="ex-link" href="${escapeHtml(arb.longLeg.tradeUrl)}" target="_blank">${escapeHtml(arb.longLeg.exchange)}</a> 买入做多 (Long) 价值 <b>$${perLegNotional}</b> 的 ${escapeHtml(arb.base)} 永续合约（当前费率 ${arb.longLeg.fundingRatePct >= 0 ? '+' : ''}${arb.longLeg.fundingRatePct.toFixed(4)}% / ${arb.longLeg.intervalHours}h）。</p>
        <p>🔴 同时在 <a class="ex-link" href="${escapeHtml(arb.shortLeg.tradeUrl)}" target="_blank">${escapeHtml(arb.shortLeg.exchange)}</a> 卖出做空 (Short) 价值 <b>$${perLegNotional}</b> 的 ${escapeHtml(arb.base)} 永续合约（当前费率 ${arb.shortLeg.fundingRatePct >= 0 ? '+' : ''}${arb.shortLeg.fundingRatePct.toFixed(4)}% / ${arb.shortLeg.intervalHours}h）。</p>
      </div>
      <div class="step-item">
        <strong>第三步：躺收资费与风控离场</strong>
        <p>• 预计约 <b>${arb.breakevenHours.toFixed(1)} 小时</b> 即可赚回双边开平仓手续费，之后每次结算均为纯利。</p>
        <p>• 当本雷达显示该币净年化回落至 15% 以下或费率反转时，双边同时平仓锁定利润即可。</p>
      </div>
    `;
  }
  els.guideModal.classList.remove('hidden');
}

function buildSocialArbPost(arb) {
  const b = snapshot?.branding || {};
  const url = b.communityUrl || '';
  if (currentLang === 'en') {
    const brand = b.brandNameEn || 'AlphaPulse Radar';
    return [
      `⚡ [${brand} · Live Funding Arbitrage]`,
      `🪙 Pair: $${arb.base} Perp`,
      `🔥 Net Spread APR: +${arb.netSpreadAprPct.toFixed(1)}%`,
      `🟢 Long: ${arb.longLeg.exchange} (${arb.longLeg.fundingRatePct >= 0 ? '+' : ''}${arb.longLeg.fundingRatePct.toFixed(4)}% / ${arb.longLeg.intervalHours}h)`,
      `🔴 Short: ${arb.shortLeg.exchange} (${arb.shortLeg.fundingRatePct >= 0 ? '+' : ''}${arb.shortLeg.fundingRatePct.toFixed(4)}% / ${arb.shortLeg.intervalHours}h)`,
      `📊 Entry Spread: ${arb.entryPriceSpreadPct >= 0 ? '+' : ''}${arb.entryPriceSpreadPct.toFixed(2)}% | Fee Breakeven: ~${arb.breakevenHours.toFixed(1)}h`,
      `Delta-neutral hedge across CEX/DEX. (Data analytics only · NFA)`,
      url ? `👉 Live 24/7 Alert Feed: ${url}` : '',
      `#CryptoArbitrage #FundingRate #Hyperliquid #Quant`
    ]
      .filter(Boolean)
      .join('\n');
  }

  const brand = b.brandName || 'AlphaPulse 套利雷达';
  return [
    `⚡【${brand} · 实时跨所套利监控】`,
    `🪙 标的：$${arb.base}`,
    `🔥 综合净年化：+${arb.netSpreadAprPct.toFixed(1)}% APR`,
    `🟢 做多端：${arb.longLeg.exchange}（费率 ${arb.longLeg.fundingRatePct >= 0 ? '+' : ''}${arb.longLeg.fundingRatePct.toFixed(4)}% / ${arb.longLeg.intervalHours}h）`,
    `🔴 做空端：${arb.shortLeg.exchange}（费率 ${arb.shortLeg.fundingRatePct >= 0 ? '+' : ''}${arb.shortLeg.fundingRatePct.toFixed(4)}% / ${arb.shortLeg.intervalHours}h）`,
    `📊 开仓价差：${arb.entryPriceSpreadPct >= 0 ? '+' : ''}${arb.entryPriceSpreadPct.toFixed(2)}% | 约 ${arb.breakevenHours.toFixed(1)}h 覆盖手续费`,
    `💡 多空等额对冲锁死涨跌，纯吃双所资费差！（纯数据监控 · NFA）`,
    url ? `👉 0延迟全量监控频道：${url}` : ''
  ]
    .filter(Boolean)
    .join('\n');
}

function buildDailyTop3Report() {
  const top3 = (snapshot?.crossExchangeArbs || []).slice(0, 3);
  if (!top3.length) return '';
  const b = snapshot?.branding || {};
  const url = b.communityUrl || '';

  if (currentLang === 'en') {
    const brand = b.brandNameEn || 'AlphaPulse Arbitrage Radar';
    const lines = [
      `📊 [${brand} · Top 3 Delta-Neutral Funding Yields Right Now]`,
      `Scanned ${snapshot?.summary?.totalContractsScanned || 2000}+ perpetuals across Binance, Bybit, Bitget & Hyperliquid:`,
      ``
    ];
    top3.forEach((a, idx) => {
      lines.push(
        `${idx + 1}️⃣ $${a.base}: +${a.netSpreadAprPct.toFixed(1)}% Net APR (Long ${a.longLeg.exchange} / Short ${a.shortLeg.exchange} · Min 24h Vol ${fmtUsd(a.minLegVolumeUsd)})`
      );
    });
    lines.push(``);
    lines.push(`⚡ Real-time Telegram alerts & squeeze scanner: ${url}`);
    lines.push(`#CryptoArbitrage #FundingRates #DeFi #Hyperliquid`);
    return lines.join('\n');
  }

  const brand = b.brandName || 'AlphaPulse 极速套利雷达';
  const lines = [
    `📊【${brand} · 今日跨所无风险吃息 Top 3】`,
    `实时扫描全网 ${snapshot?.summary?.totalContractsScanned || 2000}+ 永续合约，当前最高净年化达 +${top3[0].netSpreadAprPct.toFixed(1)}%：`,
    ``
  ];
  top3.forEach((a, idx) => {
    lines.push(
      `${idx + 1}️⃣ $${a.base}：净年化 +${a.netSpreadAprPct.toFixed(1)}%（多 ${a.longLeg.exchange} / 空 ${a.shortLeg.exchange} · 最小24h量 ${fmtUsd(a.minLegVolumeUsd)}）`
    );
  });
  lines.push(``);
  lines.push(`⚡ 7×24h 实时费率反转预警 & 逼空异动播报：${url}`);
  return lines.join('\n');
}

function populateStudioForm(cfg) {
  if (!cfg) return;
  document.getElementById('cfgBrandName').value = cfg.branding?.brandName || '';
  document.getElementById('cfgBrandNameEn').value = cfg.branding?.brandNameEn || '';
  document.getElementById('cfgTagline').value = cfg.branding?.tagline || '';
  document.getElementById('cfgTaglineEn').value = cfg.branding?.taglineEn || '';
  document.getElementById('cfgCommunityName').value = cfg.branding?.communityName || '';
  document.getElementById('cfgCommunityNameEn').value = cfg.branding?.communityNameEn || '';
  document.getElementById('cfgCommunityUrl').value = cfg.branding?.communityUrl || '';
  document.getElementById('cfgVipPriceText').value = cfg.branding?.vipPriceText || '';
  document.getElementById('cfgFreePreviewMode').checked = Boolean(cfg.branding?.freePreviewMode);

  document.getElementById('cfgAffBinance').value = cfg.affiliates?.Binance?.code || '';
  document.getElementById('cfgAffBybit').value = cfg.affiliates?.Bybit?.code || '';
  document.getElementById('cfgAffBitget').value = cfg.affiliates?.Bitget?.code || '';
  document.getElementById('cfgAffHyperliquid').value = cfg.affiliates?.Hyperliquid?.code || '';
  document.getElementById('cfgMinVol').value = cfg.scanner?.minVolume24hUsd || 2000000;
  document.getElementById('cfgExitApr').value = cfg.scanner?.exitAprThresholdPct ?? 15;
  document.getElementById('cfgRebalancePct').value = cfg.scanner?.rebalanceMovePct ?? 25;

  document.getElementById('cfgTgEnabled').checked = Boolean(cfg.telegram?.enabled);
  document.getElementById('cfgTgLang').value = cfg.telegram?.lang || 'zh';
  document.getElementById('cfgTgToken').value = cfg.telegram?.botToken || '';
  document.getElementById('cfgTgChatId').value = cfg.telegram?.chatId || '';
  document.getElementById('cfgTgMinApr').value = cfg.telegram?.minNetAprAlert || 65;
  document.getElementById('cfgTgCooldown').value = cfg.telegram?.cooldownMinutes || 30;
  document.getElementById('cfgTgSqueeze').checked = cfg.telegram?.enableSqueezeAlerts !== false;
}

function collectStudioForm() {
  return {
    branding: {
      brandName: document.getElementById('cfgBrandName').value.trim(),
      brandNameEn: document.getElementById('cfgBrandNameEn').value.trim(),
      tagline: document.getElementById('cfgTagline').value.trim(),
      taglineEn: document.getElementById('cfgTaglineEn').value.trim(),
      communityName: document.getElementById('cfgCommunityName').value.trim(),
      communityNameEn: document.getElementById('cfgCommunityNameEn').value.trim(),
      communityUrl: document.getElementById('cfgCommunityUrl').value.trim(),
      vipPriceText: document.getElementById('cfgVipPriceText').value.trim(),
      freePreviewMode: document.getElementById('cfgFreePreviewMode').checked
    },
    affiliates: {
      Binance: { code: document.getElementById('cfgAffBinance').value.trim() },
      Bybit: { code: document.getElementById('cfgAffBybit').value.trim() },
      Bitget: { code: document.getElementById('cfgAffBitget').value.trim() },
      Hyperliquid: { code: document.getElementById('cfgAffHyperliquid').value.trim() }
    },
    scanner: {
      minVolume24hUsd: Number(document.getElementById('cfgMinVol').value) || 2000000,
      exitAprThresholdPct: Number(document.getElementById('cfgExitApr').value) ?? 15,
      rebalanceMovePct: Number(document.getElementById('cfgRebalancePct').value) || 25
    },
    telegram: {
      enabled: document.getElementById('cfgTgEnabled').checked,
      lang: document.getElementById('cfgTgLang').value,
      botToken: document.getElementById('cfgTgToken').value.trim(),
      chatId: document.getElementById('cfgTgChatId').value.trim(),
      minNetAprAlert: Number(document.getElementById('cfgTgMinApr').value) || 65,
      cooldownMinutes: Number(document.getElementById('cfgTgCooldown').value) || 30,
      enableSqueezeAlerts: document.getElementById('cfgTgSqueeze').checked
    }
  };
}

// Event Listeners
els.langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('radar_lang', currentLang);
  renderStaticLangText();
  renderAll();
  showToast(currentLang === 'en' ? 'Switched to English UI (Ready for Global/Fiverr Demos!)' : '已切换为中文界面');
});

document.getElementById('mainTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  const tab = btn.dataset.tab;
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
  els.calculatorBar.classList.toggle('hidden', tab === 'studio');
});

[els.capitalInput, els.leverageSelect, els.minVolSelect, els.searchInput].forEach((input) => {
  input.addEventListener('input', () => renderAll());
});

els.togglePaywallBtn.addEventListener('click', () => {
  visitorPaywallPreview = !visitorPaywallPreview;
  renderStaticLangText();
  renderArbTable();
  showToast(
    visitorPaywallPreview
      ? currentLang === 'en'
        ? 'VIP Paywall Preview ON: Top 3 pairs blurred'
        : '已开启访客付费墙预览：前 3 名高息标的已打码锁定'
      : currentLang === 'en'
      ? 'Full Admin View Restored'
      : '已切回管理员全量实盘视图'
  );
});

els.refreshBtn.addEventListener('click', () => {
  showToast(currentLang === 'en' ? 'Syncing live orderbooks & funding rates...' : '正在同步最新实时行情...');
  loadSnapshot(true);
});

els.copyDailyReportBtn.addEventListener('click', async () => {
  const text = buildDailyTop3Report();
  if (!text) return showToast('No data yet', true);
  await navigator.clipboard.writeText(text);
  showToast(
    currentLang === 'en'
      ? '✅ Copied English X/TG Thread! Ready to post.'
      : '✅ 今日 Top3 吸粉战报已复制！可直接发 X / 小红书 / TG'
  );
});

document.body.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'watch-arb') {
    const arb = snapshot.crossExchangeArbs.find((x) => x.id === id);
    if (!arb) return;
    const exists = (snapshot.watchedStatuses || []).some((w) => w.id === id);
    if (isStaticDemo) {
      let list = JSON.parse(localStorage.getItem('demo_watchlist') || '[]');
      if (exists) list = list.filter((x) => x.id !== id);
      else list.unshift({ id: arb.id, base: arb.base, longExchange: arb.longLeg.exchange, shortExchange: arb.shortLeg.exchange, entryAprPct: arb.netSpreadAprPct, entryPrice: arb.longLeg.price });
      localStorage.setItem('demo_watchlist', JSON.stringify(list));
      await loadSnapshot(false);
      showToast(exists ? 'Removed from watch' : `🔔 Watching #${arb.base} live!`);
      return;
    }
    const res = await fetch('./api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        exists
          ? { action: 'remove', id }
          : {
              action: 'add',
              item: {
                id: arb.id,
                base: arb.base,
                longExchange: arb.longLeg.exchange,
                shortExchange: arb.shortLeg.exchange,
                entryAprPct: arb.netSpreadAprPct,
                entryPrice: arb.longLeg.price
              }
            }
      )
    });
    const out = await res.json();
    if (out.ok) {
      snapshot.watchedStatuses = out.watchedStatuses;
      renderWatchlist();
      renderArbTable();
      showToast(
        exists
          ? currentLang === 'en'
            ? `Removed #${arb.base} from exit watch`
            : `已取消 #${arb.base} 的平仓盯盘`
          : currentLang === 'en'
          ? `🔔 Watching #${arb.base}! Will alert on APR reversal or >25% drift`
          : `🔔 已加入实盘盯盘！当 #${arb.base} 费率反转/降息或价格大幅偏移时将自动标红并推送 TG`
      );
    }
  } else if (action === 'unwatch') {
    if (isStaticDemo) {
      const list = JSON.parse(localStorage.getItem('demo_watchlist') || '[]').filter((x) => x.id !== id);
      localStorage.setItem('demo_watchlist', JSON.stringify(list));
      await loadSnapshot(false);
      return;
    }
    const res = await fetch('./api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove', id })
    });
    const out = await res.json();
    if (out.ok) {
      snapshot.watchedStatuses = out.watchedStatuses;
      renderWatchlist();
      renderArbTable();
      showToast(currentLang === 'en' ? 'Removed from watchlist' : '已移出持仓盯盘');
    }
  } else if (action === 'guide') {
    const arb = snapshot.crossExchangeArbs.find((x) => x.id === id);
    if (arb) openExecutionGuide(arb);
  } else if (action === 'copy-arb') {
    const arb = snapshot.crossExchangeArbs.find((x) => x.id === id);
    if (arb) {
      await navigator.clipboard.writeText(buildSocialArbPost(arb));
      showToast(currentLang === 'en' ? `✅ Copied #${arb.base} alert post!` : `✅ #${arb.base} 战报已复制！`);
    }
  } else if (action === 'copy-anom') {
    const item = snapshot.anomalies.find((x) => x.id === id);
    if (item) {
      const isEn = currentLang === 'en';
      const text = isEn
        ? `${item.badgeEn || item.badge} | $${item.base} (${item.exchange})\nPrice: ${fmtPrice(item.price)} (${item.change24hPct >= 0 ? '+' : ''}${item.change24hPct.toFixed(1)}%)\nFunding: ${item.fundingAprPct.toFixed(0)}% APR\n${item.thesisEn || item.thesis}`
        : `${item.badge} | $${item.base} (${item.exchange})\n当前价格：${fmtPrice(item.price)} (${item.change24hPct >= 0 ? '+' : ''}${item.change24hPct.toFixed(1)}%)\n资费年化：${item.fundingAprPct.toFixed(0)}% APR\n逻辑：${item.thesis}`;
      await navigator.clipboard.writeText(text);
      showToast(isEn ? `✅ Copied #${item.base} squeeze alert!` : `✅ #${item.base} 异动文案已复制！`);
    }
  } else if (action === 'push-arb' || action === 'push-anom') {
    if (isStaticDemo) {
      window.open('https://www.fiverr.com/s/odQzboL', '_blank');
      showToast('💡 Live Telegram Auto-Push Bot is included in your private Fiverr deployment ($80+)!');
      return;
    }
    try {
      const res = await fetch('./api/telegram/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: action === 'push-arb' ? 'arb' : 'anomaly',
          id,
          lang: currentLang
        })
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || 'Failed');
      showToast(currentLang === 'en' ? '✈️ Pushed live signal to Telegram!' : '✈️ 已成功推送至你的 Telegram 频道！');
    } catch (err) {
      showToast(`TG: ${err.message}`, true);
    }
  }
});

els.closeModalBtn.addEventListener('click', () => els.guideModal.classList.add('hidden'));
els.guideModal.addEventListener('click', (e) => {
  if (e.target === els.guideModal) els.guideModal.classList.add('hidden');
});

document.getElementById('saveConfigBtn').addEventListener('click', async () => {
  try {
    const payload = collectStudioForm();
    if (isStaticDemo) {
      fullConfig = { ...PUBLIC_DEMO_CONFIG, ...payload, branding: { ...PUBLIC_DEMO_CONFIG.branding, ...payload.branding } };
      localStorage.setItem('demo_custom_cfg', JSON.stringify(fullConfig));
      visitorPaywallPreview = Boolean(fullConfig.branding.freePreviewMode);
      await loadSnapshot(false);
      showToast('✅ White-Label Preview Applied Locally! Order on Fiverr for full cloud + Telegram deployment.');
      return;
    }
    const res = await fetch('./api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || 'Save failed');
    fullConfig = out.config;
    visitorPaywallPreview = Boolean(fullConfig.branding.freePreviewMode);
    await loadSnapshot(false);
    showToast('✅ 已保存并实时生效 / Configuration Saved!');
  } catch (err) {
    showToast(`Error: ${err.message}`, true);
  }
});

document.getElementById('detectTgChatBtn').addEventListener('click', async () => {
  const box = document.getElementById('detectedChatsBox');
  try {
    const botToken = document.getElementById('cfgTgToken').value.trim();
    box.textContent = '正在连接 Telegram 自动查找你的频道与对话...';
    const res = await fetch('/api/telegram/detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ botToken })
    });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || '检测失败');

    if (!out.chats || !out.chats.length) {
      box.innerHTML = `✅ Token 验证有效（机器人 <b>@${escapeHtml(out.botUsername)}</b>）！但暂未检测到对话记录。<br/>👉 请先在 Telegram 搜索 <b>@${escapeHtml(out.botUsername)}</b> 点一下 <b>Start</b>（或在你新建的频道里随便发一条消息“test”），然后再点一次「🔍 自动识别 ID」！`;
      return;
    }

    const best = out.chats[0];
    document.getElementById('cfgTgChatId').value = best.id;
    box.innerHTML =
      `✅ 已自动填入：<b>${escapeHtml(best.title)}</b> (<code>${escapeHtml(best.id)}</code>) ` +
      (out.chats.length > 1
        ? ` | 其他可选：` +
          out.chats
            .map(
              (c) =>
                `<a href="#" data-pick-chat="${escapeHtml(c.id)}" style="color:#34d399;margin-right:8px;">[${escapeHtml(c.type)}: ${escapeHtml(c.title)}]</a>`
            )
            .join('')
        : '');
    showToast(`✅ 已自动识别到 ${best.title} (${best.id})！现在直接点下方测试发送即可`);
  } catch (err) {
    box.textContent = `❌ ${err.message}`;
    showToast(err.message, true);
  }
});

document.getElementById('detectedChatsBox').addEventListener('click', (e) => {
  const link = e.target.closest('[data-pick-chat]');
  if (!link) return;
  e.preventDefault();
  document.getElementById('cfgTgChatId').value = link.dataset.pickChat;
  showToast(`已切换目标 ID 为 ${link.dataset.pickChat}`);
});

document.getElementById('testTgBtn').addEventListener('click', async () => {
  try {
    const botToken = document.getElementById('cfgTgToken').value.trim();
    const chatId = document.getElementById('cfgTgChatId').value.trim();
    const lang = document.getElementById('cfgTgLang').value;
    const res = await fetch('/api/telegram/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ botToken, chatId, lang })
    });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || 'Failed');
    showToast('🚀 测试战报已成功发送到你的 Telegram！');
  } catch (err) {
    showToast(`测试失败: ${err.message}`, true);
  }
});

setInterval(() => {
  countdown--;
  if (countdown <= 0) {
    loadSnapshot(false);
    countdown = Number(snapshot?.scanner?.refreshIntervalSec) || 20;
  }
  els.countdownText.textContent = Math.max(0, countdown);
}, 1000);

await loadStudioConfig();
await loadSnapshot(false);
