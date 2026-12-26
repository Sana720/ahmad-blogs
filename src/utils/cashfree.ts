import crypto from 'crypto';

export interface CashfreeCustomerDetails {
  customerId: string;
  customerEmail: string;
  customerPhone?: string;
  customerName?: string;
}

export interface CreateCashfreeOrderParams {
  orderId: string;
  amount: number;
  currency?: string;
  customer: CashfreeCustomerDetails;
  returnUrl: string;
  notifyUrl?: string;
  note?: string;
}

export interface CashfreeOrderResponse {
  paymentSessionId: string;
  orderId: string;
  cfOrderId: string;
  orderStatus: string;
  orderAmount: number;
  orderCurrency: string;
}

function getCashfreeConfig() {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  const rawEnv = (
    process.env.CASHFREE_ENV ||
    process.env.NEXT_PUBLIC_CASHFREE_ENV ||
    'TEST'
  )
    .toUpperCase()
    .trim();
  const isProd = rawEnv === 'PROD' || rawEnv === 'PRODUCTION' || rawEnv === 'LIVE';
  const baseUrl = isProd ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';

  return { appId, secretKey, env: isProd ? 'PROD' : 'TEST', baseUrl };
}

/**
 * Creates an order on Cashfree PG (API v2023-08-01).
 */
export async function createCashfreeOrder(
  params: CreateCashfreeOrderParams
): Promise<CashfreeOrderResponse> {
  const { appId, secretKey, baseUrl } = getCashfreeConfig();

  if (!appId || !secretKey) {
    throw new Error('Cashfree credentials missing (CASHFREE_APP_ID / CASHFREE_SECRET_KEY).');
  }

  let cleanPhone = params.customer.customerPhone?.replace(/\D/g, '') || '';
  if (cleanPhone.length > 10) {
    cleanPhone = cleanPhone.slice(-10);
  }
  if (!cleanPhone || cleanPhone.length !== 10) {
    cleanPhone = '9999999999';
  }

  const payload = {
    order_id: params.orderId,
    order_amount: Math.round(params.amount * 100) / 100,
    order_currency: params.currency || 'INR',
    customer_details: {
      customer_id: params.customer.customerId,
      customer_email: params.customer.customerEmail,
      customer_phone: cleanPhone,
      customer_name: params.customer.customerName || 'Customer',
    },
    order_meta: {
      return_url: params.returnUrl,
      notify_url: params.notifyUrl,
    },
    order_note: params.note || 'Ahmad Blogs Digital Product',
  };

  const response = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: {
      'x-client-id': appId,
      'x-client-secret': secretKey,
      'x-api-version': '2023-08-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('Cashfree Create Order Error:', data);
    throw new Error(data.message || 'Failed to create Cashfree order');
  }

  return {
    paymentSessionId: data.payment_session_id,
    orderId: data.order_id,
    cfOrderId: data.cf_order_id,
    orderStatus: data.order_status,
    orderAmount: data.order_amount,
    orderCurrency: data.order_currency,
  };
}

/**
 * Fetches order details from Cashfree to verify payment status.
 */
export async function getCashfreeOrder(orderId: string) {
  const { appId, secretKey, baseUrl } = getCashfreeConfig();

  const response = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}`, {
    method: 'GET',
    headers: {
      'x-client-id': appId,
      'x-client-secret': secretKey,
      'x-api-version': '2023-08-01',
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Failed to fetch Cashfree order ${orderId}`);
  }

  return data;
}

/**
 * Fetches individual payment attempts for an order.
 */
export async function getCashfreeOrderPayments(orderId: string) {
  const { appId, secretKey, baseUrl } = getCashfreeConfig();

  const response = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
    method: 'GET',
    headers: {
      'x-client-id': appId,
      'x-client-secret': secretKey,
      'x-api-version': '2023-08-01',
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Cryptographically verifies Cashfree webhook signature (HMAC-SHA256).
 */
export function verifyCashfreeWebhookSignature(
  rawBody: string,
  timestamp: string,
  signature: string
): boolean {
  const { secretKey } = getCashfreeConfig();
  if (!secretKey) return false;

  try {
    const signaturePayload = `${timestamp}${rawBody}`;
    const expectedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(signaturePayload)
      .digest('base64');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (err) {
    console.error('Cashfree signature verification failed:', err);
    return false;
  }
}
