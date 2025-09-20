// Email and notification service using SendGrid - based on SendGrid integration blueprint
import { MailService } from '@sendgrid/mail';
import { getFirestore } from "firebase-admin/firestore";
import { getApps } from "firebase-admin/app";

// Initialize SendGrid
let mailService: MailService | null = null;
let db: any = null;

// Initialize Firebase connection (reuse existing if available)
if (getApps().length > 0) {
  db = getFirestore();
}

if (process.env.SENDGRID_API_KEY) {
  try {
    mailService = new MailService();
    mailService.setApiKey(process.env.SENDGRID_API_KEY);
    console.log('✅ SendGrid email service initialized');
  } catch (error) {
    console.error('❌ Failed to initialize SendGrid:', error);
  }
} else {
  console.warn('⚠️ SENDGRID_API_KEY not found - email notifications will not work');
}

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

interface NotificationData {
  userId: string;
  type: "withdrawal_approved" | "withdrawal_rejected" | "order_status" | "payment" | "system" | "marketing";
  title: string;
  message: string;
  data?: Record<string, any>;
  priority?: "low" | "medium" | "high" | "urgent";
  emailTemplate?: {
    subject: string;
    text?: string;
    html?: string;
  };
}

// Send email notification
export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!mailService) {
    console.warn('SendGrid not configured - skipping email');
    return false;
  }

  try {
    await mailService.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text || undefined,
      html: params.html || undefined,
    });
    console.log(`📧 Email sent successfully to ${params.to}`);
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

// Create in-app notification
export async function createNotification(notificationData: NotificationData): Promise<string | null> {
  if (!db) {
    console.error('Firebase not initialized - cannot create notification');
    return null;
  }

  try {
    const notification = {
      userId: notificationData.userId,
      type: notificationData.type,
      title: notificationData.title,
      message: notificationData.message,
      data: notificationData.data || {},
      read: false,
      emailSent: false,
      smsSent: false,
      pushSent: false,
      priority: notificationData.priority || "medium",
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection('notifications').add(notification);
    console.log(`🔔 Notification created for user ${notificationData.userId}: ${notificationData.title}`);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
}

// Send email + create in-app notification
export async function sendNotificationWithEmail(
  notificationData: NotificationData, 
  userEmail: string, 
  fromEmail: string = 'notifications@vainsmart.com'
): Promise<{ notificationId: string | null, emailSent: boolean }> {
  
  // Create in-app notification
  const notificationId = await createNotification(notificationData);
  
  // Send email if template provided
  let emailSent = false;
  if (notificationData.emailTemplate && userEmail) {
    emailSent = await sendEmail({
      to: userEmail,
      from: fromEmail,
      subject: notificationData.emailTemplate.subject,
      text: notificationData.emailTemplate.text,
      html: notificationData.emailTemplate.html,
    });

    // Update notification record with email status
    if (notificationId && db) {
      try {
        await db.collection('notifications').doc(notificationId).update({
          emailSent,
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error updating notification email status:', error);
      }
    }
  }

  return { notificationId, emailSent };
}

// Send withdrawal approval notification
export async function notifyWithdrawalApproved(
  merchantId: string,
  merchantEmail: string,
  merchantName: string,
  amount: number,
  currency: string = 'NGN'
): Promise<void> {
  const amountFormatted = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);

  await sendNotificationWithEmail(
    {
      userId: merchantId,
      type: "withdrawal_approved",
      title: "Withdrawal Request Approved",
      message: `Your withdrawal request of ${amountFormatted} has been approved and will be processed shortly.`,
      data: {
        amount,
        currency,
        status: 'approved',
      },
      priority: "high",
      emailTemplate: {
        subject: "✅ Withdrawal Request Approved - VainSmart",
        text: `Hi ${merchantName},\n\nGreat news! Your withdrawal request of ${amountFormatted} has been approved.\n\nThe funds will be transferred to your registered bank account within 1-3 business days.\n\nThank you for being a valued merchant on VainSmart!\n\nBest regards,\nThe VainSmart Team`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #16a34a;">✅ Withdrawal Request Approved</h2>
            <p>Hi <strong>${merchantName}</strong>,</p>
            <p>Great news! Your withdrawal request of <strong>${amountFormatted}</strong> has been approved.</p>
            <div style="background: #f0f9f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Amount:</strong> ${amountFormatted}</p>
              <p><strong>Status:</strong> Approved</p>
              <p><strong>Processing Time:</strong> 1-3 business days</p>
            </div>
            <p>The funds will be transferred to your registered bank account within 1-3 business days.</p>
            <p>Thank you for being a valued merchant on VainSmart!</p>
            <p>Best regards,<br>The VainSmart Team</p>
          </div>
        `,
      },
    },
    merchantEmail
  );
}

// Send withdrawal rejection notification
export async function notifyWithdrawalRejected(
  merchantId: string,
  merchantEmail: string,
  merchantName: string,
  amount: number,
  rejectionReason: string,
  currency: string = 'NGN'
): Promise<void> {
  const amountFormatted = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);

  await sendNotificationWithEmail(
    {
      userId: merchantId,
      type: "withdrawal_rejected",
      title: "Withdrawal Request Rejected",
      message: `Your withdrawal request of ${amountFormatted} was rejected. Reason: ${rejectionReason}`,
      data: {
        amount,
        currency,
        rejectionReason,
        status: 'rejected',
      },
      priority: "high",
      emailTemplate: {
        subject: "❌ Withdrawal Request Rejected - VainSmart",
        text: `Hi ${merchantName},\n\nWe regret to inform you that your withdrawal request of ${amountFormatted} has been rejected.\n\nReason: ${rejectionReason}\n\nIf you have any questions or need assistance, please contact our support team.\n\nBest regards,\nThe VainSmart Team`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #dc2626;">❌ Withdrawal Request Rejected</h2>
            <p>Hi <strong>${merchantName}</strong>,</p>
            <p>We regret to inform you that your withdrawal request of <strong>${amountFormatted}</strong> has been rejected.</p>
            <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
              <p><strong>Amount:</strong> ${amountFormatted}</p>
              <p><strong>Status:</strong> Rejected</p>
              <p><strong>Reason:</strong> ${rejectionReason}</p>
            </div>
            <p>If you have any questions or need assistance, please contact our support team.</p>
            <p>Best regards,<br>The VainSmart Team</p>
          </div>
        `,
      },
    },
    merchantEmail
  );
}

// Get user notifications
export async function getUserNotifications(userId: string, limit: number = 20): Promise<any[]> {
  if (!db) {
    console.error('Firebase not initialized');
    return [];
  }

  try {
    const snapshot = await db.collection('notifications')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

// Mark notification as read
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  if (!db) {
    console.error('Firebase not initialized');
    return false;
  }

  try {
    await db.collection('notifications').doc(notificationId).update({
      read: true,
      readAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
}

// Get unread notification count
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  if (!db) {
    console.error('Firebase not initialized');
    return 0;
  }

  try {
    const snapshot = await db.collection('notifications')
      .where('userId', '==', userId)
      .where('read', '==', false)
      .get();

    return snapshot.size;
  } catch (error) {
    console.error('Error getting unread notification count:', error);
    return 0;
  }
}