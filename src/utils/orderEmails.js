import { base44 } from '@/api/base44Client';
import { getPaymentSettings } from '@/utils/paymentSettings';

function logoHeader() {
  return `
    <div style="background:#151515;padding:20px;text-align:left;">
      <div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>
      <span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>
    </div>
    <div style="height:3px;background:#C1121F;"></div>`;
}

function footer() {
  return `<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">
    Outback Shipping Containers LLC &nbsp;·&nbsp; Houston, TX &nbsp;·&nbsp; Nationwide Delivery to All 50 States<br>
    1-800-123-4567 &nbsp;·&nbsp; sales@outbackshippingcontainers.com
  </p>`;
}

function bankRowsHtml(settings) {
  const rows = [
    ['Bank Name', settings.bank_name],
    ['Account Name', settings.account_name],
    ['Account Number', settings.account_number],
    ['Routing Number (Wire)', settings.routing_number],
    ['ACH Routing Number', settings.ach_routing_number],
  ];
  return rows.map(([label, val]) =>
    `<tr>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:12px;color:#666;">${label}</td>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;font-weight:bold;">${val || '—'}</td>
    </tr>`
  ).join('');
}

function instructionsHtml(orderNumber) {
  return `
    <div style="background:#F4F4F4;border-left:4px solid #C1121F;padding:14px 16px;margin:16px 0;">
      <p style="font-family:Arial,sans-serif;font-size:13px;color:#151515;font-weight:bold;margin:0 0 8px;text-transform:uppercase;">Payment Instructions</p>
      <ul style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.7;margin:0;padding-left:18px;">
        <li>Please send your payment using the bank details above.</li>
        <li>Include your Order Number <strong>${orderNumber}</strong> as the payment reference.</li>
        <li>After making payment, please email a screenshot of your payment confirmation to us for verification.</li>
        <li>Payment must be completed within 72 hours (3 days) of placing the order.</li>
        <li>If payment is not received within 72 hours, the order will be automatically cancelled.</li>
      </ul>
    </div>`;
}

function itemsHtml(items) {
  return (items || []).map(i =>
    `<tr>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;">${i.name} <span style="color:#888;">×${i.quantity || 1}</span></td>
      <td style="padding:10px 12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;text-align:right;font-weight:bold;">$${(((i.price || 0) * (i.quantity || 1))).toLocaleString()}</td>
    </tr>`
  ).join('');
}

// Order confirmation email — sent immediately after order placement.
// For bank/ACH orders it includes full bank details + payment instructions.
export async function sendOrderConfirmationEmail({ order }) {
  const settings = await getPaymentSettings();
  const isBank = /bank|wire|ach/i.test(order.payment_method || '');
  const methodLabel = isBank ? 'Bank Wire / ACH Transfer' : 'Credit / Debit Card';
  const orderDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const bankSection = isBank ? `
    <h2 style="font-size:15px;color:#151515;text-transform:uppercase;margin:20px 0 10px;">Bank Payment Details</h2>
    <table style="width:100%;border-collapse:collapse;margin:0 0 8px;">${bankRowsHtml(settings)}</table>
    ${instructionsHtml(order.order_number)}
    <p style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.6;margin:12px 0;">Email your payment confirmation screenshot to <a href="mailto:${settings.notification_email}" style="color:#C1121F;">${settings.notification_email}</a> for verification. Once verified, your order status changes from <strong>On Hold</strong> to <strong>Processing</strong>.</p>`
    : `
    <div style="background:#F4F4F4;border-left:4px solid #C1121F;padding:14px 16px;margin:16px 0;">
      <p style="font-family:Arial,sans-serif;font-size:12px;color:#444;line-height:1.7;margin:0;">After placing your order, a sales agent will contact you shortly with a secure payment link or invoice so you can complete your payment safely. Your order is currently <strong>On Hold</strong> until payment is confirmed, after which it moves to <strong>Processing</strong>.</p>
    </div>`;

  const body = `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    ${logoHeader()}
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Order Confirmation</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 8px;">Hello ${order.customer_name || 'Customer'},</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Thank you for your order. We have received your request and it is now <strong style="color:#C1121F;">On Hold</strong> pending payment confirmation.</p>

      <table style="width:100%;border-collapse:collapse;margin:0 0 16px;font-size:13px;color:#444;">
        <tr><td style="padding:4px 0;">Order Number</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:#151515;font-family:monospace;">${order.order_number}</td></tr>
        <tr><td style="padding:4px 0;">Order Date</td><td style="padding:4px 0;text-align:right;color:#151515;">${orderDate}</td></tr>
        <tr><td style="padding:4px 0;">Payment Method</td><td style="padding:4px 0;text-align:right;color:#151515;">${methodLabel}</td></tr>
        ${order.estimated_delivery ? `<tr><td style="padding:4px 0;">Estimated Delivery</td><td style="padding:4px 0;text-align:right;color:#151515;">${order.estimated_delivery}</td></tr>` : ''}
      </table>

      <h2 style="font-size:15px;color:#151515;text-transform:uppercase;margin:12px 0 10px;">Order Summary</h2>
      <table style="width:100%;border-collapse:collapse;margin:0 0 12px;">${itemsHtml(order.items)}</table>
      <table style="width:100%;font-size:13px;color:#444;margin:0 0 8px;">
        <tr><td style="padding:3px 0;">Subtotal</td><td style="padding:3px 0;text-align:right;">$${(order.subtotal || 0).toLocaleString()}</td></tr>
        <tr><td style="padding:3px 0;">Shipping</td><td style="padding:3px 0;text-align:right;">$${(order.shipping_cost || 0).toLocaleString()}</td></tr>
        ${(order.discount || 0) > 0 ? `<tr><td style="padding:3px 0;">Discount</td><td style="padding:3px 0;text-align:right;color:#1a7a1a;">−$${(order.discount || 0).toLocaleString()}</td></tr>` : ''}
        <tr><td style="padding:3px 0;color:#888;text-decoration:line-through;">Taxes</td><td style="padding:3px 0;text-align:right;color:#888;text-decoration:line-through;">$${(order.tax || 0).toLocaleString()}</td></tr>
        <tr><td colspan="2" style="padding:2px 0;font-size:11px;color:#1a7a1a;font-weight:bold;">Taxes Paid by Outback Shipping Containers</td></tr>
        <tr><td style="padding:8px 0;font-weight:bold;color:#151515;">Total Due</td><td style="padding:8px 0;text-align:right;font-weight:bold;color:#C1121F;font-size:16px;">$${(order.total || 0).toLocaleString()}</td></tr>
      </table>

      ${bankSection}
      ${footer()}
    </div>
  </div>`;

  await base44.integrations.Core.SendEmail({
    to: order.customer_email,
    subject: `Order Confirmation — ${order.order_number} | Outback Shipping Containers`,
    body,
    from_name: 'Outback Shipping Containers',
  });
}

// Sent after an admin verifies payment — status moves On Hold → Processing.
export async function sendPaymentReceivedEmail({ order }) {
  const body = `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    ${logoHeader()}
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Payment Received</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 12px;">Hello ${order.customer_name || 'Customer'},</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">We are pleased to confirm that your payment for order <strong style="color:#C1121F;">${order.order_number}</strong> has been received and verified. Your order status has changed from <strong>On Hold</strong> to <strong>Processing</strong>.</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 8px;">Our team is now preparing your container for delivery. You will receive tracking information once your order ships.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;color:#444;">
        <tr><td style="padding:4px 0;">Order Number</td><td style="padding:4px 0;text-align:right;font-weight:bold;color:#151515;font-family:monospace;">${order.order_number}</td></tr>
        <tr><td style="padding:4px 0;">Status</td><td style="padding:4px 0;text-align:right;color:#1a7a1a;font-weight:bold;">Processing</td></tr>
        <tr><td style="padding:4px 0;">Total Paid</td><td style="padding:4px 0;text-align:right;color:#151515;font-weight:bold;">$${(order.total || 0).toLocaleString()}</td></tr>
      </table>
      ${footer()}
    </div>
  </div>`;
  await base44.integrations.Core.SendEmail({
    to: order.customer_email,
    subject: `Payment Received – Your Order Is Now Processing`,
    body,
    from_name: 'Outback Shipping Containers',
  });
}

// Sent when an order is cancelled due to non-payment after 72 hours.
export async function sendOrderCancelledEmail({ order }) {
  const body = `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    ${logoHeader()}
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Order Cancelled Due to Non-Payment</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 12px;">Hello ${order.customer_name || 'Customer'},</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">We regret to inform you that your order <strong style="color:#C1121F;">${order.order_number}</strong> has been cancelled because payment was not received within the required 72-hour window.</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">If you still wish to proceed, we warmly invite you to place a new order at your convenience. Our team is happy to assist you with any questions.</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 8px;">Thank you for considering Outback Shipping Containers.</p>
      ${footer()}
    </div>
  </div>`;
  await base44.integrations.Core.SendEmail({
    to: order.customer_email,
    subject: `Order Cancelled Due to Non-Payment — ${order.order_number}`,
    body,
    from_name: 'Outback Shipping Containers',
  });
}