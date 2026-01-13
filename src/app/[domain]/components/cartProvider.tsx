'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from "@business-logic/lib/supabase";
import { CartProvider as USCProvider, useShoppingCart } from 'use-shopping-cart'

function CartSyncer() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);
  const { cartDetails, loadCart } = useShoppingCart();
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // Load cart from server on initial render or user change
  useEffect(() => {
    if (user && !isCartLoaded) {
      fetch('/api/cart')
        .then(res => res.json())
        .then(data => {
          loadCart(data);
          setIsCartLoaded(true);
        })
        .catch(error => console.error("Failed to load cart from server:", error));
    }
  }, [user, isCartLoaded, loadCart]);

  // Sync cart to server whenever cartDetails change
  useEffect(() => {
    if (user && isCartLoaded) {
      fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SET_CART', payload: cartDetails })
      })
        .catch(error => console.error("Failed to sync cart to server:", error));
    }
  }, [cartDetails, user, isCartLoaded]);

  return null; // This component does not render anything
}

function CartProvider({ children }: { children: React.ReactNode }) {
  return (
    <USCProvider
      cartMode="checkout-session"
      stripe={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!}
      currency={'GBP'}
      shouldPersist={false} // Disable use-shopping-cart's local persistence
    >
      <CartSyncer />
      {children}
    </USCProvider>
  )
}

export default CartProvider
