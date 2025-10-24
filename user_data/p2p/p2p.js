// Merged P2P frontend script: tabs, calculator, dynamic payment fields, confirm modal with order preview,
// receipt modal (view + download), local persistence, optional backend POST (set API_URL).
const API_URL = null; // set to your backend POST endpoint to persist to DynamoDB

document.addEventListener('DOMContentLoaded', () => {
  // --- Element bindings (guarded) ---
  const el = id => document.getElementById(id);
  const tabBuy = el('tab-buy');
  const tabSell = el('tab-sell');
  const buyForm = el('buy-form');
  const sellForm = el('sell-form');

  // Buy elements
  const buyAmount = el('buy-amount');
  const buyDenom = el('buy-denom');
  const buyReceive = el('buy-receive-currency');
  const buyConverted = el('buy-converted');
  const buySubmit = el('buy-submit');
  const buyerPaymentMode = el('buyer-payment-mode');
  const buyerPaymentFields = el('buyer-payment-fields');
  const buyerAccName = el('buyer-account-name');
  const buyerAccNumber = el('buyer-account-number');

  // Sell elements
  const sellAmount = el('sell-amount');
  const sellDenom = el('sell-denom');
  const sellReceive = el('sell-receive-currency');
  const sellConverted = el('sell-converted');
  const sellSubmit = el('sell-submit');
  const sellerPaymentMode = el('seller-payment-mode');
  const sellerPaymentFields = el('seller-payment-fields');
  const sellerAccName = el('seller-account-name');
  const sellerAccNumber = el('seller-account-number');

  // Confirm & receipt UI
  const confirmModal = el('confirm-modal');
  const confirmSummary = el('confirm-summary');
  const confirmBody = el('confirm-body');
  const confirmYes = el('confirm-yes');
  const confirmNo = el('confirm-no');

  const receiptModal = el('receipt-modal');
  const receiptBody = el('receipt-body');
  const receiptClose = el('receipt-close');
  const receiptDownload = el('receipt-download');

  // Recent & preview
  const recentList = el('recent-list');
  const receiptPreview = el('receipt-preview');
  const downloadLast = el('download-last');

  // --- Rates (illustrative) ---
  const rates = {
    BTC: { USD: 30000, EUR: 28000, NGN: 12000000, GBP: 24000 },
    ETH: { USD: 1900, EUR: 1750, NGN: 760000, GBP: 1500 },
    USDT: { USD: 1, EUR: 0.93, NGN: 400, GBP: 0.78 },
    USD: { USD: 1, EUR: 0.93, NGN: 400, GBP: 0.78 }
  };

  function getRate(asset, currency) {
    return (rates[asset] && rates[asset][currency]) || (rates['USD'][currency] || 1);
  }
  function calc(amount, asset, currency) {
    return Number(amount || 0) * Number(getRate(asset, currency));
  }
  function format(n, cur) {
    if (!isFinite(n)) return `— ${cur}`;
    return `${Number(n).toLocaleString()} ${cur}`;
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // --- Safe element check ---
  if (!buyForm || !sellForm) {
    console.warn('P2P: buy/sell forms not found - script halted');
    return;
  }

  // --- Tabs ---
  if (tabBuy && tabSell) {
    tabBuy.addEventListener('click', () => {
      tabBuy.classList.add('active'); tabSell.classList.remove('active');
      buyForm.classList.remove('hidden'); sellForm.classList.add('hidden');
    });
    tabSell.addEventListener('click', () => {
      tabSell.classList.add('active'); tabBuy.classList.remove('active');
      sellForm.classList.remove('hidden'); buyForm.classList.add('hidden');
    });
  }

  // --- Live calculations ---
  function updateBuyCalc() {
    if (!buyConverted) return;
    buyConverted.textContent = format(calc(buyAmount?.value, buyDenom?.value, buyReceive?.value), buyReceive?.value || 'USD');
  }
  function updateSellCalc() {
    if (!sellConverted) return;
    sellConverted.textContent = format(calc(sellAmount?.value, sellDenom?.value, sellReceive?.value), sellReceive?.value || 'USD');
  }
  buyAmount?.addEventListener('input', updateBuyCalc);
  buyDenom?.addEventListener('change', updateBuyCalc);
  buyReceive?.addEventListener('change', updateBuyCalc);
  sellAmount?.addEventListener('input', updateSellCalc);
  sellDenom?.addEventListener('change', updateSellCalc);
  sellReceive?.addEventListener('change', updateSellCalc);

  // --- Dynamic payment fields ---
  function togglePaymentFields(modeEl, fieldsEl) {
    if (!modeEl || !fieldsEl) return;
    if (!modeEl.value) fieldsEl.classList.add('hidden');
    else fieldsEl.classList.remove('hidden');
  }
  buyerPaymentMode?.addEventListener('change', () => togglePaymentFields(buyerPaymentMode, buyerPaymentFields));
  sellerPaymentMode?.addEventListener('change', () => togglePaymentFields(sellerPaymentMode, sellerPaymentFields));

  // --- Local storage helpers ---
  const TRADES_KEY = 'p2p_trades_v3';
  function loadTrades() { try { return JSON.parse(localStorage.getItem(TRADES_KEY) || '[]'); } catch { return []; } }
  function saveTrades(list) { localStorage.setItem(TRADES_KEY, JSON.stringify(list.slice(-500))); }
  function renderTrades() {
    if (!recentList) return;
    const list = loadTrades();
    recentList.innerHTML = list.slice().reverse().map(t => {
      const when = new Date(t.createdAt).toLocaleString();
      return `<li><strong>${escapeHtml(t.type.toUpperCase())}</strong> • ${escapeHtml(String(t.amount))} ${escapeHtml(String(t.denom||''))} → ${escapeHtml(String(t.receiveCurrency||'-'))} <div class="muted">${when}</div></li>`;
    }).join('');
  }

  // --- Payload & persistence ---
  function buildPayload(type, fields) {
    return Object.assign({
      tradeId: `t_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      type,
      createdAt: new Date().toISOString()
    }, fields);
  }

  // --- Confirm modal (preview) ---
  let pending = null;
  function openConfirm(summary, payload) {
    pending = payload;
    if (confirmSummary) confirmSummary.textContent = summary;
    if (confirmBody) {
      const rows = Object.entries(payload)
        .filter(([k]) => !['tradeId'].includes(k))
        .map(([k,v]) => {
          const key = String(k).replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
          return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed rgba(0,0,0,0.06)">
                    <div style="font-weight:700;color:#6b7280">${escapeHtml(key)}</div>
                    <div style="font-weight:900;color:#0b1220">${escapeHtml(String(v||''))}</div>
                  </div>`;
        }).join('');
      confirmBody.innerHTML = rows;
    }
    confirmModal?.classList.remove('hidden');
    confirmModal?.setAttribute('aria-hidden','false');
  }
  function closeConfirm() {
    pending = null;
    if (confirmBody) confirmBody.innerHTML = '';
    confirmModal?.classList.add('hidden');
    confirmModal?.setAttribute('aria-hidden','true');
  }

  // --- Receipt modal (view + download) ---
  function showReceiptModal(payload) {
    if (!receiptBody || !receiptModal) return;
    const rowsHtml = Object.entries(payload)
      .filter(([k]) => !['tradeId'].includes(k))
      .map(([k,v]) => `<div class="receipt-row"><div class="receipt-key">${escapeHtml(String(k))}</div><div class="receipt-val">${escapeHtml(String(v||''))}</div></div>`)
      .join('');
    const header = `<div style="display:flex;justify-content:space-between;align-items:center">
                      <div><div class="receipt-title">Stock Market P2P</div><div class="muted">${new Date(payload.createdAt).toLocaleString()}</div></div>
                    </div>`;
    receiptBody.innerHTML = header + `<div style="margin-top:12px">${rowsHtml}</div>`;
    receiptModal.classList.remove('hidden');
    receiptModal.setAttribute('aria-hidden','false');

    // prepare downloadable HTML
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${payload.tradeId}</title>
      <style>body{font-family:Inter,Arial;padding:24px;background:linear-gradient(180deg,#fff,#f4f7fb);color:#0b1220} .k{font-weight:700;color:#6b7280} .v{font-weight:900;color:#0b1220}</style></head><body>
      <h1 style="color:#0066ff">Stock Market P2P</h1><small>${new Date(payload.createdAt).toLocaleString()}</small><div style="margin-top:12px">${rowsHtml}</div></body></html>`;
    const blob = new Blob([doc], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    if (receiptDownload) {
      receiptDownload.onclick = () => {
        const a = document.createElement('a');
        a.href = url;
        a.download = `p2p-receipt-${payload.tradeId}.html`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1500);
      };
      // auto-trigger download shortly after showing modal
      setTimeout(()=>{ try { receiptDownload.click(); } catch{} }, 250);
    }
  }
  receiptClose?.addEventListener('click', () => {
    receiptModal?.classList.add('hidden');
    receiptModal?.setAttribute('aria-hidden','true');
    if (receiptBody) receiptBody.innerHTML = '';
  });

  // --- Confirm handlers ---
  confirmYes?.addEventListener('click', async () => {
    if (!pending) return closeConfirm();
    // try POST if API_URL provided
    if (API_URL) {
      try {
        await fetch(API_URL, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(pending) });
      } catch (e) { /* ignore, fallback to local */ }
    }
    // persist locally and show receipt
    const list = loadTrades();
    list.push(pending);
    saveTrades(list);
    renderTrades();
    showReceiptModal(pending);
    if (downloadLast) downloadLast.disabled = false;
    closeConfirm();
  });
  confirmNo?.addEventListener('click', closeConfirm);

  // --- Submit handlers (Buy / Sell) ---
  buySubmit?.addEventListener('click', () => {
    const payload = {
      buyerAddress: (el('buyer-address')?.value || '').trim(),
      amount: buyAmount?.value || '',
      denom: buyDenom?.value || '',
      receiveCurrency: buyReceive?.value || '',
      email: (el('buyer-email')?.value || '').trim(),
      phone: (el('buyer-phone')?.value || '').trim(),
      paymentMethod: buyerPaymentMode?.value || '',
      accountName: buyerAccName?.value || '',
      accountNumber: buyerAccNumber?.value || '',
      convertedAmount: calc(buyAmount?.value||0, buyDenom?.value, buyReceive?.value)
    };
    if (!payload.buyerAddress || !payload.amount || !payload.email) {
      return alert('Please fill buyer address, amount and email.');
    }
    const trade = buildPayload('buy', payload);
    openConfirm(`Buy • ${payload.amount} ${payload.denom} → ${payload.receiveCurrency}`, trade);
  });

  sellSubmit?.addEventListener('click', () => {
    const payload = {
      sellerAddress: (el('seller-address')?.value || '').trim(),
      amount: sellAmount?.value || '',
      denom: sellDenom?.value || '',
      receiveCurrency: sellReceive?.value || '',
      email: (el('seller-email')?.value || '').trim(),
      phone: (el('seller-phone')?.value || '').trim(),
      paymentMethod: sellerPaymentMode?.value || '',
      accountName: sellerAccName?.value || '',
      accountNumber: sellerAccNumber?.value || '',
      convertedAmount: calc(sellAmount?.value||0, sellDenom?.value, sellReceive?.value)
    };
    if (!payload.sellerAddress || !payload.amount || !payload.email) {
      return alert('Please fill seller address, amount and email.');
    }
    const trade = buildPayload('sell', payload);
    openConfirm(`Sell • ${payload.amount} ${payload.denom} → ${payload.receiveCurrency}`, trade);
  });

  // download last receipt
  downloadLast?.addEventListener('click', () => {
    const list = loadTrades();
    if (!list.length) return;
    const last = list[list.length - 1];
    showReceiptModal(last);
  });

  // --- Init ---
  renderTrades();
  updateBuyCalc();
  updateSellCalc();
});