const nodemailer = require('nodemailer');
const { getTransporter } = require('../config/nodemailer');

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = await getTransporter();

    const mailOptions = {
      from: process.env.NODEMAILER_FROM || 'Ittefaq Clothing House <noreply@ittefaqclothing.com>',
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''),
    };

    const info = await transporter.sendMail(mailOptions);

    // Log Ethereal preview URL if available
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`📧 Email preview: ${previewUrl}`);
    }

    return info;
  } catch (error) {
    console.error('Email send error:', error.message);
    throw error;
  }
};

// ─── Email Templates ──────────────────────────────────────────────────────────

const baseTemplate = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <style>
    body { margin: 0; padding: 0; background: #FAFAF8; font-family: 'Inter', Arial, sans-serif; color: #2B2B2B; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: #2B2B2B; padding: 32px 40px; text-align: center; }
    .header h1 { color: #C9A66B; font-family: Georgia, serif; font-size: 24px; margin: 0; letter-spacing: 2px; }
    .header p { color: #aaa; font-size: 12px; margin: 4px 0 0; letter-spacing: 1px; text-transform: uppercase; }
    .body { padding: 40px; }
    .divider { border: none; border-top: 1px solid #f0ede8; margin: 24px 0; }
    .label { font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
    .value { font-size: 15px; color: #2B2B2B; font-weight: 500; margin: 0 0 16px; }
    .badge { display: inline-block; background: #f5efe4; color: #C9A66B; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 20px; letter-spacing: 1px; }
    .btn { display: inline-block; margin-top: 24px; padding: 14px 32px; background: #C9A66B; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; letter-spacing: 0.5px; }
    .table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    .table th { text-align: left; font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px; padding: 8px 0; border-bottom: 2px solid #f0ede8; }
    .table td { padding: 12px 0; font-size: 14px; border-bottom: 1px solid #f0ede8; vertical-align: top; }
    .total-row td { font-weight: 700; font-size: 16px; color: #C9A66B; border-bottom: none; padding-top: 16px; }
    .footer { background: #f5f5f3; padding: 24px 40px; text-align: center; font-size: 12px; color: #999; }
    .footer a { color: #C9A66B; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ITTEFAQ</h1>
      <p>Clothing House</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Ittefaq Clothing House. All rights reserved.</p>
      <p><a href="${process.env.CLIENT_URL}">Visit our store</a></p>
    </div>
  </div>
</body>
</html>`;

// Admin notification email (new order)
exports.sendAdminOrderNotification = async ({ order, confirmUrl }) => {
  const itemsHtml = order.items
    .map(
      (item) => `
    <tr>
      <td>${item.name}<br/><small style="color:#999">${item.size} / ${item.color}</small></td>
      <td style="text-align:center">${item.qty}</td>
      <td style="text-align:right">PKR ${(item.price * item.qty).toLocaleString()}</td>
    </tr>`
    )
    .join('');

  const customerName = order.user?.name || order.guestInfo?.name || 'Guest';
  const customerEmail = order.user?.email || order.guestInfo?.email || '-';
  const customerPhone = order.shippingAddress?.phone || order.guestInfo?.phone || '-';

  const content = `
    <h2 style="margin-top:0;font-family:Georgia,serif;color:#2B2B2B">New Order Received 🎉</h2>
    <span class="badge">PENDING CONFIRMATION</span>
    <hr class="divider"/>
    <p class="label">Order Number</p><p class="value">${order.orderNumber}</p>
    <p class="label">Customer</p><p class="value">${customerName} · ${customerEmail} · ${customerPhone}</p>
    <p class="label">Shipping Address</p>
    <p class="value">${order.shippingAddress.addressLine1}${order.shippingAddress.addressLine2 ? ', ' + order.shippingAddress.addressLine2 : ''}, ${order.shippingAddress.city}, ${order.shippingAddress.province}</p>
    <p class="label">Payment Method</p><p class="value">${order.paymentMethod}</p>
    <hr class="divider"/>
    <table class="table">
      <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th></tr></thead>
      <tbody>${itemsHtml}</tbody>
      <tfoot>
        <tr class="total-row"><td colspan="2">Total</td><td style="text-align:right">PKR ${order.totalAmount.toLocaleString()}</td></tr>
      </tfoot>
    </table>
    <p style="margin-top:24px;color:#666;font-size:14px">Please review the order and confirm it in the admin portal or click the button below:</p>
    <a href="${confirmUrl}" class="btn">✓ Confirm This Order</a>
    <p style="margin-top:16px;font-size:12px;color:#999">This link expires in 48 hours. If you did not expect this email, please ignore it.</p>
  `;

  await sendEmail({
    to: process.env.ORDER_NOTIFY_EMAIL,
    subject: `[ACTION REQUIRED] New Order ${order.orderNumber} — Ittefaq Clothing House`,
    html: baseTemplate(content),
  });
};

// Customer confirmation email
exports.sendOrderConfirmedEmail = async ({ order, customerEmail, customerName }) => {
  const itemsHtml = order.items
    .map(
      (item) => `
    <tr>
      <td>${item.name}<br/><small style="color:#999">${item.size} / ${item.color}</small></td>
      <td style="text-align:center">${item.qty}</td>
      <td style="text-align:right">PKR ${(item.price * item.qty).toLocaleString()}</td>
    </tr>`
    )
    .join('');

  const content = `
    <h2 style="margin-top:0;font-family:Georgia,serif;color:#2B2B2B">Order Confirmed! 🎊</h2>
    <p style="color:#666">Hi ${customerName}, your order has been confirmed and is being prepared.</p>
    <span class="badge">CONFIRMED</span>
    <hr class="divider"/>
    <p class="label">Order Number</p><p class="value">${order.orderNumber}</p>
    <p class="label">Estimated Delivery</p><p class="value">3–7 business days</p>
    <hr class="divider"/>
    <table class="table">
      <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th></tr></thead>
      <tbody>${itemsHtml}</tbody>
      <tfoot>
        <tr class="total-row"><td colspan="2">Total</td><td style="text-align:right">PKR ${order.totalAmount.toLocaleString()}</td></tr>
      </tfoot>
    </table>
    <a href="${process.env.CLIENT_URL}/account/orders" class="btn">Track Your Order</a>
  `;

  await sendEmail({
    to: customerEmail,
    subject: `Order Confirmed — ${order.orderNumber} | Ittefaq Clothing House`,
    html: baseTemplate(content),
  });
};

// Customer shipped email
exports.sendOrderShippedEmail = async ({ order, customerEmail, customerName }) => {
  const content = `
    <h2 style="margin-top:0;font-family:Georgia,serif;color:#2B2B2B">Your Order is on its Way! 🚚</h2>
    <p style="color:#666">Hi ${customerName}, your order <strong>${order.orderNumber}</strong> has been shipped.</p>
    <span class="badge">SHIPPED</span>
    <hr class="divider"/>
    ${order.trackingNumber ? `<p class="label">Tracking Number</p><p class="value">${order.trackingNumber}</p>` : ''}
    <p style="color:#666;font-size:14px">Estimated delivery: 2–5 business days from today.</p>
    <a href="${process.env.CLIENT_URL}/account/orders" class="btn">Track Your Order</a>
  `;

  await sendEmail({
    to: customerEmail,
    subject: `Your Order is Shipped — ${order.orderNumber} | Ittefaq Clothing House`,
    html: baseTemplate(content),
  });
};

// Password reset email
exports.sendPasswordResetEmail = async ({ email, resetUrl }) => {
  const content = `
    <h2 style="margin-top:0;font-family:Georgia,serif;color:#2B2B2B">Reset Your Password</h2>
    <p style="color:#666">You requested a password reset. Click the button below to set a new password. This link expires in 10 minutes.</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <p style="margin-top:24px;font-size:12px;color:#999">If you didn't request this, please ignore this email. Your account is safe.</p>
  `;

  await sendEmail({
    to: email,
    subject: 'Password Reset — Ittefaq Clothing House',
    html: baseTemplate(content),
  });
};

module.exports = {
  ...module.exports,
  sendEmail,
};
