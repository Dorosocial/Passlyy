import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyWebhookSignature, PLANS, addDays, type PlanId } from '@/lib/paystack';

// Paystack sends webhooks for events we should act on asynchronously.
// The callback route handles the synchronous redirect flow — this handles
// cases where the user closed the tab before the redirect completed.
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: { event: string; data: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }

  // Only care about successful charges
  if (event.event !== 'charge.success') {
    return NextResponse.json({ received: true });
  }

  const charge = event.data as {
    reference: string;
    status: string;
    amount: number;
    currency: string;
    metadata?: { user_id?: string; plan?: string };
  };

  if (charge.status !== 'success') return NextResponse.json({ received: true });

  const userId = charge.metadata?.user_id;
  const plan = charge.metadata?.plan;

  if (!userId || !plan || !(plan in PLANS)) {
    return NextResponse.json({ received: true });
  }

  const supabase = await createClient();

  // Idempotency — if we already processed this reference, do nothing
  const { data: existing } = await supabase
    .from('billing_events')
    .select('id')
    .eq('paystack_reference', charge.reference)
    .maybeSingle();

  if (existing) return NextResponse.json({ received: true });

  // Record event first to prevent re-processing if subsequent steps fail
  await supabase.from('billing_events').insert({
    paystack_reference: charge.reference,
    event_type: 'charge.success',
    payload: charge,
  });

  const planConfig = PLANS[plan as PlanId];
  const expiresAt = addDays(new Date(), planConfig.durationDays);

  await supabase
    .from('profiles')
    .update({ subscription_tier: plan })
    .eq('id', userId);

  await supabase
    .from('subscriptions')
    .upsert(
      {
        user_id: userId,
        plan,
        status: 'active',
        paystack_reference: charge.reference,
        amount_pesewas: charge.amount,
        currency: charge.currency,
        expires_at: expiresAt.toISOString(),
      },
      { onConflict: 'paystack_reference' }
    );

  return NextResponse.json({ received: true });
}
