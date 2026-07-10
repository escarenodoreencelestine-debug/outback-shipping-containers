import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { order_id, email } = body;
    if (!order_id) return Response.json({ error: 'order_id is required' }, { status: 400 });
    if (!email) return Response.json({ error: 'email is required' }, { status: 400 });

    const order = await base44.asServiceRole.entities.Order.get(order_id);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });

    const itemsHtml = (order.items || []).map(i =>
      `<tr><td style="padding:8px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;">${i.name || 'Item'}</td><td style="padding:8px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;text-align:center;">${i.quantity || 1}</td><td style="padding:8px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;text-align:right;font-weight:bold;">$${(((i.price || 0) * (i.quantity || 1))).toLocaleString()}</td></tr>`
    ).join('');

    const docLinks: string[] = [];
    if (order.invoice_pdf_url) docLinks.push(`<li style="margin-bottom:6px;"><a href="${order.invoice_pdf_url}" style="color:#C1121F;font-weight:bold;">Invoice ${order.invoice_number || ''}</a></li>`);
    if (order.bill_of_sale_pdf_url) docLinks.push(`<li style="margin-bottom:6px;"><a href="${order.bill_of_sale_pdf_url}" style="color:#C1121F;font-weight:bold;">Bill of Sale</a></li>`);

    const addrParts = order.shipping_address ? Object.values(order.shipping_address).filter(Boolean) : [];
    const addr = addrParts.join(', ');

    const html = `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
      <div style="background:#151515;padding:20px;text-align:left;">
        <div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>
        <span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>
      </div>
      <div style="height:3px;background:#C1121F;"></div>
      <div style="padding:24px;background:#ffffff;">
        <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Shipping Notification</h1>
        <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">Order <strong style="color:#C1121F;">${order.order_number || order.id}</strong> has been confirmed and is ready for fulfillment. Please find the order details and associated documents below.</p>
        <h2 style="font-size:15px;color:#151515;text-transform:uppercase;margin:12px 0 10px;">Order Items</h2>
        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr><th style="padding:8px;border:1px solid #e5e5e5;background:#f4f4f4;text-align:left;font-size:12px;">Item</th><th style="padding:8px;border:1px solid #e5e5e5;background:#f4f4f4;font-size:12px;">Qty</th><th style="padding:8px;border:1px solid #e5e5e5;background:#f4f4f4;font-size:12px;">Amount</th></tr>
          ${itemsHtml}
        </table>
        <h2 style="font-size:15px;color:#151515;text-transform:uppercase;margin:12px 0 10px;">Customer</h2>
        <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">
          <strong>${order.customer_name}</strong><br>
          ${order.customer_email}<br>
          ${order.customer_phone || ''}
        </p>
        ${addr ? `<h2 style="font-size:15px;color:#151515;text-transform:uppercase;margin:12px 0 10px;">Delivery Address</h2><p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">${addr}</p>` : ''}
        ${order.estimated_delivery ? `<p style="color:#444;font-size:14px;margin:0 0 16px;"><strong>Estimated Delivery:</strong> ${order.estimated_delivery}</p>` : ''}
        ${docLinks.length ? `<div style="background:#F8F9FA;border-left:4px solid #C1121F;padding:14px 16px;margin:16px 0;"><p style="font-family:Arial,sans-serif;font-size:13px;color:#444;line-height:1.7;margin:0 0 8px;"><strong>Attached Documents:</strong></p><ul style="margin:0;padding-left:20px;">${docLinks.join('')}</ul></div>` : ''}
        <p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">Outback Shipping Containers &nbsp;|&nbsp; Nationwide Delivery to All 50 States</p>
      </div>
    </div>`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: `Shipping Notification — Order ${order.order_number || order.id}`,
      body: html,
      from_name: 'Outback Shipping Containers',
    });

    return Response.json({ success: true, emailed: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});