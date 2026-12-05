import { NextRequest, NextResponse } from 'next/server';
import admin from '@/utils/firebaseAdmin';
import { sendContactNotificationEmail } from '@/utils/resend';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { reason, details, email } = body || {};

    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    const cleanDetails = typeof details === 'string' ? details.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanReason && !cleanDetails) {
      return NextResponse.json(
        { error: 'Please select a reason or share some feedback before sending.' },
        { status: 400 }
      );
    }

    if (cleanReason === 'Other' && !cleanDetails) {
      return NextResponse.json(
        { error: 'Please share a quick note when selecting "Other".' },
        { status: 400 }
      );
    }

    if (cleanEmail && !cleanEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address or leave it blank.' },
        { status: 400 }
      );
    }

    let docId: string | null = null;
    try {
      if (admin.apps.length) {
        const docRef = await admin.firestore().collection('uninstall_feedback').add({
          product: 'google-chrome-profile-lock',
          reason: cleanReason || 'Not specified',
          details: cleanDetails,
          email: cleanEmail || null,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          source: 'uninstall_profile_lock_page',
        });
        docId = docRef.id;

        // Also save to 'contacts' so it appears in /admin/contacts
        await admin.firestore().collection('contacts').add({
          name: 'Profile Lock Uninstall Feedback',
          email: cleanEmail || 'noreply@ahmadblogs.com',
          message: `Product: Google Chrome Profile Lock\nReason: ${cleanReason || 'Not specified'}\nDetails: ${cleanDetails || '(none)'}`,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          source: 'uninstall_profile_lock_page',
        });
      }
    } catch (dbError) {
      console.error('Failed to save uninstall feedback to Firestore:', dbError);
    }

    const emailMessage = [
      'Product: Google Chrome Profile Lock',
      `Reason: ${cleanReason || 'Not specified'}`,
      cleanDetails ? `Details:\n${cleanDetails}` : 'Details: (none)',
      `User Email: ${cleanEmail || '(not provided)'}`,
    ].join('\n\n');

    const emailResult = await sendContactNotificationEmail({
      name: 'Profile Lock Uninstall Feedback',
      email: cleanEmail || 'noreply@ahmadblogs.com',
      message: emailMessage,
    });

    if (!emailResult.success) {
      console.error('Failed to send uninstall feedback email:', emailResult.error);
    }

    return NextResponse.json({
      success: true,
      id: docId,
      emailSent: emailResult.success,
      message: 'Thank you for your feedback!',
    });
  } catch (error: unknown) {
    console.error('Uninstall feedback submission error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to submit feedback. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
