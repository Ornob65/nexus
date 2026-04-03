export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  image_url: string;
  stock_quantity?: number;
  isBestSeller?: boolean; // These can be derived or added as columns later
  isFlashDeal?: boolean;
  discountPrice?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Voucher {
  id: string;
  code: string;
  discount_percentage: number;
  is_active: boolean;
  expiration_date: string;
}
