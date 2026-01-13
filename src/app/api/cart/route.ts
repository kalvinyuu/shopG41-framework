import { NextResponse } from 'next/server';
import { getSupabaseUser } from "@business-logic/lib/supabase-auth";
import dragonfly from "@business-logic/lib/dragonfly";

export async function GET(_req: Request) {
  const user = await getSupabaseUser();
  const userId = user?.id;

  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    const cart = await dragonfly.get(`cart:${userId}:cartDetails`);
    return NextResponse.json(cart ? JSON.parse(cart) : {});
  } catch (error) {
    console.error('[CART_GET]', error);
    return new NextResponse('Internal error', { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSupabaseUser();
  const userId = user?.id;

  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    const { action, payload } = await req.json();
    const cartKey = `cart:${userId}:cartDetails`;
    const cart = await dragonfly.get(cartKey);
    let cartDetails = cart ? JSON.parse(cart) : {};

    switch (action) {
      case 'ADD_ITEM':
        cartDetails[payload.id] = { ...payload, quantity: (cartDetails[payload.id]?.quantity || 0) + 1 };
        break;
      case 'REMOVE_ITEM':
        delete cartDetails[payload.id];
        break;
      case 'UPDATE_QUANTITY':
        if (cartDetails[payload.id]) {
          cartDetails[payload.id].quantity = payload.quantity;
        }
        break;
      case 'SET_CART':
        cartDetails = payload;
        break;

      default:
        return new NextResponse('Invalid action', { status: 400 });
    }

    await dragonfly.set(cartKey, JSON.stringify(cartDetails));
    return NextResponse.json(cartDetails);
  } catch (error) {
    console.error('[CART_POST]', error);
    return new NextResponse('Internal error', { status: 500 });
  }
}
