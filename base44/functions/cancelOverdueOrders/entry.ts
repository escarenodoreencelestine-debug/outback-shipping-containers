import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Scheduled maintenance task (invoked hourly by the CancelOverdueOrders
// workflow). Cancels any order still On Hold past its 72-hour payment window,
// releases the reserved inventory back to stock, and emails the customer.
// Runs as service role — no user context for scheduled tasks.
Deno.serve(async (_req) => {
  try {
    const base44 = createClientFromRequest(_req);
    const now = new Date();
    const onHoldOrders = await base44.asServiceRole.entities.Order.filter({ status: 'on_hold' }, '-created_date', 200);

    const cancelled = [];
    for (const order of onHoldOrders) {
      const due = order.payment_due_at ? new Date(order.payment_due_at) : new Date(new Date(order.created_date).getTime() + 72 * 60 * 60 * 1000);
      if (due > now) continue;

      // Release reserved inventory back to stock.
      for (const item of order.items || []) {
        if (!item.product_id) continue;
        try {
          const product = await base44.asServiceRole.entities.Product.get(item.product_id);
          const restored = (product.stock_quantity || 0) + (item.quantity || 1);
          await base44.asServiceRole.entities.Product.update(item.product_id, { stock_quantity: restored });
        } catch { /* best-effort release */ }
      }

      await base44.asServiceRole.entities.Order.update(order.id, { status: 'cancelled', payment_status: 'failed' });

      // Send cancellation email.
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: order.customer_email,
          subject: `Order Cancelled Due to Non-Payment — ${order.order_number}`,
          body: cancellationEmailBody(order),
          from_name: 'Outback Shipping Containers',
        });
      } catch { /* email best-effort */ }

      cancelled.push(order.order_number);
    }

    return Response.json({ cancelled, count: cancelled.length, checkedAt: now.toISOString() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function cancellationEmailBody(order) {
  return `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    <div style="background:#151515;padding:20px;text-align:left;">
      <div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>
      <span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>
    </div>
    <div style="height:3px;background:#C1121F;"></div>
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Order Cancelled Due to Non-Payment</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 12px;">Hello ${order.customer_name || 'Customer'},</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">We regret to inform you that your order <strong style="color:#C1121F;">${order.order_number}</strong> has been cancelled because payment was not received within the required 72-hour window.</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">If you still wish to proceed, we warmly invite you to place a new order at your convenience. Our team is happy to assist you with any questions.</p>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 8px;">Thank you for considering Outback Shipping Containers.</p>
      <p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">
        Outback Shipping Containers LLC &nbsp;·&nbsp; Houston, TX &nbsp;·&nbsp; Nationwide Delivery to All 50 States<br>
        1-800-123-4567 &nbsp;·&nbsp; sales@outbackshippingcontainers.com
      </p>
    </div>
  </div>`;
}