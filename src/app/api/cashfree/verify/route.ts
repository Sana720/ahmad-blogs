import { NextRequest, NextResponse } from 'next/server';
import admin from '@/utils/firebaseAdmin';
import { getCashfreeOrder, getCashfreeOrderPayments } from '@/utils/cashfree';
import { fulfillOrder } from '@/utils/orderFulfillment';
import { Order } from '@/types/license';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'Missing orderId' }, { status: 400 });
    }

    const db = admin.firestore();
    const ordersSnapshot = await db
      .collection('orders')
      .where('cashfreeOrderId', '==', orderId)
      .limit(1)
      .get();

    if (ordersSnapshot.empty) {
      return NextResponse.json({ error: 'Order not found in system' }, { status: 404 });
    }

    const orderDoc = ordersSnapshot.docs[0];
    const order = orderDoc.data() as Order;

    const cfOrder = await getCashfreeOrder(orderId);
    const cfStatus = (cfOrder.order_status || '').toUpperCase();

    if (cfStatus !== 'PAID') {
      return NextResponse.json(
        {
          success: false,
          status: cfStatus,
          error: `Payment not completed (status: ${cfStatus || 'UNKNOWN'})`,
        },
        { status: 400 }
      );
    }

    const cfAmount = Number(cfOrder.order_amount);
    const cfCurrency = (cfOrder.order_currency || '').toUpperCase();

    if (Math.abs(order.amount - cfAmount) > 0.5 || order.currency.toUpperCase() !== cfCurrency) {
      await orderDoc.ref.update({
        paymentStatus: 'FAILED',
        cashfreeStatus: 'AMOUNT_MISMATCH',
        updatedAt: new Date().toISOString(),
      });
      return NextResponse.json(
        { error: 'Payment amount mismatch. Fulfillment rejected.' },
        { status: 400 }
      );
    }

    let paymentId = String(cfOrder.cf_order_id || orderId);
    try {
      const payments = await getCashfreeOrderPayments(orderId);
      const successPayment = payments.find(
        (p: any) => (p.payment_status || '').toUpperCase() === 'SUCCESS'
      );
      if (successPayment?.cf_payment_id) {
        paymentId = String(successPayment.cf_payment_id);
      }
    } catch {
      // Non-fatal: fallback to cf_order_id
    }

    const result = await fulfillOrder({
      db,
      orderDoc,
      gateway: 'cashfree',
      transactionId: paymentId,
      gatewayStatus: cfStatus,
    });

    return NextResponse.json({
      success: true,
      licenseKey: result.licenseKey,
      customerEmail: result.customerEmail,
      planName: result.planName,
    });
  } catch (error: any) {
    console.error('Error in cashfree verify:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
