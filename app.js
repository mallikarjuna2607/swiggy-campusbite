// Swiggy CampusBite — Interactive Client Logic
(() => {
  const DATA = window.CAMPUSBITE_DATA;
  const STORAGE_KEY = "campusbite_state_v1";
  const WALLET_BALANCE = 85;
  const AVATAR_COLORS = ["#fc8019", "#0f9d58", "#2f54eb", "#d93829", "#7c3aed", "#0891b2", "#ca8a04"];

  const defaultState = {
    campusId: "iitb",
    dropPoint: "Hostel Gate 2",
    slotId: "asap",
    category: "all",
    diet: "all",
    sort: "ai",
    search: "",
    coupon: null,
    useWallet: false,
    cart: { m5: 1, m3: 1 }, // friendly starter cart so users see live savings instantly
    group: DATA.initialGroup.map(g => ({ ...g })),
    ai: {
      budget: 160,
      mood: "any",
      diet: "all",
      priority: "value",
      seed: 0
    }
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) return structuredClone(defaultState);
      return {
        ...structuredClone(defaultState),
        ...saved,
        ai: { ...defaultState.ai, ...(saved.ai || {}) },
        group: Array.isArray(saved.group) && saved.group.length ? saved.group : structuredClone(defaultState.group)
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = loadState();
  let trackerTimer = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function getMeal(id) {
    return DATA.meals.find(m => m.id === id);
  }

  function getCampus() {
    return DATA.campuses.find(c => c.id === state.campusId) || DATA.campuses[0];
  }

  function getSlot() {
    return DATA.slots.find(s => s.id === state.slotId) || DATA.slots[0];
  }

  function getDiscountPct(meal) {
    return Math.round(((meal.mrp - meal.price) / meal.mrp) * 100);
  }

  function toast(message) {
    const container = $("#toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  // ---------- Campus Picker ----------
  function renderCampusPicker() {
    const campus = getCampus();
    $("#selectedCampusName").textContent = campus.name;
    $("#selectedDropPoint").textContent = state.dropPoint;

    const menu = $("#campusMenu");
    menu.innerHTML = DATA.campuses.map(c => `
      <button type="button" class="campus-option ${c.id === campus.id ? "active" : ""}" data-campus="${c.id}">
        <div>
          <strong>${c.name}</strong>
          <small>${c.drops.length} hostel &amp; block drop gates</small>
        </div>
        ${c.id === campus.id ? '<span class="check">✓</span>' : ""}
      </button>
    `).join("");

    menu.querySelectorAll(".campus-option").forEach(btn => {
      btn.addEventListener("click", () => {
        state.campusId = btn.dataset.campus;
        const newCampus = getCampus();
        state.dropPoint = newCampus.drops[0];
        saveState();
        menu.classList.remove("open");
        $("#campusBtn").setAttribute("aria-expanded", "false");
        renderCampusPicker();
        renderSchedule();
        renderCart();
        toast(`Switched campus to ${newCampus.short}`);
      });
    });
  }

  // ---------- Deals Strip ----------
  function renderDeals() {
    const grid = $("#dealsGrid");
    grid.innerHTML = DATA.deals.map(d => {
      const applied = state.coupon === d.code;
      return `
        <button type="button" class="deal-card ${applied ? "applied" : ""}" data-code="${d.code}">
          <div class="deal-top">
            <span class="deal-code">${d.code}</span>
            <span class="deal-action">${applied ? "✓ Applied" : "Tap to apply"}</span>
          </div>
          <strong>${d.title}</strong>
          <small>${d.desc}</small>
        </button>
      `;
    }).join("");

    grid.querySelectorAll(".deal-card").forEach(card => {
      card.addEventListener("click", () => {
        const code = card.dataset.code;
        if (state.coupon === code) {
          state.coupon = null;
          toast(`Removed coupon ${code}`);
        } else {
          state.coupon = code;
          if (navigator.clipboard) {
            navigator.clipboard.writeText(code).catch(() => {});
          }
          toast(`Coupon ${code} copied & applied to cart!`);
        }
        saveState();
        renderDeals();
        renderCart();
      });
    });
  }

  // ---------- AI Recommender ----------
  function computeAiRecommendations() {
    const { budget, mood, diet, priority, seed } = state.ai;
    const scored = DATA.meals
      .filter(m => {
        if (diet === "veg" && !m.veg) return false;
        if (diet === "non-veg" && m.veg) return false;
        return true;
      })
      .map(m => {
        const estOfferSave = Math.min(35, Math.round(m.price * 0.2));
        const effectivePrice = m.price - estOfferSave;
        let score = 60;

        // Budget match
        if (m.price <= budget) {
          score += 22 - Math.abs(budget - m.price) * 0.04;
        } else if (effectivePrice <= budget) {
          score += 12;
        } else {
          score -= Math.min(40, (effectivePrice - budget) * 0.6);
        }

        // Mood match
        if (mood !== "any") {
          score += m.moods.includes(mood) ? 14 : -8;
        }

        // Priority weighting
        if (priority === "value") score += getDiscountPct(m) * 0.35;
        if (priority === "fastest") score += Math.max(0, 26 - m.eta) * 1.1;
        if (priority === "rating") score += (m.rating - 4.0) * 18;
        if (priority === "group") score += m.groupScore * 16;

        // Tiny deterministic variation when user hits "Refresh picks"
        const jitter = ((parseInt(m.id.slice(1), 10) + seed * 3) % 5) * 0.9;
        const finalScore = Math.max(68, Math.min(99, Math.round(score + jitter)));

        let reason = "";
        if (m.price <= budget) {
          reason = `Fits ₹${budget} budget • ${m.eta} min drop • ${getDiscountPct(m)}% off MRP`;
        } else if (effectivePrice <= budget) {
          reason = `₹${effectivePrice} after student coupon • ${m.protein}g protein`;
        } else {
          reason = `Stretch pick (+₹${m.price - budget}) • ${m.rating}★ student favorite`;
        }

        return { meal: m, score: finalScore, reason, effectivePrice, estOfferSave };
      })
      .sort((a, b) => b.score - a.score);

    const start = seed > 0 && scored.length > 3 ? (seed % 2) : 0;
    return scored.slice(start, start + 3);
  }

  function renderAiRecommendations() {
    $("#budgetValue").textContent = `₹${state.ai.budget}`;
    $("#budgetSlider").value = String(state.ai.budget);
    $("#aiPriority").value = state.ai.priority;

    $$("#moodPills .pill").forEach(p => p.classList.toggle("active", p.dataset.mood === state.ai.mood));
    $$("#aiDietPills .pill").forEach(p => p.classList.toggle("active", p.dataset.diet === state.ai.diet));

    const priorityLabels = {
      value: "Best savings applied",
      fastest: "Fastest hostel drop",
      rating: "Top student ratings",
      group: "Squad shareability"
    };
    $("#aiSummaryText").textContent = `Ranked for ₹${state.ai.budget} budget • ${priorityLabels[state.ai.priority]}`;

    const recs = computeAiRecommendations();
    const list = $("#aiResultsList");
    list.innerHTML = recs.map(({ meal, score, reason }) => `
      <div class="ai-rec-card">
        <img src="${meal.image}" alt="${meal.name}" loading="lazy" />
        <div class="ai-rec-meta">
          <div class="ai-score-row">
            <span class="match-badge">✦ ${score}% AI Match</span>
            <span class="${meal.veg ? "veg-dot" : "nonveg-dot"}" title="${meal.veg ? "Veg" : "Non-Veg"}"></span>
          </div>
          <h4>${meal.name}</h4>
          <p class="ai-rec-reason">${reason}</p>
          <div class="ai-rec-prices">
            <strong>₹${meal.price}</strong>
            <s>₹${meal.mrp}</s>
            <span class="save-tag">Save ₹${meal.mrp - meal.price}</span>
          </div>
        </div>
        <div class="ai-rec-actions">
          <button type="button" class="btn btn-primary btn-sm" data-ai-add="${meal.id}">+ Add</button>
          <button type="button" class="btn btn-outline btn-sm" data-ai-group="${meal.id}">Squad</button>
        </div>
      </div>
    `).join("");

    list.querySelectorAll("[data-ai-add]").forEach(btn => {
      btn.addEventListener("click", () => addToCart(btn.dataset.aiAdd));
    });
    list.querySelectorAll("[data-ai-group]").forEach(btn => {
      btn.addEventListener("click", () => addMealToGroup("You", btn.dataset.aiGroup));
    });
  }

  function applyNaturalLanguagePrompt(raw) {
    const text = raw.toLowerCase().trim();
    if (!text) return;

    const priceMatch = text.match(/(\d{2,3})/);
    if (priceMatch) {
      state.ai.budget = Math.max(70, Math.min(300, Math.round(Number(priceMatch[1]) / 10) * 10));
    }
    if (text.includes("non veg") || text.includes("non-veg") || text.includes("chicken") || text.includes("egg")) {
      state.ai.diet = "non-veg";
    } else if (text.includes("veg") || text.includes("paneer") || text.includes("dosa")) {
      state.ai.diet = "veg";
    } else {
      state.ai.diet = "all";
    }

    if (text.includes("late") || text.includes("night") || text.includes("midnight") || text.includes("study")) {
      state.ai.mood = "late-night";
    } else if (text.includes("protein") || text.includes("healthy") || text.includes("gym")) {
      state.ai.mood = "healthy";
    } else if (text.includes("quick") || text.includes("snack") || text.includes("chai") || text.includes("fast")) {
      state.ai.mood = "quick";
    } else if (text.includes("heavy") || text.includes("dinner") || text.includes("lunch") || text.includes("thali")) {
      state.ai.mood = "heavy";
    } else {
      state.ai.mood = "any";
    }

    if (text.includes("fast")) state.ai.priority = "fastest";
    else if (text.includes("group") || text.includes("share") || text.includes("friends")) state.ai.priority = "group";
    else if (text.includes("best") || text.includes("top")) state.ai.priority = "rating";
    else state.ai.priority = "value";

    state.ai.seed = 0;
    saveState();
    renderAiRecommendations();
    toast(`AI updated picks for "${raw}"`);
  }

  // ---------- Categories & Meals Grid ----------
  function renderCategories() {
    const strip = $("#categoryStrip");
    strip.innerHTML = DATA.categories.map(cat => `
      <button type="button" class="cat-chip ${state.category === cat.id ? "active" : ""}" data-cat="${cat.id}" role="tab" aria-selected="${state.category === cat.id}">
        ${cat.label}
      </button>
    `).join("");

    strip.querySelectorAll(".cat-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        saveState();
        renderCategories();
        renderMeals();
      });
    });
  }

  function getFilteredMeals() {
    const q = state.search.trim().toLowerCase();
    const numMatch = q.match(/under\s*(\d+)/);
    const maxPrice = numMatch ? Number(numMatch[1]) : null;

    let items = DATA.meals.filter(m => {
      if (state.diet === "veg" && !m.veg) return false;
      if (state.diet === "non-veg" && m.veg) return false;

      if (state.category === "under99" && m.price > 99) return false;
      else if (state.category === "combos" && !m.tags.some(t => /combo|squad|student/i.test(t))) return false;
      else if (!["all", "under99", "combos"].includes(state.category) && m.category !== state.category) return false;

      if (maxPrice && m.price > maxPrice) return false;
      if (q && !maxPrice) {
        const hay = `${m.name} ${m.restaurant} ${m.description} ${m.category} ${m.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === "price-asc") items.sort((a, b) => a.price - b.price);
    else if (state.sort === "rating") items.sort((a, b) => b.rating - a.rating);
    else if (state.sort === "eta") items.sort((a, b) => a.eta - b.eta);
    else if (state.sort === "discount") items.sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
    else items.sort((a, b) => (b.rating * 10 + getDiscountPct(b) * 0.4) - (a.rating * 10 + getDiscountPct(a) * 0.4));

    return items;
  }

  function renderMeals() {
    $$("#dietFilter .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.diet === state.diet));
    $("#sortSelect").value = state.sort;

    const meals = getFilteredMeals();
    const grid = $("#mealsGrid");
    const empty = $("#mealsEmptyState");

    if (!meals.length) {
      grid.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");
    grid.innerHTML = meals.map(m => {
      const qty = state.cart[m.id] || 0;
      const off = getDiscountPct(m);
      return `
        <article class="meal-card">
          <div class="meal-media">
            <img src="${m.image}" alt="${m.name}" loading="lazy" />
            <span class="discount-ribbon">${off}% OFF</span>
            <span class="eta-badge">⚡ ${m.eta} mins</span>
          </div>
          <div class="meal-body">
            <div class="meal-top-row">
              <span class="diet-box ${m.veg ? "" : "non-veg"}" title="${m.veg ? "Pure Veg" : "Non-Veg"}"></span>
              <span class="rating-pill">★ ${m.rating}</span>
            </div>
            <h3>${m.name}</h3>
            <p class="meal-restaurant">${m.restaurant} • ${m.protein}g protein</p>
            <div class="meal-tags">
              ${m.tags.slice(0, 3).map(t => `<span class="tag-mini">${t}</span>`).join("")}
            </div>
            <div class="meal-footer">
              <div class="price-block">
                <strong>₹${m.price}</strong><s>₹${m.mrp}</s>
                <small>Save ₹${m.mrp - m.price}</small>
              </div>
              ${qty > 0 ? `
                <div class="qty-stepper">
                  <button type="button" data-dec="${m.id}" aria-label="Decrease quantity">−</button>
                  <span>${qty}</span>
                  <button type="button" data-inc="${m.id}" aria-label="Increase quantity">+</button>
                </div>
              ` : `
                <button type="button" class="add-btn" data-add="${m.id}">+ ADD</button>
              `}
            </div>
            <div class="meal-share-row">
              <span>Free delivery in 3+ squad</span>
              <button type="button" data-share-group="${m.id}">+ Group Order</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.add)));
    grid.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => updateCartQty(b.dataset.inc, 1)));
    grid.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => updateCartQty(b.dataset.dec, -1)));
    grid.querySelectorAll("[data-share-group]").forEach(b => b.addEventListener("click", () => addMealToGroup("You", b.dataset.shareGroup)));
  }

  // ---------- Group Ordering ----------
  function renderGroupOrder() {
    const select = $("#friendMealSelect");
    select.innerHTML = DATA.meals.map(m => `<option value="${m.id}">${m.name} — ₹${m.price}</option>`).join("");

    const count = state.group.length;
    const feePerPerson = count >= 3 ? 0 : count === 2 ? 12 : 35;
    const progressPct = Math.min(100, (count / 3) * 100);

    $("#squadSubtitle").textContent = count >= 3
      ? `${count} friends joined • ₹0 delivery unlocked!`
      : `${count} friend${count === 1 ? "" : "s"} joined • Add ${3 - count} more for FREE delivery`;
    $("#deliveryTierBadge").textContent = count >= 3 ? "FREE DELIVERY" : `₹${feePerPerson}/PERSON FEE`;
    $("#deliveryTierBadge").className = `status-pill ${count >= 3 ? "green" : "orange"}`;
    $("#groupProgressFill").style.width = `${progressPct}%`;
    $("#feeProgressText").textContent = count >= 3 ? "₹35 → ₹0 / person" : `₹35 → ₹${feePerPerson} / person`;

    const squadList = $("#squadList");
    squadList.innerHTML = state.group.map(member => {
      const meal = getMeal(member.mealId) || DATA.meals[0];
      const initials = member.name.trim().slice(0, 1).toUpperCase();
      return `
        <div class="squad-row">
          <div class="squad-person">
            <span class="avatar-circle" style="background:${member.color}">${initials}</span>
            <div>
              <strong>${member.name}</strong>
              <small>${meal.name} • ${meal.restaurant}</small>
            </div>
          </div>
          <div class="squad-price-col">
            <strong>₹${meal.price}</strong>
            <button type="button" class="remove-mini" data-remove-member="${member.id}" title="Remove item">✕</button>
          </div>
        </div>
      `;
    }).join("");

    squadList.querySelectorAll("[data-remove-member]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (state.group.length <= 1) {
          toast("Keep at least 1 friend in the squad room!");
          return;
        }
        state.group = state.group.filter(m => m.id !== btn.dataset.removeMember);
        saveState();
        renderGroupOrder();
      });
    });

    const foodTotal = state.group.reduce((sum, m) => sum + (getMeal(m.mealId)?.price || 0), 0);
    const mrpTotal = state.group.reduce((sum, m) => sum + (getMeal(m.mealId)?.mrp || 0), 0);
    const totalDelivery = feePerPerson * count;
    const savedDelivery = Math.max(0, count * 35 - totalDelivery);
    const grandTotal = foodTotal + totalDelivery;
    const totalSavings = (mrpTotal - foodTotal) + savedDelivery;
    const avgShare = count ? Math.round(grandTotal / count) : 0;

    $("#splitBreakdown").innerHTML = `
      <div class="split-line"><span>Squad Food Subtotal (${count} meals)</span><strong>₹${foodTotal}</strong></div>
      <div class="split-line"><span>Shared Delivery Fee</span><strong class="${totalDelivery === 0 ? "green" : ""}">${totalDelivery === 0 ? "FREE (₹0)" : `₹${totalDelivery}`}</strong></div>
      <div class="split-line"><span>Average Share per Student</span><strong>₹${avgShare}</strong></div>
      <div class="split-line"><span>Student Combo Discounts</span><span class="green">− ₹${mrpTotal - foodTotal}</span></div>
      <div class="split-line total"><span>Total Group Payable</span><span>₹${grandTotal}</span></div>
    `;
    $("#squadTotalSavings").textContent = `₹${totalSavings}`;
    $("#groupOrderTotalBtn").textContent = `₹${grandTotal}`;
  }

  function addMealToGroup(name, mealId) {
    const meal = getMeal(mealId);
    if (!meal) return;
    const color = AVATAR_COLORS[state.group.length % AVATAR_COLORS.length];
    state.group.push({
      id: "g" + Date.now() + Math.floor(Math.random() * 999),
      name,
      color,
      mealId
    });
    saveState();
    renderGroupOrder();
    toast(`Added ${meal.name} for ${name} to Squad Room #CB-408`);
  }

  // ---------- Schedule & Drop Points ----------
  function renderSchedule() {
    const slot = getSlot();
    $("#selectedSlotBanner").textContent = `${slot.title.replace(" Drop", "")} • ${slot.time}`;

    const grid = $("#scheduleGrid");
    grid.innerHTML = DATA.slots.map(s => `
      <button type="button" class="slot-card ${s.id === state.slotId ? "active" : ""}" data-slot="${s.id}">
        <span class="slot-icon">${s.icon}</span>
        <strong>${s.title}</strong>
        <span class="slot-time">${s.time}</span>
        <small>${s.desc}</small>
        <span class="slot-tag">${s.fee === 0 ? "FREE Delivery" : `₹${s.fee} drop`} • ${s.tag}</span>
      </button>
    `).join("");

    grid.querySelectorAll(".slot-card").forEach(card => {
      card.addEventListener("click", () => {
        state.slotId = card.dataset.slot;
        saveState();
        renderSchedule();
        renderCart();
        const chosen = getSlot();
        toast(`Drop scheduled: ${chosen.title} (${chosen.time})`);
      });
    });

    const campus = getCampus();
    const dropWrap = $("#dropPointChips");
    dropWrap.innerHTML = campus.drops.map(d => `
      <button type="button" class="chip-pill ${d === state.dropPoint ? "active" : ""}" data-drop="${d}">${d}</button>
    `).join("");

    dropWrap.querySelectorAll(".chip-pill").forEach(chip => {
      chip.addEventListener("click", () => {
        state.dropPoint = chip.dataset.drop;
        saveState();
        renderCampusPicker();
        renderSchedule();
        renderCart();
        toast(`Pickup point set to ${state.dropPoint}`);
      });
    });
  }

  // ---------- Cart & Billing ----------
  function addToCart(mealId) {
    state.cart[mealId] = (state.cart[mealId] || 0) + 1;
    saveState();
    renderMeals();
    renderCart();
    const meal = getMeal(mealId);
    toast(`Added ${meal ? meal.name : "item"} to cart`);
  }

  function updateCartQty(mealId, delta) {
    const next = (state.cart[mealId] || 0) + delta;
    if (next <= 0) delete state.cart[mealId];
    else state.cart[mealId] = next;
    saveState();
    renderMeals();
    renderCart();
  }

  function computeBill() {
    const entries = Object.entries(state.cart)
      .map(([id, qty]) => ({ meal: getMeal(id), qty }))
      .filter(e => e.meal && e.qty > 0);

    const itemCount = entries.reduce((s, e) => s + e.qty, 0);
    const subtotal = entries.reduce((s, e) => s + e.meal.price * e.qty, 0);
    const mrpTotal = entries.reduce((s, e) => s + e.meal.mrp * e.qty, 0);
    const baseSavings = mrpTotal - subtotal;

    const slot = getSlot();
    let deliveryFee = slot.fee;
    let couponDiscount = 0;
    let couponMsg = "";
    const couponObj = DATA.deals.find(d => d.code === state.coupon);

    if (couponObj) {
      if (subtotal < couponObj.minOrder) {
        couponMsg = `Add ₹${couponObj.minOrder - subtotal} more to unlock ${couponObj.code}.`;
      } else if (couponObj.type === "flat") {
        couponDiscount = couponObj.value;
        couponMsg = `${couponObj.code} applied! Saved ₹${couponDiscount}.`;
      } else if (couponObj.type === "percent") {
        couponDiscount = Math.min(couponObj.maxDiscount, Math.round((subtotal * couponObj.value) / 100));
        couponMsg = `${couponObj.code} applied! Saved ₹${couponDiscount}.`;
      } else if (couponObj.type === "free_delivery") {
        couponDiscount = deliveryFee;
        deliveryFee = 0;
        couponMsg = `${couponObj.code} unlocked FREE hostel gate delivery!`;
      }
    }

    const platformFee = entries.length ? 4 : 0;
    const preWallet = Math.max(0, subtotal + deliveryFee + platformFee - (couponObj?.type === "free_delivery" ? 0 : couponDiscount));
    const walletUsed = state.useWallet && entries.length ? Math.min(WALLET_BALANCE, Math.round(preWallet * 0.4)) : 0;
    const total = Math.max(0, preWallet - walletUsed);
    const totalSavings = baseSavings + couponDiscount + walletUsed;

    return { entries, itemCount, subtotal, deliveryFee, platformFee, couponDiscount, couponObj, couponMsg, walletUsed, total, totalSavings };
  }

  function renderCart() {
    const bill = computeBill();
    $("#cartCountBadge").textContent = String(bill.itemCount);
    $("#cartDropMeta").textContent = `${getCampus().short} • ${state.dropPoint} • ${getSlot().time}`;
    $("#walletAmount").textContent = `₹${WALLET_BALANCE}`;
    $("#walletToggleAmt").textContent = `₹${WALLET_BALANCE}`;
    $("#useWalletCheckbox").checked = state.useWallet;

    if (!bill.entries.length) {
      $("#cartEmptyState").classList.remove("hidden");
      $("#cartFilledContent").classList.add("hidden");
      $("#cartFooter").classList.add("hidden");
      return;
    }

    $("#cartEmptyState").classList.add("hidden");
    $("#cartFilledContent").classList.remove("hidden");
    $("#cartFooter").classList.remove("hidden");

    const list = $("#cartItemsList");
    list.innerHTML = bill.entries.map(({ meal, qty }) => `
      <div class="cart-item">
        <img src="${meal.image}" alt="${meal.name}" />
        <div>
          <strong>${meal.name}</strong>
          <small>${meal.restaurant} • ₹${meal.price} each</small>
        </div>
        <div class="cart-item-price">
          <strong>₹${meal.price * qty}</strong>
          <div class="qty-stepper">
            <button type="button" data-cdec="${meal.id}" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button type="button" data-cinc="${meal.id}" aria-label="Increase">+</button>
          </div>
        </div>
      </div>
    `).join("");

    list.querySelectorAll("[data-cinc]").forEach(b => b.addEventListener("click", () => updateCartQty(b.dataset.cinc, 1)));
    list.querySelectorAll("[data-cdec]").forEach(b => b.addEventListener("click", () => updateCartQty(b.dataset.cdec, -1)));

    const tag = $("#appliedCouponTag");
    if (bill.couponObj) {
      tag.classList.remove("hidden");
      $("#appliedCouponText").textContent = `${bill.couponObj.code} — ${bill.couponObj.title}`;
      $("#couponInput").value = bill.couponObj.code;
    } else {
      tag.classList.add("hidden");
    }
    $("#couponFeedback").textContent = bill.couponMsg || "Try: CAMPUS50, SQUADFREE, NIGHTOWL, FIRSTBITE";

    $("#billSummary").innerHTML = `
      <div class="bill-row"><span>Item Total</span><span>₹${bill.subtotal}</span></div>
      <div class="bill-row"><span>Campus Drop (${getSlot().title})</span><span>${bill.deliveryFee === 0 ? '<strong style="color:#0f9d58">FREE</strong>' : `₹${bill.deliveryFee}`}</span></div>
      <div class="bill-row"><span>Platform Fee</span><span>₹${bill.platformFee}</span></div>
      ${bill.couponDiscount > 0 ? `<div class="bill-row discount"><span>Coupon Savings (${bill.couponObj.code})</span><span>− ₹${bill.couponDiscount}</span></div>` : ""}
      ${bill.walletUsed > 0 ? `<div class="bill-row discount"><span>CampusBite Cashback</span><span>− ₹${bill.walletUsed}</span></div>` : ""}
      <div class="bill-row total"><span>To Pay</span><span>₹${bill.total}</span></div>
    `;

    $("#drawerSavingsLine").textContent = `🎉 You save ₹${bill.totalSavings} with student pricing!`;
    $("#checkoutTotal").textContent = `₹${bill.total}`;
  }

  function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#cartBackdrop").classList.remove("hidden");
  }

  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#cartBackdrop").classList.add("hidden");
  }

  // ---------- Order Tracker Modal ----------
  function openTrackerModal({ isGroup, total, savings, itemCount }) {
    closeCart();
    const orderCode = `#CB-${Math.floor(1000 + Math.random() * 8999)}`;
    const campus = getCampus();
    const slot = getSlot();

    $("#trackerTitle").textContent = isGroup
      ? `Squad Order Heading to ${state.dropPoint}!`
      : `Heading to ${state.dropPoint}!`;
    $("#trackerSubtitle").textContent = `Order ${orderCode} • ${slot.title} (${slot.time})`;
    $("#trackerMetaBox").innerHTML = `
      <strong>${isGroup ? "Group Squad Delivery" : "Personal Campus Order"}</strong> • ${itemCount} meal${itemCount === 1 ? "" : "s"}<br />
      <span>Drop: ${campus.short}, ${state.dropPoint}</span><br />
      <span>Paid: <strong>₹${total}</strong> &nbsp;|&nbsp; Total Student Savings: <strong style="color:#0f9d58">₹${savings}</strong></span>
    `;

    const steps = $$("#trackerTimeline .t-step");
    steps.forEach((s, idx) => {
      s.classList.remove("active", "done");
      if (idx === 0) s.classList.add("active");
    });
    $("#trackerStatusBadge").textContent = "ORDER CONFIRMED";
    $("#trackerModal").classList.remove("hidden");

    const labels = ["ORDER CONFIRMED", "PREPARING FRESH", "RUNNER ON THE WAY", "ARRIVED AT GATE"];
    let step = 0;
    if (trackerTimer) clearInterval(trackerTimer);
    trackerTimer = setInterval(() => {
      step += 1;
      if (step >= steps.length) {
        clearInterval(trackerTimer);
        return;
      }
      steps.forEach((s, idx) => {
        s.classList.remove("active", "done");
        if (idx < step) s.classList.add("done");
        else if (idx === step) s.classList.add("active");
      });
      $("#trackerStatusBadge").textContent = labels[step];
    }, 2400);
  }

  function closeTrackerModal() {
    $("#trackerModal").classList.add("hidden");
    if (trackerTimer) clearInterval(trackerTimer);
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Scroll shadow
    window.addEventListener("scroll", () => {
      $("#siteHeader").classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });

    // Campus dropdown
    $("#campusBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const open = $("#campusMenu").classList.toggle("open");
      $("#campusBtn").setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      $("#campusMenu").classList.remove("open");
      $("#campusBtn").setAttribute("aria-expanded", "false");
    });
    $("#campusMenu").addEventListener("click", (e) => e.stopPropagation());

    // Wallet badge opens cart
    $("#walletBtn").addEventListener("click", () => {
      state.useWallet = true;
      saveState();
      renderCart();
      openCart();
      toast("₹85 CampusBite cashback ready to use!");
    });

    // Cart drawer toggles
    $("#openCartBtn").addEventListener("click", openCart);
    $("#closeCartBtn").addEventListener("click", closeCart);
    $("#cartBackdrop").addEventListener("click", closeCart);
    $("#cartBrowseBtn").addEventListener("click", () => {
      closeCart();
      $("#discover").scrollIntoView({ behavior: "smooth" });
    });

    // Hero search
    const runSearch = () => {
      state.search = $("#heroSearchInput").value;
      saveState();
      renderMeals();
      $("#discover").scrollIntoView({ behavior: "smooth" });
    };
    $("#heroSearchBtn").addEventListener("click", runSearch);
    $("#heroSearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") runSearch();
    });
    $("#heroSearchInput").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderMeals();
    });

    // Hero quick filter chips
    $$(".quick-filter-row .chip-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.quick;
        state.search = "";
        $("#heroSearchInput").value = "";
        if (mode === "under99") {
          state.category = "under99";
          state.ai.budget = 100;
        } else if (mode === "under149") {
          state.category = "all";
          state.search = "under 149";
          $("#heroSearchInput").value = "under 149";
          state.ai.budget = 150;
        } else if (mode === "high-protein") {
          state.category = "all";
          state.search = "high protein";
          $("#heroSearchInput").value = "high protein";
          state.ai.mood = "healthy";
        } else if (mode === "late-night") {
          state.category = "all";
          state.search = "late night";
          $("#heroSearchInput").value = "late night";
          state.ai.mood = "late-night";
        } else if (mode === "veg") {
          state.diet = "veg";
          state.ai.diet = "veg";
        }
        saveState();
        renderCategories();
        renderMeals();
        renderAiRecommendations();
        $("#discover").scrollIntoView({ behavior: "smooth" });
      });
    });

    // AI controls
    $("#aiPromptForm").addEventListener("submit", (e) => {
      e.preventDefault();
      applyNaturalLanguagePrompt($("#aiPromptInput").value);
    });
    $("#budgetSlider").addEventListener("input", (e) => {
      state.ai.budget = Number(e.target.value);
      saveState();
      renderAiRecommendations();
    });
    $$("#moodPills .pill").forEach(p => {
      p.addEventListener("click", () => {
        state.ai.mood = p.dataset.mood;
        saveState();
        renderAiRecommendations();
      });
    });
    $$("#aiDietPills .pill").forEach(p => {
      p.addEventListener("click", () => {
        state.ai.diet = p.dataset.diet;
        saveState();
        renderAiRecommendations();
      });
    });
    $("#aiPriority").addEventListener("change", (e) => {
      state.ai.priority = e.target.value;
      saveState();
      renderAiRecommendations();
    });
    $("#shuffleAiBtn").addEventListener("click", () => {
      state.ai.seed += 1;
      renderAiRecommendations();
      toast("Refreshed AI recommendations");
    });

    // Discover filters
    $$("#dietFilter .seg-btn").forEach(b => {
      b.addEventListener("click", () => {
        state.diet = b.dataset.diet;
        saveState();
        renderMeals();
      });
    });
    $("#sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      saveState();
      renderMeals();
    });
    $("#resetFiltersBtn").addEventListener("click", () => {
      state.category = "all";
      state.diet = "all";
      state.search = "";
      $("#heroSearchInput").value = "";
      saveState();
      renderCategories();
      renderMeals();
    });

    // Group order events
    $("#addFriendForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#friendNameInput").value.trim();
      const mealId = $("#friendMealSelect").value;
      if (!name) return;
      addMealToGroup(name, mealId);
      $("#friendNameInput").value = "";
    });

    $("#copyRoomLinkBtn").addEventListener("click", () => {
      const url = `${window.location.origin}${window.location.pathname}?room=CB-408`;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
      toast("Group invite link copied: ?room=CB-408");
    });

    $("#syncGroupToCartBtn").addEventListener("click", () => {
      const yours = state.group.find(g => /you|aarav/i.test(g.name)) || state.group[0];
      if (!yours) return;
      addToCart(yours.mealId);
      openCart();
    });

    $("#placeGroupOrderBtn").addEventListener("click", () => {
      const count = state.group.length;
      const foodTotal = state.group.reduce((s, m) => s + (getMeal(m.mealId)?.price || 0), 0);
      const mrpTotal = state.group.reduce((s, m) => s + (getMeal(m.mealId)?.mrp || 0), 0);
      const fee = count >= 3 ? 0 : count === 2 ? 12 * count : 35;
      const savings = (mrpTotal - foodTotal) + Math.max(0, count * 35 - fee);
      openTrackerModal({ isGroup: true, total: foodTotal + fee, savings, itemCount: count });
    });

    // Coupon & wallet inside cart
    $("#applyCouponBtn").addEventListener("click", () => {
      const code = $("#couponInput").value.trim().toUpperCase();
      if (!code) return;
      const match = DATA.deals.find(d => d.code === code);
      if (!match) {
        toast("Invalid code. Try CAMPUS50, SQUADFREE, or NIGHTOWL");
        return;
      }
      state.coupon = code;
      saveState();
      renderDeals();
      renderCart();
      toast(`Coupon ${code} applied!`);
    });
    $("#removeCouponBtn").addEventListener("click", () => {
      state.coupon = null;
      $("#couponInput").value = "";
      saveState();
      renderDeals();
      renderCart();
    });
    $("#useWalletCheckbox").addEventListener("change", (e) => {
      state.useWallet = e.target.checked;
      saveState();
      renderCart();
    });

    // Checkout
    $("#checkoutBtn").addEventListener("click", () => {
      const bill = computeBill();
      if (!bill.entries.length) return;
      openTrackerModal({
        isGroup: false,
        total: bill.total,
        savings: bill.totalSavings,
        itemCount: bill.itemCount
      });
    });

    $("#closeTrackerBtn").addEventListener("click", closeTrackerModal);
    $("#trackerDoneBtn").addEventListener("click", closeTrackerModal);
    $("#trackerModal").addEventListener("click", (e) => {
      if (e.target === $("#trackerModal")) closeTrackerModal();
    });
  }

  // ---------- Init ----------
  renderCampusPicker();
  renderDeals();
  renderAiRecommendations();
  renderCategories();
  renderMeals();
  renderGroupOrder();
  renderSchedule();
  renderCart();
  bindEvents();
})();
