import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyTransaction, PLANS, addDays, type PlanId } from '@/lib/paystack';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get('reference');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';

  if (!reference) {
    return NextResponse.redirect(`${appUrl}/upgrade?error=missing_reference`);
  }

  try {
    const result = await verifyTransaction(reference);

    if (result.data.status !== 'success') {
      return NextResponse.redirect(`${appUrl}/upgrade?error=payment_failed`);
    }

    const { user_id, plan } = result.data.metadata;

    if (!user_id || !plan || !(plan in PLANS)) {
      return NextResponse.redirect(`${appUrl}/upgrade?error=invalid_metadata`);
    }

    const supabase = await createClient();

    // Idempotent — upsert ignores duplicate reference
    await supabase
      .from('billing_events')
      .upsert(
        {
          paystack_reference: reference,
          event_type: 'charge.success',
          payload: result.data,
        },
        { onConflict: 'paystack_reference', ignoreDuplicates: true }
      );

    const planConfig = PLANS[plan as PlanId];
    const expiresAt = addDays(new Date(), planConfig.durationDays);

    await supabase
      .from('profiles')
      .update({ subscription_tier: plan })
      .eq('id', user_id);

    await supabase
      .from('subscriptions')
      .upsert(
        {
          user_id,
          plan,
          status: 'active',
          paystack_reference: reference,
          amount_pesewas: result.data.amount,
          currency: result.data.currency,
          expires_at: expiresAt.toISOString(),
        },
        { onConflict: 'paystack_reference' }
      );

    return NextResponse.redirect(
      `${appUrl}/settings?success=subscribed&plan=${plan}`
    );
  } catch (err) {
    console.error('Billing callback error:', err);
    return NextResponse.redirect(`${appUrl}/upgrade?error=verification_failed`);
  }
}
