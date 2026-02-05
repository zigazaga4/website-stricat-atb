/**
 * Secure Email Service for AllTradeBot
 *
 * This service handles email notifications for waitlist and enterprise requests
 * using Zoho SMTP with App Password. All credentials are stored securely in
 * environment variables and never exposed to the client side.
 */

import nodemailer from 'nodemailer';

// SMTP configuration interface
interface SmtpConfig {
  host: string;
  port: number;
  senderEmail: string;
  appPassword: string;
}

// Email data interface
interface EmailData {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

class ZohoEmailService {
  private config: SmtpConfig;
  private transporter: nodemailer.Transporter;

  constructor() {
    // Load configuration from environment variables (server-side only)
    this.config = {
      host: process.env.ZOHO_SMTP_HOST || 'smtp.zoho.eu',
      port: parseInt(process.env.ZOHO_SMTP_PORT || '465', 10),
      senderEmail: process.env.ZOHO_SENDER_EMAIL || '',
      appPassword: process.env.ZOHO_APP_PASSWORD || '',
    };

    // Validate configuration
    if (!this.config.senderEmail || !this.config.appPassword) {
      console.error('Zoho email configuration is missing!');
      console.error('ZOHO_SENDER_EMAIL:', this.config.senderEmail ? 'SET' : 'MISSING');
      console.error('ZOHO_APP_PASSWORD:', this.config.appPassword ? 'SET' : 'MISSING');
      throw new Error('Zoho email configuration is missing: ZOHO_SENDER_EMAIL and ZOHO_APP_PASSWORD are required');
    }

    // Create nodemailer transporter with Zoho SMTP settings
    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: true, // Port 465 uses SSL
      auth: {
        user: this.config.senderEmail,
        pass: this.config.appPassword,
      },
    });
  }

  /**
   * Send an email using Zoho SMTP
   */
  private async sendEmail(emailData: EmailData): Promise<boolean> {
    console.log(`Sending email to ${emailData.to} via Zoho SMTP`);

    const mailOptions = {
      from: this.config.senderEmail,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.htmlContent,
      text: emailData.textContent,
    };

    const info = await this.transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${emailData.to}, messageId: ${info.messageId}`);
    return true;
  }

  /**
   * Send waitlist confirmation email
   */
  async sendWaitlistConfirmation(
    email: string,
    name: string,
    surname: string,
    position: number
  ): Promise<boolean> {
    const fullName = `${name} ${surname}`.trim();
    const greeting = fullName ? `Dear ${fullName},` : 'Welcome to AllTradeBot!';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Waitlist Confirmation - AllTradeBot</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="border: 1px solid #ddd; border-radius: 10px; padding: 30px; background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);">
              <div style="text-align: center; margin-bottom: 30px;">
                  <h1 style="color: #1a73e8; margin: 0; font-size: 28px;">📈 AllTradeBot Trading Platform</h1>
                  <p style="color: #64748b; margin: 10px 0 0 0;">Advanced AI-Powered Trading Technology</p>
              </div>
              
              <div style="background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                  <h2 style="color: #1e293b; margin-top: 0;">🎉 Welcome to the Waitlist!</h2>
                  
                  <p><strong>${greeting}</strong></p>
                  
                  <p>Thank you for joining the AllTradeBot waitlist! We're excited to have you as part of our exclusive community of professional traders.</p>
                  
                  <div style="background: #1a73e8; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 25px 0;">
                      <h3 style="margin: 0 0 10px 0; font-size: 18px;">Your Waitlist Position</h3>
                      <div style="font-size: 36px; font-weight: bold; margin: 10px 0;">#${position}</div>
                      <p style="margin: 10px 0 0 0; opacity: 0.9;">You're among the first to experience the future of algorithmic trading</p>
                  </div>
                  
                  <div style="background: #f1f5f9; border-left: 4px solid #1a73e8; padding: 20px; margin: 25px 0;">
                      <h3 style="margin-top: 0; color: #1e293b;">What's Next?</h3>
                      <ul style="margin: 0; padding-left: 20px;">
                          <li>We'll keep you updated on our development progress</li>
                          <li>You'll receive early access when we launch</li>
                          <li>Exclusive previews of new features and capabilities</li>
                          <li>Priority support during the beta phase</li>
                      </ul>
                  </div>
                  
                  <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 14px;">
                      <p>Thank you for your interest in AllTradeBot!</p>
                      <p><strong>The AllTradeBot Team</strong><br>
                      Building the future of trading technology</p>
                  </div>
              </div>
          </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: '🎉 Welcome to AllTradeBot Waitlist - Position Confirmed!',
      htmlContent,
    });
  }

  /**
   * Send enterprise request confirmation email
   */
  async sendEnterpriseConfirmation(
    email: string,
    companyName: string,
    representativeName: string
  ): Promise<boolean> {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Enterprise Request Received - AllTradeBot</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="border: 1px solid #ddd; border-radius: 10px; padding: 30px; background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);">
              <div style="text-align: center; margin-bottom: 30px;">
                  <h1 style="color: #1a73e8; margin: 0; font-size: 28px;">📈 AllTradeBot Trading Platform</h1>
                  <p style="color: #64748b; margin: 10px 0 0 0;">Enterprise Solutions</p>
              </div>
              
              <div style="background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                  <h2 style="color: #1e293b; margin-top: 0;">📋 Enterprise Request Received</h2>
                  
                  <p><strong>Dear ${representativeName},</strong></p>
                  
                  <p>Thank you for your interest in AllTradeBot Enterprise Solutions for <strong>${companyName}</strong>.</p>
                  
                  <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 25px 0;">
                      <h3 style="margin: 0 0 10px 0;">✅ Request Confirmed</h3>
                      <p style="margin: 0; opacity: 0.9;">We have received your enterprise inquiry and will contact you shortly</p>
                  </div>
                  
                  <div style="background: #f1f5f9; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0;">
                      <p style="margin: 0; color: #1e293b; font-size: 16px;">We have received your enterprise request and will get in contact with you soon.</p>
                  </div>

                  <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 25px 0;">
                      <p style="margin: 0; color: #92400e;"><strong>📞 Need immediate assistance?</strong><br>
                      Contact our enterprise team directly for urgent inquiries: <strong>office@alltradebot.com</strong></p>
                  </div>
                  
                  <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 14px;">
                      <p>Thank you for considering AllTradeBot for your enterprise needs!</p>
                      <p><strong>The AllTradeBot Enterprise Team</strong><br>
                      Transforming trading operations with AI</p>
                  </div>
              </div>
          </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: '📋 Enterprise Request Received - We\'ll Contact You Soon!',
      htmlContent,
    });
  }

  /**
   * Send a custom email with provided content
   */
  async sendCustomEmail(
    to: string,
    subject: string,
    htmlContent: string,
    textContent?: string
  ): Promise<boolean> {
    return this.sendEmail({
      to,
      subject,
      htmlContent,
      textContent,
    });
  }
}

// Export a singleton instance
let emailServiceInstance: ZohoEmailService | null = null;

export function getEmailService(): ZohoEmailService {
  if (!emailServiceInstance) {
    emailServiceInstance = new ZohoEmailService();
  }
  return emailServiceInstance;
}

// Export the service functions
export const emailService = {
  sendWaitlistConfirmation: (email: string, name: string, surname: string, position: number) =>
    getEmailService().sendWaitlistConfirmation(email, name, surname, position),

  sendEnterpriseConfirmation: (email: string, companyName: string, representativeName: string) =>
    getEmailService().sendEnterpriseConfirmation(email, companyName, representativeName),

  sendCustomEmail: (to: string, subject: string, htmlContent: string, textContent?: string) =>
    getEmailService().sendCustomEmail(to, subject, htmlContent, textContent),
};
