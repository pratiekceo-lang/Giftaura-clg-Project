import { CategoryId, Product } from '../types/ecommerce';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  subtext: string;
  description?: string;
  itemCount: number;
  bgColor: string;
  textColor: string;
  image: string;
  heroImage: string;
  highlights?: string[];
  subCategories?: string[];
  sameDayAvailable?: boolean;
  tint?: [string, string, string];
  marquee?: string[];
  sealText?: string;
  customLabel?: string;
  customCategoryId?: CategoryId;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'cakes',
    name: 'Cakes',
    subtext: 'Artisanal & Fresh',
    description:
      'Explore our handcrafted selection of artisanal cakes, freshly baked and curated to turn every celebration into an unforgettable memory.',
    itemCount: 24,
    bgColor: '#FFF0F5', // Soft pink
    textColor: '#832244',
    image: '/src/assets/images/category_celebration_cake_1797684392463.webp',
    heroImage: '/src/assets/images/category_celebration_cake_1797684392463.webp',
    highlights: ['Artisanal', 'Freshly Baked'],
    subCategories: ['Birthday', 'Wedding', 'Cheesecakes', 'Anniversary'],
    sameDayAvailable: true,
    tint: ['#FFE9EF', '#FBDCE5', '#F8D0DD'],
    marquee: [
      'Freshly baked',
      'Same-day delivery',
      'Custom designs',
      'Eggless options',
      'Free message card',
    ],
    sealText: 'FRESHLY BAKED · TODAY · ',
    customLabel: 'Custom cake',
    customCategoryId: 'personalized-gifts',
  },
  {
    id: 'chocolates',
    name: 'Chocolates',
    subtext: 'Belgian & Handcrafted',
    description:
      'Discover velvety Belgian truffles, pralines, and signature gift boxes handcrafted in small batches for effortless indulgence.',
    itemCount: 18,
    bgColor: '#F9E5D4', // Peach
    textColor: '#7A3F16',
    image: '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
    heroImage: '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
    highlights: ['Belgian', 'Handcrafted'],
    subCategories: ['Truffles', 'Gift Boxes', 'Hampers'],
    sameDayAvailable: true,
    tint: ['#FAF0E6', '#F0DEC9', '#E6CCB0'],
    marquee: [
      'Belgian couverture',
      'Handcrafted truffles',
      'Same-day delivery',
      'Gift-ready boxes',
      'Free message card',
    ],
    sealText: 'HANDCRAFTED · BELGIAN · ',
    customLabel: 'Custom box',
    customCategoryId: 'personalized-gifts',
  },
  {
    id: 'teddy-bears',
    name: 'Teddy Bears',
    subtext: 'Plush & Huggable',
    description:
      'Send warm hugs with our ultra-soft plush bears and cuddle companions, finished with satin ribbons and keepsake cards.',
    itemCount: 15,
    bgColor: '#FFF1D7', // Soft yellow
    textColor: '#775210',
    image: '/src/assets/images/category_cute_teddy_1797684395852.webp',
    heroImage: '/src/assets/images/category_cute_teddy_1797684395852.webp',
    highlights: ['Plush', 'Huggable'],
    subCategories: ['Plush', 'Jumbo', 'Heart'],
    sameDayAvailable: true,
    tint: ['#FBF3E8', '#F2E3CE', '#EAD5BA'],
    marquee: [
      'Ultra-soft plush',
      'Huggable keepsakes',
      'Same-day delivery',
      'Ribbon wrapped',
      'Free message card',
    ],
    sealText: 'PLUSH & HUGGABLE · LOVE · ',
    customLabel: 'Custom teddy',
    customCategoryId: 'personalized-gifts',
  },
  {
    id: 'live-plants',
    name: 'Live Plants',
    subtext: 'Green Living Gifts',
    description:
      'Bring lasting calm to any space with air-purifying indoor plants and succulents potted in minimalist artisanal ceramics.',
    itemCount: 16,
    bgColor: '#E4F2E4', // Mint green
    textColor: '#1F5A22',
    image: '/src/assets/images/category_indoor_plants_1797684395751.webp',
    heroImage: '/src/assets/images/category_indoor_plants_1797684395751.webp',
    highlights: ['Air-Purifying', 'Eco Gift'],
    subCategories: ['Air-Purifying', 'Succulents', 'Ceramic Pot'],
    sameDayAvailable: true,
    tint: ['#EEF6EC', '#DDF0DA', '#CBE6C7'],
    marquee: [
      'Air-purifying greens',
      'Hand-potted ceramics',
      'Same-day delivery',
      'Easy-care guide',
      'Eco gift wrapping',
    ],
    sealText: 'FRESH & GREEN · DAILY · ',
    customLabel: 'Custom planter',
    customCategoryId: 'personalized-gifts',
  },
  {
    id: 'bouquets',
    name: 'Bouquets',
    subtext: 'Handpicked Blooms',
    description:
      'Graceful roses, orchids, and lilies arranged fresh each morning and wrapped in signature boutique paper for every heartfelt moment.',
    itemCount: 32,
    bgColor: '#F0E5F5', // Lavender
    textColor: '#57276A',
    image: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    heroImage: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    highlights: ['Handpicked', 'Fresh Blooms'],
    subCategories: ['Roses', 'Orchids', 'Lilies'],
    sameDayAvailable: true,
    tint: ['#FFF9E6', '#FDF0C4', '#F8E3A3'],
    marquee: [
      'Handpicked blooms',
      'Garden fresh stems',
      'Same-day delivery',
      'Boutique wrapping',
      'Free message card',
    ],
    sealText: 'FRESH BLOOMS · TODAY · ',
    customLabel: 'Custom bouquet',
    customCategoryId: 'personalized-gifts',
  },
  {
    id: 'personalized-gifts',
    name: 'Personalized Gifts',
    subtext: 'Custom Engraved & Photo',
    description:
      'Turn cherished names, dates, and photographs into one-of-a-kind keepsakes curated and wrapped with boutique precision.',
    itemCount: 28,
    bgColor: '#F7DDE8', // Primary pink
    textColor: '#911D45',
    image: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    heroImage: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    highlights: ['Custom', 'Keepsake'],
    subCategories: ['Photo', 'Engraved', 'LED Lamp'],
    sameDayAvailable: true,
    tint: ['#FDEEF2', '#F8DCE4', '#F2C9D6'],
    marquee: [
      'Engraved keepsakes',
      'Custom photo prints',
      'Gift-ready hampers',
      'Made to order',
      'Free message card',
    ],
    sealText: 'MADE FOR YOU · CUSTOM · ',
  },
];

export interface OccasionInfo {
  id: string;
  name: string;
  tagline: string;
  bgColor: string;
  accentColor: string;
  categoryFilter?: CategoryId;
  image: string;
}

export const OCCASIONS: OccasionInfo[] = [
  {
    id: 'birthday',
    name: 'Birthday',
    tagline: 'Cakes, balloons & joyful gift hampers',
    bgColor: '#FFF0F5',
    accentColor: '#B72F5C',
    categoryFilter: 'cakes',
    image: '/src/assets/images/category_celebration_cake_1797684392463.webp',
  },
  {
    id: 'anniversary',
    name: 'Anniversary',
    tagline: 'Romantic bouquets & keepsake gifts',
    bgColor: '#F0E5F5',
    accentColor: '#6B21A8',
    categoryFilter: 'bouquets',
    image: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
  },
  {
    id: 'wedding',
    name: 'Wedding',
    tagline: 'Luxury hampers & bespoke mementos',
    bgColor: '#F9E5D4',
    accentColor: '#C2410C',
    categoryFilter: 'personalized-gifts',
    image: '/src/assets/images/hero_gift_collection_1797684395222.webp',
  },
  {
    id: 'festivals',
    name: 'Festivals',
    tagline: 'Gourmet sweets, chocolates & living plants',
    bgColor: '#E4F2E4',
    accentColor: '#15803D',
    categoryFilter: 'chocolates',
    image: '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'cake-pink-celebration',
    name: 'Pink Celebration Cake',
    category: 'cakes',
    categoryLabel: 'Cakes',
    price: 899,
    originalPrice: 1199,
    rating: 4.9,
    reviewCount: 148,
    badge: 'Bestseller',
    image: '/src/assets/images/category_celebration_cake_1797684392463.webp',
    thumbnailImages: [
      '/src/assets/images/category_celebration_cake_1797684392463.webp',
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
    ],
    description:
      'Two-tier artisanal vanilla sponge layered with strawberry compote, hand-piped buttercream rosettes, delicate sugar pearls, and edible 24k gold leaf accents. Baked fresh on the day of delivery.',
    shortDescription: 'Delicate two-tier buttercream cake with floral rosettes & gold leaf.',
    inStock: true,
    features: ['100% Eggless Option Available', 'Baked Fresh on Delivery Morning', 'Includes Candles & Message Card'],
    dimensions: 'Weight: 1.0 kg (Serves 8-10)',
    isCustomizable: true,
    pastelBgColor: '#FFF0F5',
  },
  {
    id: 'choc-premium-box',
    name: 'Premium Chocolate Box',
    category: 'chocolates',
    categoryLabel: 'Chocolates',
    price: 599,
    originalPrice: 799,
    rating: 4.8,
    reviewCount: 215,
    badge: 'Popular',
    image: '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
    thumbnailImages: [
      '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
    ],
    description:
      'An exquisite assortment of 24 handcrafted Belgian pralines and truffles featuring Madagascar vanilla bean, roasted hazelnut crunch, dark espresso ganache, and raspberry silk.',
    shortDescription: '24-piece luxury artisanal Belgian pralines in velvet ribbon box.',
    inStock: true,
    features: ['Pure Cocoa Butter', 'Signature Keepsake Rigid Box', 'Silk Ribbon Finish'],
    dimensions: 'Weight: 350g',
    isCustomizable: true,
    pastelBgColor: '#F9E5D4',
  },
  {
    id: 'teddy-cute-bear',
    name: 'Cute Teddy Bear',
    category: 'teddy-bears',
    categoryLabel: 'Teddy Bears',
    price: 799,
    originalPrice: 999,
    rating: 4.9,
    reviewCount: 94,
    badge: 'Bestseller',
    image: '/src/assets/images/category_cute_teddy_1797684395852.webp',
    thumbnailImages: [
      '/src/assets/images/category_cute_teddy_1797684395852.webp',
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
    ],
    description:
      'Ultra-soft plush companion hand-stitched with hypoallergenic velvet fur and finished with a blush pink satin ribbon bow. Perfect for birthdays, romantic expressions, and nursery keepsakes.',
    shortDescription: 'Plush hypoallergenic huggable teddy bear with blush satin bow.',
    inStock: true,
    features: ['Hypoallergenic Super-Soft Plush', 'Embroidered Paw Pads', 'Gift Tag Included'],
    dimensions: 'Height: 35 cm',
    isCustomizable: true,
    pastelBgColor: '#FFF1D7',
  },
  {
    id: 'plant-mini-indoor',
    name: 'Mini Indoor Plant',
    category: 'live-plants',
    categoryLabel: 'Live Plants',
    price: 449,
    originalPrice: 599,
    rating: 4.7,
    reviewCount: 88,
    badge: 'Popular',
    image: '/src/assets/images/category_indoor_plants_1797684395751.webp',
    thumbnailImages: [
      '/src/assets/images/category_indoor_plants_1797684395751.webp',
    ],
    description:
      'Potted air-purifying Fiddle Leaf Fig nestled in a handcrafted pastel terracotta ceramic planter. Low maintenance, thrives in bright indirect sunlight, and symbolizes lasting love and wellness.',
    shortDescription: 'Air-purifying green plant in a minimalist pastel ceramic pot.',
    inStock: true,
    features: ['Air-Purifying NASA Certified Variety', 'Includes Care Guide Card', 'Handmade Terracotta Pot'],
    dimensions: 'Height: 25 cm | Pot Dia: 12 cm',
    isCustomizable: false,
    pastelBgColor: '#E4F2E4',
  },
  {
    id: 'bouquet-fresh-rose',
    name: 'Fresh Rose Bouquet',
    category: 'bouquets',
    categoryLabel: 'Bouquets',
    price: 999,
    originalPrice: 1299,
    rating: 5.0,
    reviewCount: 312,
    badge: 'Bestseller',
    image: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    thumbnailImages: [
      '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
    ],
    description:
      'A romantic ensemble of 18 freshly cut long-stem blush pink garden roses, white Dutch hydrangeas, baby eucalyptus sprigs, wrapped in artisanal kraft parchment and a satin silk streamer.',
    shortDescription: '18 fresh long-stem pink roses with hydrangeas & eucalyptus.',
    inStock: true,
    features: ['Hydrated Stem Preservation Wrap', 'Cut Morning of Delivery', 'Complimentary Floral Food Sachet'],
    dimensions: 'Diameter: 40 cm | Height: 50 cm',
    isCustomizable: true,
    pastelBgColor: '#F0E5F5',
  },
  {
    id: 'gift-personalized-love',
    name: 'Personalized Love Gift',
    category: 'personalized-gifts',
    categoryLabel: 'Personalized Gifts',
    price: 1299,
    originalPrice: 1699,
    rating: 4.9,
    reviewCount: 167,
    badge: 'Exclusive',
    image: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    thumbnailImages: [
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
      '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    ],
    description:
      'Custom laser-engraved acrylic ambient keepsake lamp embedded with your favorite photograph, personalized song code, and custom date, rested on a warm beechwood LED stand.',
    shortDescription: 'Custom engraved photo acrylic keepsake lamp with warm wooden base.',
    inStock: true,
    features: ['Custom Photo & Message Engraving', 'Warm LED Illumination Base', 'USB Powered with Switch'],
    dimensions: 'Height: 20 cm | Width: 15 cm',
    isCustomizable: true,
    pastelBgColor: '#F7DDE8',
  },
  {
    id: 'hamper-choc-flower',
    name: 'Chocolate & Flower Hamper',
    category: 'hampers',
    categoryLabel: 'Hampers',
    price: 1499,
    originalPrice: 1999,
    rating: 4.9,
    reviewCount: 184,
    badge: 'Popular',
    image: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    thumbnailImages: [
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
      '/src/assets/images/category_luxury_chocolates_1797684393809.webp',
      '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    ],
    description:
      'The ultimate dual celebration crate: a 12-stem bouquet of blush English roses, a box of 12 gourmet Belgian pralines, a scented soy candle, and a gold-stamped greeting card in a woven keepsake tray.',
    shortDescription: 'Roses bouquet, 12 pralines, soy candle & card in luxury hamper.',
    inStock: true,
    features: ['All-In-One Celebration Box', 'Handcrafted Keepsake Wooden Tray', 'Includes Custom Gift Card'],
    dimensions: 'Hamper Tray: 32 x 25 x 18 cm',
    isCustomizable: true,
    pastelBgColor: '#F9E5D4',
  },
  {
    id: 'box-pink-birthday',
    name: 'Pink Birthday Gift Box',
    category: 'birthday-gifts',
    categoryLabel: 'Birthday Gifts',
    price: 1199,
    originalPrice: 1499,
    rating: 4.8,
    reviewCount: 129,
    badge: 'Bestseller',
    image: '/src/assets/images/hero_gift_collection_1797684395222.webp',
    thumbnailImages: [
      '/src/assets/images/hero_gift_collection_1797684395222.webp',
      '/src/assets/images/category_celebration_cake_1797684392463.webp',
    ],
    description:
      'Curated birthday delight box packed with festive confetti party poppers, gourmet sparkling fruit spritzer, mini birthday cupcake jar, plush keyring bear, and personalized birthday crown.',
    shortDescription: 'Curated pink birthday gift box with treats, decor & surprises.',
    inStock: true,
    features: ['Curated for Instant Unboxing Joy', 'Reusable Magnetic Pastel Gift Box', 'Free Birthday Card'],
    dimensions: 'Box Size: 28 x 22 x 12 cm',
    isCustomizable: true,
    pastelBgColor: '#FFF0F5',
  },
  {
    id: 'cake-belgian-truffle',
    name: 'Belgian Dark Truffle Cake',
    category: 'cakes',
    categoryLabel: 'Cakes',
    price: 949,
    originalPrice: 1250,
    rating: 4.9,
    reviewCount: 97,
    badge: 'Popular',
    image: '/src/assets/images/category_celebration_cake_1797684392463.webp',
    description:
      'Rich 70% dark Belgian chocolate mousse layered between moist sponge cake, glazed in mirror chocolate and topped with cocoa dusted truffles.',
    shortDescription: 'Decadent 70% dark Belgian chocolate mirror glaze cake.',
    inStock: true,
    features: ['Eggless Available', 'Dark Single-Origin Chocolate', 'Candles Included'],
    dimensions: 'Weight: 1.0 kg',
    isCustomizable: true,
    pastelBgColor: '#F9E5D4',
  },
  {
    id: 'bouquet-sunset-orchids',
    name: 'Pastel Orchid & Lily Bloom',
    category: 'bouquets',
    categoryLabel: 'Bouquets',
    price: 1149,
    originalPrice: 1499,
    rating: 4.8,
    reviewCount: 63,
    badge: 'New',
    image: '/src/assets/images/category_fresh_bouquets_1797684394096.webp',
    description:
      'Exotic pastel Cymbidium orchids paired with fragrant Asiatic white lilies, baby carnations, and silver dollar eucalyptus in a lavender matte cone.',
    shortDescription: 'Pastel orchids & fragrant white lilies in lavender wrapping.',
    inStock: true,
    features: ['Long Lasting 7+ Days', 'Exotic Orchid Stems', 'Hydration Pack'],
    dimensions: 'Height: 55 cm',
    isCustomizable: true,
    pastelBgColor: '#F0E5F5',
  },
  {
    id: 'teddy-jumbo-blush',
    name: 'Jumbo Blush Cuddle Bear',
    category: 'teddy-bears',
    categoryLabel: 'Teddy Bears',
    price: 1399,
    originalPrice: 1799,
    rating: 4.9,
    reviewCount: 46,
    badge: 'Exclusive',
    image: '/src/assets/images/category_cute_teddy_1797684395852.webp',
    description:
      'Large 60cm cuddly teddy bear crafted in soft rose-cream fur with a big heart-stitched chest patch and silky blush neck bow.',
    shortDescription: 'Extra large 60cm cuddle teddy bear with embroidered heart.',
    inStock: true,
    features: ['60cm Huggable Size', 'Child-Safe Materials', 'Free Personalized Tag'],
    dimensions: 'Height: 60 cm',
    isCustomizable: true,
    pastelBgColor: '#FFF1D7',
  },
  {
    id: 'plant-succulent-trio',
    name: 'Serene Succulent Garden Trio',
    category: 'live-plants',
    categoryLabel: 'Live Plants',
    price: 699,
    originalPrice: 899,
    rating: 4.7,
    reviewCount: 52,
    badge: 'Popular',
    image: '/src/assets/images/category_indoor_plants_1797684395751.webp',
    description:
      'A trio of hardy desert succulents (Echeveria, Haworthia, Jade) nestled in matching pastel ceramic pots on a bamboo drainage tray.',
    shortDescription: 'Trio of potted hardy succulents on natural bamboo tray.',
    inStock: true,
    features: ['Requires Watering Every 10 Days', 'Air Cleansing', 'Includes Bamboo Tray'],
    dimensions: 'Tray Length: 30 cm',
    isCustomizable: false,
    pastelBgColor: '#E4F2E4',
  },
];
