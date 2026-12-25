import type { ShopItem } from '../GameState';

export interface NpcDialogueLine {
  id: number;
  speaker: string;
  category: string;
  hindi: string;
  english: string;
}

// Exact 10 Hindi NPC dialogue lines specified in the design
export const NPC_DIALOGUES: NpcDialogueLine[] = [
  {
    id: 1,
    speaker: 'Ramesh (Resident)',
    category: 'Civilian',
    hindi: 'नमस्ते भाई साहब, डाल्टनगंज में नए आए हो क्या?',
    english: 'Hello brother, are you new to Daltonganj?',
  },
  {
    id: 2,
    speaker: 'Sunita Devi',
    category: 'Civilian',
    hindi: 'भैया, रेडमा चौक जाना है तो सीधे आगे निकल जाइए।',
    english: 'Brother, go straight ahead to reach Redma Chowk.',
  },
  {
    id: 3,
    speaker: 'Vikash (Vendor)',
    category: 'Street Vendor',
    hindi: 'आज बाजार में काफी भीड़ है।',
    english: 'The market is quite crowded today.',
  },
  {
    id: 4,
    speaker: 'Ankit (Student)',
    category: 'Student',
    hindi: 'क्या हाल है भाई? सब बढ़िया?',
    english: 'How are you brother? Everything good?',
  },
  {
    id: 5,
    speaker: 'Manoj (Auto Driver)',
    category: 'Auto Driver',
    hindi: 'भैया, बस स्टैंड इधर से थोड़ी दूर है।',
    english: 'Brother, the bus stand is a little ahead from here.',
  },
  {
    id: 6,
    speaker: 'Pooja (Student)',
    category: 'Student',
    hindi: 'आज मौसम काफी अच्छा है।',
    english: 'The weather is quite nice today.',
  },
  {
    id: 7,
    speaker: 'Suresh (Guard)',
    category: 'Security Guard',
    hindi: 'आप पलामू के ही रहने वाले हैं क्या?',
    english: 'Are you originally from Palamu?',
  },
  {
    id: 8,
    speaker: 'Rajesh (Traffic Police)',
    category: 'Traffic Police',
    hindi: 'सामने पेट्रोल पंप है, वहीं से पेट्रोल भरवा लीजिए।',
    english: 'The petrol pump is ahead, you can refuel there.',
  },
  {
    id: 9,
    speaker: 'Deepak (Commuter)',
    category: 'Civilian',
    hindi: 'भैया, जरा रास्ता दीजिए, जल्दी जाना है।',
    english: 'Brother, please make way, I am in a hurry.',
  },
  {
    id: 10,
    speaker: 'Kiran (Resident)',
    category: 'Civilian',
    hindi: 'झारखंड बहुत खूबसूरत जगह है, घूमने जरूर जाइए।',
    english: 'Jharkhand is a very beautiful place, do visit around.',
  },
];

export interface ShopConfig {
  id: string;
  shopName: string;
  hindiTitle: string;
  lines: string[];
  items: ShopItem[];
}

export const SHOP_CONFIGS: Record<string, ShopConfig> = {
  grocery: {
    id: 'grocery',
    shopName: 'Palamu Grocery Store',
    hindiTitle: 'किराना दुकान',
    lines: [
      'आइए भैया, क्या चाहिए आपको?',
      'दूध, ब्रेड, बिस्कुट सब मिल जाएगा।',
      'और कुछ सामान चाहिए तो बता दीजिए।',
    ],
    items: [
      { id: 'milk', name: 'Fresh Milk (1L)', hindiName: 'दूध', price: 60, healthRestore: 15, description: 'Restores 15 health' },
      { id: 'bread', name: 'Whole Bread Pack', hindiName: 'ब्रेड', price: 45, healthRestore: 10, description: 'Restores 10 health' },
      { id: 'biscuit', name: 'Tea Biscuits', hindiName: 'बिस्कुट', price: 30, healthRestore: 8, description: 'Quick energy snack' },
    ],
  },
  tea: {
    id: 'tea',
    shopName: 'Redma Tea Stall',
    hindiTitle: 'गरमा-गरम चाय स्टॉल',
    lines: [
      'आइए भैया, गरमा-गरम चाय मिलेगी।',
      'एक चाय लगा दूँ क्या?',
      'आज बाजार में अच्छी भीड़ है।',
    ],
    items: [
      { id: 'kulhad_chai', name: 'Kulhad Masala Chai', hindiName: 'गरमा-गरम चाय', price: 20, healthRestore: 18, description: 'Hot Jharkhand tea (+18 HP)' },
      { id: 'samosa', name: 'Crispy Samosa (2 pcs)', hindiName: 'समोसा', price: 30, healthRestore: 15, description: 'Fresh evening snack' },
      { id: 'bun_maska', name: 'Bun Maska', hindiName: 'बन मस्का', price: 40, healthRestore: 20, description: 'Warm buttered bun (+20 HP)' },
    ],
  },
  clothing: {
    id: 'clothing',
    shopName: 'Daltonganj Clothing Store',
    hindiTitle: 'वस्त्र भंडार',
    lines: [
      'स्वागत है भैया, नए कपड़े आए हैं।',
      'टी-शर्ट, जींस और शर्ट सब मिल जाएगा।',
      'देख लीजिए, पसंद आए तो बताइए।',
    ],
    items: [
      { id: 'tshirt', name: 'Cotton T-Shirt', hindiName: 'टी-शर्ट', price: 350, description: 'Lightweight daily wear' },
      { id: 'jeans', name: 'Denim Jeans', hindiName: 'जींस', price: 850, description: 'Durable blue denim' },
      { id: 'shirt', name: 'Formal Shirt', hindiName: 'शर्ट', price: 650, description: 'Crisp Palamu tailoring' },
    ],
  },
  restaurant: {
    id: 'restaurant',
    shopName: 'Jharkhand Food Restaurant',
    hindiTitle: 'भोजनालय',
    lines: [
      'नमस्ते भैया, क्या खाना पसंद करेंगे?',
      'यहाँ चावल, दाल और सब्जी मिल जाएगी।',
      'ऑर्डर तैयार करवा दूँ?',
    ],
    items: [
      { id: 'thali', name: 'Rice, Dal & Sabzi Thali', hindiName: 'चावल, दाल और सब्जी', price: 120, healthRestore: 45, description: 'Full meal (+45 HP)' },
      { id: 'dal_tadka', name: 'Dal Tadka & Roti', hindiName: 'दाल तड़का रोटी', price: 90, healthRestore: 30, description: 'Restores 30 health' },
      { id: 'litti_chokha', name: 'Litti Chokha Plate', hindiName: 'लिट्टी चोखा', price: 80, healthRestore: 35, description: 'Local favorite (+35 HP)' },
    ],
  },
};
