import { NextRequest, NextResponse } from "next/server";
import { stripe } from '../../lib/stripe';
import { validateCartItems } from 'use-shopping-cart/utilities';
import { db }  from "@/db/index";
import { productCatalouge } from '@/db/schema';
import { getTenantStripeAccountId } from "@/app/utils";

export async function POST(req: NextRequest) {
  const cartProducts: Record<string, any> = await req.json();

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

  const line_items = validateCartItems(inventory, cartProducts);

  const allProductData = Object.values(cartProducts).map(
    (item) => item.product_metadata?.data ?? {}
  );

  const stripeAccountId = await getTenantStripeAccountId();

  if (!stripeAccountId) {
    return NextResponse.json({ error: "Stripe account not connected for this tenant." }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    submit_type: 'pay',
    line_items,
    shipping_address_collection: { allowed_countries: ['GB'] },
    metadata: { data: JSON.stringify(allProductData) },
  }, {
    stripeAccount: stripeAccountId,
  });
  
  return NextResponse.json({ sessionId: session.id });
}