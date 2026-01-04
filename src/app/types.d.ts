export type Images = {
  id: number;
  url: string;
  width: number;
  height: number;
  name: string;
  type: string;
  productId: number | null;
};

export type Size = {
  id: number;
  size: string;
}[];

export type Colour = {
  id: number;
  colour: string;
}[];

export type Ribbon = {
  id: number;
  ribbon: string;
}[];

export type CartItem = {
  id: number;
  name: string;
  image: string;
  price: number;
  shopBy: string;
  size: string;
  size_id: number;
  colour: string;
  colour_id: number;
  ribbon: string | null;
  ribbon_id: number | null;
};

export type Cart = CartItem[];

export type Product = {
  id: number;
  name: string;
  image: string;
  price: number;
  shopBy: string;
  price_id: string;
  inUse: boolean;
  currency?: "GBP"; //added this to try and fix
};

export type ProductCatalouge = Product[];

export type Item = {
  id: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
};

export type Customer = {
  id: number;
  authId: string;
  email: string | null;
  authName: string | null;
};
export type StripeProduct = {
  id: number;
  price_id: string;
  name: string;
  price: number;
  currency: string;
  image: string;
};

export type ColourTable = { id: number; colour: string }[];

export type Orders = {
  id: number;
  customerId: number | null;
  addressId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
};

const OrderStat = {
  Received: "Your order has been received.",
  Shipped: "Your order has been shipped.",
} as const;

export type OrderStat = (typeof OrderStat)[keyof typeof OrderStat];

export type OrderItems = {
  id: number;
  orderId: number;
  specificItemId: number;
  price: string;
}[];

export type Addresses = {
  id: number;
  customerId: number | null;
  name: string;
  streetAddress: string;
  city: string;
  postCode: string;
  country: string;
};

export type SpecificItem = {
  id: number;
  productId: number;
  size: string;
  colour: number;
  ribbon?: number | null;
  message?: string | null;
};

export type Banners = {
  id: number;
  image_id: number;
  type: string
  linkUrl: string | null;
  startDate: Date | null;
  endDate: Date | null;
  isActive: boolean;
  displayOrder: number;
  tenantId: number;
};

export type BannersWithImages = {
  banners: Banners;
  images: Images;
};


export type ImageProductRelation = {
  images: Images;
  product_catalouge: Product | null;
};
// Create a type for the roles
export type Roles = 'admin' | 'moderator'

export type Tenant = {
  id: number;
  name: string;
  hostname: string;
  stripeAccountId: string | null;
  plan: 'taste' | 'essential' | 'pro';
  subscriptionStatus: string | null;
  productLimit: number;
  storeLimit: number;
  applicationFeePercent: number;
  applicationFeeFixed: number;
  showAds: boolean;
};

declare global {
  interface CustomJwtSessionClaims {
    metadata: {
      role?: Roles
    }
  }
}
