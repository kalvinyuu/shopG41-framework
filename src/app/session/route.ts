import { NextRequest, NextResponse } from "next/server";
import { stripe } from '@business-logic/lib/stripe';
import { validateCartItems } from 'use-shopping-cart/utilities';
import { db } from "@business-logic/db/index";
import { productCatalouge } from "@business-logic/db/schema";
import { getTenantDetails } from "@business-logic/domainUtils";

export async function POST(req: NextRequest) {
  const cartProducts: Record<string, any> = await req.json();

  const rows = await db.select().from(productCatalouge);
  const inventory = rows.map((p) => ({
    id: p.id,
    price_id: p.price_id,
    name: p.name,
    price: p.price * 100, // in cents
    currency: 'gbp',
    image: p.image,
    description: p.name,              // optional
    inUse: p.inUse, // Include inUse status
  }));

  const line_items = validateCartItems(inventory, cartProducts);

  const allProductData = Object.values(cartProducts).map(
    (item) => item.product_metadata?.data ?? {}
  );

  const tenant = await getTenantDetails();

  if (!tenant || !tenant.stripeAccountId) {
    return NextResponse.json({ error: "Stripe account not connected for this tenant." }, { status: 400 });
  }

  // Calculate Application Fee
  // Fee = (Total Amount * Percent / 100) + Fixed Fee
  // Total Amount is sum of line_items
  const totalAmount = line_items.reduce((sum, item: any) => sum + ((item.price_data?.unit_amount || item.amount || item.price) * item.quantity), 0);

  const feePercent = tenant.plan?.applicationFeePercent || 2.5; // Default to 2.5 if plan not found
  const feeFixed = tenant.plan?.applicationFeeFixed || 20; // Default to 20p if plan not found

  const applicationFeeAmount = Math.round((totalAmount * (feePercent / 100)) + feeFixed);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    submit_type: 'pay',
    line_items,
    shipping_address_collection: { allowed_countries: ['GB'] },
    payment_intent_data: {
      application_fee_amount: applicationFeeAmount,
    },
    metadata: { data: JSON.stringify(allProductData) },
  }, {
    stripeAccount: tenant.stripeAccountId,
  });

  return NextResponse.json({ sessionId: session.id });
}