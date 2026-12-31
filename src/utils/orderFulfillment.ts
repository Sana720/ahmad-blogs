import type admin from 'firebase-admin';
import { sendLicenseEmail } from '@/utils/resend';
import { License, LicenseStatus, Order } from '@/types/license';

export function generateLicenseKey(productId?: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const block = () => {
    let result = '';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };
  const prefix = productId === 'website-password-protector' ? 'WPP' : 'CPLP';
  return `${prefix}-${block()}-${block()}-${block()}`;
}

interface FulfillOrderParams {
  db: admin.firestore.Firestore;
  orderDoc: admin.firestore.DocumentSnapshot;
  gateway: 'paypal' | 'cashfree';
  transactionId: string;
  gatewayStatus: string;
}

export interface FulfillOrderResult {
  licenseKey: string;
  customerEmail: string;
  planName: string;
  alreadyFulfilled: boolean;
}

/**
 * Idempotently fulfills a paid order: creates a license, marks the order COMPLETED,
 * and sends the license email.
 */
export async function fulfillOrder({
  db,
  orderDoc,
  gateway,
  transactionId,
  gatewayStatus,
}: FulfillOrderParams): Promise<FulfillOrderResult> {
  const order = orderDoc.data() as Order;

  const planDoc = await db.collection('plans').doc(order.planId).get();
  const plan = (planDoc.data() as Record<string, any>) || {};
  const planName = plan.name || 'Digital Product';

  // Idempotency: if already completed, return the existing license key
  if (order.paymentStatus === 'COMPLETED' && order.licenseId) {
    const existingLicenseDoc = await db.collection('licenses').doc(order.licenseId).get();
    const existingKey = existingLicenseDoc.data()?.key;
    if (existingKey) {
      return {
        licenseKey: existingKey,
        customerEmail: order.customerEmail,
        planName,
        alreadyFulfilled: true,
      };
    }
  }

  let productName = 'Digital Product';
  if (order.productId) {
    const productDoc = await db.collection('products').doc(order.productId).get();
    if (productDoc.exists) {
      productName = productDoc.data()?.title || productName;
    }
  }

  let expiresAt: string | null = null;
  if (!plan.lifetime && plan.durationDays) {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + plan.durationDays);
    expiresAt = expirationDate.toISOString();
  }

  const licenseKey = generateLicenseKey(order.productId);
  const newLicenseRef = db.collection('licenses').doc();
  const now = new Date().toISOString();

  const newLicense: License = {
    id: newLicenseRef.id,
    key: licenseKey,
    productId: order.productId || 'default-product',
    planId: order.planId,
    orderId: orderDoc.id,
    customerEmail: order.customerEmail,
    status: 'ACTIVE' as LicenseStatus,
    activated: false,
    activationCount: 0,
    maxDevices: plan.maxDevices || 1,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  };

  const batch = db.batch();
  batch.set(newLicenseRef, newLicense);

  const orderUpdate: Record<string, any> = {
    paymentStatus: 'COMPLETED',
    licenseId: newLicenseRef.id,
    updatedAt: now,
  };

  if (gateway === 'cashfree') {
    orderUpdate.cashfreePaymentId = transactionId;
    orderUpdate.cashfreeStatus = gatewayStatus;
  } else {
    orderUpdate.paypalTransactionId = transactionId;
    orderUpdate.paypalStatus = gatewayStatus;
  }

  batch.update(orderDoc.ref, orderUpdate);
  await batch.commit();

  try {
    const emailRes = await sendLicenseEmail(
      order.customerEmail,
      order.customerName,
      planName,
      licenseKey,
      productName
    );
    if (!emailRes.success) {
      console.error('sendLicenseEmail returned error:', emailRes.error);
    }
  } catch (err) {
    console.error('Failed to send license email:', err);
  }

  return {
    licenseKey,
    customerEmail: order.customerEmail,
    planName,
    alreadyFulfilled: false,
  };
}
