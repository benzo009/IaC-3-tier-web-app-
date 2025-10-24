// main.js
document.addEventListener('DOMContentLoaded', () => {
/* ======= Prevent search form from navigating away ======= */
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const stockCard = document.getElementById('stock-card') || document.getElementById('stock-result');

if (searchForm) {
searchForm.addEventListener('submit', (e) => {
e.preventDefault();
const symbol = (searchInput && searchInput.value || '').trim();
if (!symbol) {
if (stockCard) stockCard.innerHTML = `<p style="color: #ffd2d2;">Please enter a stock symbol.</p>`;
return;
}

// Placeholder UI while your real fetch runs in your existing scripts
if (stockCard) {
stockCard.innerHTML = `<p>Fetching data for <strong>${symbol.toUpperCase()}</strong>…</p>`;
}

// If you already have code that fetches stock data in your home-script.js,
// leave it there. This is minimal placeholder so the page doesn't redirect.
});
}

/* ======= Floating nav scrolling & active highlight ======= */
const navItems = Array.from(document.querySelectorAll('.bottom-nav .nav-item'));
const sectionIds = navItems.map(n => n.dataset.target).filter(Boolean);

// Safe mapping of target -> navItem
const navMap = {};
navItems.forEach(item => {
	const href = item.getAttribute('href') || '';
	const t = item.dataset.target || (href.startsWith('#') ? href.replace('#','') : null);
	if (t) navMap[t] = item;

	// If the nav item points to another page (not an anchor), let the browser navigate normally
	if (!href || !href.startsWith('#')) return;

	// intercept clicks to use smooth scrolling consistently for same-page anchors
	item.addEventListener('click', (ev) => {
		ev.preventDefault();
		const targetId = t;
		const el = document.getElementById(targetId);
		if (el) {
			el.scrollIntoView({ behavior: 'smooth', block: 'start' });
			// set active immediately for snappy UI
			setActiveNav(targetId);
		}
	});
});

function setActiveNav(id) {
Object.values(navMap).forEach(i => i.classList.remove('active'));
if (navMap[id]) {
navMap[id].classList.add('active');
// set aria-current for accessibility
Object.values(navMap).forEach(i => i.removeAttribute('aria-current'));
navMap[id].setAttribute('aria-current', 'true');
}
}

// IntersectionObserver to detect which section is in view
const observedSections = sectionIds
.map(id => document.getElementById(id))
.filter(Boolean);

if (observedSections.length) {
const io = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (entry.isIntersecting) {
setActiveNav(entry.target.id);
}
});
}, {
root: null,
threshold: 0.5 // consider visible when 50% of section is visible
});

observedSections.forEach(s => io.observe(s));
}

// if user lands on page with hash, set active nav
const initialHash = location.hash.replace('#','');
if (initialHash && navMap[initialHash]) setActiveNav(initialHash);
});
	
