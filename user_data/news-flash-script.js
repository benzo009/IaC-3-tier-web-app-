// === Live News Flash (Powered by CoinGecko) ===

async function fetchWithTimeout(resource, options = {}) {
const { timeout = 8000 } = options;
const controller = new AbortController();
const id = setTimeout(() => controller.abort(), timeout);
try {
const resp = await fetch(resource, { ...options, signal: controller.signal });
clearTimeout(id);
return resp;
} catch (err) {
clearTimeout(id);
throw err;
}
}

async function loadNews() {
const ticker = document.getElementById("ticker");
if (!ticker) return;

const endpoint = "https://api.coingecko.com/api/v3/status_updates";

ticker.innerHTML = "<span>📰 Loading latest market headlines...</span>";

try {
const response = await fetchWithTimeout(endpoint, { timeout: 10000 });
if (!response.ok) throw new Error("Failed to fetch news");
const data = await response.json();

const items = (data.status_updates || []).slice(0, 15).map(item => ({
title: item.project?.name || "Market Update",
description: item.description || "No description available",
url: item.project?.homepage || "https://www.coingecko.com",
}));

ticker.innerHTML = "";

if (items.length === 0) {
ticker.innerHTML = "<span>⚠️ No headlines available right now</span>";
return;
}

items.forEach(news => {
const span = document.createElement("span");
span.className = "ticker-item";

const link = document.createElement("a");
link.href = news.url;
link.target = "_blank";
link.rel = "noopener noreferrer";
link.className = "ticker-link";
link.textContent = `📢 ${news.title}: ${news.description}`;

span.appendChild(link);
ticker.appendChild(span);
});
} catch (err) {
console.error("News fetch failed:", err);
ticker.innerHTML = "<span>⚠️ Headlines currently unavailable</span>";
}
}


const canvas = document.getElementById("stockChart");
const screenHeight = window.innerHeight;

if (screenHeight < 700) {
canvas.height = 450; // small screens
} else if (screenHeight < 1000) {
canvas.height = 500; // medium screens
} else {
canvas.height = 600; // large displays
}

window.addEventListener("DOMContentLoaded", loadNews);