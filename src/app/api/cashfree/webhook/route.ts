import { NextRequest, NextResponse } from 'next/server';
import admin from '@/utils/firebaseAdmin';
import { verifyCashfreeWebhookSignature } from '@/utils/cashfree';
import { fulfillOrder } from '@/utils/orderFulfillment';
import { Order } from '@/types/license';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const timestamp = req.headers.get('x-webhook-timestamp') || '';
    const signature = req.headers.get('x-webhook-signature') || '';

    if (!timestamp || !signature || !verifyCashfreeWebhookSignature(rawBody, timestamp, signature)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.type || '';
    const orderId = payload?.data?.order?.order_id;
    const paymentStatus = (payload?.data?.payment?.payment_status || '').toUpperCase();
    const cfPaymentId = String(payload?.data?.payment?.cf_payment_id || orderId || '');

    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK' || paymentStatus === 'SUCCESS') {
      const db = admin.firestore();
      const ordersSnapshot = await db
        .collection('orders')
        .where('cashfreeOrderId', '==', orderId)
        .limit(1)
        .get();

      if (!ordersSnapshot.empty) {
        const orderDoc = ordersSnapshot.docs[0];
        const order = orderDoc.data() as Order;
        const paidAmount = Number(payload?.data?.order?.order_amount || order.amount);

        if (Math.abs(order.amount - paidAmount) <= 0.5) {
          await fulfillOrder({
            db,
            orderDoc,
            gateway: 'cashfree',
            transactionId: cfPaymentId,
            gatewayStatus: 'PAID',
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error in cashfree webhook:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
