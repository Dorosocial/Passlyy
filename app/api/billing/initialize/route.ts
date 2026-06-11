import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { initializeTransaction, generateReference, PLANS, type PlanId } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const { plan } = await req.json();

    if (!plan || !(plan in PLANS)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase
      .from('profiles')
      .select('email, subscription_tier')
      .eq('id', user.id)
      .single();

    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    const planConfig = PLANS[plan as PlanId];
    const reference = generateReference(user.id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
    const callbackUrl = `${appUrl}/api/billing/callback?reference=${reference}`;

    const result = await initializeTransaction({
      email: (profile.email ?? user.email)!,
      amountPesewas: planConfig.amountPesewas,
      reference,
      callbackUrl,
      metadata: {
        user_id: user.id,
        plan,
        plan_name: planConfig.name,
      },
      currency: planConfig.currency,
    });

    return NextResponse.json({
      authorization_url: result.data.authorization_url,
      reference,
    });
  } catch (err) {
    console.error('Billing init error:', err);
    return NextResponse.json({ error: 'Failed to initialise payment' }, { status: 500 });
  }
}
