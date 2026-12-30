/* ==========================================================================
   GRID — Menu Catalog, Tasting Notes, Medallions & Store Data
   ========================================================================== */

window.GRID_DATA = {
  menu: [
    {
      id: 'signature-grid',
      name: "The Signature Paji's Waffle",
      category: 'waffles',
      price: 12.5,
      badge: 'House Favorite',
      tagline: 'Warm pearl-sugar Liège waffle, Madagascar vanilla bean scoop, ruby strawberries, warm 70% Belgian dark chocolate & roasted Piedmont hazelnuts.',
      notes: 'Warm & crisp · Cold creamy contrast · Roasted crunch',
    },
    {
      id: 'obsidian-cocoa',
      name: 'Obsidian Dark Waffle',
      category: 'waffles',
      price: 13.5,
      badge: 'Limited Roast',
      tagline: 'Charcoal-cocoa infused Liège waffle paired with single-origin dark gelato and hand-shaved couverture curls.',
      notes: 'Deep cocoa · Velvety finish · Subtle sea salt',
    },
    {
      id: 'golden-classic',
      name: 'Built on Gold (Classic)',
      category: 'waffles',
      price: 9.0,
      badge: 'Pure Craft',
      tagline: '24-hour fermented brioche dough baked to order with caramelized Belgian pearl sugar pockets.',
      notes: 'Caramelized crust · Pillowy center · Pure butter',
    },
    {
      id: 'berry-harvest',
      name: 'Bright Harvest Berry',
      category: 'waffles',
      price: 11.75,
      badge: 'Seasonal',
      tagline: 'Golden Liège waffle crowned with vanilla bean ice cream, hand-sliced orchard strawberries, and citrus zest.',
      notes: 'Bright acidity · Sweet cream · Fresh aromatics',
    },
    {
      id: 'madagascar-scoop',
      name: 'Madagascar Vanilla Bean',
      category: 'scoops',
      price: 5.5,
      badge: 'Small Batch',
      tagline: 'Slow-churned cream infused for 18 hours with whole Bourbon vanilla pods for a dense, silky melt.',
      notes: 'Floral vanilla · Rich cream · Clean finish',
    },
    {
      id: 'belgian-velvet-pour',
      name: '70% Belgian Velvet Pour',
      category: 'toppings',
      price: 3.0,
      badge: 'Warm Sauce',
      tagline: 'Tempered single-origin dark couverture melted to 42°C and poured live over every scoop.',
      notes: 'Glossy snap · Dark fruit notes · Zero bitterness',
    },
    {
      id: 'piedmont-hazelnut',
      name: 'Roasted Piedmont Crunch',
      category: 'toppings',
      price: 2.5,
      badge: 'Artisan Crunch',
      tagline: 'Slow-roasted Italian hazelnuts cracked fresh every morning with caramelized praline nibs.',
      notes: 'Toasted nuttiness · Crisp bite · Warm aroma',
    },
  ],

  medallions: [
    {
      id: 'hazelnut',
      label: 'Piedmont Hazelnut',
      shortTitle: 'Roasted Crunch',
      image: 'assets/img/medallion-hazelnut.webp',
      description: 'Slow-roasted Italian hazelnuts cracked fresh daily for a warm, golden crunch over chilled cream.',
      origin: 'Alba, Italy',
    },
    {
      id: 'cocoa',
      label: '70% Belgian Cocoa',
      shortTitle: 'Velvet Pour',
      image: 'assets/img/medallion-cocoa.webp',
      description: 'Single-origin dark couverture melted gently to 42°C so it glides glossy and sets into a delicate shell.',
      origin: 'Antwerp, Belgium',
    },
    {
      id: 'vanilla',
      label: 'Bourbon Vanilla',
      shortTitle: 'Cold on Gold',
      image: 'assets/img/medallion-vanilla.webp',
      description: 'Whole Madagascar vanilla pods steeped for 18 hours in grass-fed cream before slow small-batch churning.',
      origin: 'Sava, Madagascar',
    },
  ],

  stores: [
    {
      city: 'SoHo Flagship',
      address: '142 Crosby Street, New York',
      hours: 'Daily · 11:00 AM – 11:00 PM',
    },
    {
      city: 'Covent Garden',
      address: '28 Floral Street, London',
      hours: 'Daily · 10:30 AM – 10:30 PM',
    },
    {
      city: 'Le Marais Atelier',
      address: '19 Rue des Francs-Bourgeois, Paris',
      hours: 'Tue–Sun · 12:00 PM – 10:00 PM',
    },
  ],

  conciergeReplies: {
    menu: "Our Signature Paji's Waffle ($12.50) pairs a warm 24-hour fermented Liège waffle with Madagascar vanilla bean ice cream, fresh strawberries, 70% dark chocolate pour, and roasted hazelnuts. Want to open the full Menu?",
    hours: "All Paji's Cafe locations bake fresh waffles to order daily from 11:00 AM to 11:00 PM. Walk-ins are always welcome.",
    allergens: 'Our classic dough contains wheat, dairy, and eggs. Hazelnuts are added to order and can be omitted cleanly on request.',
    stores: `Find Paji's Cafe in SoHo (New York), Covent Garden (London), and Le Marais (Paris). Click "Find a Store" in the finale section for addresses.`,
    default: "Thanks for reaching out to Paji's Cafe! Ask about our signature waffles, allergens, cafe locations, or click Menu to build your order.",
  },
};
