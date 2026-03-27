import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface MailOptions {
  to: string;
  subject: string;
  html: string;
}

async function sendMail(options: MailOptions) {
  try {
    await transporter.sendMail({
      from: `"Golf Charity Platform" <${process.env.SMTP_USER}>`,
      ...options,
    });
  } catch (error) {
    console.error("Email send error:", error);
    // Don't throw — email failures should not break core flows
  }
}

export async function sendWelcomeEmail(
  name: string,
  email: string
): Promise<void> {
  await sendMail({
    to: email,
    subject: "Welcome to Golf Charity Platform!",
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #F8F5F0; padding: 40px;">
        <div style="background: #1C3D2E; padding: 30px; border-radius: 12px; text-align: center;">
          <h1 style="color: #B8963E; margin: 0; font-size: 28px;">Golf Charity Platform</h1>
        </div>
        <div style="padding: 30px 0;">
          <h2 style="color: #1C3D2E;">Welcome, ${name}!</h2>
          <p style="color: #555; line-height: 1.6;">
            Thank you for joining Golf Charity Platform. You can now subscribe to participate in monthly draws and support your chosen charity.
          </p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/subscribe" 
             style="display: inline-block; background: #B8963E; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px;">
            Subscribe Now
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendSubscriptionConfirmation(
  name: string,
  email: string,
  plan: string,
  endDate: Date
): Promise<void> {
  await sendMail({
    to: email,
    subject: "Subscription Confirmed - Golf Charity Platform",
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #F8F5F0; padding: 40px;">
        <div style="background: #1C3D2E; padding: 30px; border-radius: 12px; text-align: center;">
          <h1 style="color: #B8963E; margin: 0;">Subscription Confirmed</h1>
        </div>
        <div style="padding: 30px 0;">
          <h2 style="color: #1C3D2E;">Hi ${name},</h2>
          <p style="color: #555;">Your <strong>${plan}</strong> subscription is now active until <strong>${endDate.toDateString()}</strong>.</p>
          <p style="color: #555;">You're now eligible for monthly draws and your charity contribution is active.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
             style="display: inline-block; background: #B8963E; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px;">
            Go to Dashboard
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendDrawResultsEmail(
  name: string,
  email: string,
  drawNumbers: number[],
  month: string,
  year: number
): Promise<void> {
  await sendMail({
    to: email,
    subject: `Draw Results - ${month} ${year}`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #F8F5F0; padding: 40px;">
        <div style="background: #1C3D2E; padding: 30px; border-radius: 12px; text-align: center;">
          <h1 style="color: #B8963E; margin: 0;">Monthly Draw Results</h1>
          <p style="color: #F8F5F0; margin: 10px 0 0;">${month} ${year}</p>
        </div>
        <div style="padding: 30px 0; text-align: center;">
          <h2 style="color: #1C3D2E;">Hi ${name},</h2>
          <p style="color: #555;">The winning numbers for ${month} ${year} are:</p>
          <div style="display: flex; gap: 12px; justify-content: center; margin: 24px 0;">
            ${drawNumbers
              .map(
                (n) =>
                  `<span style="background: #1C3D2E; color: #B8963E; width: 48px; height: 48px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700;">${n}</span>`
              )
              .join("")}
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/draws" 
             style="display: inline-block; background: #B8963E; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Check Your Results
          </a>
        </div>
      </div>
    `,
  });
}

export async function sendWinnerNotification(
  name: string,
  email: string,
  matchType: number,
  prizeAmount: number
): Promise<void> {
  await sendMail({
    to: email,
    subject: `Congratulations! You won ₹${prizeAmount.toLocaleString("en-IN")} - Golf Charity Platform`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #F8F5F0; padding: 40px;">
        <div style="background: linear-gradient(135deg, #1C3D2E, #0C1E17); padding: 30px; border-radius: 12px; text-align: center;">
          <h1 style="color: #B8963E; margin: 0;">You Won!</h1>
          <p style="color: #F8F5F0; font-size: 36px; font-weight: 700; margin: 10px 0;">₹${prizeAmount.toLocaleString("en-IN")}</p>
        </div>
        <div style="padding: 30px 0;">
          <h2 style="color: #1C3D2E;">Congratulations ${name}!</h2>
          <p style="color: #555;">You matched <strong>${matchType} numbers</strong> in this month's draw!</p>
          <p style="color: #555;">Please log in and upload your score verification screenshot to claim your prize.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings" 
             style="display: inline-block; background: #B8963E; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px;">
            Claim Your Prize
          </a>
        </div>
      </div>
    `,
  });
}

export default sendMail;
