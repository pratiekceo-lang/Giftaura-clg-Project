export type CategoryId =
  | 'cakes'
  | 'chocolates'
  | 'teddy-bears'
  | 'live-plants'
  | 'bouquets'
  | 'personalized-gifts'
  | 'hampers'
  | 'birthday-gifts';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: 'Bestseller' | 'Popular' | 'Exclusive' | 'New';
  image: string;
  thumbnailImages?: string[];
  description: string;
  shortDescription: string;
  inStock: boolean;
  stock?: number;
  createdAt?: string;
  features?: string[];
  dimensions?: string;
  isCustomizable?: boolean;
  pastelBgColor?: string;
}

export interface CartItem {
  id: string; // unique item id: product.id + options hash
  productId: string;
  product: Product;
  quantity: number;
  price: number;
  giftWrap?: boolean;
  giftMessage?: string;
  recipientName?: string;
  deliveryDate?: string;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  flatDiscount?: number;
  description: string;
  minSpend?: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  giftWrapTotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeDeliveryThreshold: number;
  amountNeededForFreeDelivery: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  recipientName?: string;
  giftMessage?: string;
  deliveryDate?: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  totals: CartTotals;
  shippingAddress: ShippingAddress;
  paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking';
  status: 'Confirmed' | 'Preparing' | 'Out for Delivery' | 'Delivered';
  estimatedDelivery: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  savedAddresses: ShippingAddress[];
}
