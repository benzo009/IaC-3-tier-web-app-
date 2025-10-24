const NEWSLETTER_API_URL = "https://your-api-url.amazonaws.com/prod/subscribe";

document.getElementById("newsletter-form").addEventListener("submit", async (e) => {
  e.preventDefault();
 
  const email = document.getElementById("newsletter-email").value.trim();
  const message = document.getElementById("newsletter-message");

  if (!email) return (message.textContent = "Please enter a valid email.");

  try {
    const res = await fetch(NEWSLETTER_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      message.textContent = "✅ Subscribed successfully!";
      document.getElementById("newsletter-email").value = "";
    } else {
      message.textContent = "⚠️ Subscription failed. Try again.";
    }
  } catch (err) {
    console.error(err);
    message.textContent = "❌ Network error. Please try again.";
  }
});