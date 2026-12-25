export type StoreCategory =
  | 'clothing'
  | 'grocery'
  | 'electronics'
  | 'restaurant'
  | 'tea_stall'
  | 'mall'
  | 'furniture'
  | 'accessories'
  | 'garage'
  | 'petrol'
  | 'hospital'
  | 'hotel';

export interface StoreProduct {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  description: string;
  badge?: string;
  healthRestore?: number;
  bagColor?: string;
  // Optional clothing trial linkage
  outfitPatch?: {
    outfitType?: 'tshirt' | 'shirt' | 'jacket' | 'hoodie' | 'kurta' | 'casual' | 'formal';
    topColor?: number;
    bottomType?: 'jeans' | 'trousers' | 'pajama';
    bottomColor?: number;
    shoeType?: 'sneakers' | 'formal' | 'boots' | 'jutti';
    sunglasses?: boolean;
    cap?: 'none' | 'baseball' | 'nehru';
  };
  unlockClothId?: string;
  unlockAccId?: string;
}

export interface StoreDef {
  id: string;
  category: StoreCategory;
  name: string;
  hindiName: string;
  district: 'palamu' | 'chatra';
  x: number;
  z: number;
  faceYaw: number;
  bagColor: string;
  wallColor: number;
  awningColor: number;
  accentColor: string;
  keeperName: string;
  greetingHindi: string;
  greetingEnglish: string;
  hasTrialRoom?: boolean;
  openOverlayInstead?: 'service' | 'carwash' | 'showroom';
  products: StoreProduct[];
}

export const STORE_CATALOG: StoreDef[] = [
  {
    id: 'clothing_store',
    category: 'clothing',
    name: 'Daltonganj Fashion House',
    hindiName: 'वस्त्र भंडार व ट्रायल रूम',
    district: 'palamu',
    x: -22,
    z: -56.5,
    faceYaw: Math.PI,
    bagColor: '#be123c',
    wallColor: 0xfff7ed,
    awningColor: 0x9f1239,
    accentColor: '#fb7185',
    keeperName: 'Ramesh Ji',
    greetingHindi: 'नमस्ते भैया! ट्रायल रूम खुला है — पहनकर देखिए, पसंद आए तभी लीजिए!',
    greetingEnglish: 'Welcome! The trial room is open — try outfits live on your character before buying.',
    hasTrialRoom: true,
    products: [
      {
        id: 'cl_jacket_black',
        name: 'Rider Leather Jacket',
        hindiName: 'राइडर लेदर जैकेट',
        price: 2499,
        description: 'Classic black touring jacket with sharp shoulders.',
        badge: 'TRIAL',
        unlockClothId: 'outfit_jacket',
        outfitPatch: { outfitType: 'jacket', topColor: 0x18181b },
      },
      {
        id: 'cl_kurta_saffron',
        name: 'Royal Festive Kurta',
        hindiName: 'रॉयल कुर्ता सेट',
        price: 1899,
        description: 'Traditional festive kurta paired with crisp pajama.',
        badge: 'TRIAL',
        unlockClothId: 'outfit_kurta',
        outfitPatch: { outfitType: 'kurta', topColor: 0xd97706, bottomType: 'pajama', bottomColor: 0xf1f5f9 },
      },
      {
        id: 'cl_hoodie_teal',
        name: 'DTO Vibes Hoodie',
        hindiName: 'स्टाइलिश हुडी',
        price: 1599,
        description: 'Heavy cotton street hoodie in emerald teal.',
        badge: 'TRIAL',
        unlockClothId: 'outfit_hoodie',
        outfitPatch: { outfitType: 'hoodie', topColor: 0x0f766e },
      },
      {
        id: 'cl_formal_navy',
        name: 'Executive Formal Shirt',
        hindiName: 'फॉर्मल शर्ट',
        price: 1299,
        description: 'Crisp navy shirt with tailored charcoal trousers.',
        badge: 'TRIAL',
        outfitPatch: { outfitType: 'formal', topColor: 0x1e3a8a, bottomType: 'trousers', bottomColor: 0x1f2937 },
      },
      {
        id: 'cl_sunglasses',
        name: 'Aviator Sunglasses',
        hindiName: 'एविएटर चश्मा',
        price: 799,
        description: 'UV-tinted highway shades.',
        badge: 'ACC',
        unlockAccId: 'acc_sunglasses',
        outfitPatch: { sunglasses: true },
      },
      {
        id: 'cl_cap_nehru',
        name: 'Traditional Cap',
        hindiName: 'पलामू टोपी',
        price: 450,
        description: 'Classic heritage cap.',
        badge: 'ACC',
        outfitPatch: { cap: 'nehru' },
      },
    ],
  },
  {
    id: 'grocery_store',
    category: 'grocery',
    name: 'Palamu Super Kirana',
    hindiName: 'किराना व सुपरमार्केट',
    district: 'palamu',
    x: -46,
    z: -13.5,
    faceYaw: 0,
    bagColor: '#15803d',
    wallColor: 0xfefce8,
    awningColor: 0x166534,
    accentColor: '#4ade80',
    keeperName: 'Mahesh Gupta',
    greetingHindi: 'आइए भाई साहब, ताज़ा सामान और राशन मिल जाएगा!',
    greetingEnglish: 'Fresh groceries, snacks, and household essentials ready to pack.',
    products: [
      { id: 'gr_rations', name: 'Monthly Ration Pack', hindiName: 'मासिक राशन पैक', price: 850, description: 'Rice, dal, wheat flour, and cooking oil.', healthRestore: 25 },
      { id: 'gr_snacks', name: 'Bhujiya & Namkeen Combo', hindiName: 'नमकीन कॉम्बो', price: 180, description: 'Crispy local snacks for highway drives.', healthRestore: 12 },
      { id: 'gr_fruits', name: 'Fresh Fruit Basket', hindiName: 'ताज़ा फल टोकरी', price: 320, description: 'Seasonal apples, bananas, and oranges.', healthRestore: 30 },
      { id: 'gr_drinks', name: 'Cold Drinks 6-Pack', hindiName: 'कोल्ड ड्रिंक पैक', price: 240, description: 'Chilled refreshment bottles.', healthRestore: 15 },
    ],
  },
  {
    id: 'electronics_store',
    category: 'electronics',
    name: 'Jharkhand Mobile & Tech',
    hindiName: 'इलेक्ट्रॉनिक्स व मोबाइल',
    district: 'palamu',
    x: 28,
    z: -17,
    faceYaw: 0,
    bagColor: '#0369a1',
    wallColor: 0xf1f5f9,
    awningColor: 0x0c4a6e,
    accentColor: '#38bdf8',
    keeperName: 'Vikash Verma',
    greetingHindi: 'लेटेस्ट स्मार्टफोन, पावर बैंक और ड्रोन एक्सेसरीज़ उपलब्ध हैं!',
    greetingEnglish: 'Latest smartphones, chargers, headphones, and camera gear.',
    products: [
      { id: 'el_powerbank', name: '20000mAh Power Bank', hindiName: 'पावर बैंक', price: 1499, description: 'Keeps phone and drone charged on Chatra trips.' },
      { id: 'el_earbuds', name: 'Wireless Earbuds Pro', hindiName: 'वायरलेस ईयरबड्स', price: 2199, description: 'Crisp audio for city rides.' },
      { id: 'el_dashcam', name: '4K Car Dashcam', hindiName: 'कार डैशकैम', price: 3800, description: 'Records highway trips cleanly.' },
      { id: 'el_drone_bat', name: 'Spare Drone Battery', hindiName: 'ड्रोन बैटरी', price: 2900, description: 'Extra airtime for aerial waterfall shoots.' },
    ],
  },
  {
    id: 'restaurant_store',
    category: 'restaurant',
    name: 'Palamu Zaika Restaurant',
    hindiName: 'झारखंड भोजनालय',
    district: 'palamu',
    x: -48,
    z: -56.5,
    faceYaw: Math.PI,
    bagColor: '#c2410c',
    wallColor: 0xfffbeb,
    awningColor: 0x9a3412,
    accentColor: '#fb923c',
    keeperName: 'Suresh Tiwari',
    greetingHindi: 'गरमा-गरम थाली, लिट्टी-चोखा और पनीर तैयार है!',
    greetingEnglish: 'Hot Jharkhand thali, litti-chokha, and fresh meals served daily.',
    products: [
      { id: 'rs_litti', name: 'Litti Chokha Special', hindiName: 'लिट्टी चोखा स्पेशल', price: 160, description: 'Roasted desi ghee litti with smoky chokha.', healthRestore: 45 },
      { id: 'rs_thali', name: 'Palamu Deluxe Thali', hindiName: 'पलामू डीलक्स थाली', price: 280, description: 'Full meal with paneer, dal, pulao & sweet.', healthRestore: 70 },
      { id: 'rs_biryani', name: 'Masala Biryani Bowl', hindiName: 'मसाला बिरयानी', price: 220, description: 'Aromatic spiced rice bowl.', healthRestore: 55 },
      { id: 'rs_lassi', name: 'Sweet Kulhad Lassi', hindiName: 'कुल्हड़ लस्सी', price: 70, description: 'Thick chilled curd drink.', healthRestore: 25 },
    ],
  },
  {
    id: 'tea_stall',
    category: 'tea_stall',
    name: 'Redma Kulhad Tea Stall',
    hindiName: 'गरमा-गरम चाय स्टॉल',
    district: 'palamu',
    x: 24,
    z: 14.5,
    faceYaw: Math.PI,
    bagColor: '#b45309',
    wallColor: 0xfef3c7,
    awningColor: 0x78350f,
    accentColor: '#f59e0b',
    keeperName: 'Babloo Chaiwala',
    greetingHindi: 'एकदम कड़क अदरक वाली कुल्हड़ चाय पिएंगे भैया?',
    greetingEnglish: 'Freshly brewed ginger masala tea in earthen kulhads!',
    products: [
      { id: 'tea_kulhad', name: 'Ginger Kulhad Chai', hindiName: 'अदरक कुल्हड़ चाय', price: 20, description: 'Restores energy on long drives.', healthRestore: 15 },
      { id: 'tea_samosa', name: 'Hot Samosa (2 pcs)', hindiName: 'गरमा-गरम समोसा', price: 30, description: 'Crispy potato samosas with chutney.', healthRestore: 20 },
      { id: 'tea_bread', name: 'Bread Pakoda', hindiName: 'ब्रेड पकोड़ा', price: 35, description: 'Classic roadside snack.', healthRestore: 22 },
      { id: 'tea_coffee', name: 'Highway Cold Coffee', hindiName: 'कोल्ड कॉफी', price: 65, description: 'Refreshing iced coffee.', healthRestore: 25 },
    ],
  },
  {
    id: 'shopping_mall',
    category: 'mall',
    name: 'Medininagar City Mall',
    hindiName: 'शॉपिंग मॉल',
    district: 'palamu',
    x: 42,
    z: -17,
    faceYaw: 0,
    bagColor: '#7e22ce',
    wallColor: 0xe2e8f0,
    awningColor: 0x581c87,
    accentColor: '#c084fc',
    keeperName: 'Anjali Sharma',
    greetingHindi: 'मेदिनीनगर सिटी मॉल में आपका स्वागत है — गिफ्ट्स, ब्रांड्स और सब कुछ!',
    greetingEnglish: 'Multi-floor shopping mall with lifestyle goods, perfumes, and gifts.',
    products: [
      { id: 'ml_perfume', name: 'Royal Oud Perfume', hindiName: 'प्रीमियम इत्र', price: 1650, description: 'Long-lasting luxury fragrance.' },
      { id: 'ml_watch', name: 'Chronograph Wristwatch', hindiName: 'प्रीमियम घड़ी', price: 4200, description: 'Stainless steel dress watch.' },
      { id: 'ml_bag', name: 'Leather Travel Backpack', hindiName: 'ट्रैवल बैग', price: 2300, description: 'Ready for Kolhua Hill treks.' },
      { id: 'ml_gift', name: 'Jharkhand Craft Gift Box', hindiName: 'हस्तशिल्प गिफ्ट', price: 950, description: 'Handcrafted Sohrai art memento.' },
    ],
  },
  {
    id: 'furniture_store',
    category: 'furniture',
    name: 'Koyal Home Furniture',
    hindiName: 'फर्नीचर शोरूम',
    district: 'palamu',
    x: 48,
    z: 14.5,
    faceYaw: Math.PI,
    bagColor: '#854d0e',
    wallColor: 0xf5f5f4,
    awningColor: 0x713f12,
    accentColor: '#d97706',
    keeperName: 'Rajesh Mistri',
    greetingHindi: 'अपने पर्सनल हाउस के लिए सागवान का सोफा और टेबल देखें!',
    greetingEnglish: 'Teakwood sofas, decor lamps, and home essentials for your house.',
    products: [
      { id: 'fn_lamp', name: 'Brass Floor Lamp', hindiName: 'पीतल लैंप', price: 3200, description: 'Warm ambient lighting for your living room.' },
      { id: 'fn_carpet', name: 'Handwoven Rug', hindiName: 'कालीन', price: 4500, description: 'Traditional patterned floor carpet.' },
      { id: 'fn_chair', name: 'Sheesham Lounge Chair', hindiName: 'आरामदायक कुर्सी', price: 6800, description: 'Handcrafted Indian hardwood chair.' },
    ],
  },
  {
    id: 'vehicle_accessories',
    category: 'accessories',
    name: 'DTO Auto Accessories',
    hindiName: 'वाहन एक्सेसरीज़',
    district: 'palamu',
    x: 158,
    z: -16,
    faceYaw: Math.PI * 0.5,
    bagColor: '#0f172a',
    wallColor: 0x1e293b,
    awningColor: 0xf59e0b,
    accentColor: '#facc15',
    keeperName: 'Sonu Mechanic',
    greetingHindi: 'सीट कवर, स्टीरियो, एलॉय और एलईडी हेडलाइट सब मिलेगा!',
    greetingEnglish: 'Car care kits, LED bulbs, seat cushions, and highway accessories.',
    products: [
      { id: 'ac_polish', name: 'Ceramic Gloss Wax Kit', hindiName: 'कार पॉलिश किट', price: 799, description: 'Mirror shine for showroom cars.' },
      { id: 'ac_pillow', name: 'Neck Cushion Set', hindiName: 'नेक कुशन', price: 549, description: 'Comfort support for Chatra highway runs.' },
      { id: 'ac_phone_mount', name: 'Dashboard GPS Mount', hindiName: 'जीपीएस मोबाइल स्टैंड', price: 399, description: 'Steady magnetic dashboard mount.' },
      { id: 'ac_clean', name: 'Interior Perfume Spray', hindiName: 'कार परफ्यूम', price: 299, description: 'Fresh cabin scent.' },
    ],
  },
  {
    id: 'garage_service',
    category: 'garage',
    name: 'DTO Vibes Auto Service',
    hindiName: 'गैरेज व सर्विस सेंटर',
    district: 'palamu',
    x: 174,
    z: -124,
    faceYaw: -Math.PI * 0.5,
    bagColor: '#ea580c',
    wallColor: 0x334155,
    awningColor: 0xc2410c,
    accentColor: '#fb923c',
    keeperName: 'Pappu Ustad',
    greetingHindi: 'गाड़ी सर्विस, ऑयल चेंज और टायर चेक अभी हो जाएगा!',
    greetingEnglish: 'Full garage repair, engine servicing, tyres, and body polish.',
    openOverlayInstead: 'service',
    products: [
      { id: 'gv_tool', name: 'Emergency Tool Kit', hindiName: 'इमरजेंसी टूल किट', price: 950, description: 'Handy roadside repair kit.' },
    ],
  },
  {
    id: 'petrol_pump_store',
    category: 'petrol',
    name: 'Palamu Highway Fuel',
    hindiName: 'पेट्रोल पंप',
    district: 'palamu',
    x: 94,
    z: -42,
    faceYaw: 0,
    bagColor: '#dc2626',
    wallColor: 0xfef2f2,
    awningColor: 0xb91c1c,
    accentColor: '#ef4444',
    keeperName: 'Dinesh Yadav',
    greetingHindi: 'टंकी फुल कराएं या एक्स्ट्रा पेट्रोल कैन ले जाएं!',
    greetingEnglish: 'Petrol, diesel, engine oil, and spare jerry cans.',
    products: [
      { id: 'pt_can', name: 'Spare Fuel Can (5L)', hindiName: 'पेट्रोल कैन (5L)', price: 580, description: 'Handy reserve fuel for long trips.' },
      { id: 'pt_oil', name: 'Synthetic Engine Oil (1L)', hindiName: 'इंजन ऑयल', price: 650, description: 'Smooth highway engine protection.' },
      { id: 'pt_coolant', name: 'Radiator Coolant', hindiName: 'कूलेंट', price: 290, description: 'Essential for hill climbs to Kolhua.' },
    ],
  },
  {
    id: 'hospital_pharmacy',
    category: 'hospital',
    name: 'Sadar Hospital & Pharmacy',
    hindiName: 'अस्पताल व दवा दुकान',
    district: 'palamu',
    x: -96,
    z: 20,
    faceYaw: 0,
    bagColor: '#059669',
    wallColor: 0xf8fafc,
    awningColor: 0x047857,
    accentColor: '#34d399',
    keeperName: 'Dr. R.K. Sinha',
    greetingHindi: 'स्वस्थ रहें! प्राथमिक उपचार और पूरी जांच यहाँ उपलब्ध है।',
    greetingEnglish: 'First aid kits, health tonics, and full check-ups.',
    products: [
      { id: 'hp_checkup', name: 'Full Health Check-Up', hindiName: 'पूरी जांच', price: 300, description: 'Restores health to 100%.', healthRestore: 100 },
      { id: 'hp_firstaid', name: 'First Aid Box', hindiName: 'फर्स्ट एड बॉक्स', price: 420, description: 'Essential trek kit for Kolhua & waterfalls.', healthRestore: 50 },
      { id: 'hp_ors', name: 'ORS & Energy Tonic', hindiName: 'एनर्जी टॉनिक', price: 85, description: 'Quick hydration boost.', healthRestore: 30 },
    ],
  },
  {
    id: 'chatra_hotel',
    category: 'hotel',
    name: 'Chatra Heritage Guest House',
    hindiName: 'होटल व गेस्ट हाउस (चतरा)',
    district: 'chatra',
    x: 472,
    z: -24,
    faceYaw: 0,
    bagColor: '#0f766e',
    wallColor: 0xfefce8,
    awningColor: 0x115e59,
    accentColor: '#2dd4bf',
    keeperName: 'Prakash Mahto',
    greetingHindi: 'चतरा में आपका स्वागत है! यात्रियों के लिए साफ कमरे और खाना उपलब्ध है।',
    greetingEnglish: 'Comfortable rooms, warm meals, and tourist guide maps for Chatra District.',
    products: [
      { id: 'ht_rest', name: 'Deluxe Room Rest', hindiName: 'डीलक्स कमरा आराम', price: 1200, description: 'Full rest restores 100% health.', healthRestore: 100 },
      { id: 'ht_map', name: 'Chatra Tourist Guidebook', hindiName: 'चतरा टूरिस्ट गाइड', price: 250, description: 'Details on Itkhori, Kolhua, Tamasin & Maludah.' },
      { id: 'ht_thali', name: 'Guest House Dinner', hindiName: 'रात का भोजन', price: 340, description: 'Homestyle Jharkhand meal.', healthRestore: 65 },
    ],
  },
];

export function getStoreById(id: string | null): StoreDef | undefined {
  if (!id) return undefined;
  return STORE_CATALOG.find((s) => s.id === id);
}
