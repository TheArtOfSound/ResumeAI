import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getSessionId } from '@/lib/session';
import { getSettings } from '@/lib/settings';

export async function POST(req: Request) {
  try {
    const sessionId = await getSessionId();
    const settings = getSettings();
    const stripeSecretKey = settings.stripeSecretKey || process.env.STRIPE_SECRET_KEY;
    const priceId = settings.stripePriceId || process.env.STRIPE_PRO_PRICE_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000';

    if (!stripeSecretKey || !priceId) {
      console.warn('Stripe is not configured.');
      return NextResponse.json({ url: `${appUrl}?error=stripe_not_configured` });
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2026-01-28.clover', // Use latest stable API version
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${appUrl}?success=true`,
      cancel_url: `${appUrl}?canceled=true`,
      client_reference_id: sessionId,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
