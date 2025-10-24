
const API_URL = "https://zbfx5lmchiea7vah2crkhblwzm0pldms.lambda-url.us-east-1.on.aws/"; // <-- replace with your proxy Lambda URL

(function () {

function escapeHTML(str) {
if (!str) return "";
return String(str).replace(/[&<>"']/g, s => ({
'&': '&amp;',
'<': '&lt;',
'>': '&gt;',
'"': '&quot;',
"'": '&#39;'
}[s]));
}

function formatNumber(value) {
if (value === null || value === undefined || isNaN(Number(value))) return "N/A";
return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatInteger(value) {
if (value === null || value === undefined || isNaN(Number(value))) return "N/A";
return Number(value).toLocaleString();
}

async function fetchStock(symbol) {
const stockCard = document.getElementById("stock-card");
const resultSection = document.getElementById("stock-result");
if (!stockCard || !resultSection) return;

openResultModal();
stockCard.innerHTML = `<p class="loading">Loading…</p>`;

try {
// Call the proxy Lambda, which handles the API key
const response = await fetch(`${API_URL}/price?symbol=${encodeURIComponent(symbol)}`, { cache: "no-cache" });
if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

const data = await response.json();
console.log("Fetched stock data:", data);

if (!data || (data.price === undefined || data.price === null)) {
throw new Error("No price data available");
}

const symbolText = escapeHTML(data.symbol || symbol || "N/A");
const lastUpdated = data.timestamp ? escapeHTML(new Date(data.timestamp).toLocaleString()) : "N/A";

stockCard.innerHTML = `
<div class="stock-details">
<h3>${symbolText}</h3>
<p>💰 <strong>Price:</strong> $${formatNumber(data.price)}</p>
<p><strong>Open:</strong> $${formatNumber(data.open)}</p>
<p><strong>High:</strong> $${formatNumber(data.high)}</p>
<p><strong>Low:</strong> $${formatNumber(data.low)}</p>
<p><strong>Previous Close:</strong> $${formatNumber(data.previous_close)}</p>
<p><strong>Volume:</strong> ${formatInteger(data.volume)}</p>
<p><strong>Change:</strong> ${formatNumber(data.change)}</p>
<p><strong>Change %:</strong> ${data.change_percent !== undefined && data.change_percent !== null ? `${formatNumber(data.change_percent)}%` : 'N/A'}</p>
<p><strong>Last Updated:</strong> ${lastUpdated}</p>
</div>
`;
} catch (err) {
console.error("Error fetching stock:", err);
if (stockCard) stockCard.innerHTML = "<p style='color:red;'>Prices not available ATM. Try again later.</p>";
if (resultSection) resultSection.classList.remove("hidden");
}
}

function openResultModal() {
const result = document.getElementById("stock-result");
if (!result) return;
result.classList.remove("hidden");
document.documentElement.style.overflow = 'hidden';
document.body.style.overflow = 'hidden';
}

function closeResultModal() {
const result = document.getElementById("stock-result");
if (!result) return;
result.classList.add("hidden");
document.documentElement.style.overflow = '';
document.body.style.overflow = '';
}

function resultOverlayHandlers() {
const overlay = document.getElementById('stock-result');
if (!overlay) return;
if (overlay._overlayHandlersAttached) return;
overlay._overlayHandlersAttached = true;

overlay.addEventListener('click', (ev) => {
if (ev.target === overlay) closeResultModal();
});
document.addEventListener('keydown', (ev) => {
if (ev.key === 'Escape') closeResultModal();
});
}

function attachHandlers() {
const form = document.getElementById("search-form");
const symbolInput = document.getElementById("search-input");
const clearBtn = document.getElementById("clear-btn");

if (form && symbolInput && !form._hasStockListener) {
form.addEventListener("submit", (e) => {
e.preventDefault();
const symbol = symbolInput.value.trim().toUpperCase();
symbolInput.value = symbol;
if (symbol) fetchStock(symbol);
});
form._hasStockListener = true;
}

if (clearBtn && !clearBtn._hasClearListener) {
clearBtn.addEventListener("click", () => {
const card = document.getElementById("stock-card");
const input = document.getElementById("search-input");
if (card) card.innerHTML = "";
closeResultModal();
if (input) input.value = "";
});
clearBtn._hasClearListener = true;
}
}

attachHandlers();
document.addEventListener("DOMContentLoaded", () => {
attachHandlers();
resultOverlayHandlers();
});

})();