import type {
  BeardStyle,
  BottomType,
  CapStyle,
  EyebrowStyle,
  FacePreset,
  HairStyle,
  MoustacheStyle,
  OutfitType,
  ShoeType,
} from '../GameState';

export const FACE_PRESETS: { id: FacePreset; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'sharp', label: 'Sharp' },
  { id: 'warm', label: 'Warm' },
];

export const SKIN_TONES: { id: string; label: string; hex: number }[] = [
  { id: 'skin_fair', label: 'Fair Wheat', hex: 0xc2936f },
  { id: 'skin_wheat', label: 'Wheatish', hex: 0xaa7854 },
  { id: 'skin_medium', label: 'Medium Warm', hex: 0x9b6b49 },
  { id: 'skin_dusky', label: 'Dusky Bronze', hex: 0x805336 },
  { id: 'skin_deep', label: 'Deep Earth', hex: 0x674129 },
];

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Short Crop' },
  { id: 'parted', label: 'Side Part' },
  { id: 'wavy', label: 'Wavy Volume' },
  { id: 'buzz', label: 'Buzz Cut' },
  { id: 'styled', label: 'Spiky Styled' },
];

export const HAIR_COLORS: { name: string; hex: number }[] = [
  { name: 'Jet Black', hex: 0x141210 },
  { name: 'Dark Brown', hex: 0x2c1e16 },
  { name: 'Espresso', hex: 0x3f2a1d },
  { name: 'Salt & Pepper', hex: 0x4b5563 },
];

export const BEARD_STYLES: { id: BeardStyle; label: string }[] = [
  { id: 'none', label: 'Clean Shave' },
  { id: 'stubble', label: 'Stubble' },
  { id: 'full', label: 'Full Beard' },
  { id: 'goatee', label: 'Goatee' },
];

export const MOUSTACHE_STYLES: { id: MoustacheStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'trim', label: 'Trim' },
  { id: 'classic', label: 'Classic' },
  { id: 'handlebar', label: 'Handlebar' },
];

export const EYEBROW_STYLES: { id: EyebrowStyle; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'thick', label: 'Thick' },
  { id: 'arched', label: 'Arched' },
];

export interface ClothingCatalogItem {
  id: string;
  outfit?: OutfitType;
  bottom?: BottomType;
  shoe?: ShoeType;
  name: string;
  hindiName: string;
  price: number;
  defaultColor: number;
  slot: 'top' | 'bottom' | 'shoe';
}

export const CLOTHING_ITEMS: ClothingCatalogItem[] = [
  { id: 'outfit_tshirt', outfit: 'tshirt', name: 'Cotton T-Shirt', hindiName: 'टी-शर्ट', price: 0, defaultColor: 0x0f766e, slot: 'top' },
  { id: 'outfit_shirt', outfit: 'shirt', name: 'Smart Shirt', hindiName: 'कमीज़', price: 0, defaultColor: 0x1e4e79, slot: 'top' },
  { id: 'outfit_casual', outfit: 'casual', name: 'Casual Polo', hindiName: 'कैज़ुअल आउटफिट', price: 900, defaultColor: 0xc2410c, slot: 'top' },
  { id: 'outfit_hoodie', outfit: 'hoodie', name: 'Street Hoodie', hindiName: 'हूडी', price: 1400, defaultColor: 0x334155, slot: 'top' },
  { id: 'outfit_jacket', outfit: 'jacket', name: 'Biker Jacket', hindiName: 'जैकेट', price: 2200, defaultColor: 0x18181b, slot: 'top' },
  { id: 'outfit_kurta', outfit: 'kurta', name: 'Indian Kurta', hindiName: 'पारंपरिक कुर्ता', price: 1600, defaultColor: 0xf59e0b, slot: 'top' },
  { id: 'outfit_formal', outfit: 'formal', name: 'Formal Blazer', hindiName: 'फॉर्मल ब्लेज़र', price: 3200, defaultColor: 0x1e293b, slot: 'top' },

  { id: 'bottom_jeans', bottom: 'jeans', name: 'Denim Jeans', hindiName: 'जींस', price: 0, defaultColor: 0x263242, slot: 'bottom' },
  { id: 'bottom_trousers', bottom: 'trousers', name: 'Chino Trousers', hindiName: 'ट्राउज़र', price: 0, defaultColor: 0x4b4439, slot: 'bottom' },
  { id: 'bottom_pajama', bottom: 'pajama', name: 'Kurta Pajama', hindiName: 'पाजामा', price: 700, defaultColor: 0xe2e8f0, slot: 'bottom' },

  { id: 'shoe_sneakers', shoe: 'sneakers', name: 'City Sneakers', hindiName: 'स्नीकर्स', price: 0, defaultColor: 0x1f2937, slot: 'shoe' },
  { id: 'shoe_formal', shoe: 'formal', name: 'Leather Formal', hindiName: 'लेदर शूज़', price: 1100, defaultColor: 0x3b2314, slot: 'shoe' },
  { id: 'shoe_boots', shoe: 'boots', name: 'Rider Boots', hindiName: 'बूट्स', price: 1500, defaultColor: 0x292524, slot: 'shoe' },
  { id: 'shoe_jutti', shoe: 'jutti', name: 'Desi Jutti', hindiName: 'देसी जूती', price: 950, defaultColor: 0x92400e, slot: 'shoe' },
];

export const FABRIC_COLORS: { name: string; hex: number }[] = [
  { name: 'Navy', hex: 0x1e4e79 },
  { name: 'Charcoal', hex: 0x1e293b },
  { name: 'Maroon', hex: 0x7f1d1d },
  { name: 'Saffron', hex: 0xd97706 },
  { name: 'Emerald', hex: 0x065f46 },
  { name: 'Ivory', hex: 0xe2e8f0 },
  { name: 'Rust', hex: 0xc2410c },
  { name: 'Olive', hex: 0x3f6212 },
];

export interface AccessoryCatalogItem {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  kind: 'sunglasses' | 'watch' | 'cap';
  capStyle?: CapStyle;
}

export const ACCESSORY_ITEMS: AccessoryCatalogItem[] = [
  { id: 'acc_watch', name: 'Classic Watch', hindiName: 'घड़ी', price: 0, kind: 'watch' },
  { id: 'acc_sunglasses', name: 'Aviator Sunglasses', hindiName: 'धूप का चश्मा', price: 850, kind: 'sunglasses' },
  { id: 'acc_cap_baseball', name: 'Baseball Cap', hindiName: 'कैप', price: 650, kind: 'cap', capStyle: 'baseball' },
  { id: 'acc_cap_nehru', name: 'Classic Topi', hindiName: 'टोपी', price: 750, kind: 'cap', capStyle: 'nehru' },
];
