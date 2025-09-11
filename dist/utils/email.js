"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = require("nodemailer");
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
(0, dotenv_1.config)({ path: (0, node_path_1.resolve)("./config/.env.development") });
const transporter = (0, nodemailer_1.createTransport)({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
    },
});
const sendEmail = async ({ to, subject, html, }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Email configuration is missing. Please set EMAIL_USER and EMAIL_APP_PASSWORD environment variables.");
    }
    try {
        const info = await transporter.sendMail({
            from: `"Social Media App" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
        return info;
    }
    catch (error) {
        throw new Error(`Failed to send email: ${error.message}`);
    }
};
exports.sendEmail = sendEmail;
