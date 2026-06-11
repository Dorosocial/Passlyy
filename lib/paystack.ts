import crypto from 'crypto';

export const PLANS = {
  pro: {
    name: 'Pro',
    amountPesewas: 15000,
    amountDisplay: 'GH₵150',
    currency: 'GHS',
    durationDays: 30,
    description: 'Unlimited study sets, spaced repetition, offline mode, AI tutor chat',
  },
  premium: {
    name: 'Premium',
    amountPesewas: 30000,
    amountDisplay: 'GH₵300',
    currency: 'GHS',
    durationDays: 30,
    description: 'Everything in Pro plus study rooms, course library, past questions',
  },
} as const;

export type PlanId = keyof typeof PLANS;

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  return hash === signature;
}

export async function initializeTransaction(params: {
  email: string;
  amountPesewas: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, string>;
  currency?: string;
}) {
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountPesewas,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
      currency: params.currency ?? 'GHS',
      channels: ['mobile_money', 'card', 'bank'],
    }),
  });

  const data = await res.json();
  if (!data.status) throw new Error(data.message ?? 'Paystack init failed');
  return data as { data: { authorization_url: string; access_code: string; reference: string } };
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    }
  );

  const data = await res.json();
  if (!data.status) throw new Error(data.message ?? 'Verification failed');
  return data as {
    data: {
      status: string;
      reference: string;
      amount: number;
      currency: string;
      metadata: { user_id?: string; plan?: string };
    };
  };
}

export function generateReference(userId: string): string {
  return `passly_${userId.replace(/-/g, '').slice(0, 8)}_${Date.now()}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
