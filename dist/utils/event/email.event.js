"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailEmitter = void 0;
const events_1 = require("events");
const email_1 = require("../email");
const emailEmitter = new events_1.EventEmitter();
exports.emailEmitter = emailEmitter;
emailEmitter.on("sendEmail", async (email, otp, name) => {
    await (0, email_1.sendEmail)({
        to: email,
        subject: "OTP for verification",
        html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
body {
  margin: 0;
  padding: 0;
  background-color: #f4f4f7;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
}
.email-container {
  max-width: 600px;
  margin: 0 auto;
  background-color: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
.email-header {
  background-color: #2f80ed;
  color: #ffffff;
  text-align: center;
  padding: 20px 0;
  font-size: 24px;
  font-weight: bold;
}
.email-body {
  padding: 30px;
  color: #333333;
}
.email-body h1 {
  font-size: 20px;
  margin-bottom: 10px;
}
.email-body p {
  font-size: 16px;
  line-height: 1.6;
}
.email-footer {
  text-align: center;
  padding: 20px;
  font-size: 14px;
  color: #888888;
}
.button {
  display: inline-block;
  margin-top: 20px;
  background-color: #2f80ed;
  color: white;
  text-decoration: none;
  padding: 12px 20px;
  border-radius: 5px;
  font-weight: bold;
}
@media screen and (max-width: 600px) {
  .email-body {
    padding: 20px;
  }
}
</style>
</head>
<body>
<div class="email-container">
<div class="email-header">
  Social Media App
</div>
<div class="email-body">
  <h1>Hello ${name},</h1>
  <p>
    Thank you for connecting with us. We're excited to have you on board.
    This is a confirmation that your action has been successfully completed.
  </p>
  <p>
    Your OTP is ${otp}
  </p>
</div>
<div class="email-footer">
  © ${new Date().getFullYear()} Social Media App. All rights reserved.<br>
</div>
</div>
</body>
</html>`,
    });
});
emailEmitter.on("resetPassword", async (email, otp, name) => {
    await (0, email_1.sendEmail)({
        to: email,
        subject: "OTP for reset password",
        html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
body {
  margin: 0;
  padding: 0;
  background-color: #f4f4f7;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
}
.email-container {
  max-width: 600px;
  margin: 0 auto;
  background-color: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
.email-header {
  background-color: #2f80ed;
  color: #ffffff;
  text-align: center;
  padding: 20px 0;
  font-size: 24px;
  font-weight: bold;
}
.email-body {
  padding: 30px;
  color: #333333;
}
.email-body h1 {
  font-size: 20px;
  margin-bottom: 10px;
}
.email-body p {
  font-size: 16px;
  line-height: 1.6;
}
.email-footer {
  text-align: center;
  padding: 20px;
  font-size: 14px;
  color: #888888;
}
.button {
  display: inline-block;
  margin-top: 20px;
  background-color: #2f80ed;
  color: white;
  text-decoration: none;
  padding: 12px 20px;
  border-radius: 5px;
  font-weight: bold;
}
@media screen and (max-width: 600px) {
  .email-body {
    padding: 20px;
  }
}
</style>
</head>
<body>
<div class="email-container">
<div class="email-header">
  Social Media App
</div>
<div class="email-body">
  <h1>Hello ${name},</h1>
  <p>
    Thank you for connecting with us. We're excited to have you on board.
    This is a confirmation that your password has been successfully reset.
    This is a confirmation that your action has been successfully completed.
  </p>
  <p>
    Your OTP is ${otp}
  </p>
</div>
<div class="email-footer">
  © ${new Date().getFullYear()} Social Media App. All rights reserved.<br>
</div>
</div>
</body>
</html>`,
    });
});
