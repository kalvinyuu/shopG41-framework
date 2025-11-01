import { stripe } from '../../lib/stripe'
import { validateCartItems } from 'use-shopping-cart/utilities'
import { db }  from "@/db/index";
import { productCatalouge } from '@/db/schema';
import { NextRequest, NextResponse } from 'next/server';

/*
interface ProductData {
  data: any[]; // Replace 'any' with the actual type if known
}

interface CartItem {
  id: string;
  price_id: string;
  name: string;
  price: number;
  currency: string;
  image: string;
  quantity: number;
  value: number;
  timestamp: string;
  price_data: any; // Replace 'any' with the actual type if known
  product_data: ProductData;
  formattedValue: string;
  formattedPrice: string;
} */

export async function POST(req: NextRequest) {
  /* 1.  Cart sent by use-shopping-cart */
  const cartProducts: Record<string, any> = await req.json();

  /* 2.  Build inventory array that matches Stripe’s shape */
  const rows = await db.select().from(productCatalouge);
  const inventory = rows.map((p) => ({
    id:       p.id,          
	price_id: p.price_id,
    name:     p.name,
    price:    p.price * 100, // in cents
    currency: 'gbp',
    image:    p.image,
    description: p.name,              // optional
    inUse:    p.inUse, // Include inUse status
  }));

  /* 3.  Create line_items from validated cart */
  const line_items = validateCartItems(inventory, cartProducts);

  /* 4.  Metadata you were already collecting */
  const allProductData = Object.values(cartProducts).map(
    (item) => item.product_metadata?.data ?? {}
  );

  /* 5.  Create Stripe Checkout session */
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    submit_type: 'pay',
    line_items,
    shipping_address_collection: { allowed_countries: ['GB'] },
    metadata: { data: JSON.stringify(allProductData) },
  });
  
  return NextResponse.json({ sessionId: session.id });
}
