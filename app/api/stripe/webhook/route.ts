import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { updateUser, getUsers } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export async function POST(req: Request) {
  const settings = getSettings();
  const stripeSecretKey = settings.stripeSecretKey || process.env.STRIPE_SECRET_KEY;
  const webhookSecret = settings.stripeWebhookSecret || process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeSecretKey || !webhookSecret) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 400 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2026-01-28.clover',
  });

  const sig = req.headers.get('stripe-signature');
  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const body = await req.text();
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;
    const customerId = session.customer as string;

    if (userId) {
      updateUser(userId, { isPro: true, stripeCustomerId: customerId });
    }
  } else if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId = subscription.customer as string;

    // Find user by customerId
    const users = getUsers();
    for (const [userId, user] of Object.entries(users)) {
      if (user.stripeCustomerId === customerId) {
        updateUser(userId, { isPro: false });
        break;
      }
    }
  }

  return NextResponse.json({ received: true });
}
