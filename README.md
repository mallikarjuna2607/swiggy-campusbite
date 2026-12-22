# Swiggy CampusBite

> **Smart Food. Student Budgets. Happier Campuses.**

**Swiggy CampusBite** is an AI-powered smart food ordering and discovery ecosystem designed specifically for college students. It brings budget-friendly meal recommendations, exclusive student deals, collaborative hostel group ordering, smart discovery, and scheduled campus deliveries together in one responsive web application.

## Project Objective

To make food ordering affordable, convenient, and personalized for college students while helping Swiggy increase student engagement, order frequency, customer loyalty, and restaurant partnerships.

## Key Features

- **AI Meal Recommender**: Budget slider (₹70–₹300), craving/mood tags, dietary toggle, optimization priority, and natural-language prompt matching (e.g. *"spicy dinner under 140 high protein"*).
- **Verified Student Offers**: One-click promo codes (`CAMPUS50`, `SQUADFREE`, `NIGHTOWL`, `FIRSTBITE`) that auto-apply directly to the cart and live bill breakdown.
- **Smart Food Discovery**: Filter campus-friendly meals by category (*Under ₹99*, *Student Combos*, *Bowls & Biryani*, *Wraps & Rolls*, *Momos*, *Noodles & Wok*, *Burgers & Fries*), veg/non-veg, search query, and sort order.
- **Hostel Group Ordering & Split Bill**: Collaborative squad room (`#CB-408`) where friends add items together to drop delivery fees down to ₹0 (3+ friends), with an instant bill split calculator and shareable invite link.
- **Scheduled Campus Deliveries**: Pre-book food for lecture breaks, evening chai, or late-night study fuel with campus-specific drop gates.
- **Slide-Over Cart & Live Order Tracking**: Persistent cart (`localStorage`), CampusBite cashback wallet toggle, detailed student savings breakdown, and animated 4-stage live order tracker.

## Expected Impact

- Affordable food options for students
- Increased food orders through group ordering
- Better restaurant visibility and customer reach
- Improved student engagement and loyalty
- New business opportunities for Swiggy

## Run Locally

No build step or Node.js required — open `index.html` directly in your browser, or run a simple local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy Live on GitHub Pages

1. Push this repository to GitHub (branch `main`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, branch **`main`**, folder **`/ (root)`**, and click **Save**.
4. Your live website will be published at `https://<your-username>.github.io/<repo-name>/`.
