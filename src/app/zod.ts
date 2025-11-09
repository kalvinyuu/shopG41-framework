import * as z from "zod"

export const format = z.object({
    name: z.string().min(1, "Name is required"),
    price: z.coerce.number().positive("Price must be positive"),
    image: z.string().url("Invalid image URL"),
    shopBy: z.enum(['mens', 'womens', 'kids'] )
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
    userId: z.number().or(z.null()),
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

export const User = z.object({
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
});

export const updateProductSchema = z.object({
    name: z.string().min(1, "Name is required"),
    price: z.coerce.number().positive("Price must be positive"),
    shopBy: z.enum(['mens', 'womens', 'kids']),
    image: z.union([z.string().url().optional(), z.instanceof(File).optional()]),
});

export const insertResultSchema = z.array(
  z.object({
    insertId: z.number(),
  })
);


export function centsToDollars(cents:number) {
    if (!Number.isFinite(cents)) {
        console.error('centsToDollars received a non-finite number:', cents);
        return "0.00"; // Return a safe default
    }
    const pounds = cents;
    return (pounds / 100).toFixed(2);
}

export function capitalizeFirstLetter(str: string ): string { 
  if (!str) {
    throw new Error ('Not a String');
  }
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function allUppercase(str: string ): string {
  if (!str) {
    throw new Error ('Not a String');
  }
  return str.toUpperCase();
}
