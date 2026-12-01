/* =========================================================
   data.js – static product, category and banner data
   (SRS Section 9: Category, Product, Offer/Banner entities)
   Replace this file with an API fetch later without
   touching the UI code in app.js.
   Images are generated SVGs so the app works offline;
   set product.image to any URL to use real photos.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- tiny colour helpers ---------- */
  function mix(hex, target, t) {
    const h = hex.replace('#', '');
    const c = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
    return '#' + c.map(v => Math.round(v + (target - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const tint = (hex, t) => mix(hex, 255, t);
  const shade = (hex, t) => mix(hex, 0, t);

  /* ---------- generated product artwork ---------- */
  function art(type, color, withBg) {
    if (withBg === undefined) withBg = true;
    const dk = shade(color, 0.3);
    const shapes = {
      tshirt: `<path d="M60 40 L85 30 Q100 48 115 30 L140 40 L168 72 L146 88 L136 76 L136 162 L64 162 L64 76 L54 88 L32 72 Z"/>`,
      shirt: `<path d="M60 40 L85 30 Q100 48 115 30 L140 40 L168 72 L146 88 L136 76 L136 162 L64 162 L64 76 L54 88 L32 72 Z"/>
              <path d="M85 30 L100 56 L115 30" fill="#fff" fill-opacity=".55"/>
              <path d="M100 56 V162" fill="none" stroke="#fff" stroke-opacity=".7"/>
              <circle cx="100" cy="82" r="2.5" fill="#fff" stroke="none"/><circle cx="100" cy="108" r="2.5" fill="#fff" stroke="none"/><circle cx="100" cy="134" r="2.5" fill="#fff" stroke="none"/>`,
      hoodie: `<path d="M62 46 L84 34 Q100 58 116 34 L138 46 L172 130 L150 142 L136 104 L136 166 L64 166 L64 104 L50 142 L28 130 Z"/>
               <path d="M78 36 Q100 8 122 36 Q100 66 78 36 Z" fill="${dk}"/>
               <rect x="80" y="118" width="40" height="24" rx="6" fill="#fff" fill-opacity=".3" stroke="none"/>`,
      pants: `<path d="M60 34 L140 34 L146 172 L108 172 L100 82 L92 172 L54 172 Z"/>
              <path d="M60 50 H140" fill="none" stroke="#fff" stroke-opacity=".6"/>`,
      dress: `<path d="M80 28 L120 28 L124 66 L152 168 L48 168 L76 66 Z"/>
              <path d="M76 66 H124" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>
              <path d="M84 28 Q100 46 116 28" fill="none" stroke="#fff" stroke-opacity=".7"/>`,
      skirt: `<path d="M70 50 L130 50 L164 154 L36 154 Z"/>
              <path d="M70 62 H130" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>
              <path d="M100 62 L100 154 M84 62 L72 154 M116 62 L128 154" fill="none" stroke="#fff" stroke-opacity=".35"/>`,
      shoes: `<path d="M28 124 Q28 92 60 96 L90 112 L150 106 Q178 106 178 136 L178 146 L28 146 Z"/>
              <rect x="26" y="142" width="154" height="16" rx="7" fill="#fff" fill-opacity=".9"/>
              <path d="M100 108 L112 100 M114 112 L126 104" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
    };
    const bg = withBg
      ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
           <stop offset="0" stop-color="${tint(color, 0.9)}"/><stop offset="1" stop-color="${tint(color, 0.72)}"/>
         </linearGradient></defs>
         <rect width="200" height="200" fill="url(#g)"/>
         <circle cx="100" cy="100" r="80" fill="#fff" opacity=".55"/>`
      : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}
      <g fill="${color}" stroke="${dk}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${shapes[type]}</g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------- categories ---------- */
  const CATEGORIES = [
    { id: 'men',   name: 'Men',   title: "Men's Fashion", gradient: 'linear-gradient(135deg,#1e3a8a,#3b82f6)', icon: '👔', bannerImage: art('hoodie', '#3b82f6') },
    { id: 'women', name: 'Women', title: "Women's Fashion", gradient: 'linear-gradient(135deg,#9d174d,#ec4899)', icon: '👗', bannerImage: art('dress', '#ec4899') },
    { id: 'boys',  name: 'Boys',  title: "Boys' Wear",    gradient: 'linear-gradient(135deg,#065f46,#10b981)', icon: '🧒', bannerImage: art('tshirt', '#10b981') },
    { id: 'girls', name: 'Girls', title: "Girls' Wear",   gradient: 'linear-gradient(135deg,#6d28d9,#c084fc)', icon: '👧', bannerImage: art('skirt', '#c084fc') }
  ];

  /* ---------- hero banners / offers ---------- */
  const BANNERS = [
    { id: 1, eyebrow: 'Mega Sale', title: 'Up to 40% OFF', discountText: 'On Women’s Dresses & Tops', linkTo: '#/category/women',
      gradient: 'linear-gradient(120deg,#be185d 0%,#f43f5e 60%,#fb923c 100%)', image: art('dress', '#ffffff', false), label: 'Shop Women' },
    { id: 2, eyebrow: 'New Season', title: 'Fresh Styles for Men', discountText: 'Hoodies, Jeans & Sneakers from ₹799', linkTo: '#/category/men',
      gradient: 'linear-gradient(120deg,#1e3a8a 0%,#4f46e5 60%,#06b6d4 100%)', image: art('hoodie', '#ffffff', false), label: 'Shop Men' },
    { id: 3, eyebrow: 'Kids Corner', title: 'Playtime Picks – 35% OFF', discountText: 'Boys & Girls wear that’s tough and cute', linkTo: '#/category/boys',
      gradient: 'linear-gradient(120deg,#047857 0%,#14b8a6 55%,#facc15 100%)', image: art('tshirt', '#ffffff', false), label: 'Shop Kids' }
  ];

  /* ---------- products ---------- */
  const TYPE_DESC = {
    tshirt: 'Soft breathable fabric with a comfortable regular fit – perfect for everyday wear.',
    shirt:  'Smart button-up styling in a easy-care fabric that goes from class to casual.',
    hoodie: 'Warm brushed lining, a roomy hood and a kangaroo pocket for cosy layering.',
    pants:  'Comfort-stretch fabric with a clean finish and reliable all-day fit.',
    dress:  'Flattering silhouette in a lightweight fabric that moves with you.',
    skirt:  'Flowy and fun with a comfortable waistband and easy styling options.',
    shoes:  'Cushioned insole and a durable grip sole built for long hours on your feet.'
  };

  const SIZES = {
    adult: ['S', 'M', 'L', 'XL'],
    kids:  ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    shoeMen: ['7', '8', '9', '10'],
    shoeWomen: ['4', '5', '6', '7'],
    shoeKids: ['10C', '11C', '12C', '13C']
  };
  function sizesFor(cat, type) {
    if (type === 'shoes') return cat === 'men' ? SIZES.shoeMen : cat === 'women' ? SIZES.shoeWomen : SIZES.shoeKids;
    return (cat === 'boys' || cat === 'girls') ? SIZES.kids : SIZES.adult;
  }

  // [name, category, type, colour, price(₹), discount%, bestseller]
  const RAW = [
    ['Classic Cotton Crew T-Shirt', 'men', 'tshirt', '#3b82f6', 799, 20, 1],
    ['Slim Fit Denim Jeans', 'men', 'pants', '#1e3a8a', 2199, 25, 1],
    ['Urban Pullover Hoodie', 'men', 'hoodie', '#4b5563', 1999, 30, 0],
    ['Everyday Running Sneakers', 'men', 'shoes', '#ef4444', 2999, 15, 1],
    ['Oxford Casual Shirt', 'men', 'shirt', '#0ea5e9', 1499, 20, 0],
    ['Chino Trousers', 'men', 'pants', '#b45309', 1799, 10, 0],
    ['Graphic Print T-Shirt', 'men', 'tshirt', '#10b981', 699, 0, 0],
    ['Sports Track Pants', 'men', 'pants', '#111827', 1299, 35, 1],

    ['Floral Summer Dress', 'women', 'dress', '#ec4899', 2499, 40, 1],
    ['High-Waist Skinny Jeans', 'women', 'pants', '#1d4ed8', 1999, 20, 0],
    ['Cozy Knit Hoodie', 'women', 'hoodie', '#a855f7', 2299, 25, 1],
    ['Pleated Midi Skirt', 'women', 'skirt', '#f59e0b', 1599, 30, 0],
    ['Casual Cotton Top', 'women', 'tshirt', '#14b8a6', 899, 15, 0],
    ['Block Heel Sandals', 'women', 'shoes', '#be123c', 2199, 20, 0],
    ['Evening Wrap Dress', 'women', 'dress', '#7c3aed', 3499, 35, 1],
    ['Relaxed Fit Linen Shirt', 'women', 'shirt', '#f97316', 1499, 0, 0],

    ['Dino Print T-Shirt', 'boys', 'tshirt', '#22c55e', 599, 20, 1],
    ['Stretch Denim Jeans', 'boys', 'pants', '#2563eb', 1299, 25, 0],
    ['Playtime Zip Hoodie', 'boys', 'hoodie', '#0ea5e9', 1399, 30, 0],
    ['Light-Up Sneakers', 'boys', 'shoes', '#f43f5e', 1799, 20, 1],
    ['Striped Polo Shirt', 'boys', 'shirt', '#6366f1', 799, 10, 0],
    ['Comfy Jogger Pants', 'boys', 'pants', '#475569', 999, 15, 0],
    ['Superhero Tee', 'boys', 'tshirt', '#dc2626', 649, 0, 0],
    ['Winter Fleece Hoodie', 'boys', 'hoodie', '#65a30d', 1599, 40, 1],

    ['Twirl Party Dress', 'girls', 'dress', '#f472b6', 1899, 35, 1],
    ['Tulle Tutu Skirt', 'girls', 'skirt', '#fb7185', 999, 20, 0],
    ['Rainbow Print Tee', 'girls', 'tshirt', '#eab308', 599, 15, 0],
    ['Cute Bunny Hoodie', 'girls', 'hoodie', '#c084fc', 1499, 25, 1],
    ['Glitter Ballet Flats', 'girls', 'shoes', '#d946ef', 1299, 30, 0],
    ['Denim Pinafore Dress', 'girls', 'dress', '#3b82f6', 1699, 20, 0],
    ['Stretch Leggings Set', 'girls', 'pants', '#8b5cf6', 899, 10, 1],
    ['Floral Blouse', 'girls', 'shirt', '#fb923c', 799, 0, 0]
  ];

  const PRODUCTS = RAW.map(function (r, i) {
    return {
      id: i + 1,
      name: r[0],
      categoryId: r[1],
      type: r[2],
      image: art(r[2], r[3]),
      price: r[4],
      discountPercent: r[5],
      discount: r[5],
      bestseller: !!r[6],
      description: r[0] + ' – ' + TYPE_DESC[r[2]],
      sizes: sizesFor(r[1], r[2])
    };
  });

  window.SHOP_DATA = { CATEGORIES: CATEGORIES, BANNERS: BANNERS, PRODUCTS: PRODUCTS };
})();
