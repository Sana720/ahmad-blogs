import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import admin from '@/utils/firebaseAdmin';
import { createCashfreeOrder } from '@/utils/cashfree';
import { Order, Plan } from '@/types/license';

const DEFAULT_USD_TO_INR = 85;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { planId, customerEmail, customerName, customerPhone, discountCode } = body;

    if (!planId || !customerEmail) {
      return NextResponse.json(
        { error: 'Missing required fields (planId, customerEmail)' },
        { status: 400 }
      );
    }

    const db = admin.firestore();
    const planDoc = await db.collection('plans').doc(planId).get();

    if (!planDoc.exists) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }

    const plan = planDoc.data() as Plan;
    if (!plan.active) {
      return NextResponse.json({ error: 'This plan is no longer available' }, { status: 400 });
    }

    const usdToInr = Number(process.env.USD_TO_INR_RATE) || DEFAULT_USD_TO_INR;
    const baseInrPrice =
      typeof plan.inrPrice === 'number' && plan.inrPrice > 0
        ? plan.inrPrice
        : plan.currency?.toUpperCase() === 'INR'
          ? plan.price
          : Math.round(plan.price * usdToInr);

    let finalInrPrice = baseInrPrice;
    const bodyCode = discountCode?.trim().toUpperCase();
    let appliedCode = '';

    if (bodyCode) {
      const couponQuery = await db
        .collection('coupons')
        .where('code', '==', bodyCode)
        .limit(1)
        .get();

      if (couponQuery.empty) {
        return NextResponse.json({ error: 'Invalid coupon code.' }, { status: 400 });
      }

      const couponData = couponQuery.docs[0].data();
      if (couponData.isActive === false) {
        return NextResponse.json({ error: 'This coupon is no longer active.' }, { status: 400 });
      }

      if (couponData.expiresAt) {
        const expiresDate =
          typeof couponData.expiresAt?.toDate === 'function'
            ? couponData.expiresAt.toDate()
            : new Date(couponData.expiresAt);
        if (!isNaN(expiresDate.getTime()) && expiresDate < new Date()) {
          return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
        }
      }

      if (
        typeof couponData.usageLimit === 'number' &&
        typeof couponData.timesUsed === 'number' &&
        couponData.timesUsed >= couponData.usageLimit
      ) {
        return NextResponse.json({ error: 'Coupon usage limit has been reached.' }, { status: 400 });
      }

      const discountPercentage = Number(couponData.discountPercentage) || 0;
      if (discountPercentage > 0) {
        finalInrPrice = Math.max(1, Math.round(baseInrPrice * (1 - discountPercentage / 100)));
        appliedCode = bodyCode;
      }
    }

    const origin = req.nextUrl.origin;
    const cashfreeOrderId = `cf_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const customerId = `cust_${crypto
      .createHash('sha256')
      .update(customerEmail.toLowerCase().trim())
      .digest('hex')
      .slice(0, 16)}`;

    const cfOrder = await createCashfreeOrder({
      orderId: cashfreeOrderId,
      amount: finalInrPrice,
      currency: 'INR',
      customer: {
        customerId,
        customerEmail: customerEmail.trim(),
        customerPhone,
        customerName: customerName?.trim() || 'Customer',
      },
      returnUrl: `${origin}/payment/success?order_id={order_id}&gateway=cashfree`,
      notifyUrl: `${origin}/api/cashfree/webhook`,
      note: `${plan.name} Plan`,
    });

    const now = new Date().toISOString();
    const newOrderRef = db.collection('orders').doc();
    const newOrder: Order = {
      id: newOrderRef.id,
      gateway: 'cashfree',
      cashfreeOrderId: cfOrder.orderId,
      cashfreeStatus: cfOrder.orderStatus,
      customerEmail: customerEmail.trim(),
      customerName: customerName?.trim() || '',
      productId: plan.productId || 'default-product',
      planId: planDoc.id,
      amount: finalInrPrice,
      currency: 'INR',
      paymentStatus: 'PENDING',
      createdAt: now,
      updatedAt: now,
      ...(appliedCode && {
        discountCode: appliedCode,
        originalAmount: baseInrPrice,
      }),
    };

    await newOrderRef.set(newOrder);

    return NextResponse.json({
      orderId: cfOrder.orderId,
      paymentSessionId: cfOrder.paymentSessionId,
      amount: finalInrPrice,
      currency: 'INR',
    });
  } catch (error: any) {
    console.error('Error in cashfree create-order:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create Cashfree order' },
      { status: 500 }
    );
  }
}
