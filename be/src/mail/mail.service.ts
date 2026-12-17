import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma.service';
import { generateId } from '../utils/crypto';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectQueue('mail_queue') private mailQueue: Queue,
    private prisma: PrismaService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.MAIL_PORT || '465'),
      secure: true,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendOtpEmail(to: string, code: string) {
    await this.mailQueue.add(
      'otp',
      { type: 'otp', to, data: { code } },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendOtpEmail(to: string, code: string) {
    const mailOptions = {
      from: `"Solifyn" <${process.env.MAIL_USER}>`,
      to,
      subject: 'Your Verification Code',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #111; margin-bottom: 20px;">Verification Code</h2>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Hello,
          </p>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Use the following 6-digit code to verify your email address. This code will expire in 5 minutes.
          </p>
          <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #000;">${code}</span>
          </div>
          <p style="color: #999; font-size: 13px;">
            If you did not request this code, please ignore this email.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending OTP email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendOrderConfirmation(to: string, data: any) {
    if (!to || typeof to !== 'string' || to.trim() === '' || to.toLowerCase() === 'n/a' || !to.includes('@')) {
      console.warn(`[MailService] Skipping sendOrderConfirmation: Invalid email "${to}"`);
      return;
    }
    await this.mailQueue.add(
      'order_confirmation',
      { type: 'order_confirmation', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendOrderConfirmation(
    to: string,
    data: {
      orderId: string;
      paymentId: string;
      amount: string;
      currency: string;
      customerName: string;
      items: any[];
      licenseKey?: string | null;
      downloadUrl?: string | null;
      subtotal?: string;
      tax?: string;
      billingAddress?: any;
      paymentMethod?: string;
      cardBrand?: string;
      cardLast4?: string;
    },
  ) {
    // Query businessId from payment
    let businessId: string | undefined;
    try {
      const payment = await this.prisma.payment.findFirst({
        where: {
          OR: [
            { id: data.orderId },
            { id: data.paymentId },
            { whopId: data.paymentId },
          ],
        },
      });
      if (payment) {
        businessId = payment.businessId;
      }
    } catch (e) {
      console.error('[MailService] Failed to fetch payment business context:', e);
    }

    if (!businessId) {
      try {
        const firstBusiness = await this.prisma.business.findFirst();
        if (firstBusiness) {
          businessId = firstBusiness.id;
        }
      } catch (e) {
        console.error('[MailService] Failed to fetch fallback business context:', e);
      }
    }

    let portalUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/shared`;

    if (businessId) {
      try {
        // Find or create User
        let user = await this.prisma.user.findUnique({
          where: { email: to.toLowerCase() },
        });
        if (!user) {
          user = await this.prisma.user.create({
            data: {
              email: to.toLowerCase(),
              isOnboarded: false,
            },
          });
        }

        // Find or create Customer
        let customer = await this.prisma.customer.findUnique({
          where: {
            businessId_email: {
              businessId,
              email: to.toLowerCase(),
            },
          },
        });
        if (!customer) {
          customer = await this.prisma.customer.create({
            data: {
              id: generateId('user'),
              email: to.toLowerCase(),
              businessId,
            },
          });
        }

        // Create CustomerInvite valid for 30 days
        const token =
          Math.random().toString(36).substring(2, 15) +
          Math.random().toString(36).substring(2, 15);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        await this.prisma.customerInvite.create({
          data: {
            id: generateId('inv'),
            token,
            customerId: customer.id,
            userId: user.id,
            businessId,
            expiresAt,
          },
        });

        portalUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/shared/${token}`;
      } catch (e) {
        console.error('[MailService] Failed to generate secure portal token:', e);
      }
    }

    // Check if there is an EntitlementGrant associated with this order/payment
    let githubOauthUrl: string | null = null;
    try {
      const grant = await this.prisma.entitlementGrant.findFirst({
        where: {
          paymentId: data.orderId,
          type: 'GITHUB',
          status: 'PENDING',
        },
      });
      if (grant && grant.oauthUrl) {
        githubOauthUrl = grant.oauthUrl;
      }
    } catch (e) {
      console.error('[MailService] Failed to check for github entitlement grant:', e);
    }

    // Format billing address lines
    const billingLines: string[] = [];
    if (data.billingAddress) {
      if (data.billingAddress.line1)
        billingLines.push(data.billingAddress.line1);
      const cityLine = [
        data.billingAddress.city,
        data.billingAddress.state,
        data.billingAddress.postal_code,
      ]
        .filter(Boolean)
        .join(', ');
      if (cityLine) billingLines.push(cityLine);
      if (data.billingAddress.country)
        billingLines.push(data.billingAddress.country);
    }

    // Format payment method display
    let paymentMethodDisplay = 'Stored balance';
    if (data.cardBrand && data.cardLast4) {
      const brand =
        data.cardBrand.charAt(0).toUpperCase() + data.cardBrand.slice(1);
      paymentMethodDisplay = `${brand} ending in ${data.cardLast4}`;
    } else if (data.paymentMethod) {
      paymentMethodDisplay = data.paymentMethod
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }

    const mailOptions = {
      from: `"Solifyn" <${process.env.MAIL_USER}>`,
      to,
      subject: `Order Confirmation #${data.paymentId}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333;">
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #000;">Order Confirmation</h1>
            <p style="margin: 8px 0 0 0; color: #888; font-size: 14px;">Order ${data.paymentId}</p>
          </div>

          <!-- Greeting -->
          <p style="font-size: 16px; color: #333; margin-bottom: 10px;">Hello ${data.customerName || 'Customer'},</p>
          <p style="font-size: 15px; line-height: 1.7; color: #555; margin-bottom: 35px;">
            Thank you for your purchase! Your payment of <strong style="color: #000;">${data.amount} ${data.currency}</strong> has been processed successfully.
          </p>

          <!-- Order Summary -->
          <div style="background: #f8f8f8; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
            <h3 style="margin: 0 0 18px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #888;">Order Summary</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              ${(Array.isArray(data.items)
          ? data.items
          : data.items && typeof data.items === 'object'
            ? [data.items]
            : []
        )
          .map(
            (item) => `
                <tr>
                  <td style="padding: 10px 0; color: #333; font-weight: 500;">${item.name}</td>
                  <td style="padding: 10px 0; text-align: right; color: #111; font-weight: 600;">${Number(item.price).toFixed(2)} ${data.currency}</td>
                </tr>
              `,
          )
          .join('')}
              <tr>
                <td colspan="2" style="padding: 0;"><div style="border-top: 1px solid #e5e5e5; margin: 8px 0;"></div></td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #777; font-size: 14px;">Subtotal</td>
                <td style="padding: 6px 0; text-align: right; color: #555; font-size: 14px;">${data.subtotal || data.amount} ${data.currency}</td>
              </tr>
              ${data.tax
          ? `
                <tr>
                  <td style="padding: 6px 0; color: #777; font-size: 14px;">Tax</td>
                  <td style="padding: 6px 0; text-align: right; color: #555; font-size: 14px;">${data.tax} ${data.currency}</td>
                </tr>
              `
          : ''
        }
              <tr>
                <td colspan="2" style="padding: 0;"><div style="border-top: 1px solid #e5e5e5; margin: 8px 0;"></div></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: 800; color: #000; font-size: 17px;">Total</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 800; color: #000; font-size: 17px;">${data.amount} ${data.currency}</td>
              </tr>
            </table>
          </div>

          <!-- Billing & Payment Info -->
          <table style="width: 100%; margin-bottom: 30px; font-size: 14px;">
            <tr>
              <td style="vertical-align: top; width: 50%; padding-right: 15px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #aaa;">Billing Address</p>
                <p style="margin: 0; line-height: 1.6; color: #555;">
                  ${billingLines.length > 0 ? billingLines.join('<br/>') : '<span style="color: #ccc;">Not provided</span>'}
                </p>
              </td>
              <td style="vertical-align: top; width: 50%; padding-left: 15px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #aaa;">Payment Method</p>
                <p style="margin: 0; line-height: 1.6; color: #555;">${paymentMethodDisplay}</p>
              </td>
            </tr>
          </table>

          <!-- License Key -->
          ${data.licenseKey
          ? `
            <div style="margin: 30px 0; padding: 25px; border: 2px dashed #e0e0e0; border-radius: 12px; text-align: center;">
              <p style="margin: 0 0 12px 0; color: #999; font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 1.5px;">Your License Key</p>
              <div style="font-family: 'Courier New', Courier, monospace; font-size: 22px; font-weight: 700; color: #000; letter-spacing: 2px; padding: 8px 0;">${data.licenseKey}</div>
            </div>
          `
          : ''
        }

          <!-- GitHub Connection -->
          ${githubOauthUrl
          ? `
            <div style="margin: 30px 0; padding: 25px; border: 1px dashed #e0e0e0; background-color: #fafafa; border-radius: 12px; text-align: center;">
              <p style="margin: 0 0 12px 0; color: #333; font-size: 14px; font-weight: 700;">Connect GitHub Repository Access</p>
              <p style="margin: 0 0 20px 0; color: #666; font-size: 13px; line-height: 1.5;">This purchase includes access to a private GitHub repository. Please click below to authorize and receive your invite.</p>
              <a href="${githubOauthUrl}" style="background: #24292e; color: #fff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; display: inline-block; font-size: 14px;">
                Connect GitHub Account
              </a>
            </div>
          `
          : ''
        }

          <!-- Action Buttons -->
          <div style="text-align: center; margin: 35px 0;">
            ${data.downloadUrl
          ? `
              <a href="${data.downloadUrl}" style="background: #000; color: #fff; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 700; display: inline-block; margin-bottom: 12px; font-size: 15px;">
                Download Your Files
              </a>
              <br/>
            `
          : ''
        }
            <a href="${portalUrl}" style="background: #000; color: #fff; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 750; display: inline-block; margin-bottom: 12px; font-size: 15px;">
              Manage Subscription & Billing
            </a>
            <br/>
            <a href="https://app.solifyn.com/transactions/payments/${data.orderId}/print" style="background: #f0f0f0; color: #555; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block; font-size: 14px; border: 1px solid #e0e0e0;">
              Invoice
            </a>
          </div>

          <!-- Need Help -->
          <div style="margin-top: 50px; padding-top: 25px; border-top: 1px solid #f0f0f0; text-align: center;">
            <p style="margin: 0 0 6px 0; font-size: 15px; font-weight: 700; color: #333;">Need Help?</p>
            <p style="margin: 0; font-size: 13px; color: #888; line-height: 1.6;">
              If you have any questions about your order, please contact <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
            </p>
          </div>

          <!-- Footer -->
          <div style="margin-top: 35px; text-align: center;">
            <p style="color: #bbb; font-size: 11px; margin: 0;">
              Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending confirmation email:', error);
      throw error;
    }
  }

  async sendTeamInviteEmail(to: string, data: { businessName: string; inviteLink: string; invitedBy: string; role: string }) {
    await this.mailQueue.add(
      'team_invite',
      { type: 'team_invite', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendTeamInviteEmail(to: string, data: { businessName: string; inviteLink: string; invitedBy: string; role: string }) {
    const { businessName, inviteLink, invitedBy, role } = data;
    const mailOptions = {
      from: `"Solifyn" <${process.env.MAIL_USER}>`,
      to,
      subject: `Invitation to join ${businessName} on Solifyn`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #111; margin-bottom: 20px;">Team Invitation</h2>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Hello,
          </p>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            <strong>${invitedBy}</strong> has invited you to join the team for <strong>${businessName}</strong> on Solifyn as a <strong>${role}</strong>.
          </p>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Click the button below to accept the invitation and get started:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${inviteLink}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Accept Invitation</a>
          </div>
          <p style="color: #777; font-size: 14px;">
            Or copy and paste this link into your browser: <br/>
            <a href="${inviteLink}" style="color: #0066cc;">${inviteLink}</a>
          </p>
          <p style="color: #999; font-size: 13px; margin-top: 20px;">
            This invitation link will expire in 7 days.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending team invite email:', error);
      throw new Error('Failed to send team invitation email');
    }
  }

  async sendTeamJoinedNotificationEmail(to: string, data: { businessName: string; invitedBy: string; role: string }) {
    await this.mailQueue.add(
      'team_joined',
      { type: 'team_joined', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendTeamJoinedNotificationEmail(to: string, data: { businessName: string; invitedBy: string; role: string }) {
    const { businessName, invitedBy, role } = data;
    const mailOptions = {
      from: `"Solifyn" <${process.env.MAIL_USER}>`,
      to,
      subject: `You have been added to ${businessName} on Solifyn`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #111; margin-bottom: 20px;">Added to Team</h2>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Hello,
          </p>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            <strong>${invitedBy}</strong> has added you to the team for <strong>${businessName}</strong> on Solifyn as a <strong>${role}</strong>.
          </p>
          <p style="color: #555; font-size: 16px; line-height: 1.5;">
            Since you already have a registered merchant account, you can access this business immediately from your dashboard switcher next time you log in.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
          </div>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending team joined email:', error);
      throw new Error('Failed to send team joined email');
    }
  }

  async sendInternalNotificationEmail(to: string, data: { businessName: string; eventKey: string; payload: any }) {
    await this.mailQueue.add(
      'internal_notification',
      { type: 'internal_notification', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendInternalNotificationEmail(
    to: string,
    data: { businessName: string; eventKey: string; payload: any },
  ) {
    const { businessName, eventKey, payload } = data;

    // Map event keys to human readable titles
    const eventTitles: Record<string, string> = {
      'payments.payment_failed': 'Payment Failed',
      'payments.payment_received': 'Payment Received',
      'payouts.payout_failed': 'Payout Failed',
      'payouts.payout_in_progress': 'Payout In Progress',
      'payouts.payout_initiated': 'Payout Initiated',
      'payouts.payout_on_hold': 'Payout On Hold',
      'payouts.payout_processed': 'Payout Processed',
      'refunds.refund_completed': 'Refund Completed',
      'refunds.refund_failed': 'Refund Failed',
      'subscriptions.subscription_started': 'Subscription Started',
      'disputes.dispute_created': 'Dispute Created',
      'disputes.dispute_challenged': 'Dispute Challenged',
      'disputes.dispute_won': 'Dispute Won',
      'disputes.dispute_lost': 'Dispute Lost',
    };

    const friendlyEvent = eventTitles[eventKey] || eventKey;
    const formattedDate = new Date().toLocaleString('en-US', {
      timeZone: 'UTC',
      dateStyle: 'medium',
      timeStyle: 'medium',
    }) + ' UTC';

    // Build key-value detail rows for the payload
    let detailRows = '';
    const formatKey = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

    const formatValue = (k: string, v: any) => {
      if (v === null || v === undefined) return '<span style="color: #bbb;">N/A</span>';
      if (k.toLowerCase().includes('amount') || k === 'price') {
        const amt = Number(v);
        if (!isNaN(amt)) {
          const curr = payload.currency || 'USD';
          return `${amt.toFixed(2)} ${curr}`;
        }
      }
      if (typeof v === 'object') return JSON.stringify(v);
      return String(v);
    };

    // Prepare table details
    for (const [key, val] of Object.entries(payload)) {
      if (key === 'currency') continue; // Handled inline with amount/price
      detailRows += `
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f0f0f0; color: #666; font-size: 14px; font-weight: 500;">${formatKey(key)}</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f0f0f0; color: #111; font-size: 14px; font-weight: 600; text-align: right;">${formatValue(key, val)}</td>
        </tr>
      `;
    }

    const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/settings/communication`;

    const mailOptions = {
      from: `"${businessName} Alerts" <${process.env.MAIL_USER}>`,
      to,
      subject: `[${businessName}] Alert: ${friendlyEvent}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; background-color: #fafafa;">
          <!-- Card Container -->
          <div style="background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);">
            <!-- Logo/Branding -->
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px; border-bottom: 1px solid #f0f0f0; padding-bottom: 20px;">
              <div>
                <span style="font-weight: 800; font-size: 18px; letter-spacing: -0.5px; color: #000;">${businessName}</span>
                <span style="font-size: 12px; color: #888; margin-left: 8px;">Internal Alert</span>
              </div>
              <div style="font-size: 12px; color: #888;">${formattedDate}</div>
            </div>

            <!-- Header Title -->
            <div style="margin-bottom: 25px;">
              <span style="display: inline-block; background-color: #f0f0f0; color: #333; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">
                ${eventKey.split('.')[0]}
              </span>
              <h2 style="margin: 0; font-size: 24px; font-weight: 800; color: #111;">${friendlyEvent}</h2>
              <p style="margin: 8px 0 0 0; font-size: 15px; color: #666; line-height: 1.5;">
                An event of type <code style="background-color: #f7f7f7; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 13px;">${eventKey}</code> occurred in your merchant account.
              </p>
            </div>

            <!-- Details Section -->
            <div style="border: 1px solid #ebebeb; border-radius: 12px; overflow: hidden; margin-bottom: 30px;">
              <table style="width: 100%; border-collapse: collapse; text-align: left;">
                <thead>
                  <tr style="background-color: #fdfdfd;">
                    <th style="padding: 12px 16px; border-bottom: 1px solid #ebebeb; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #888;">Detail</th>
                    <th style="padding: 12px 16px; border-bottom: 1px solid #ebebeb; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #888; text-align: right;">Value</th>
                  </tr>
                </thead>
                <tbody>
                  ${detailRows}
                </tbody>
              </table>
            </div>

            <!-- Call to Action -->
            <div style="text-align: center; margin-bottom: 20px;">
              <a href="${dashboardUrl}" style="background-color: #000; color: #fff; text-decoration: none; padding: 14px 28px; font-size: 15px; font-weight: 700; border-radius: 10px; display: inline-block;">
                View Dashboard Settings
              </a>
            </div>

            <!-- Quick Warning/Info Footer -->
            <div style="text-align: center; color: #888; font-size: 12px; line-height: 1.5; border-top: 1px solid #f0f0f0; padding-top: 20px; margin-top: 20px;">
              This is an automated system notification for <strong>${businessName}</strong>.<br/>
              To modify these notification settings, please visit the dashboard settings tab.
            </div>
          </div>

          <!-- Powered By -->
          <div style="text-align: center; margin-top: 20px; font-size: 11px; color: #bbb;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a><br/>
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending internal notification email:', error);
      throw error;
    }
  }

  async sendSubscriptionMigrationEmail(
    to: string,
    data: { productName: string; price: number; currency: string; checkoutUrl: string; storeName: string; customerName: string },
    sendAt?: Date
  ) {
    let delay = 0;
    if (sendAt) {
      // Send 1 day (24 hours) before subscription expiration
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;
      const targetTime = sendAt.getTime() - ONE_DAY_MS;
      const calculatedDelay = targetTime - Date.now();
      if (calculatedDelay > 0) {
        delay = calculatedDelay;
      }
    }

    await this.mailQueue.add(
      'subscription_migration',
      { type: 'subscription_migration', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        ...(delay > 0 ? { delay } : {}),
      },
    );
  }

  async executeSendSubscriptionMigrationEmail(to: string, data: { productName: string; price: number; currency: string; checkoutUrl: string; storeName: string; customerName: string }) {
    const { productName, price, currency, checkoutUrl, storeName, customerName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Action Required: Complete your subscription switch to ${productName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <h2 style="color: #000; margin-bottom: 20px; text-align: center; font-weight: 800;">Subscription Upgrade</h2>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Subscriber'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription with <strong>${storeName}</strong> is ready for a plan change to <strong>${productName}</strong>.
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your old billing agreement has been scheduled to cancel at the end of its current billing cycle so you won't be billed twice. To finalize your transition to the new plan, please complete checkout by clicking the secure button below:
          </p>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${checkoutUrl}" style="background-color: #000; color: #fff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 15px;">Complete Your Upgrade</a>
          </div>
          <p style="color: #777; font-size: 14px; text-align: center; margin-top: 10px;">
            Target Rate: <strong>${price.toFixed(2)} ${currency.toUpperCase()} / month</strong>
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            This email was sent on behalf of ${storeName} via Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending subscription migration email:', error);
      throw error;
    }
  }

  /**
   * Sends a secure payment request link to the customer via email.
   * 
   * @param to Customer email address
   * @param data.amount Must be in FLOAT DOLLARS (e.g. 25.00 for $25), NOT cents. The template formats this using .toFixed(2).
   */
  async sendPaymentRequestEmail(
    to: string,
    data: {
      subject: string;
      title: string;
      description: string;
      amount: number;
      currency: string;
      checkoutUrl: string;
      customerName: string;
      storeName: string;
    },
  ) {
    await this.mailQueue.add(
      'payment_request',
      { type: 'payment_request', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendPaymentRequestEmail(
    to: string,
    data: {
      subject: string;
      title: string;
      description: string;
      amount: number;
      currency: string;
      checkoutUrl: string;
      customerName: string;
      storeName: string;
    },
  ) {
    const { subject, title, description, amount, currency, checkoutUrl, storeName, customerName } = data;
    const cleanSubject = subject.replace(/[\r\n]+/g, ' ').trim();

    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: cleanSubject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #000; margin: 0; font-weight: 800; font-size: 24px;">${title}</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">From ${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6; margin-bottom: 25px;">
            ${description}
          </p>
          
          <div style="background: #f8f8f8; border-radius: 12px; padding: 20px 24px; margin-bottom: 30px; text-align: center;">
            <p style="margin: 0 0 4px 0; color: #888; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Amount Due</p>
            <p style="margin: 0; font-size: 32px; font-weight: 800; color: #000;">${amount.toFixed(2)} ${currency.toUpperCase()}</p>
          </div>

          <div style="text-align: center; margin: 35px 0;">
            <a href="${checkoutUrl}" style="background-color: #000; color: #fff; padding: 14px 36px; text-decoration: none; border-radius: 10px; font-weight: 700; display: inline-block; font-size: 15px;">Pay Now</a>
          </div>
          
          <p style="color: #888; font-size: 13px; line-height: 1.5; text-align: center;">
            If you have any questions or did not authorize this change, please contact our support team.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending payment request email:', error);
      throw error;
    }
  }

  async executeSendRecoveryEmail(to: string, subject: string, body: string, replyTo?: string) {
    const cleanSubject = subject.replace(/[\r\n]+/g, ' ').trim();
    const formattedBody = body.replace(/\n/g, '<br />');

    const mailOptions: any = {
      from: `"Solifyn Recovery" <${process.env.MAIL_USER}>`,
      to,
      subject: cleanSubject,
      html: formattedBody,
    };

    if (replyTo && replyTo.trim()) {
      mailOptions.replyTo = replyTo;
    }

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending recovery email:', error);
      throw error;
    }
  }

  async sendSubscriptionPlanChanged(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_plan_changed',
      { type: 'subscription_plan_changed', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionPlanChanged(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
    changes: string;
  }) {
    const { customerName, storeName, productName, changes } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Plan Updated - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #000; margin: 0; font-weight: 800; font-size: 22px;">Subscription Updated</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> has been updated. Here are the details of the modifications made:
          </p>
          <div style="background: #f8f8f8; border-radius: 10px; padding: 18px; margin: 20px 0; font-size: 14px; line-height: 1.6; color: #444;">
            ${changes}
          </div>
          <p style="color: #888; font-size: 13px; line-height: 1.5;">
            If you have any questions or did not authorize this change, please contact our support.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionSetToCancel(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_set_to_cancel',
      { type: 'subscription_set_to_cancel', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionSetToCancel(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
    cancelAt: string;
  }) {
    const { customerName, storeName, productName, cancelAt } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Scheduled for Cancellation - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #d97706; margin: 0; font-weight: 800; font-size: 22px;">Subscription Scheduled for Cancellation</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> is scheduled to cancel at the end of the current billing cycle on <strong>${cancelAt}</strong>.
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            You will continue to have access to your subscription benefits until this date. After that, your access will be deactivated.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionCancelled(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_cancelled',
      { type: 'subscription_cancelled', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionCancelled(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
  }) {
    const { customerName, storeName, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Cancelled - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #dc2626; margin: 0; font-weight: 800; font-size: 22px;">Subscription Cancelled</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> has been cancelled immediately. Access to your subscription benefits has been terminated.
          </p>
          <p style="color: #888; font-size: 13px; line-height: 1.5;">
            If you believe this was an error or wish to reactivate, please visit your account dashboard.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendRefundSuccessful(to: string, data: any) {
    await this.mailQueue.add(
      'refund_successful',
      { type: 'refund_successful', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendRefundSuccessful(to: string, data: {
    customerName: string;
    storeName: string;
    amount: string;
    currency: string;
    paymentId: string;
  }) {
    const { customerName, storeName, amount, currency, paymentId } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Refund Processed Successfully - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #16a34a; margin: 0; font-weight: 800; font-size: 22px;">Refund Successful</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            A refund has been successfully processed for your payment.
          </p>
          <div style="background: #f8f8f8; border-radius: 10px; padding: 18px; margin: 20px 0; text-align: center;">
            <p style="margin: 0 0 4px 0; color: #888; font-size: 12px; font-weight: 700; text-transform: uppercase;">Refunded Amount</p>
            <p style="margin: 0; font-size: 28px; font-weight: 800; color: #16a34a;">${amount} ${currency.toUpperCase()}</p>
            <p style="margin: 8px 0 0 0; color: #888; font-size: 12px;">Transaction Reference: ${paymentId}</p>
          </div>
          <p style="color: #888; font-size: 13px; line-height: 1.5;">
            Refunds can take 5-10 business days to appear on your bank statement. If you have any questions, please contact our support.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendPaymentFailed(to: string, data: any) {
    await this.mailQueue.add(
      'payment_failed',
      { type: 'payment_failed', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendPaymentFailed(to: string, data: {
    customerName: string;
    storeName: string;
    amount: string;
    currency: string;
    productName: string;
  }) {
    const { customerName, storeName, amount, currency, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Payment Failed - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #dc2626; margin: 0; font-weight: 800; font-size: 22px;">Payment Attempt Failed</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            We were unable to process your payment of <strong>${amount} ${currency.toUpperCase()}</strong> for <strong>${productName}</strong>.
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Please check your payment method or try using a different card to complete your order.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionRenewalFailed(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_renewal_failed',
      { type: 'subscription_renewal_failed', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionRenewalFailed(to: string, data: {
    customerName: string;
    storeName: string;
    amount: string;
    currency: string;
    productName: string;
  }) {
    const { customerName, storeName, amount, currency, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Renewal Failed - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #dc2626; margin: 0; font-weight: 800; font-size: 22px;">Renewal Payment Failed</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            We were unable to renew your subscription to <strong>${productName}</strong>. The automatic renewal payment of <strong>${amount} ${currency.toUpperCase()}</strong> has failed.
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            To keep your subscription active and prevent interruption to your access, please update your billing details.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionTrialEnding(to: string, data: any, delay: number) {
    await this.mailQueue.add(
      'subscription_trial_ending',
      { type: 'subscription_trial_ending', to, data },
      {
        delay,
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
        jobId: `trial-ending-${data.membershipId}`,
      },
    );
  }

  async executeSendSubscriptionTrialEnding(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
    trialEnd: string;
    membershipId: string;
  }) {
    const { customerName, storeName, productName, trialEnd, membershipId } = data;

    // Check if membership is still in database and is still trialing
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
    });

    if (!membership || membership.status !== 'trialing') {
      console.log(`[MailService] Skipping trial ending email for membership ${membershipId} because status is ${membership?.status || 'non-existent'}`);
      return;
    }

    // Check if business has notifyOnSubscriptionTrialEnding enabled
    const business = await this.prisma.business.findUnique({
      where: { id: membership.businessId },
    });

    if (!business || !business.notifyOnSubscriptionTrialEnding) {
      console.log(`[MailService] Skipping trial ending email because notifications are disabled for business`);
      return;
    }

    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Your trial is ending soon - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #4f46e5; margin: 0; font-weight: 800; font-size: 22px;">Trial Ending Soon</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your trial period for <strong>${productName}</strong> is ending soon on <strong>${trialEnd}</strong>.
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Once your trial ends, your subscription will automatically renew. If you wish to continue, no action is required.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionPaused(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_paused',
      { type: 'subscription_paused', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionPaused(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
  }) {
    const { customerName, storeName, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Paused - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #d97706; margin: 0; font-weight: 800; font-size: 22px;">Subscription Paused</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> has been paused. You will not be charged while your subscription is paused.
          </p>
          <p style="color: #888; font-size: 13px; line-height: 1.5;">
            If you have any questions or wish to resume, please visit your account dashboard.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionResumed(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_resumed',
      { type: 'subscription_resumed', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionResumed(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
  }) {
    const { customerName, storeName, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Resumed - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #16a34a; margin: 0; font-weight: 800; font-size: 22px;">Subscription Resumed</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> has been successfully resumed. Automatic billing will resume on your next billing date.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendSubscriptionUncancelled(to: string, data: any) {
    await this.mailQueue.add(
      'subscription_uncancelled',
      { type: 'subscription_uncancelled', to, data },
      {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }

  async executeSendSubscriptionUncancelled(to: string, data: {
    customerName: string;
    storeName: string;
    productName: string;
  }) {
    const { customerName, storeName, productName } = data;
    const mailOptions = {
      from: `"${storeName}" <${process.env.MAIL_USER}>`,
      to,
      subject: `Subscription Reactivated - ${storeName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #16a34a; margin: 0; font-weight: 800; font-size: 22px;">Subscription Reactivated</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">${storeName}</p>
          </div>
          <p style="color: #333; font-size: 16px; line-height: 1.5;">
            Hello ${customerName || 'Customer'},
          </p>
          <p style="color: #555; font-size: 15px; line-height: 1.6;">
            Your subscription to <strong>${productName}</strong> is no longer scheduled for cancellation. It will automatically renew on the next billing date.
          </p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #888; font-size: 13px; text-align: center; margin-bottom: 15px;">
            Support: <a href="mailto:support@solifyn.com" style="color: #666; text-decoration: none;">support@solifyn.com</a>
          </p>
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            Powered by <a href="https://solifyn.com" style="color: #999; text-decoration: none;">Solifyn</a>
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }

  async sendTicketNotification(to: string, data: { ticketId: string; subject: string; userType: string; department: string; priority: string; content: string; userEmail: string }) {
    await this.mailQueue.add(
      'ticket_notification',
      { type: 'ticket_notification', to, data },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );
  }

  async executeSendTicketNotification(to: string, data: {
    ticketId: string;
    subject: string;
    userType: string;
    department: string;
    priority: string;
    content: string;
    userEmail: string;
  }) {
    const { ticketId, subject, userType, department, priority, content, userEmail } = data;
    const mailOptions = {
      from: `"Solifyn Tickets" <${process.env.MAIL_USER}>`,
      to,
      subject: `[New Ticket #${ticketId}] ${subject}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333; border: 1px solid #eee; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #eee; padding-bottom: 20px;">
            <h2 style="color: #000; margin: 0; font-weight: 800; font-size: 22px;">New Support Ticket Created</h2>
            <p style="color: #888; margin: 6px 0 0 0; font-size: 14px;">Solifyn Support Desk</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; width: 130px; border-bottom: 1px solid #f9f9f9;">Ticket ID:</td>
              <td style="padding: 8px 0; color: #111; border-bottom: 1px solid #f9f9f9;">${ticketId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; border-bottom: 1px solid #f9f9f9;">User Email:</td>
              <td style="padding: 8px 0; color: #111; border-bottom: 1px solid #f9f9f9;"><a href="mailto:${userEmail}" style="color: #0066cc; text-decoration: none;">${userEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; border-bottom: 1px solid #f9f9f9;">Subject:</td>
              <td style="padding: 8px 0; color: #111; font-weight: 600; border-bottom: 1px solid #f9f9f9;">${subject}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; border-bottom: 1px solid #f9f9f9;">User Type:</td>
              <td style="padding: 8px 0; color: #111; border-bottom: 1px solid #f9f9f9;">${userType}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; border-bottom: 1px solid #f9f9f9;">Department:</td>
              <td style="padding: 8px 0; color: #111; border-bottom: 1px solid #f9f9f9;">${department}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; font-weight: 600; border-bottom: 1px solid #f9f9f9;">Priority:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f9f9f9;"><span style="background: ${priority === 'HIGH' ? '#fee2e2' : '#fef3c7'}; color: ${priority === 'HIGH' ? '#991b1b' : '#92400e'}; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">${priority}</span></td>
            </tr>
          </table>
          <div style="background: #fafafa; border: 1px solid #e5e5e5; border-radius: 8px; padding: 20px; margin-top: 20px;">
            <p style="margin: 0 0 10px 0; font-weight: 800; color: #000; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Ticket Message Content</p>
            <div style="color: #444; font-size: 14px; line-height: 1.6; white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">${content}</div>
          </div>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #bbb; font-size: 11px; text-align: center; margin: 0;">
            This alert was automatically generated because a new ticket was submitted.
          </p>
        </div>
      `,
    };
    await this.transporter.sendMail(mailOptions);
  }
}
