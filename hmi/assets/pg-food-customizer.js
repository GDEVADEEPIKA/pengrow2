/* =========================================================================
   PENGROW — Universal Food Item Customisation Component
   Pinterest-inspired detail & customization page for EVERY menu item across
   ALL 6 templates (template1..template6).
   Zero external dependencies — uses the host HMI bundle's React + jsx runtime.
   ========================================================================= */
(function () {
  "use strict";

  var IMAGE_SLUG_MAP = {
    "biryani": "biryani",
    "starters": "starters",
    "chinese": "chinese",
    "main course": "main-course",
    "soups": "soups",
    "salads": "salads",
    "tandoori": "tandoori",
    "kebabs": "kebabs",
    "fast food": "fast-food",
    "pizza": "pizza",
    "pasta": "pasta",
    "burgers": "burgers",
    "sandwiches": "sandwiches",
    "sandwich": "sandwiches",
    "rolls & wraps": "rolls-wraps",
    "snacks": "snacks",
    "ice cream": "ice-cream",
    "desserts": "desserts",
    "cake": "desserts",
    "beverages": "beverages",
    "mocktails": "mocktails",
    "cocktails": "cocktails",
    "tea & coffee": "tea-coffee",
    "juices": "juices",
    "milkshakes": "milkshakes",
    "milkshake": "milkshakes",
    "lunch specials": "lunch-specials",
    "lunch special": "lunch-specials",
    "dinner specials": "dinner-specials",
    "dinner special": "dinner-specials",
    "kids menu": "kids-menu",
    "combos": "combos"
  };

  function getCategoryImage(categoryName) {
    var key = String(categoryName || "").trim().toLowerCase();
    var slug = IMAGE_SLUG_MAP[key];
    if (slug) return "./images/categories/" + slug + ".png";
    // Fuzzy fallback across known slugs
    var keys = Object.keys(IMAGE_SLUG_MAP);
    for (var i = 0; i < keys.length; i++) {
      if (key.indexOf(keys[i]) !== -1) {
        return "./images/categories/" + IMAGE_SLUG_MAP[keys[i]] + ".png";
      }
    }
    return "./images/categories/main-course.png";
  }

  /* Rich, dish-authentic metadata for ALL 27 categories (zero generic filler!) */
  var CATALOG = {
    "biryani": {
      subtitle: "Royal Slow-Cooked Rice",
      description: "Fragrant aged basmati rice layered with caramelized onions, saffron milk, fresh mint, and aromatic whole spices, sealed and slow-cooked in classic dum style so every grain bursts with deep royal flavour and pairs beautifully with cool raita and salan.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Family" }, { val: "6+", label: "Feast" }],
      defaultPrice: { Veg: "310", "Non-Veg": "390" },
      flavours: {
        Veg: [
          { name: "Hyderabadi Veg Dum", price: "310" },
          { name: "Saffron Paneer Dum", price: "350" },
          { name: "Subz Lucknowi", price: "330" },
          { name: "Mushroom Masala", price: "340" }
        ],
        "Non-Veg": [
          { name: "Hyderabadi Chicken Dum", price: "390" },
          { name: "Lucknowi Awadhi Chicken", price: "410" },
          { name: "Royal Mutton Dum", price: "490" },
          { name: "Malabar Prawn", price: "520" }
        ]
      }
    },
    "starters": {
      subtitle: "Signature Appetizers",
      description: "Crisp, vibrant small plates crafted to awaken the palate — marinated in freshly ground spices, seared to smoky perfection, and finished with bright herbs, house chutneys, and a hint of citrus for an irresistible beginning to your meal.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Share" }, { val: "4", label: "Table" }],
      defaultPrice: { Veg: "280", "Non-Veg": "320" },
      flavours: {
        Veg: [
          { name: "Paneer Tikka", price: "280" },
          { name: "Crispy Corn", price: "190" },
          { name: "Hara Bhara Kebab", price: "230" },
          { name: "Chilli Mushroom", price: "260" }
        ],
        "Non-Veg": [
          { name: "Chicken Tikka", price: "320" },
          { name: "Chilli Chicken Dry", price: "340" },
          { name: "Pepper Garlic Prawns", price: "420" },
          { name: "Crispy Chicken Wings", price: "310" }
        ]
      }
    },
    "chinese": {
      subtitle: "Wok-Tossed Indo-Chinese",
      description: "Fiery high-flame wok dishes tossed with crisp garden vegetables, toasted garlic, scallions, and bold house sauces — balancing smoky char, savory umami, and lively spice for a comforting Asian-inspired feast.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Family" }],
      defaultPrice: { Veg: "240", "Non-Veg": "290" },
      flavours: {
        Veg: [
          { name: "Veg Manchurian", price: "240" },
          { name: "Hakka Noodles", price: "220" },
          { name: "Chilli Paneer", price: "270" },
          { name: "Schezwan Fried Rice", price: "250" }
        ],
        "Non-Veg": [
          { name: "Chicken Fried Rice", price: "290" },
          { name: "Schezwan Chicken Noodles", price: "310" },
          { name: "Kung Pao Chicken", price: "340" },
          { name: "Sweet Chilli Prawns", price: "430" }
        ]
      }
    },
    "main course": {
      subtitle: "Chef's Hearty Curries",
      description: "Velvety slow-simmered gravies finished with charred tomatoes, roasted cashews, cultured butter, and hand-toasted masalas. Rich, comforting, and designed to be savored alongside warm tandoori breads or fragrant jeera rice.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Family" }, { val: "6+", label: "Feast" }],
      defaultPrice: { Veg: "330", "Non-Veg": "410" },
      flavours: {
        Veg: [
          { name: "Paneer Butter Masala", price: "330" },
          { name: "Dal Makhani", price: "290" },
          { name: "Kadai Paneer", price: "320" },
          { name: "Malai Kofta", price: "340" }
        ],
        "Non-Veg": [
          { name: "Butter Chicken", price: "410" },
          { name: "Chicken Tikka Masala", price: "400" },
          { name: "Mutton Rogan Josh", price: "480" },
          { name: "Coastal Fish Curry", price: "430" }
        ]
      }
    },
    "soups": {
      subtitle: "Warm Comfort Bowls",
      description: "Slow-brewed aromatic broths crafted from vine-ripened produce, fresh herbs, toasted aromatics, and warming cracked pepper — served steaming hot to soothe and delight from the very first spoonful.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Duo" }, { val: "4", label: "Table" }],
      defaultPrice: { Veg: "160", "Non-Veg": "190" },
      flavours: {
        Veg: [
          { name: "Tomato Basil", price: "160" },
          { name: "Sweet Corn Veg", price: "170" },
          { name: "Veg Manchow", price: "180" },
          { name: "Cream of Mushroom", price: "190" }
        ],
        "Non-Veg": [
          { name: "Chicken Hot & Sour", price: "190" },
          { name: "Chicken Lung Fung", price: "210" },
          { name: "Clear Chicken Herb", price: "180" },
          { name: "Seafood Tom Yum", price: "240" }
        ]
      }
    },
    "salads": {
      subtitle: "Crisp Garden Bowls",
      description: "Farm-fresh crunchy greens, jewel-toned vegetables, roasted seeds, and artisanal dressings tossed to order. Bright, refreshing, and thoughtfully balanced for a light, wholesome, and vibrant dining choice.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Share" }, { val: "4", label: "Table" }],
      defaultPrice: { Veg: "220", "Non-Veg": "290" },
      flavours: {
        Veg: [
          { name: "Greek Feta & Olive", price: "220" },
          { name: "Classic Caesar Veg", price: "230" },
          { name: "Quinoa Avocado", price: "260" },
          { name: "Roasted Beet & Walnut", price: "240" }
        ],
        "Non-Veg": [
          { name: "Grilled Chicken Caesar", price: "290" },
          { name: "Tandoori Chicken Salad", price: "310" },
          { name: "Prawn Citrus Bowl", price: "360" },
          { name: "Smoked Chicken Cobb", price: "320" }
        ]
      }
    },
    "tandoori": {
      subtitle: "Clay-Oven Smoky Classics",
      description: "Marinated overnight in hung yogurt, saffron, Kashmiri chilli, and warming garam masala, then roasted over glowing charcoal inside a traditional clay tandoor for tender, smoky, charred perfection.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Platter" }],
      defaultPrice: { Veg: "310", "Non-Veg": "390" },
      flavours: {
        Veg: [
          { name: "Malai Paneer Tikka", price: "310" },
          { name: "Stuffed Tandoori Mushroom", price: "290" },
          { name: "Achari Soya Chaap", price: "270" },
          { name: "Veg Tandoori Platter", price: "450" }
        ],
        "Non-Veg": [
          { name: "Classic Tandoori Chicken", price: "390" },
          { name: "Malai Murgh Tikka", price: "380" },
          { name: "Amritsari Fish Tikka", price: "420" },
          { name: "Non-Veg Royal Platter", price: "620" }
        ]
      }
    },
    "kebabs": {
      subtitle: "Char-Grilled Skewers",
      description: "Succulent hand-minced and spiced skewers kissed by open flames, brushed lightly with herb butter, and served sizzling with crisp pickled onions, charred lemon, and cooling mint-coriander chutney.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Share" }],
      defaultPrice: { Veg: "270", "Non-Veg": "360" },
      flavours: {
        Veg: [
          { name: "Veg Galouti Kebab", price: "270" },
          { name: "Subz Seekh Kebab", price: "250" },
          { name: "Dahi Ke Sholay", price: "260" },
          { name: "Paneer Reshmi Seekh", price: "290" }
        ],
        "Non-Veg": [
          { name: "Chicken Seekh Kebab", price: "360" },
          { name: "Mutton Galouti", price: "440" },
          { name: "Reshmi Malai Kebab", price: "380" },
          { name: "Kakori Lamb Seekh", price: "460" }
        ]
      }
    },
    "fast food": {
      subtitle: "Crowd-Pleasing Bites",
      description: "Golden, crave-worthy comfort classics tossed in bold signature seasonings and paired with silky dips — hot off the grill and made for effortless snacking, sharing, and celebratory moments.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Share" }, { val: "4", label: "Party" }],
      defaultPrice: { Veg: "190", "Non-Veg": "250" },
      flavours: {
        Veg: [
          { name: "Loaded Cheese Fries", price: "190" },
          { name: "Masala Nachos", price: "210" },
          { name: "Crispy Veg Tacos", price: "220" },
          { name: "Garlic Bread Supreme", price: "180" }
        ],
        "Non-Veg": [
          { name: "Chicken Loaded Fries", price: "250" },
          { name: "Crispy Chicken Tenders", price: "270" },
          { name: "BBQ Chicken Nachos", price: "280" },
          { name: "Spicy Chicken Tacos", price: "260" }
        ]
      }
    },
    "pizza": {
      subtitle: "Artisan Oven-Baked Pizza",
      description: "Hand-stretched fermented dough baked crisp in a blazing stone oven, layered with slow-simmered San Marzano tomato sauce, bubbling mozzarella, fresh basil leaves, and gourmet signature toppings.",
      supportsDiet: true,
      servings: [{ val: "1-2", label: "Regular" }, { val: "2-3", label: "Medium" }, { val: "4+", label: "Large" }],
      defaultPrice: { Veg: "350", "Non-Veg": "420" },
      flavours: {
        Veg: [
          { name: "Classic Margherita", price: "320" },
          { name: "Farmhouse Garden", price: "350" },
          { name: "Peri-Peri Paneer", price: "380" },
          { name: "Truffle Mushroom", price: "410" }
        ],
        "Non-Veg": [
          { name: "Pepperoni Classic", price: "440" },
          { name: "BBQ Smoked Chicken", price: "420" },
          { name: "Tandoori Chicken Tikka", price: "430" },
          { name: "Supreme Meat Feast", price: "490" }
        ]
      }
    },
    "pasta": {
      subtitle: "Al Dente Italian Classics",
      description: "Silky, freshly tossed pasta simmered in rich house-made sauces — from bright roasted garlic arrabbiata to velvety parmesan alfredo and fragrant basil pesto — finished with extra-virgin olive oil and aged cheese.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Share" }],
      defaultPrice: { Veg: "290", "Non-Veg": "360" },
      flavours: {
        Veg: [
          { name: "Penne Arrabbiata", price: "280" },
          { name: "Creamy Alfredo Veg", price: "290" },
          { name: "Basil Pesto Fusilli", price: "320" },
          { name: "Pink Rose Pasta", price: "310" }
        ],
        "Non-Veg": [
          { name: "Chicken Alfredo", price: "360" },
          { name: "Spicy Chicken Arrabbiata", price: "350" },
          { name: "Prawn Garlic Scampi", price: "450" },
          { name: "Classic Chicken Carbonara", price: "380" }
        ]
      }
    },
    "burgers": {
      subtitle: "Gourmet Stacked Burger",
      description: "A handcrafted juicy patty layered inside a warm toasted sesame brioche bun with crisp shredded lettuce, vine-ripened tomato, melted golden cheddar, and our silky signature house sauce for an unforgettable bite.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Duo" }, { val: "4", label: "Box" }],
      defaultPrice: { Veg: "220", "Non-Veg": "250" },
      flavours: {
        Veg: [
          { name: "Classic Crispy Veg", price: "190" },
          { name: "Cheddar Melt Supreme", price: "220" },
          { name: "Mushroom Swiss", price: "260" },
          { name: "Smoky Paneer Burger", price: "250" }
        ],
        "Non-Veg": [
          { name: "Double Smash Cheeseburger", price: "250" },
          { name: "Grilled Herb Chicken", price: "260" },
          { name: "Spicy Crispy Chicken", price: "270" },
          { name: "Smoked BBQ Bacon Stack", price: "320" }
        ]
      }
    },
    "sandwiches": {
      subtitle: "Toasted Artisan Layers",
      description: "Thick-cut sourdough and golden toasted multigrain bread generously stacked with garden greens, caramelized fillings, creamy spreads, and warm melted cheese — crisp outside, lush inside.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Duo" }, { val: "4", label: "Platter" }],
      defaultPrice: { Veg: "190", "Non-Veg": "240" },
      flavours: {
        Veg: [
          { name: "Grilled Veg Club", price: "190" },
          { name: "Paneer Tikka Melt", price: "220" },
          { name: "Avocado Pesto Toast", price: "240" },
          { name: "Spinach Corn Cheese", price: "200" }
        ],
        "Non-Veg": [
          { name: "Classic Chicken Club", price: "240" },
          { name: "Smoked Chicken Melt", price: "260" },
          { name: "Egg & Cheese Brioche", price: "210" },
          { name: "Herb Tuna Crunch", price: "280" }
        ]
      }
    },
    "rolls & wraps": {
      subtitle: "Hand-Rolled Street Gourmet",
      description: "Flaky, griddled paratha and soft warm flatbreads wrapped snugly around smoky spiced fillings, pickled red onions, crisp peppers, and zesty mint chutney — bold flavour made effortless.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Duo" }, { val: "4", label: "Combo" }],
      defaultPrice: { Veg: "180", "Non-Veg": "230" },
      flavours: {
        Veg: [
          { name: "Paneer Kathi Roll", price: "190" },
          { name: "Falafel Hummus Wrap", price: "200" },
          { name: "Veg Schezwan Roll", price: "180" },
          { name: "Achari Mushroom Wrap", price: "195" }
        ],
        "Non-Veg": [
          { name: "Chicken Tikka Kathi", price: "230" },
          { name: "Double Egg Chicken Roll", price: "250" },
          { name: "Mutton Seekh Wrap", price: "290" },
          { name: "Peri-Peri Chicken Wrap", price: "240" }
        ]
      }
    },
    "snacks": {
      subtitle: "Light Bites & Tea-Time",
      description: "Crisp, golden savories crafted fresh in small batches — airy, well-spiced, and paired with bright tamarind, garlic, and mint dips for relaxed conversations any time of day.",
      supportsDiet: true,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Share" }, { val: "4", label: "Tray" }],
      defaultPrice: { Veg: "150", "Non-Veg": "220" },
      flavours: {
        Veg: [
          { name: "Samosa Chaat", price: "150" },
          { name: "Cheese Jalapeño Poppers", price: "180" },
          { name: "Masala Peanut Crunch", price: "120" },
          { name: "Crispy Spring Rolls", price: "170" }
        ],
        "Non-Veg": [
          { name: "Chicken Popcorn", price: "220" },
          { name: "Golden Fish Fingers", price: "270" },
          { name: "Keema Samosa Duo", price: "230" },
          { name: "Pepper Chicken Bites", price: "240" }
        ]
      }
    },
    "desserts": {
      subtitle: "Artisan Sweet Finale",
      description: "Decadent, handcrafted patisserie and timeless Indian sweets prepared fresh daily — balanced sweetness, velvety textures, and glossy finishes created to end every meal on a glamorous high note.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Single" }, { val: "2", label: "Duo" }, { val: "4", label: "Celebration" }],
      defaultPrice: { General: "180" },
      flavours: {
        General: [
          { name: "Rich Chocolate Cake", price: "210" },
          { name: "Gulab Jamun", price: "120" },
          { name: "Warm Chocolate Brownie", price: "180" },
          { name: "Classic Tiramisu", price: "260" },
          { name: "Saffron Rasmalai", price: "160" }
        ]
      }
    },
    "ice cream": {
      subtitle: "Creamy Artisan Scoops",
      description: "Slow-churned small-batch gelato and velvet-smooth ice cream crafted with pure dairy cream, roasted nuts, seasonal fruits, and single-origin cocoa for an irresistibly cool indulgence.",
      supportsDiet: false,
      servings: [{ val: "1", label: "1 Scoop" }, { val: "2", label: "2 Scoops" }, { val: "4", label: "Tub" }],
      defaultPrice: { General: "140" },
      flavours: {
        General: [
          { name: "Belgian Dark Chocolate", price: "160" },
          { name: "Madagascar Vanilla", price: "140" },
          { name: "Alphonso Mango", price: "160" },
          { name: "Salted Caramel Swirl", price: "170" },
          { name: "Tender Coconut", price: "150" }
        ]
      }
    },
    "beverages": {
      subtitle: "Chilled & Classic Drinks",
      description: "Refreshing house beverages poured chilled or piping hot — bright citrus fizz, aromatic spiced brews, and crisp sparkling coolers crafted to accompany every dish beautifully.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Glass" }, { val: "2", label: "Pair" }, { val: "4", label: "Pitcher" }],
      defaultPrice: { General: "100" },
      flavours: {
        General: [
          { name: "Masala Chai", price: "80" },
          { name: "Fresh Lime Soda", price: "100" },
          { name: "Mint Buttermilk", price: "90" },
          { name: "Sparkling Peach Iced Tea", price: "130" }
        ]
      }
    },
    "mocktails": {
      subtitle: "Zero-Proof Craft Coolers",
      description: "Bright, jewel-toned botanical coolers muddled with fresh mint, pressed citrus, tropical fruit syrups, and sparkling soda over crystal-clear crushed ice for an uplifting sip.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Glass" }, { val: "2", label: "Duo" }, { val: "4", label: "Carafe" }],
      defaultPrice: { General: "170" },
      flavours: {
        General: [
          { name: "Virgin Mojito", price: "170" },
          { name: "Blue Lagoon", price: "180" },
          { name: "Passionfruit Fizz", price: "190" },
          { name: "Watermelon Basil Cooler", price: "185" }
        ]
      }
    },
    "cocktails": {
      subtitle: "Signature Bar Creations",
      description: "Expertly balanced craft cocktails shaken and stirred with premium spirits, house-infused botanicals, bright citrus, and aromatic garnishes for an elevated evening experience.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Glass" }, { val: "2", label: "Round" }, { val: "4", label: "Table" }],
      defaultPrice: { General: "360" },
      flavours: {
        General: [
          { name: "Classic Mojito", price: "360" },
          { name: "Espresso Martini", price: "420" },
          { name: "Smoked Old Fashioned", price: "450" },
          { name: "Lychee Rose Martini", price: "390" }
        ]
      }
    },
    "tea & coffee": {
      subtitle: "Artisan Brews & Infusions",
      description: "Small-batch espresso roasts and fragrant single-estate loose-leaf teas brewed to precise temperature — silky microfoam, warming cardamom spice, or chilled slow-steeped smoothness.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Cup" }, { val: "2", label: "Pair" }, { val: "4", label: "Pot" }],
      defaultPrice: { General: "120" },
      flavours: {
        General: [
          { name: "Classic Cappuccino", price: "150" },
          { name: "Cardamom Masala Chai", price: "90" },
          { name: "Iced Caramel Latte", price: "180" },
          { name: "Matcha Oat Latte", price: "210" }
        ]
      }
    },
    "juices": {
      subtitle: "Cold-Pressed Freshness",
      description: "100% pure cold-pressed seasonal fruits and vibrant botanicals bottled with zero added sugar — bursting with natural sweetness, crisp aroma, and revitalizing goodness.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Glass" }, { val: "2", label: "Duo" }, { val: "4", label: "Carafe" }],
      defaultPrice: { General: "140" },
      flavours: {
        General: [
          { name: "Fresh Valencia Orange", price: "140" },
          { name: "Watermelon Mint", price: "130" },
          { name: "Alphonso Mango Pure", price: "170" },
          { name: "Cold-Pressed Green Detox", price: "160" }
        ]
      }
    },
    "milkshakes": {
      subtitle: "Thick & Velvety Shakes",
      description: "Decadent creamery shakes blended thick with real gelato, rich cocoa, sun-ripened berries, or crushed cookies — topped with a cloud of whipped cream and indulgent drizzle.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Glass" }, { val: "2", label: "Duo" }],
      defaultPrice: { General: "190" },
      flavours: {
        General: [
          { name: "Belgian Chocolate Fudge", price: "210" },
          { name: "Strawberry Cream", price: "190" },
          { name: "Oreo Cookie Crunch", price: "200" },
          { name: "Salted Caramel Shake", price: "210" }
        ]
      }
    },
    "lunch specials": {
      subtitle: "Curated Midday Plates",
      description: "Thoughtfully composed midday meals pairing balanced mains, warm sides, crisp salad, and a sweet bite — freshly prepared for effortless satisfaction without slowing down your afternoon.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Team" }],
      defaultPrice: { General: "320" },
      flavours: {
        General: [
          { name: "Royal Executive Thali", price: "340" },
          { name: "Express Rice Bowl", price: "280" },
          { name: "Chef's Signature Bento", price: "360" },
          { name: "Classic Lunch Duo", price: "320" }
        ]
      }
    },
    "dinner specials": {
      subtitle: "Chef's Evening Selection",
      description: "Elevated multi-course evening favorites crafted to celebrate the table — slow-roasted centerpieces, aromatic accompaniments, and signature sauces presented with refined flair.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Couple" }, { val: "4", label: "Family" }, { val: "6+", label: "Feast" }],
      defaultPrice: { General: "490" },
      flavours: {
        General: [
          { name: "Grand Royal Feast", price: "540" },
          { name: "Chef's Tasting Course", price: "620" },
          { name: "Candlelight Duo Spread", price: "790" },
          { name: "Signature Evening Platter", price: "490" }
        ]
      }
    },
    "kids menu": {
      subtitle: "Playful Mild Favorites",
      description: "Wholesome, lightly seasoned favorites crafted especially for young diners — tender textures, cheerful presentation, and familiar comforting flavours made with quality ingredients.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Junior" }, { val: "2", label: "Share" }],
      defaultPrice: { General: "190" },
      flavours: {
        General: [
          { name: "Creamy Mac & Cheese", price: "200" },
          { name: "Mini Margherita Pizza", price: "190" },
          { name: "Smiley Fries & Dip", price: "150" },
          { name: "Choco Chip Pancakes", price: "180" }
        ]
      }
    },
    "combos": {
      subtitle: "Value-Packed Feasts",
      description: "Smartly bundled favorites uniting a hearty main, crisp starter, chilled beverage, and sweet finish — curated to bring maximum variety and generous value to every table.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Couple" }, { val: "4", label: "Family" }, { val: "6+", label: "Party" }],
      defaultPrice: { General: "440" },
      flavours: {
        General: [
          { name: "Solo Delight Box", price: "320" },
          { name: "Couple Feast Combo", price: "580" },
          { name: "Family Celebration Box", price: "990" },
          { name: "Party Sharing Platter", price: "1390" }
        ]
      }
    }
  };

  function getCatalog(categoryName) {
    var key = String(categoryName || "").trim().toLowerCase();
    if (CATALOG[key]) return CATALOG[key];
    return {
      subtitle: "Signature Menu Selection",
      description: "Carefully prepared using fresh, handpicked ingredients and signature house seasonings. Customize your preferred variety, portion, and extras below to tailor this dish exactly the way you love it.",
      supportsDiet: false,
      servings: [{ val: "1", label: "Solo" }, { val: "2", label: "Duo" }, { val: "4", label: "Family" }],
      defaultPrice: { General: "250" },
      flavours: {
        General: [
          { name: "Classic " + categoryName, price: "250" },
          { name: "Chef's Special " + categoryName, price: "310" },
          { name: "Signature " + categoryName, price: "340" }
        ]
      }
    };
  }

  /* Compact crisp inline SVG icon helpers (zero external dependency) */
  function SvgIcon(l, d, size, strokeWidth) {
    return l.jsx("svg", {
      width: size || 18,
      height: size || 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: strokeWidth || 2.1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: Array.isArray(d)
        ? d.map(function (p, i) { return l.jsx("path", { d: p }, i); })
        : l.jsx("path", { d: d })
    });
  }

  function DotsIcon(l) {
    return l.jsxs("svg", {
      width: 19, height: 19, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true",
      children: [
        l.jsx("circle", { cx: 12, cy: 5, r: 2 }),
        l.jsx("circle", { cx: 12, cy: 12, r: 2 }),
        l.jsx("circle", { cx: 12, cy: 19, r: 2 })
      ]
    });
  }

  var HIGHLIGHTS = ["Chef's Special", "Best Seller", "Signature Dish", "Popular", "Spicy", "Healthy Choice", "Family Favourite"];
  var RECOMMENDATIONS = ["Recommended", "Highly Recommended", "Must Try"];
  var FOOD_TAGS = ["Vegetarian", "Vegan", "Jain", "Gluten Free", "Low Calorie", "High Protein"];

  function formatPrice(val) {
    var num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return "₹0.0";
    return "₹" + (Number.isInteger(num) ? num + ".0" : num.toFixed(1));
  }

  function truncateDesc(text, maxLen) {
    if (!text || text.length <= maxLen) return { text: text, truncated: false };
    var sliced = text.slice(0, maxLen).replace(/[\s.,;:]+$/, "").replace(/\s+\S*$/, "");
    return { text: sliced + "...", truncated: true };
  }

  /* Resolve active template ID reliably */
  function resolveTemplateId(propTemplateId, isDark) {
    if (propTemplateId && /^template[1-6]$/.test(propTemplateId)) return propTemplateId;
    try {
      var stored = localStorage.getItem("selectedRestaurantTemplate");
      if (stored && /^template[1-6]$/.test(stored)) return stored;
    } catch (_) {}
    return isDark ? "template3" : "template1";
  }

  function buildInitialDraft(categoryName, foodType, existingItem, meta) {
    var flavours = (meta.flavours[foodType] || meta.flavours.General || []);
    var firstFlavour = flavours[0] || { name: categoryName, price: (meta.defaultPrice[foodType] || meta.defaultPrice.General || "250") };
    var firstServes = (meta.servings[0] && meta.servings[0].val) || "1";

    if (existingItem) {
      return {
        id: existingItem.id,
        name: existingItem.name || firstFlavour.name,
        description: existingItem.description || meta.description,
        price: String(existingItem.price || firstFlavour.price),
        flavour: existingItem.flavour || (flavours.some(function (f) { return f.name === existingItem.name; }) ? existingItem.name : firstFlavour.name),
        serves: existingItem.serves || firstServes,
        quantity: Number(existingItem.quantity) > 0 ? Number(existingItem.quantity) : 1,
        highlights: Array.isArray(existingItem.highlights) ? existingItem.highlights.slice() : [],
        recommendation: existingItem.recommendation || "",
        foodTags: Array.isArray(existingItem.foodTags) ? existingItem.foodTags.slice() : [],
        image: existingItem.image || undefined,
        addOns: Array.isArray(existingItem.addOns) ? existingItem.addOns.slice() : [],
        isExisting: true
      };
    }

    return {
      id: null,
      name: firstFlavour.name,
      description: meta.description,
      price: String(firstFlavour.price),
      flavour: firstFlavour.name,
      serves: firstServes,
      quantity: 1,
      highlights: [],
      recommendation: "",
      foodTags: [],
      image: undefined,
      addOns: [],
      isExisting: false
    };
  }

  /* =========================================================================
     Main Component: PgFoodCustomizer
     Fully backward-compatible with kE props:
       categoryName, foodType, items, existingItems, onItemsChange,
       onClose, onConfirm, isDark, style
     Optional enhanced props:
       templateId, allCategoryItems, onSwitchDiet, onCategoryItemsUpdate
     ========================================================================= */
  function PgFoodCustomizer(props) {
    var rt = window.__PG_HMI_RUNTIME__;
    if (!rt || !rt.React || !rt.jsx) return null;
    var O = rt.React;
    var l = rt.jsx;

    var categoryName = props.categoryName || "Dish";
    var initialFoodType = props.foodType || "General";
    var meta = getCatalog(categoryName);
    var templateId = resolveTemplateId(props.templateId, props.isDark);
    var isDietSupported = meta.supportsDiet && (initialFoodType === "Veg" || initialFoodType === "Non-Veg" || !!props.allCategoryItems);
    var categoryImage = getCategoryImage(categoryName);

    var dietState = O.useState(
      isDietSupported ? (initialFoodType === "Non-Veg" ? "Non-Veg" : "Veg") : "General"
    );
    var activeDiet = dietState[0];
    var setActiveDiet = dietState[1];

    /* Resolve items array for the active diet */
    function getItemsForDiet(diet) {
      if (props.allCategoryItems) {
        return props.allCategoryItems[categoryName + "-" + diet] || [];
      }
      return diet === initialFoodType ? (props.items || []) : (props.items || []);
    }

    var activeItems = getItemsForDiet(activeDiet);
    var initialItem = activeItems.length > 0 ? activeItems[0] : null;

    var draftState = O.useState(function () {
      return buildInitialDraft(categoryName, activeDiet, initialItem, meta);
    });
    var draft = draftState[0];
    var setDraft = draftState[1];

    var tabState = O.useState("details"); /* "details" | "customize" */
    var activeTab = tabState[0];
    var setActiveTab = tabState[1];

    var expandState = O.useState(false);
    var descExpanded = expandState[0];
    var setDescExpanded = expandState[1];

    var menuState = O.useState(false);
    var menuOpen = menuState[0];
    var setMenuOpen = menuState[1];

    var addonDraftState = O.useState({ name: "", price: "" });
    var addonDraft = addonDraftState[0];
    var setAddonDraft = addonDraftState[1];

    var editAddonIdState = O.useState(null);
    var editAddonId = editAddonIdState[0];
    var setEditAddonId = editAddonIdState[1];

    var errState = O.useState("");
    var errorMsg = errState[0];
    var setErrorMsg = errState[1];

    var fileInputRef = O.useRef(null);

    /* Close popover on Escape */
    O.useEffect(function () {
      function onKey(e) {
        if (e.key === "Escape") {
          if (menuOpen) setMenuOpen(false);
          else if (props.onClose) props.onClose();
        }
      }
      window.addEventListener("keydown", onKey);
      return function () { window.removeEventListener("keydown", onKey); };
    }, [menuOpen]);

    /* Switch Veg / Non-Veg cleanly without losing previously saved items */
    function handleDietSwitch(nextDiet) {
      if (nextDiet === activeDiet) return;
      setActiveDiet(nextDiet);
      var dietItems = getItemsForDiet(nextDiet);
      setDraft(buildInitialDraft(categoryName, nextDiet, dietItems[0] || null, meta));
      setErrorMsg("");
      setDescExpanded(false);
    }

    /* Switch between saved items in this category */
    function handleSelectSaved(item) {
      setDraft(buildInitialDraft(categoryName, activeDiet, item, meta));
      setErrorMsg("");
      setActiveTab("details");
    }

    /* Start adding a brand-new item inside this same category */
    function handleStartNew() {
      var fresh = buildInitialDraft(categoryName, activeDiet, null, meta);
      setDraft(fresh);
      setErrorMsg("");
      setMenuOpen(false);
      setActiveTab("details");
    }

    /* Flavour selection updates flavour + dish name + base price (smartly) */
    function handleSelectFlavour(flav) {
      setDraft(function (prev) {
        var flavoursList = meta.flavours[activeDiet] || meta.flavours.General || [];
        var wasPresetName = !prev.name || flavoursList.some(function (f) { return f.name === prev.name; }) || prev.name === categoryName;
        return Object.assign({}, prev, {
          flavour: flav.name,
          name: wasPresetName ? flav.name : prev.name,
          price: flav.price ? String(flav.price) : prev.price
        });
      });
      setErrorMsg("");
    }

    /* Upload custom food image */
    function handleImageUpload(ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        if (typeof reader.result === "string") {
          setDraft(function (prev) { return Object.assign({}, prev, { image: reader.result }); });
          setErrorMsg("");
        }
      };
      reader.readAsDataURL(file);
    }

    /* Add-on CRUD */
    function handleSaveAddon() {
      var p = Number(addonDraft.price);
      if (!addonDraft.name.trim() || !addonDraft.price.trim() || !Number.isFinite(p) || p < 0) {
        setErrorMsg("Enter an add-on name and valid price.");
        return;
      }
      var nextAddon = {
        id: editAddonId || (categoryName.toLowerCase() + "-addon-" + Date.now()),
        name: addonDraft.name.trim(),
        price: addonDraft.price.trim()
      };
      setDraft(function (prev) {
        var list = editAddonId
          ? prev.addOns.map(function (a) { return a.id === editAddonId ? nextAddon : a; })
          : prev.addOns.concat([nextAddon]);
        return Object.assign({}, prev, { addOns: list });
      });
      setAddonDraft({ name: "", price: "" });
      setEditAddonId(null);
      setErrorMsg("");
    }

    function handleRemoveAddon(id) {
      setDraft(function (prev) {
        return Object.assign({}, prev, {
          addOns: prev.addOns.filter(function (a) { return a.id !== id; })
        });
      });
      if (editAddonId === id) {
        setAddonDraft({ name: "", price: "" });
        setEditAddonId(null);
      }
    }

    /* Delete a saved item from this category */
    function handleDeleteSaved(item) {
      if (!window.confirm("Remove " + item.name + " from " + categoryName + "?")) return;
      var nextList = activeItems.filter(function (x) { return x.id !== item.id; });
      if (props.onCategoryItemsUpdate) {
        props.onCategoryItemsUpdate(categoryName, activeDiet, nextList);
      } else if (props.onItemsChange) {
        props.onItemsChange(nextList);
      }
      if (draft.id === item.id) {
        setDraft(buildInitialDraft(categoryName, activeDiet, nextList[0] || null, meta));
      }
    }

    /* Confirm Item → Persist & return to Menu Page */
    function handleConfirmItem() {
      var trimmedName = String(draft.name || "").trim();
      var priceNum = Number(draft.price);
      if (!trimmedName) {
        setErrorMsg("Please enter a food item name.");
        setActiveTab("customize");
        return;
      }
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        setErrorMsg("Please enter a valid price greater than 0.");
        setActiveTab("customize");
        return;
      }

      var savedRecord = {
        id: draft.id || (categoryName.toLowerCase().replace(/\s+/g, "-") + "-" + activeDiet.toLowerCase() + "-" + Date.now()),
        name: trimmedName,
        description: String(draft.description || meta.description).trim(),
        price: String(draft.price).trim(),
        serves: String(draft.serves || "").trim(),
        quantity: draft.quantity || 1,
        flavour: draft.flavour || trimmedName,
        highlights: draft.highlights || [],
        recommendation: draft.recommendation || "",
        foodTags: draft.foodTags || [],
        image: draft.image || undefined,
        category: categoryName,
        foodType: activeDiet,
        addOns: draft.addOns || []
      };

      var currentList = getItemsForDiet(activeDiet);
      var exists = draft.id && currentList.some(function (x) { return x.id === draft.id; });
      var nextList = exists
        ? currentList.map(function (x) { return x.id === draft.id ? savedRecord : x; })
        : currentList.concat([savedRecord]);

      if (props.onCategoryItemsUpdate) {
        props.onCategoryItemsUpdate(categoryName, activeDiet, nextList, true);
      } else if (props.onItemsChange) {
        props.onItemsChange(nextList);
      }
      if (props.onConfirm) {
        props.onConfirm(activeDiet, nextList, savedRecord);
      }
    }

    /* Derived display values */
    var flavoursForDiet = meta.flavours[activeDiet] || meta.flavours.General || [];
    var unitPrice = Number(draft.price) || 0;
    var addOnTotal = (draft.addOns || []).reduce(function (sum, a) { return sum + (Number(a.price) || 0); }, 0);
    var lineTotal = (unitPrice + addOnTotal) * (draft.quantity || 1);
    var heroImgSrc = draft.image || categoryImage;
    var isCustomImg = !!draft.image;
    var descInfo = truncateDesc(draft.description || meta.description, 152);
    var displayTitle = draft.name || categoryName;

    var overlayStyle = undefined;
    if (props.style) {
      overlayStyle = {
        position: props.style.position || "absolute",
        inset: props.style.inset != null ? props.style.inset : 0,
        zIndex: props.style.zIndex || 40,
        borderRadius: props.style.borderRadius || 0
      };
    }

    return l.jsx("div", {
      className: "mic-panel pg-fc-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": categoryName + " customisation",
      style: overlayStyle,
      onClick: function (e) {
        if (menuOpen && !e.target.closest(".pg-fc-menu-popover") && !e.target.closest(".pg-fc-dots-btn")) {
          setMenuOpen(false);
        }
      },
      children: l.jsxs("div", {
        className: "pg-fc-sheet",
        "data-template": templateId,
        children: [
          /* Scrollable Body Shell (vertical on mobile, split 2-col on tablet/desktop) */
          l.jsxs("div", {
            className: "pg-fc-scroll-shell",
            children: [
              /* ---- Hero Arch Zone ---- */
              l.jsxs("div", {
                className: "pg-fc-hero",
                children: [
                  l.jsx("div", { className: "pg-fc-hero-arch", "aria-hidden": "true" }),

                  /* Floating Top Navigation Chrome (< Back & ⋮ Overflow) inside hero arch */
                  l.jsxs("div", {
                    className: "pg-fc-topbar",
                    children: [
                      l.jsx("button", {
                        type: "button",
                        className: "pg-fc-circle-btn",
                        "aria-label": "Back to menu",
                        onClick: props.onClose,
                        children: SvgIcon(l, "M15 18l-6-6 6-6", 20, 2.4)
                      }),
                      l.jsx("button", {
                        type: "button",
                        className: "pg-fc-dots-btn",
                        "aria-label": "More options",
                        onClick: function () { setMenuOpen(function (v) { return !v; }); },
                        children: DotsIcon(l)
                      })
                    ]
                  }),

                  /* Small overflow popover */
                  menuOpen && l.jsxs("div", {
                    className: "pg-fc-menu-popover",
                    role: "menu",
                    children: [
                      l.jsxs("button", {
                        type: "button",
                        className: "pg-fc-menu-item",
                        onClick: handleStartNew,
                        children: [SvgIcon(l, ["M12 5v14", "M5 12h14"], 15, 2.2), "Add another item"]
                      }),
                      l.jsxs("button", {
                        type: "button",
                        className: "pg-fc-menu-item",
                        onClick: function () {
                          setMenuOpen(false);
                          setActiveTab("customize");
                          setTimeout(function () { fileInputRef.current && fileInputRef.current.click(); }, 40);
                        },
                        children: [SvgIcon(l, ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"], 15, 2), draft.image ? "Change photo" : "Upload custom photo"]
                      }),
                      draft.image && l.jsxs("button", {
                        type: "button",
                        className: "pg-fc-menu-item is-danger",
                        onClick: function () {
                          setDraft(function (p) { return Object.assign({}, p, { image: undefined }); });
                          setMenuOpen(false);
                        },
                        children: [SvgIcon(l, ["M18 6L6 18", "M6 6l12 12"], 15, 2.2), "Use default photo"]
                      })
                    ]
                  }),

                  l.jsxs("div", {
                    className: "pg-fc-plate-wrap",
                    children: [
                      l.jsx("div", {
                        className: "pg-fc-plate",
                        children: l.jsx("img", {
                          src: heroImgSrc,
                          alt: displayTitle,
                          className: "pg-fc-plate-img" + (isCustomImg ? " is-custom" : ""),
                          draggable: false
                        })
                      }),
                      isDietSupported && l.jsxs("span", {
                        className: "pg-fc-hero-badge",
                        children: [
                          l.jsx("span", {
                            className: "pg-fc-diet-mark " + (activeDiet === "Veg" ? "is-veg" : "is-nonveg")
                          }),
                          activeDiet
                        ]
                      }),
                      l.jsx("div", { className: "pg-fc-plate-shadow", "aria-hidden": "true" })
                    ]
                  }),
                  l.jsxs("div", {
                    className: "pg-fc-hero-quick-dots",
                    children: [
                      l.jsx("span", { className: "pg-fc-hero-caption", children: categoryName }),
                      draft.serves && l.jsx("span", {
                        style: { fontSize: "13px", fontWeight: 700, color: "#ffffff" },
                        children: "Serves " + draft.serves + (draft.quantity > 1 ? "  ·  Qty " + draft.quantity : "")
                      })
                    ]
                  })
                ]
              }),

              /* ---- Right Content Column (on mobile: display: contents) ---- */
              l.jsxs("div", {
                className: "pg-fc-right-col",
                children: [
                  l.jsxs("div", {
                    className: "pg-fc-body",
                    children: [
                      /* Title & Price Header */
                      l.jsxs("div", {
                        className: "pg-fc-title-row",
                        children: [
                          l.jsxs("div", {
                            className: "pg-fc-title-left",
                            children: [
                              l.jsx("h2", { className: "pg-fc-title", children: displayTitle }),
                              l.jsxs("div", {
                                className: "pg-fc-subtitle-row",
                                children: [
                                  l.jsx("span", { className: "pg-fc-subtitle", children: categoryName + "  ·  " + meta.subtitle }),
                                  draft.isExisting && l.jsx("span", {
                                    style: {
                                      fontSize: "10.5px",
                                      fontWeight: 700,
                                      padding: "2px 8px",
                                      borderRadius: "9999px",
                                      background: "var(--fc-accent-soft)",
                                      color: "var(--fc-accent)"
                                    },
                                    children: "Saved"
                                  })
                                ]
                              })
                            ]
                          }),
                          l.jsxs("div", {
                            children: [
                              l.jsx("div", { className: "pg-fc-price", children: formatPrice(unitPrice + addOnTotal) }),
                              draft.quantity > 1 && l.jsx("span", {
                                className: "pg-fc-price-sub",
                                children: "Total " + formatPrice(lineTotal)
                              })
                            ]
                          })
                        ]
                      }),

                      /* Segmented Pill Toggle (exact Pinterest style: Details | Customize) */
                      l.jsxs("div", {
                        className: "pg-fc-tabs",
                        role: "tablist",
                        "aria-label": "Item details and customization",
                        children: [
                          l.jsx("button", {
                            type: "button",
                            role: "tab",
                            "aria-selected": activeTab === "details",
                            className: "pg-fc-tab",
                            "data-active": activeTab === "details" ? "true" : "false",
                            onClick: function () { setActiveTab("details"); },
                            children: "Details"
                          }),
                          l.jsx("button", {
                            type: "button",
                            role: "tab",
                            "aria-selected": activeTab === "customize",
                            className: "pg-fc-tab",
                            "data-active": activeTab === "customize" ? "true" : "false",
                            onClick: function () { setActiveTab("customize"); },
                            children: activeItems.length > 0 ? "Customize (" + activeItems.length + ")" : "Customize"
                          })
                        ]
                      }),

                      /* Switcher pills if multiple saved items already exist in this category */
                      activeItems.length > 0 && activeTab === "details" && l.jsxs("div", {
                        className: "pg-fc-saved-strip",
                        "aria-label": "Saved items in " + categoryName,
                        children: [
                          activeItems.map(function (it) {
                            return l.jsxs("button", {
                              key: it.id,
                              type: "button",
                              className: "pg-fc-saved-pill",
                              "data-selected": draft.id === it.id ? "true" : "false",
                              onClick: function () { handleSelectSaved(it); },
                              children: [
                                SvgIcon(l, "M20 6L9 17l-5-5", 12, 3),
                                it.name
                              ]
                            }, it.id);
                          }),
                          l.jsxs("button", {
                            type: "button",
                            className: "pg-fc-saved-pill",
                            "data-selected": !draft.id ? "true" : "false",
                            onClick: handleStartNew,
                            children: ["+ New"]
                          })
                        ]
                      }),

                      errorMsg && l.jsx("p", { className: "pg-fc-error", role: "alert", children: errorMsg }),

                      /* ============ TAB 1: DETAILS & PREFERENCES ============ */
                      activeTab === "details" && l.jsxs(l.Fragment, {
                        children: [
                          /* Expandable Description ("See more.") */
                          l.jsxs("p", {
                            className: "pg-fc-desc",
                            children: [
                              descExpanded || !descInfo.truncated ? (draft.description || meta.description) : descInfo.text,
                              descInfo.truncated && l.jsx("button", {
                                type: "button",
                                className: "pg-fc-see-more",
                                onClick: function () { setDescExpanded(function (v) { return !v; }); },
                                children: descExpanded ? "See less" : "See more."
                              })
                            ]
                          }),

                          /* Veg / Non-Veg Selection (ONLY where applicable!) */
                          isDietSupported && l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsxs("div", {
                                className: "pg-fc-section-head",
                                children: [
                                  l.jsx("h3", { className: "pg-fc-section-label", children: "Preference" }),
                                  l.jsx("span", { className: "pg-fc-section-hint", children: activeDiet })
                                ]
                              }),
                              l.jsxs("div", {
                                className: "pg-fc-diet-toggle",
                                children: [
                                  l.jsxs("button", {
                                    type: "button",
                                    className: "pg-fc-diet-choice",
                                    "data-diet": "Veg",
                                    "data-selected": activeDiet === "Veg" ? "true" : "false",
                                    onClick: function () { handleDietSwitch("Veg"); },
                                    children: [
                                      l.jsx("span", { className: "pg-fc-diet-mark is-veg" }),
                                      "Veg"
                                    ]
                                  }),
                                  l.jsxs("button", {
                                    type: "button",
                                    className: "pg-fc-diet-choice",
                                    "data-diet": "Non-Veg",
                                    "data-selected": activeDiet === "Non-Veg" ? "true" : "false",
                                    onClick: function () { handleDietSwitch("Non-Veg"); },
                                    children: [
                                      l.jsx("span", { className: "pg-fc-diet-mark is-nonveg" }),
                                      "Non-Veg"
                                    ]
                                  })
                                ]
                              })
                            ]
                          }),

                          /* Available Flavours / Varieties (Dish-specific!) */
                          flavoursForDiet.length > 0 && l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsxs("div", {
                                className: "pg-fc-section-head",
                                children: [
                                  l.jsx("h3", { className: "pg-fc-section-label", children: "Flavour & Variety" }),
                                  l.jsx("span", { className: "pg-fc-section-hint", children: "Tap to select" })
                                ]
                              }),
                              l.jsx("div", {
                                className: "pg-fc-pill-grid",
                                children: flavoursForDiet.map(function (fl) {
                                  var isSel = draft.flavour === fl.name || (!draft.flavour && draft.name === fl.name);
                                  return l.jsxs("button", {
                                    key: fl.name,
                                    type: "button",
                                    className: "pg-fc-pill",
                                    "data-selected": isSel ? "true" : "false",
                                    onClick: function () { handleSelectFlavour(fl); },
                                    children: [
                                      fl.name,
                                      l.jsx("span", { className: "pg-fc-pill-price", children: "₹" + fl.price })
                                    ]
                                  }, fl.name);
                                })
                              })
                            ]
                          }),

                          /* Number of People It Serves */
                          l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsxs("div", {
                                className: "pg-fc-section-head",
                                children: [
                                  l.jsx("h3", { className: "pg-fc-section-label", children: "Serves" }),
                                  l.jsx("span", { className: "pg-fc-section-hint", children: "People per order" })
                                ]
                              }),
                              l.jsx("div", {
                                className: "pg-fc-serves-row",
                                children: meta.servings.map(function (sv) {
                                  var isSel = draft.serves === sv.val;
                                  return l.jsxs("button", {
                                    key: sv.val,
                                    type: "button",
                                    className: "pg-fc-serves-card",
                                    "data-selected": isSel ? "true" : "false",
                                    onClick: function () {
                                      setDraft(function (prev) { return Object.assign({}, prev, { serves: sv.val }); });
                                    },
                                    children: [
                                      l.jsx("span", { className: "pg-fc-serves-num", children: sv.val }),
                                      l.jsx("span", { className: "pg-fc-serves-sub", children: sv.label })
                                    ]
                                  }, sv.val);
                                })
                              })
                            ]
                          }),

                          /* Quick highlights preview if selected */
                          (draft.highlights.length > 0 || draft.foodTags.length > 0 || draft.addOns.length > 0) && l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsx("h3", { className: "pg-fc-section-label", children: "Selected Extras" }),
                              l.jsx("div", {
                                className: "pg-fc-pill-grid",
                                children: [].concat(
                                  draft.highlights,
                                  draft.recommendation ? [draft.recommendation] : [],
                                  draft.foodTags,
                                  draft.addOns.map(function (a) { return a.name + " +₹" + a.price; })
                                ).map(function (tag) {
                                  return l.jsx("span", {
                                    className: "pg-fc-pill",
                                    style: { cursor: "default", background: "var(--fc-accent-soft)", color: "var(--fc-accent)", boxShadow: "none" },
                                    children: tag
                                  }, tag);
                                })
                              })
                            ]
                          })
                        ]
                      }),

                      /* ============ TAB 2: CUSTOMIZE / DETAILS / ADD-ONS / SAVED ============ */
                      activeTab === "customize" && l.jsxs(l.Fragment, {
                        children: [
                          l.jsxs("div", {
                            className: "pg-fc-form-card",
                            children: [
                              l.jsxs("label", {
                                className: "pg-fc-field",
                                children: [
                                  l.jsx("span", { className: "pg-fc-field-label", children: "Dish Name" }),
                                  l.jsx("input", {
                                    className: "pg-fc-input",
                                    value: draft.name,
                                    placeholder: "Enter custom dish name",
                                    onChange: function (e) {
                                      var v = e.target.value;
                                      setDraft(function (p) { return Object.assign({}, p, { name: v }); });
                                      setErrorMsg("");
                                    }
                                  })
                                ]
                              }),
                              l.jsxs("label", {
                                className: "pg-fc-field",
                                children: [
                                  l.jsx("span", { className: "pg-fc-field-label", children: "Price (₹)" }),
                                  l.jsx("input", {
                                    type: "number",
                                    min: "1",
                                    step: "1",
                                    className: "pg-fc-input",
                                    value: draft.price,
                                    placeholder: "e.g. 390",
                                    onChange: function (e) {
                                      var v = e.target.value;
                                      setDraft(function (p) { return Object.assign({}, p, { price: v }); });
                                      setErrorMsg("");
                                    }
                                  })
                                ]
                              }),
                              l.jsxs("label", {
                                className: "pg-fc-field",
                                children: [
                                  l.jsx("span", { className: "pg-fc-field-label", children: "Description" }),
                                  l.jsx("textarea", {
                                    className: "pg-fc-textarea",
                                    value: draft.description,
                                    placeholder: "Describe this dish...",
                                    onChange: function (e) {
                                      var v = e.target.value;
                                      setDraft(function (p) { return Object.assign({}, p, { description: v }); });
                                    }
                                  })
                                ]
                              }),
                              l.jsxs("div", {
                                className: "pg-fc-field",
                                children: [
                                  l.jsx("span", { className: "pg-fc-field-label", children: "Food Photo" }),
                                  l.jsx("input", {
                                    ref: fileInputRef,
                                    type: "file",
                                    accept: "image/*",
                                    style: { display: "none" },
                                    onChange: handleImageUpload
                                  }),
                                  l.jsxs("button", {
                                    type: "button",
                                    className: "pg-fc-upload-btn",
                                    onClick: function () { fileInputRef.current && fileInputRef.current.click(); },
                                    children: [
                                      SvgIcon(l, ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M17 8l-5-5-5 5", "M12 3v12"], 16, 2),
                                      draft.image ? "Replace uploaded photo" : "Upload custom photo"
                                    ]
                                  })
                                ]
                              })
                            ]
                          }),

                          /* Highlights */
                          l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsx("h3", { className: "pg-fc-section-label", children: "Item Highlights" }),
                              l.jsx("div", {
                                className: "pg-fc-pill-grid",
                                children: HIGHLIGHTS.map(function (h) {
                                  var on = draft.highlights.indexOf(h) !== -1;
                                  return l.jsx("button", {
                                    key: h,
                                    type: "button",
                                    className: "pg-fc-pill",
                                    "data-selected": on ? "true" : "false",
                                    onClick: function () {
                                      setDraft(function (p) {
                                        var next = on ? p.highlights.filter(function (x) { return x !== h; }) : p.highlights.concat([h]);
                                        return Object.assign({}, p, { highlights: next });
                                      });
                                    },
                                    children: h
                                  }, h);
                                })
                              })
                            ]
                          }),

                          /* Recommendation & Tags */
                          l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsx("h3", { className: "pg-fc-section-label", children: "Dietary & Tags" }),
                              l.jsx("div", {
                                className: "pg-fc-pill-grid",
                                children: RECOMMENDATIONS.concat(FOOD_TAGS).map(function (t) {
                                  var isRec = RECOMMENDATIONS.indexOf(t) !== -1;
                                  var on = isRec ? draft.recommendation === t : draft.foodTags.indexOf(t) !== -1;
                                  return l.jsx("button", {
                                    key: t,
                                    type: "button",
                                    className: "pg-fc-pill",
                                    "data-selected": on ? "true" : "false",
                                    onClick: function () {
                                      setDraft(function (p) {
                                        if (isRec) {
                                          return Object.assign({}, p, { recommendation: p.recommendation === t ? "" : t });
                                        }
                                        var next = on ? p.foodTags.filter(function (x) { return x !== t; }) : p.foodTags.concat([t]);
                                        return Object.assign({}, p, { foodTags: next });
                                      });
                                    },
                                    children: t
                                  }, t);
                                })
                              })
                            ]
                          }),

                          /* Add-ons / Extras */
                          l.jsxs("div", {
                            className: "pg-fc-form-card",
                            children: [
                              l.jsx("h3", { className: "pg-fc-section-label", children: "Add-ons & Extras" }),
                              draft.addOns.map(function (a) {
                                return l.jsxs("div", {
                                  key: a.id,
                                  className: "pg-fc-addon-row",
                                  children: [
                                    l.jsx("span", { style: { flex: 1, fontSize: "13px", fontWeight: 600 }, children: a.name }),
                                    l.jsx("span", { style: { fontSize: "12.5px", fontWeight: 700, color: "var(--fc-accent)" }, children: "+₹" + a.price }),
                                    l.jsx("button", {
                                      type: "button",
                                      className: "pg-fc-icon-action is-danger",
                                      "aria-label": "Delete " + a.name,
                                      onClick: function () { handleRemoveAddon(a.id); },
                                      children: SvgIcon(l, ["M18 6L6 18", "M6 6l12 12"], 14, 2.2)
                                    })
                                  ]
                                }, a.id);
                              }),
                              l.jsxs("div", {
                                className: "pg-fc-addon-inputs",
                                children: [
                                  l.jsx("input", {
                                    className: "pg-fc-input",
                                    placeholder: "Extra Raita",
                                    value: addonDraft.name,
                                    onChange: function (e) {
                                      var v = e.target.value;
                                      setAddonDraft(function (p) { return Object.assign({}, p, { name: v }); });
                                    }
                                  }),
                                  l.jsx("input", {
                                    type: "number",
                                    min: "0",
                                    className: "pg-fc-input",
                                    placeholder: "₹30",
                                    value: addonDraft.price,
                                    onChange: function (e) {
                                      var v = e.target.value;
                                      setAddonDraft(function (p) { return Object.assign({}, p, { price: v }); });
                                    }
                                  }),
                                  l.jsx("button", {
                                    type: "button",
                                    className: "pg-fc-mini-btn",
                                    onClick: handleSaveAddon,
                                    children: editAddonId ? "Save" : "+ Add"
                                  })
                                ]
                              })
                            ]
                          }),

                          /* Saved items management list */
                          activeItems.length > 0 && l.jsxs("div", {
                            className: "pg-fc-section",
                            children: [
                              l.jsx("h3", { className: "pg-fc-section-label", children: "Saved in " + categoryName }),
                              activeItems.map(function (it) {
                                return l.jsxs("div", {
                                  key: it.id,
                                  className: "pg-fc-saved-item-card",
                                  children: [
                                    l.jsx("img", {
                                      src: it.image || categoryImage,
                                      alt: "",
                                      className: "pg-fc-saved-thumb"
                                    }),
                                    l.jsxs("div", {
                                      style: { flex: 1, minWidth: 0 },
                                      children: [
                                        l.jsx("div", {
                                          style: { fontSize: "14px", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
                                          children: it.name
                                        }),
                                        l.jsx("div", {
                                          style: { fontSize: "12px", color: "var(--fc-muted)", marginTop: "2px" },
                                          children: "₹" + it.price + (it.quantity ? " · Qty " + it.quantity : "") + (it.serves ? " · Serves " + it.serves : "")
                                        })
                                      ]
                                    }),
                                    l.jsx("button", {
                                      type: "button",
                                      className: "pg-fc-icon-action",
                                      "aria-label": "Edit " + it.name,
                                      onClick: function () { handleSelectSaved(it); },
                                      children: SvgIcon(l, "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z", 14, 2)
                                    }),
                                    l.jsx("button", {
                                      type: "button",
                                      className: "pg-fc-icon-action is-danger",
                                      "aria-label": "Delete " + it.name,
                                      onClick: function () { handleDeleteSaved(it); },
                                      children: SvgIcon(l, ["M3 6h18", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"], 14, 2)
                                    })
                                  ]
                                }, it.id);
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  }),

                  /* ---- Pinned Bottom Bar: [ −  1  + ]  [ Confirm Item ] ---- */
                  l.jsxs("div", {
                    className: "pg-fc-bottom",
                    children: [
                      l.jsxs("div", {
                        className: "pg-fc-stepper",
                        "aria-label": "Quantity selector",
                        children: [
                          l.jsx("button", {
                            type: "button",
                            className: "pg-fc-step-btn",
                            "aria-label": "Decrease quantity",
                            disabled: draft.quantity <= 1,
                            onClick: function () {
                              setDraft(function (p) { return Object.assign({}, p, { quantity: Math.max(1, (p.quantity || 1) - 1) }); });
                            },
                            children: "−"
                          }),
                          l.jsx("span", { className: "pg-fc-step-val", "aria-live": "polite", children: draft.quantity || 1 }),
                          l.jsx("button", {
                            type: "button",
                            className: "pg-fc-step-btn",
                            "aria-label": "Increase quantity",
                            onClick: function () {
                              setDraft(function (p) { return Object.assign({}, p, { quantity: Math.min(99, (p.quantity || 1) + 1) }); });
                            },
                            children: "+"
                          })
                        ]
                      }),
                      l.jsxs("button", {
                        type: "button",
                        className: "pg-fc-cta",
                        onClick: handleConfirmItem,
                        children: [
                          draft.isExisting ? "Update Item" : "Confirm Item",
                          lineTotal > 0 && l.jsx("span", { className: "pg-fc-cta-total", children: "· " + formatPrice(lineTotal) })
                        ]
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    });
  }

  window.PgFoodCustomizer = PgFoodCustomizer;
  window.PgFoodCatalog = {
    getCategoryImage: getCategoryImage,
    getCatalog: getCatalog
  };
})();
