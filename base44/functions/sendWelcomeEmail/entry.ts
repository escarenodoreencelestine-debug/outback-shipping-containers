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

    // Skip if already sent
    if (subscriber.welcome_email_sent) {
      return Response.json({ success: true, skipped: true, reason: 'Welcome email already sent' });
    }

    // Fetch company profile for branding
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: 'outback' });
    const company = profiles[0] || { company_name: 'Outback Shipping Containers', email: '', phone: '', website: '', address: '' };

    const prefs = subscriber.container_preferences || {};
    const useCase = prefs.likely_use_case || 'storage and shipping';
    const sizes = (prefs.recommended_sizes || ['20FT', '40FT']).join(', ');
    const types = (prefs.recommended_types || ['Standard', 'High Cube']).join(', ');
    const budget = prefs.budget_range || '$2,000 - $5,000';
    const personalMsg = prefs.personalized_message || 'We are thrilled to welcome you to the Outback Shipping Containers family. Whether you need storage, shipping, or a custom build-out, we have the perfect container solution for you.';

    const html = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
      '<div style="background:#151515;padding:20px;text-align:left;">' +
      '<div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>' +
      '<span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>' +
      '</div>' +
      '<div style="height:3px;background:#C1121F;"></div>' +
      '<div style="padding:24px;background:#ffffff;">' +
      '<h1 style="font-size:24px;color:#151515;margin:0 0 12px;">Welcome to Outback Shipping Containers!</h1>' +
      '<p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 16px;">' + personalMsg + '</p>' +
      '<p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 16px;">Based on your interests, here are some recommendations we think you will love:</p>' +
      '<div style="background:#F8F9FA;border-left:4px solid #C1121F;padding:16px;margin:16px 0;">' +
      '<p style="margin:0 0 8px;font-size:14px;color:#151515;"><strong>Likely Use Case:</strong> ' + useCase + '</p>' +
      '<p style="margin:0 0 8px;font-size:14px;color:#151515;"><strong>Recommended Sizes:</strong> ' + sizes + '</p>' +
      '<p style="margin:0 0 8px;font-size:14px;color:#151515;"><strong>Container Types:</strong> ' + types + '</p>' +
      '<p style="margin:0;font-size:14px;color:#151515;"><strong>Budget Range:</strong> ' + budget + '</p>' +
      '</div>' +
      '<div style="text-align:center;margin:24px 0;">' +
      '<a href="' + (company.website || '') + '/shop" style="background:#C1121F;color:#fff;text-decoration:none;padding:14px 32px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;display:inline-block;">Browse Our Containers</a>' +
      '</div>' +
      '<p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 16px;">If you have any questions, our team is here to help. Reply to this email or call us at ' + (company.phone || '') + '.</p>' +
      '<p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">' + (company.company_name || '') + ' &nbsp;|&nbsp; ' + (company.address || '') + '<br>' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + ' &nbsp;|&nbsp; ' + (company.website || '') + '</p>' +
      '</div></div>';

    let emailed = false;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: subscriber.email,
        subject: 'Welcome to Outback Shipping Containers!',
        body: html,
        from_name: company.company_name || 'Outback Shipping Containers',
      });
      emailed = true;
    } catch (e) {}

    await base44.asServiceRole.entities.NewsletterSubscriber.update(subscriber_id, {
      welcome_email_sent: true,
      welcome_email_sent_date: new Date().toISOString(),
    });

    return Response.json({ success: true, emailed, subscriber_id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});