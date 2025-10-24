/**
* news-script.js
* Uses only NEWSAPI_KEY for all sections
*/



const NEWSAPI_KEY = "df31301b9eea4586810b98be2880b3c6";
const AUTO_REFRESH_MS = 3000000; // 5 minutes

function safeImg(url) {
return url || "https://via.placeholder.com/400x200?text=No+Image";
}

function showSkeletons(count = 8) {
const container = document.getElementById("news-container");
container.innerHTML = "";
for (let i = 0; i < count; i++) {
const div = document.createElement("div");
div.className = "skeleton";
container.appendChild(div);
}
}

function renderNews(items) {
const container = document.getElementById("news-container");
container.innerHTML = "";

if (!items || items.length === 0) {
container.innerHTML = "<p>No news available right now.</p>";
return;
}

items.forEach(item => {
const card = document.createElement("div");
card.className = "news-card";
card.innerHTML = `
<img src="${safeImg(item.image)}" alt="news">
<div class="content">
<h3>${item.title}</h3>
<p>${item.description ? item.description.slice(0, 100) + "..." : ""}</p>
<div class="meta">
<small>${item.sourceName || "Unknown"}</small>
<small>${new Date(item.publishedAt).toLocaleString()}</small>
</div>
</div>
`;
card.onclick = () => window.open(item.url, "_blank");
container.appendChild(card);
});
}

async function fetchNewsApi(category = "general", pageSize = 20) {
try {
const url = `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=${pageSize}&apiKey=${NEWSAPI_KEY}`;
const res = await fetch(url);
const json = await res.json();
return json.articles.map(a => ({
title: a.title,
description: a.description,
image: a.urlToImage,
url: a.url,
publishedAt: a.publishedAt,
sourceName: a.source?.name,
}));
} catch {
return [];
}
}

async function loadNews(type = "combined", count = 10) {
showSkeletons(count);

// Determine categories to fetch
let categories = [];
if (type === "top") categories = ["general"];
else if (type === "market") categories = ["business"];
else if (type === "tech") categories = ["technology"];
else categories = ["general", "business", "technology"];

// Fetch all categories in parallel
const results = await Promise.all(categories.map(cat => fetchNewsApi(cat, 8)));
let items = results.flat();

// If combined, pick first half from each category approximately
if (type === "combined") {
items = results.reduce((arr, r) => arr.concat(r.slice(0, Math.ceil(count / results.length))), []);
}

// Sort and limit
items = items
.filter(Boolean)
.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
.slice(0, count);

renderNews(items);
}

// DOM initialization
document.addEventListener("DOMContentLoaded", () => {
const countSelect = document.getElementById("news-count");
const refreshBtn = document.getElementById("refresh-news");
const filterBtns = document.querySelectorAll(".filter-btn");

const activeSource = () => document.querySelector(".filter-btn.active")?.dataset.source || "combined";

loadNews(activeSource(), parseInt(countSelect.value, 10));
setInterval(() => loadNews(activeSource(), parseInt(countSelect.value, 10)), AUTO_REFRESH_MS);

filterBtns.forEach(btn => {
btn.addEventListener("click", () => {
filterBtns.forEach(b => b.classList.remove("active"));
btn.classList.add("active");
loadNews(btn.dataset.source, parseInt(countSelect.value, 10));
});
});

countSelect.addEventListener("change", () => loadNews(activeSource(), parseInt(countSelect.value, 10)));
refreshBtn.addEventListener("click", () => loadNews(activeSource(), parseInt(countSelect.value, 10)));
});
	
