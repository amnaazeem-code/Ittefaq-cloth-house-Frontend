const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.NODEMAILER_USER && process.env.NODEMAILER_PASS) {
    // Use configured SMTP
    transporter = nodemailer.createTransport({
      host: process.env.NODEMAILER_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.NODEMAILER_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.NODEMAILER_USER,
        pass: process.env.NODEMAILER_PASS,
      },
    });
    console.log(`📧 Email transporter configured: ${process.env.NODEMAILER_HOST}`);
  } else {
    // Auto-create Ethereal test account
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`📧 Using Ethereal test email. User: ${testAccount.user}`);
    console.log('📧 Emails will be previewed at: https://ethereal.email');
  }

  return transporter;
};

module.exports = { getTransporter };
