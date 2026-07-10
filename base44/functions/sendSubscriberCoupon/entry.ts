import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    if (!body.workflow_trigger) {
      const user = await base44.auth.me();
      if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });
    }

    const { subscriber_id } = body;
    if (!subscriber_id) return Response.json({ error: 'subscriber_id is required' }, { status: 400 });

    const subscriber = await base44.asServiceRole.entities.NewsletterSubscriber.get(subscriber_id);
    if (!subscriber) return Response.json({ error: 'Subscriber not found' }, { status: 404 });

    // Skip if already sent a coupon
    if (subscriber.coupon_code) {
      return Response.json({ success: true, skipped: true, reason: 'Coupon already sent', coupon_code: subscriber.coupon_code });
    }

    // Check if subscriber has made any purchases
    const orders = await base44.asServiceRole.entities.Order.filter({ customer_email: subscriber.email });
    if (orders && orders.length > 0) {
      // Subscriber has purchased — no coupon needed, mark as processed
      await base44.asServiceRole.entities.NewsletterSubscriber.update(subscriber_id, {
        coupon_sent_date: new Date().toISOString(),
      });
      return Response.json({ success: true, skipped: true, reason: 'Subscriber has already purchased' });
    }

    // No purchases — create a unique coupon
    const couponCode = 'WELCOME-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

    await base44.asServiceRole.entities.Coupon.create({
      code: couponCode,
      discount_type: 'percentage',
      discount_value: 10,
      min_order: 0,
      max_uses: 1,
      used_count: 0,
      active: true,
      expires_at: expiresAt,
    });

    // Fetch company profile for branding
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: 'outback' });
    const company = profiles[0] || { company_name: 'Outback Shipping Containers', email: '', phone: '', website: '', address: '' };

    const html = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
      '<div style="background:#151515;padding:20px;text-align:left;">' +
      '<div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>' +
      '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>' +
      '</div>' +
      '<div style="height:3px;background:#C1121F;"></div>' +
      '<div style="padding:24px;background:#ffffff;">' +
      '<h1 style="font-size:24px;color:#151515;margin:0 0 12px;">A Special Offer Just For You!</h1>' +
      '<p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 16px;">We noticed you have not placed an order yet, and we would love to change that. Here is an exclusive discount to help you get started:</p>' +
      '<div style="background:#F8F9FA;border:2px dashed #C1121F;padding:20px;text-align:center;margin:20px 0;">' +
      '<p style="margin:0 0 4px;font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;">Your Exclusive Coupon Code</p>' +
      '<p style="margin:0;font-size:28px;font-weight:bold;color:#C1121F;font-family:monospace;letter-spacing:2px;">' + couponCode + '</p>' +
      '<p style="margin:8px 0 0;font-size:15px;color:#151515;font-weight:bold;">10% OFF Your First Order</p>' +
      '<p style="margin:4px 0 0;font-size:12px;color:#888;">Valid through ' + expiresAt + ' &middot; One-time use</p>' +
      '</div>' +
      '<div style="text-align:center;margin:24px 0;">' +
      '<a href="' + (company.website || '') + '/shop" style="background:#C1121F;color:#fff;text-decoration:none;padding:14px 32px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Shop Now &amp; Save 10%</a>' +
      '</div>' +
      '<p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 16px;">Whether you need a container for storage, shipping, a home office, or a custom build-out, we have the perfect solution. Use your coupon at checkout to claim your discount.</p>' +
      '<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">' + (company.company_name || '') + ' &nbsp;|&nbsp; ' + (company.address || '') + '<br>' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + ' &nbsp;|&nbsp; ' + (company.website || '') + '</p>' +
      '</div></div>';

    let emailed = false;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: subscriber.email,
        subject: '10% Off Your First Container - Inside!',
        body: html,
        from_name: company.company_name || 'Outback Shipping Containers',
      });
      emailed = true;
    } catch (e) {}

    await base44.asServiceRole.entities.NewsletterSubscriber.update(subscriber_id, {
      coupon_code: couponCode,
      coupon_sent_date: new Date().toISOString(),
    });

    return Response.json({ success: true, emailed, coupon_code: couponCode, subscriber_id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});