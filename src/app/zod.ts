import * as z from "zod"

export const format = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().positive("Price must be positive"),
  image: z.string().url("Invalid image URL"),
  shopBy: z.enum(['mens', 'womens', 'kids'])
})

export const bannerInsertSchema = z.object({
  id: z.number().positive(),
  image_id: z.number().positive(),
  type: z.enum(['banner-product', 'banner-promotional', 'banner-hero']),
  linkUrl: z.string().url().max(255).optional().nullable(),
  startDate: z.date().nullable().optional(),
  endDate: z.date().nullable().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().default(0).optional(),
  tenantId: z.number().positive(),
});

export const Order = z.object({
  id: z.number(),
  customerId: z.number().or(z.null()),
  addressId: z.number(),
  orderDate: z.string(),
  totalAmount: z.number(),
  orderStatus: z.literal("Your order has been received.")
    .or(z.literal("Your order has been shipped."))
})

export const Product = z.object({
  id: z.number(),
  name: z.string(),
  image: z.string(),
  shopBy: z.string(),
  price: z.number(),
  price_id: z.string(),
  inUse: z.boolean(),
});

export const Image = z.object({
  id: z.number(),
  url: z.string(),
  width: z.number(),
  height: z.number(),
  name: z.string(),
  type: z.string(),
  productId: z.number().nullable(),
  product: Product.optional(),
});

export const Customer = z.object({
  id: z.number(),
  authId: z.string(),
  email: z.string().or(z.null()),
  authName: z.string().or(z.null()),
})

export const TenantSchema = z.object({
  id: z.number(),
  name: z.string(),
  hostname: z.string(),
  stripeAccountId: z.string().nullable(),
  plan: z.enum(['taste', 'essential', 'pro']),
  subscriptionStatus: z.enum(['active', 'trialing', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid']).nullable().optional(),
  productLimit: z.number(),
  storeLimit: z.number(),
  applicationFeePercent: z.number(),
  applicationFeeFixed: z.number(),
  showAds: z.boolean(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().positive("Price must be positive"),
  shopBy: z.enum(['mens', 'womens', 'kids']),
  image: z.union([z.string().url().optional(), z.instanceof(File).optional()]),
});

export const SizeSchema = z.object({
  id: z.number(),
  size: z.string(),
  tenantId: z.number(),
});

export const RibbonSchema = z.object({
  id: z.number(),
  ribbon: z.string(),
  tenantId: z.number(),
});

export const SizeRibbonChartSchema = z.object({
  sizes: z.array(SizeSchema),
  ribbons: z.array(RibbonSchema),
});

export const AddressSchema = z.object({
  id: z.number(),
  name: z.string(),
  streetAddress: z.string(),
  city: z.string(),
  postCode: z.string(),
  country: z.string(),
  customerId: z.number().nullable(),
  tenantId: z.number(),
});

export const SpecificItemSchema = z.object({
  id: z.number(),
  productId: z.number(),
  size: z.string(),
  colour: z.number(),
  ribbon: z.number().nullable(),
  message: z.string().nullable(),
  tenantId: z.number(),
});

export const insertResultSchema = z.array(
  z.object({
    insertId: z.number(),
  })
);


export function centsToDollars(cents: number) {
  if (!Number.isFinite(cents)) {
    console.error('centsToDollars received a non-finite number:', cents);
    return "0.00"; // Return a safe default
  }
  const pounds = cents;
  return (pounds / 100).toFixed(2);
}

export function capitalizeFirstLetter(str: string): string {
  if (!str) {
    throw new Error('Not a String');
  }
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export const createTenantSchema = z.object({
  name: z.string().min(3, "Store name must be at least 3 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Store name can only contain lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen."),
});

export function allUppercase(str: string): string {
  if (!str) {
    throw new Error('Not a String');
  }
  return str.toUpperCase();
}
