// Swiggy CampusBite — Data Catalog (Campuses, Meals, Deals, Slots, Initial Group Room)
window.CAMPUSBITE_DATA = {
  campuses: [
    {
      id: "iitb",
      name: "IIT Bombay • Powai",
      short: "IIT Bombay",
      drops: ["Hostel Gate 2", "Central Library Lawn", "Lecture Hall Complex", "Hostel 12 Canteen", "Gymkhana Ground"]
    },
    {
      id: "bits",
      name: "BITS Pilani • Vidya Vihar",
      short: "BITS Pilani",
      drops: ["Clock Tower Plaza", "Ram Bhawan Gate", "FD-II Corridor", "ANC Night Point", "Student Activity Center"]
    },
    {
      id: "nits",
      name: "NIT Surathkal • Mangalore",
      short: "NIT Surathkal",
      drops: ["Mega Hostel Block B", "Main Canteen Junction", "LHC-C Porch", "Beach Gate", "Sports Pavilion"]
    },
    {
      id: "srm",
      name: "SRM KTR • Chennai",
      short: "SRM KTR",
      drops: ["Java Green Plaza", "Tech Park Entrance", "Arch Gate Hostel", "University Building", "Library Steps"]
    },
    {
      id: "du",
      name: "DU North Campus • Delhi",
      short: "DU North",
      drops: ["Vishwavidyalaya Metro", "Kamla Nagar Corner", "Arts Faculty Gate", "Gwyer Hall Gate", "Sports Complex"]
    }
  ],

  categories: [
    { id: "all", label: "All Meals" },
    { id: "under99", label: "Under ₹99" },
    { id: "combos", label: "Student Combos" },
    { id: "biryani", label: "Bowls & Biryani" },
    { id: "wraps", label: "Wraps & Rolls" },
    { id: "momos", label: "Momos" },
    { id: "noodles", label: "Noodles & Wok" },
    { id: "burgers", label: "Burgers & Fries" }
  ],

  deals: [
    {
      code: "CAMPUS50",
      title: "Flat ₹50 OFF",
      desc: "On orders above ₹149 with campus ID",
      type: "flat",
      value: 50,
      minOrder: 149
    },
    {
      code: "SQUADFREE",
      title: "₹0 Delivery Fee",
      desc: "Instant free hostel gate drop (any basket)",
      type: "free_delivery",
      value: 35,
      minOrder: 99
    },
    {
      code: "NIGHTOWL",
      title: "25% OFF Late Night",
      desc: "Up to ₹80 off study-session cravings",
      type: "percent",
      value: 25,
      maxDiscount: 80,
      minOrder: 120
    },
    {
      code: "FIRSTBITE",
      title: "30% Student Boost",
      desc: "Up to ₹65 off budget combos & snacks",
      type: "percent",
      value: 30,
      maxDiscount: 65,
      minOrder: 89
    }
  ],

  slots: [
    {
      id: "asap",
      icon: "⚡",
      title: "Express ASAP Drop",
      time: "18–22 mins",
      desc: "Live runner pickup directly to your chosen hostel gate.",
      tag: "Most Popular",
      fee: 29
    },
    {
      id: "lunch",
      icon: "🌤️",
      title: "Lunch Break Drop",
      time: "12:45 PM – 1:15 PM",
      desc: "Pre-order during your morning lecture & skip canteen queues.",
      tag: "₹10 Slot Off",
      fee: 15
    },
    {
      id: "chai",
      icon: "☕",
      title: "Evening Chai Batch",
      time: "4:30 PM – 5:00 PM",
      desc: "Fresh rolls, momos & dosa batched across hostel blocks.",
      tag: "FREE Batch Drop",
      fee: 0
    },
    {
      id: "night",
      icon: "🌙",
      title: "Late-Night Study Fuel",
      time: "11:30 PM – 12:15 AM",
      desc: "Hot noodles, biryani & fries delivered before curfew.",
      tag: "Exam Week Fav",
      fee: 19
    }
  ],

  meals: [
    {
      id: "m1",
      name: "Subz Hyderabadi Biryani Bowl",
      restaurant: "Biryani Dorm",
      category: "biryani",
      price: 99,
      mrp: 159,
      rating: 4.6,
      eta: 17,
      veg: true,
      protein: 15,
      calories: 540,
      image: "assets/meal-biryani.jpg",
      tags: ["Bestseller", "Under ₹99", "Filling"],
      moods: ["heavy", "healthy"],
      groupScore: 0.86,
      description: "Fragrant veg dum biryani layered with spiced paneer, golden onions, mint & cool cucumber raita."
    },
    {
      id: "m2",
      name: "Hyderabadi Dum Biryani Bowl",
      restaurant: "Biryani Dorm",
      category: "biryani",
      price: 139,
      mrp: 219,
      rating: 4.8,
      eta: 21,
      veg: false,
      protein: 28,
      calories: 640,
      image: "assets/meal-biryani.jpg",
      tags: ["High Protein", "Campus Fav", "Shareable"],
      moods: ["heavy", "late-night", "healthy"],
      groupScore: 0.96,
      description: "Slow-cooked boneless chicken biryani topped with crispy onions, cucumber raita & salan."
    },
    {
      id: "m3",
      name: "Steamed Veg Momos Combo (6 pcs)",
      restaurant: "Momo Junction Gate 2",
      category: "momos",
      price: 79,
      mrp: 129,
      rating: 4.7,
      eta: 14,
      veg: true,
      protein: 10,
      calories: 360,
      image: "assets/meal-momos.jpg",
      tags: ["Under ₹99", "Fastest Drop", "Evening"],
      moods: ["quick", "late-night"],
      groupScore: 0.82,
      description: "Soft hand-pleated steamed veg momos served with fiery garlic chutney & creamy mayo."
    },
    {
      id: "m4",
      name: "Tandoori Momos Platter (8 pcs)",
      restaurant: "Momo Junction Gate 2",
      category: "momos",
      price: 109,
      mrp: 169,
      rating: 4.5,
      eta: 16,
      veg: true,
      protein: 12,
      calories: 430,
      image: "assets/meal-momos.jpg",
      tags: ["Spicy", "Squad Favorite", "Combo"],
      moods: ["quick", "late-night"],
      groupScore: 0.94,
      description: "4 smoky tandoori + 4 steamed veg momos with fiery red garlic chutney & herb mayo."
    },
    {
      id: "m5",
      name: "Paneer Tikka Kathi Roll Combo",
      restaurant: "Roll Call Kitchen",
      category: "wraps",
      price: 119,
      mrp: 185,
      rating: 4.7,
      eta: 15,
      veg: true,
      protein: 24,
      calories: 490,
      image: "assets/meal-wrap.jpg",
      tags: ["High Protein", "Grab & Go", "Combo"],
      moods: ["quick", "healthy", "late-night"],
      groupScore: 0.85,
      description: "Charred paneer tikka rolled in flaky paratha with mint chutney, pickled onions & drink."
    },
    {
      id: "m6",
      name: "Crispy Smash Burger & Fries Meal",
      restaurant: "Campus Grill Co.",
      category: "burgers",
      price: 129,
      mrp: 199,
      rating: 4.4,
      eta: 19,
      veg: true,
      protein: 14,
      calories: 620,
      image: "assets/meal-burger.jpg",
      tags: ["Combo", "Student Deal", "Iced Drink"],
      moods: ["quick", "heavy", "late-night"],
      groupScore: 0.91,
      description: "Crispy veggie cheese burger paired with peri-peri masala fries & chilled mint lemonade."
    },
    {
      id: "m7",
      name: "Schezwan Hakka Noodles & Chilli Paneer",
      restaurant: "Wok After Dark",
      category: "noodles",
      price: 145,
      mrp: 229,
      rating: 4.6,
      eta: 22,
      veg: true,
      protein: 20,
      calories: 610,
      image: "assets/meal-noodles.jpg",
      tags: ["Late Night", "Spicy", "Best Value"],
      moods: ["heavy", "late-night"],
      groupScore: 0.95,
      description: "Smoky Schezwan hakka noodles paired with glossy Indo-Chinese chilli paneer bowl."
    },
    {
      id: "m8",
      name: "Chicken Tikka Power Roll",
      restaurant: "Roll Call Kitchen",
      category: "wraps",
      price: 135,
      mrp: 199,
      rating: 4.8,
      eta: 16,
      veg: false,
      protein: 32,
      calories: 480,
      image: "assets/meal-wrap.jpg",
      tags: ["High Protein", "Gym Fav", "Fastest Drop"],
      moods: ["quick", "healthy", "late-night"],
      groupScore: 0.84,
      description: "Double-stuffed smoky chicken tikka wrap with zero-mayo Greek yogurt mint sauce."
    },
    {
      id: "m9",
      name: "Budget Egg Biryani Box",
      restaurant: "Biryani Dorm",
      category: "biryani",
      price: 95,
      mrp: 149,
      rating: 4.5,
      eta: 18,
      veg: false,
      protein: 19,
      calories: 520,
      image: "assets/meal-biryani.jpg",
      tags: ["Under ₹99", "High Protein", "Night Fav"],
      moods: ["heavy", "late-night", "healthy"],
      groupScore: 0.88,
      description: "Aromatic dum rice with 2 masala roasted eggs, caramelized onions & chilled raita."
    },
    {
      id: "m10",
      name: "Chilli Garlic Study Noodles Bowl",
      restaurant: "Wok After Dark",
      category: "noodles",
      price: 89,
      mrp: 139,
      rating: 4.6,
      eta: 13,
      veg: true,
      protein: 11,
      calories: 450,
      image: "assets/meal-noodles.jpg",
      tags: ["Under ₹99", "Spicy", "Fastest Drop"],
      moods: ["quick", "late-night"],
      groupScore: 0.80,
      description: "Wok-tossed chilli garlic noodles with crunchy bell peppers, spring onions & sesame."
    },
    {
      id: "m11",
      name: "Classic Aloo Tikki Burger Box",
      restaurant: "Campus Grill Co.",
      category: "burgers",
      price: 92,
      mrp: 145,
      rating: 4.5,
      eta: 15,
      veg: true,
      protein: 12,
      calories: 490,
      image: "assets/meal-burger.jpg",
      tags: ["Under ₹99", "Student Deal", "Combo"],
      moods: ["quick", "late-night"],
      groupScore: 0.83,
      description: "Toasted brioche aloo tikki cheese burger with a mini pack of seasoned fries."
    },
    {
      id: "m12",
      name: "Midnight Loaded Fries & Burger Box",
      restaurant: "Campus Grill Co.",
      category: "burgers",
      price: 159,
      mrp: 249,
      rating: 4.5,
      eta: 23,
      veg: false,
      protein: 22,
      calories: 710,
      image: "assets/meal-burger.jpg",
      tags: ["Squad Box", "Late Night", "Combo"],
      moods: ["heavy", "late-night"],
      groupScore: 0.97,
      description: "Crunchy chicken fillet burger, cheesy peri-peri fries & fizzy masala cooler."
    }
  ],

  initialGroup: [
    { id: "g1", name: "Aarav (You)", color: "#fc8019", mealId: "m5" },
    { id: "g2", name: "Priya", color: "#0f9d58", mealId: "m2" },
    { id: "g3", name: "Rohan", color: "#2f54eb", mealId: "m4" },
    { id: "g4", name: "Meera", color: "#d93829", mealId: "m1" }
  ]
};
