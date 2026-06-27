const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoicePDF = (order, stream) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  doc.pipe(stream);

  // Colors
  const primaryColor = '#C9A66B'; // Gold
  const secondaryColor = '#2B2B2B'; // Charcoal
  const lightGrey = '#FAFAF8';
  const borderGrey = '#EAEAEA';

  // Title / Logo
  doc
    .fillColor(secondaryColor)
    .font('Helvetica-Bold')
    .fontSize(24)
    .text('ITTEFAQ CLOTHING HOUSE', 50, 50)
    .fontSize(8)
    .font('Helvetica')
    .text('Premium Boutique & Fashion Wear', 50, 75)
    .fillColor(primaryColor)
    .rect(50, 88, 495, 3)
    .fill();

  // Invoice Details Table / Layout
  doc
    .fillColor(secondaryColor)
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('INVOICE', 50, 110)
    .fontSize(9)
    .font('Helvetica')
    .text(`Invoice No: INV-${order.orderNumber.split('-').slice(1).join('-')}`, 50, 125)
    .text(`Order No: ${order.orderNumber}`, 50, 137)
    .text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 50, 149)
    .text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, 50, 161);

  // Shipping details right-aligned
  const customerName = order.user?.name || order.guestInfo?.name || 'Guest Customer';
  const shipping = order.shippingAddress;
  
  doc
    .font('Helvetica-Bold')
    .text('SHIP TO:', 350, 110)
    .font('Helvetica')
    .text(customerName, 350, 125)
    .text(shipping.phone, 350, 137)
    .text(shipping.addressLine1, 350, 149)
    .text(shipping.addressLine2 || '', 350, 161)
    .text(`${shipping.city}, ${shipping.province}`, 350, 173);

  // Line separating info from item table
  doc
    .strokeColor(borderGrey)
    .lineWidth(1)
    .moveTo(50, 195)
    .lineTo(545, 195)
    .stroke();

  // Table Headers
  const tableTop = 210;
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('Item Description', 50, tableTop)
    .text('Color / Size', 250, tableTop)
    .text('Qty', 380, tableTop, { width: 30, align: 'center' })
    .text('Unit Price', 420, tableTop, { width: 50, align: 'right' })
    .text('Total', 485, tableTop, { width: 60, align: 'right' });

  doc
    .strokeColor(secondaryColor)
    .lineWidth(1)
    .moveTo(50, 222)
    .lineTo(545, 222)
    .stroke();

  // Table Items
  let position = tableTop + 20;
  order.items.forEach((item, index) => {
    position += 5;
    
    // Alt row background
    if (index % 2 === 0) {
      doc
        .fillColor(lightGrey)
        .rect(50, position - 4, 495, 18)
        .fill();
    }

    doc
      .fillColor(secondaryColor)
      .font('Helvetica')
      .fontSize(9)
      .text(item.name, 55, position)
      .text(`${item.color} / ${item.size}`, 250, position)
      .text(item.qty.toString(), 380, position, { width: 30, align: 'center' })
      .text(`PKR ${item.price.toLocaleString()}`, 420, position, { width: 50, align: 'right' })
      .text(`PKR ${(item.price * item.qty).toLocaleString()}`, 485, position, { width: 60, align: 'right' });

    position += 18;
  });

  // Totals Section
  const totalsTop = position + 20;
  doc
    .strokeColor(borderGrey)
    .lineWidth(1)
    .moveTo(50, totalsTop - 5)
    .lineTo(545, totalsTop - 5)
    .stroke();

  doc
    .font('Helvetica')
    .text('Subtotal:', 380, totalsTop, { width: 70, align: 'right' })
    .text(`PKR ${order.subtotal.toLocaleString()}`, 460, totalsTop, { width: 85, align: 'right' });

  doc
    .text('Shipping:', 380, totalsTop + 15, { width: 70, align: 'right' })
    .text(`PKR ${order.shippingCost.toLocaleString()}`, 460, totalsTop + 15, { width: 85, align: 'right' });

  if (order.discount > 0) {
    doc
      .text(`Discount (${order.couponApplied?.code || 'Coupon'}):`, 330, totalsTop + 30, { width: 120, align: 'right' })
      .text(`- PKR ${order.discount.toLocaleString()}`, 460, totalsTop + 30, { width: 85, align: 'right' });
  }

  const grandTotalOffset = order.discount > 0 ? 45 : 30;
  doc
    .font('Helvetica-Bold')
    .fillColor(primaryColor)
    .fontSize(11)
    .text('Grand Total:', 380, totalsTop + grandTotalOffset, { width: 70, align: 'right' })
    .text(`PKR ${order.totalAmount.toLocaleString()}`, 460, totalsTop + grandTotalOffset, { width: 85, align: 'right' });

  // Footer / Terms
  doc
    .fillColor(secondaryColor)
    .font('Helvetica')
    .fontSize(8)
    .text('Thank you for shopping with Ittefaq Clothing House.', 50, 730, { align: 'center' })
    .text('This is a system generated invoice. For returns/exchanges, please refer to our policies at ittefaqclothing.com.', 50, 742, { align: 'center' });

  doc.end();
};

module.exports = { generateInvoicePDF };
