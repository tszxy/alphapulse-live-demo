// Standalone Browser-Side Live Multi-Exchange Engine (Powers 24/7 Zero-Cost Public GitHub Pages Showcase)

const FIVERR_ORDER_URL = 'https://www.fiverr.com/s/odQzboL';

export const PUBLIC_DEMO_CONFIG = {
  isStaticPublicDemo: true,
  branding: {
    lang: 'en',
    brandName: 'AlphaPulse 极速套利雷达',
    brandNameEn: 'AlphaPulse Arbitrage Radar (Live Demo)',
    tagline: '7×24h 跨所资金费率套利 · 逼空异动实时监控终端',
    taglineEn: '24/7 Cross-Exchange Funding Arbitrage & Short-Squeeze Terminal',
    communityName: '获取同款贴牌系统 (Fiverr 担保)',
    communityNameEn: 'Order Custom Bot on Fiverr ($80+)',
    communityUrl: FIVERR_ORDER_URL,
    vipPriceText: '想要部署属于你自己社群品牌的同款实时终端 + 24h Telegram 机器人？点击右侧在 Fiverr 下单定制！',
    vipPriceTextEn: 'Want your own White-Label Arbitrage Terminal + 24/7 Telegram Alert Bot? Order turnkey deployment on Fiverr!',
    freePreviewMode: false,
    freePreviewBlurCount: 3
  },
  affiliates: {
    Binance: { code: '', baseUrl: 'https://www.binance.com/en/futures/{SYMBOL}USDT' },
    Bybit: { code: '', baseUrl: 'https://www.bybit.com/trade/usdt/{SYMBOL}USDT' },
    Bitget: { code: '', baseUrl: 'https://www.bitget.com/futures/usdt/{SYMBOL}USDT' },
    Hyperliquid: { code: '', baseUrl: 'https://app.hyperliquid.xyz/trade/{HL_SYMBOL}' }
  },
  scanner: {
    refreshIntervalSec: 20,
    minVolume24hUsd: 2000000,
    roundTripFeePct: 0.12,
    exitAprThresholdPct: 15,
    rebalanceMovePct: 25
  }
};

function normBase(raw) {
  if (!raw) return null;
  let s = raw.toUpperCase().trim();
  if (s.endsWith('USDT')) s = s.slice(0, -4);
  else return null;
  if (!s || s.includes('-') || s.includes('_')) return null;
  return s;
}

function normHl(name) {
  if (!name) return null;
  if (name.startsWith('k') && name.length > 1 && name[1] === name[1].toUpperCase()) {
    return '1000' + name.slice(1).toUpperCase();
  }
  return name.toUpperCase();
}

function buildUrl(exchange, base, cfg) {
  const aff = cfg?.affiliates?.[exchange] || PUBLIC_DEMO_CONFIG.affiliates[exchange];
  if (!aff) return '#';
  const cleanHl = base.startsWith('1000') ? 'k' + base.slice(4) : base;
  let u = aff.baseUrl.replace('{SYMBOL}', encodeURIComponent(base)).replace('{HL_SYMBOL}', encodeURIComponent(cleanHl));
  const code = (aff.code || '').trim();
  if (!code) return u;
  if (exchange === 'Binance') return `${u}?ref=${encodeURIComponent(code)}`;
  if (exchange === 'Bybit') return `${u}?affiliate_id=${encodeURIComponent(code)}`;
  if (exchange === 'Bitget') return `${u}?referralCode=${encodeURIComponent(code)}`;
  if (exchange === 'Hyperliquid') return `https://app.hyperliquid.xyz/join/${encodeURIComponent(code)}`;
  return u;
}

async function getJson(url, opts = {}) {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function pullBinance() {
  const t0 = Date.now();
  const [prem, tick, info] = await Promise.all([
    getJson('https://fapi.binance.com/fapi/v1/premiumIndex'),
    getJson('https://fapi.binance.com/fapi/v1/ticker/24hr'),
    getJson('https://fapi.binance.com/fapi/v1/fundingInfo').catch(() => [])
  ]);
  const ivMap = new Map(info.map((x) => [x.symbol, Number(x.fundingIntervalHours) || 8]));
  const tkMap = new Map(tick.map((x) => [x.symbol, x]));
  const items = [];
  for (const p of prem) {
    const base = normBase(p.symbol);
    const t = tkMap.get(p.symbol);
    if (!base || !t) continue;
    const price = Number(p.markPrice);
    const fundingRate = Number(p.lastFundingRate);
    const volume24hUsd = Number(t.quoteVolume || 0);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(fundingRate) || volume24hUsd <= 50000) continue;
    const intervalHours = ivMap.get(p.symbol) || 8;
    items.push({
      exchange: 'Binance',
      base,
      rawSymbol: p.symbol,
      price,
      indexPrice: Number(p.indexPrice) || price,
      fundingRatePct: fundingRate * 100,
      intervalHours,
      fundingAprPct: fundingRate * (24 / intervalHours) * 365 * 100,
      volume24hUsd,
      openInterestUsd: null,
      change24hPct: Number(t.priceChangePercent || 0)
    });
  }
  return { exchange: 'Binance', latencyMs: Date.now() - t0, count: items.length, items };
}

async function pullBybit() {
  const t0 = Date.now();
  const d = await getJson('https://api.bybit.com/v5/market/tickers?category=linear');
  const items = [];
  for (const r of d?.result?.list || []) {
    const base = normBase(r.symbol);
    if (!base) continue;
    const price = Number(r.markPrice || r.lastPrice);
    const fundingRate = r.fundingRate !== '' ? Number(r.fundingRate) : NaN;
    const volume24hUsd = Number(r.turnover24h || 0);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(fundingRate) || volume24hUsd <= 50000) continue;
    const intervalHours = Number(r.fundingIntervalHour) || 8;
    items.push({
      exchange: 'Bybit',
      base,
      rawSymbol: r.symbol,
      price,
      indexPrice: Number(r.indexPrice) || price,
      fundingRatePct: fundingRate * 100,
      intervalHours,
      fundingAprPct: fundingRate * (24 / intervalHours) * 365 * 100,
      volume24hUsd,
      openInterestUsd: Number(r.openInterestValue) || null,
      change24hPct: Number(r.price24hPcnt || 0) * 100
    });
  }
  return { exchange: 'Bybit', latencyMs: Date.now() - t0, count: items.length, items };
}

async function pullBitget() {
  const t0 = Date.now();
  const [tk, ct] = await Promise.all([
    getJson('https://api.bitget.com/api/v2/mix/market/tickers?productType=USDT-FUTURES'),
    getJson('https://api.bitget.com/api/v2/mix/market/contracts?productType=USDT-FUTURES').catch(() => null)
  ]);
  const ivMap = new Map((ct?.data || []).map((c) => [c.symbol, Number(c.fundInterval) || 8]));
  const items = [];
  for (const r of tk?.data || []) {
    const base = normBase(r.symbol);
    if (!base) continue;
    const price = Number(r.markPrice || r.lastPr);
    const fundingRate = r.fundingRate !== '' ? Number(r.fundingRate) : NaN;
    const volume24hUsd = Number(r.usdtVolume || 0);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(fundingRate) || volume24hUsd <= 50000) continue;
    const intervalHours = ivMap.get(r.symbol) || 8;
    items.push({
      exchange: 'Bitget',
      base,
      rawSymbol: r.symbol,
      price,
      indexPrice: Number(r.indexPrice) || price,
      fundingRatePct: fundingRate * 100,
      intervalHours,
      fundingAprPct: fundingRate * (24 / intervalHours) * 365 * 100,
      volume24hUsd,
      openInterestUsd: Number(r.holdingAmount) > 0 ? Number(r.holdingAmount) * price : null,
      change24hPct: Number(r.change24h || 0) * 100
    });
  }
  return { exchange: 'Bitget', latencyMs: Date.now() - t0, count: items.length, items };
}

async function pullHyperliquid() {
  const t0 = Date.now();
  const p = await getJson('https://api.hyperliquid.xyz/info', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'metaAndAssetCtxs' })
  });
  const uni = p?.[0]?.universe || [];
  const ctxs = p?.[1] || [];
  const items = [];
  for (let i = 0; i < Math.min(uni.length, ctxs.length); i++) {
    const m = uni[i];
    const c = ctxs[i];
    if (!m || !c || m.isDelisted) continue;
    const base = normHl(m.name);
    const price = Number(c.markPx || c.midPx);
    const fundingRate = Number(c.funding);
    const volume24hUsd = Number(c.dayNtlVlm || 0);
    if (!base || !Number.isFinite(price) || price <= 0 || !Number.isFinite(fundingRate) || volume24hUsd <= 50000) continue;
    const prev = Number(c.prevDayPx || 0);
    items.push({
      exchange: 'Hyperliquid',
      base,
      rawSymbol: m.name,
      price,
      indexPrice: Number(c.oraclePx) || price,
      fundingRatePct: fundingRate * 100,
      intervalHours: 1,
      fundingAprPct: fundingRate * 24 * 365 * 100,
      volume24hUsd,
      openInterestUsd: Number(c.openInterest) > 0 ? Number(c.openInterest) * price : null,
      change24hPct: prev > 0 ? ((price - prev) / prev) * 100 : 0
    });
  }
  return { exchange: 'Hyperliquid', latencyMs: Date.now() - t0, count: items.length, items };
}

export async function runBrowserLiveScan(customConfig) {
  const cfg = customConfig || PUBLIC_DEMO_CONFIG;
  const fns = [
    ['Binance', pullBinance],
    ['Bybit', pullBybit],
    ['Bitget', pullBitget],
    ['Hyperliquid', pullHyperliquid]
  ];
  const settled = await Promise.allSettled(fns.map((f) => f[1]()));
  const status = [];
  const allItems = [];
  settled.forEach((s, idx) => {
    if (s.status === 'fulfilled') {
      status.push({ exchange: fns[idx][0], ok: true, latencyMs: s.value.latencyMs, count: s.value.count });
      allItems.push(...s.value.items);
    } else {
      status.push({ exchange: fns[idx][0], ok: false, latencyMs: null, count: 0 });
    }
  });

  const minVol = Number(cfg?.scanner?.minVolume24hUsd) || 2000000;
  const byBase = new Map();
  for (const it of allItems) {
    if (!byBase.has(it.base)) byBase.set(it.base, []);
    byBase.get(it.base).push(it);
  }

  const crossExchangeArbs = [];
  const cashAndCarryList = [];
  const anomalies = [];

  for (const [base, quotes] of byBase.entries()) {
    const liq = quotes.filter((q) => q.volume24hUsd >= minVol);
    if (liq.length >= 2) {
      let best = null;
      for (let i = 0; i < liq.length; i++) {
        for (let j = 0; j < liq.length; j++) {
          if (i === j) continue;
          const L = liq[i];
          const S = liq[j];
          const hi = Math.max(L.indexPrice, S.indexPrice);
          const lo = Math.min(L.indexPrice, S.indexPrice);
          if (lo <= 0 || (hi - lo) / hi > 0.12) continue;
          const netApr = S.fundingAprPct - L.fundingAprPct;
          if (netApr <= 8) continue;
          const spread = ((S.price - L.price) / L.price) * 100;
          if (Math.abs(spread) > 8) continue;
          const daily = netApr / 365;
          const cost = Math.max(0.02, 0.12 - Math.max(-0.5, Math.min(0.5, spread * 0.5)));
          const be = (cost / daily) * 24;
          if (!best || netApr > best.netSpreadAprPct) {
            best = {
              id: `${base}-${L.exchange}-${S.exchange}`,
              base,
              netSpreadAprPct: netApr,
              dailyYieldPct: daily,
              entryPriceSpreadPct: spread,
              breakevenHours: be,
              minLegVolumeUsd: Math.min(L.volume24hUsd, S.volume24hUsd),
              longLeg: { ...L, tradeUrl: buildUrl(L.exchange, base, cfg) },
              shortLeg: { ...S, tradeUrl: buildUrl(S.exchange, base, cfg) },
              allQuotesCount: liq.length
            };
          }
        }
      }
      if (best) crossExchangeArbs.push(best);
    }

    for (const q of liq) {
      if (q.fundingAprPct >= 20) {
        cashAndCarryList.push({
          id: `cc-${q.exchange}-${base}`,
          ...q,
          dailyYieldPct: q.fundingAprPct / 365,
          tradeUrl: buildUrl(q.exchange, base, cfg)
        });
      }
    }

    const p = [...quotes].sort((a, b) => b.volume24hUsd - a.volume24hUsd)[0];
    if (p && p.volume24hUsd >= Math.max(3000000, minVol)) {
      const ratio = p.openInterestUsd > 500000 ? p.volume24hUsd / p.openInterestUsd : null;
      if (p.change24hPct >= 6 && p.fundingAprPct <= -25) {
        anomalies.push({
          id: `sqz-${p.exchange}-${base}`,
          type: 'SHORT_SQUEEZE',
          badge: '🔥 逼空预警 (Short Squeeze)',
          badgeEn: '🔥 Short Squeeze Alert',
          severity: Math.abs(p.fundingAprPct) + p.change24hPct * 3,
          ...p,
          thesis: `24h 逆势拉升 +${p.change24hPct.toFixed(1)}%，空头拥挤致年化资费低至 ${p.fundingAprPct.toFixed(0)}%，空头面临价格+资费双重挤压。`,
          thesisEn: `Price surged +${p.change24hPct.toFixed(1)}% (24h) while crowded shorts pushed funding to ${p.fundingAprPct.toFixed(0)}% APR.`,
          tradeUrl: buildUrl(p.exchange, base, cfg)
        });
      } else if (p.change24hPct >= 12 && p.fundingAprPct >= 75) {
        anomalies.push({
          id: `hot-${p.exchange}-${base}`,
          type: 'OVERHEATED_LONG',
          badge: '⚠️ 多头过热 (FOMO 极值)',
          badgeEn: '⚠️ Overheated Longs (FOMO)',
          severity: p.fundingAprPct + p.change24hPct * 2,
          ...p,
          thesis: `24h 暴涨 +${p.change24hPct.toFixed(1)}% 且年化资费飙至 +${p.fundingAprPct.toFixed(0)}%，适合套利吃资费。`,
          thesisEn: `24h rally of +${p.change24hPct.toFixed(1)}% pushed funding to +${p.fundingAprPct.toFixed(0)}% APR—prime for funding arbitrage.`,
          tradeUrl: buildUrl(p.exchange, base, cfg)
        });
      } else if (ratio && ratio >= 8 && Math.abs(p.change24hPct) >= 8) {
        anomalies.push({
          id: `vol-${p.exchange}-${base}`,
          type: 'VOLUME_EXPLOSION',
          badge: '🐋 巨量换手异动',
          badgeEn: '🐋 Whale Turnover Surge',
          severity: ratio * 5 + Math.abs(p.change24hPct) * 2,
          ...p,
          thesis: `24h 成交额达持仓量的 ${ratio.toFixed(1)} 倍，主力高频换手活跃。`,
          thesisEn: `24h volume hit ${ratio.toFixed(1)}x Open Interest, signaling heavy institutional rotation.`,
          tradeUrl: buildUrl(p.exchange, base, cfg)
        });
      }
    }
  }

  crossExchangeArbs.sort((a, b) => b.netSpreadAprPct - a.netSpreadAprPct);
  cashAndCarryList.sort((a, b) => b.fundingAprPct - a.fundingAprPct);
  anomalies.sort((a, b) => b.severity - a.severity);

  const btc = allItems.find((x) => x.base === 'BTC');
  const eth = allItems.find((x) => x.base === 'ETH');

  const watchlist = JSON.parse(localStorage.getItem('demo_watchlist') || '[]');
  const qMap = new Map(allItems.map((x) => [`${x.exchange}:${x.base}`, x]));
  const watchedStatuses = watchlist.map((w) => {
    const ln = qMap.get(`${w.longExchange}:${w.base}`);
    const sn = qMap.get(`${w.shortExchange}:${w.base}`);
    if (!ln || !sn) return { ...w, online: false, status: 'OFFLINE', alertReason: 'Syncing...', alertReasonEn: 'Syncing...' };
    const curApr = sn.fundingAprPct - ln.fundingAprPct;
    const drift = w.entryPrice > 0 ? ((ln.price - w.entryPrice) / w.entryPrice) * 100 : 0;
    let st = 'HEALTHY';
    let rZh = `净年化保持 +${curApr.toFixed(1)}%，正常吃息中`;
    let rEn = `Healthy yield at +${curApr.toFixed(1)}% Net APR`;
    if (curApr < 0) {
      st = 'EXIT_URGENT';
      rZh = `🚨 费率已反转倒扣 (${curApr.toFixed(1)}%)，请立即双边平仓！`;
      rEn = `🚨 Funding flipped negative (${curApr.toFixed(1)}% APR)! Close both legs now.`;
    } else if (curApr < 15) {
      st = 'EXIT_SOON';
      rZh = `⚠️ 净年化降至 +${curApr.toFixed(1)}%，建议择机换标`;
      rEn = `⚠️ Net APR dropped to +${curApr.toFixed(1)}% (<15%). Consider rotating.`;
    }
    return { ...w, online: true, currentNetAprPct: curApr, priceMovePct: drift, status: st, alertReason: rZh, alertReasonEn: rEn };
  });

  return {
    ready: true,
    isStaticPublicDemo: true,
    fetchedAt: Date.now(),
    status,
    branding: cfg.branding,
    scanner: cfg.scanner,
    summary: {
      totalContractsScanned: allItems.length,
      uniqueAssetsCount: byBase.size,
      arbOpportunitiesCount: crossExchangeArbs.length,
      topNetAprPct: crossExchangeArbs[0]?.netSpreadAprPct || 0,
      topArbSymbol: crossExchangeArbs[0]?.base || '-',
      anomaliesCount: anomalies.length,
      btcPrice: btc?.price || null,
      btcFundingAprPct: btc?.fundingAprPct ?? null,
      ethPrice: eth?.price || null,
      ethFundingAprPct: eth?.fundingAprPct ?? null
    },
    crossExchangeArbs: crossExchangeArbs.slice(0, 80),
    cashAndCarryList: cashAndCarryList.slice(0, 60),
    anomalies: anomalies.slice(0, 50),
    watchedStatuses
  };
}
