import { createTransport, type Transporter, type SentMessageInfo } from "nodemailer";
import { config } from "dotenv";
import { resolve } from "node:path";

config({ path: resolve("./config/.env.development") });

const transporter: Transporter = createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error(
      "Email configuration is missing. Please set EMAIL_USER and EMAIL_APP_PASSWORD environment variables."
    );
  }

  try {
    const info: SentMessageInfo = await transporter.sendMail({
      from: `"Social Media App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    return info;
  } catch (error: any) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
};
