import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Workflow-called function (no user auth — runs as service role).
// Sends a follow-up reminder email to the sales team 3 days after
// the proposal was emailed to the client.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { quote_record_id } = body;

    if (!quote_record_id) return Response.json({ error: 'quote_record_id is required' }, { status: 400 });

    const quote = await base44.asServiceRole.entities.QuoteRecord.get(quote_record_id);
    if (!quote) return Response.json({ error: 'Quote record not found' }, { status: 404 });

    // Fetch company profile for the sales team notification email
    const brandKey = quote.brand_key || 'outback';
    const profiles = await base44.asServiceRole.entities.CompanyProfile.filter({ brand_key: brandKey });
    const company = profiles[0] || {};
    const salesEmail = company.email || '';
    if (!salesEmail) return Response.json({ error: 'No sales team email configured in company profile' }, { status: 400 });

    const darkHex = brandKey === 'leaselane' ? '#1E1E1E' : '#151515';
    const redHex = brandKey === 'leaselane' ? '#E20B13' : '#C1121F';
    const companyName = company.company_name || (brandKey === 'leaselane' ? 'Lease Lane Containers' : 'Outback Shipping Containers');

    const subject = `FOLLOW-UP REMINDER: Proposal ${quote.proposal_number || ''} — ${quote.client_name || 'Client'} — ${quote.product_name || ''}`;

    const html = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">' +
      '<div style="background:' + darkHex + ';padding:16px 20px;color:#fff;font-weight:bold;text-transform:uppercase;font-size:14px;letter-spacing:1px;">Follow-Up Reminder</div>' +
      '<div style="height:3px;background:' + redHex + ';"></div>' +
      '<div style="padding:24px;background:#f8f9fa;">' +
      '<p style="font-size:14px;color:#333;line-height:1.6;margin:0 0 16px;">This is an automated reminder to follow up with a client who received a proposal <strong>3 days ago</strong>.</p>' +
      '<table style="width:100%;font-size:13px;color:#333;margin:0 0 16px;border-collapse:collapse;">' +
      '<tr><td style="padding:6px 0;font-weight:bold;width:130px;">Client Name:</td><td style="padding:6px 0;">' + (quote.client_name || 'N/A') + '</td></tr>' +
      '<tr><td style="padding:6px 0;font-weight:bold;">Email:</td><td style="padding:6px 0;">' + (quote.client_email || 'N/A') + '</td></tr>' +
      '<tr><td style="padding:6px 0;font-weight:bold;">Phone:</td><td style="padding:6px 0;">' + (quote.client_phone || 'N/A') + '</td></tr>' +
      '<tr><td style="padding:6px 0;font-weight:bold;">Product:</td><td style="padding:6px 0;">' + (quote.product_name || 'N/A') + '</td></tr>' +
      '<tr><td style="padding:6px 0;font-weight:bold;">Proposal #:</td><td style="padding:6px 0;font-family:monospace;">' + (quote.proposal_number || 'N/A') + '</td></tr>' +
      '<tr><td style="padding:6px 0;font-weight:bold;">Quote Total:</td><td style="padding:6px 0;font-weight:bold;color:' + redHex + ';">$' + (Number(quote.total) || 0).toLocaleString() + '</td></tr>' +
      '</table>' +
      (quote.proposal_pdf_url ? '<p style="margin:0 0 16px;"><a href="' + quote.proposal_pdf_url + '" style="background:' + redHex + ';color:#fff;text-decoration:none;padding:10px 20px;font-weight:bold;text-transform:uppercase;font-size:12px;display:inline-block;">View Proposal PDF</a></p>' : '') +
      (quote.pdf_url ? '<p style="margin:0 0 16px;"><a href="' + quote.pdf_url + '" style="color:' + redHex + ';text-decoration:underline;font-size:12px;">View Quote PDF</a></p>' : '') +
      '<div style="background:#fff;border-left:4px solid ' + redHex + ';padding:14px 16px;margin:16px 0;">' +
      '<p style="font-size:13px;color:#444;line-height:1.6;margin:0;"><strong>Action Required:</strong> Please contact the client to check if they have any questions about the proposal, discuss next steps, or confirm if they are ready to proceed with the order.</p>' +
      '</div>' +
      '<p style="font-size:11px;color:#888;margin:16px 0 0;">' + companyName + ' &nbsp;|&nbsp; ' + (company.phone || '') + ' &nbsp;|&nbsp; ' + (company.email || '') + '</p>' +
      '</div></div>';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: salesEmail,
      subject: subject,
      body: html,
      from_name: companyName,
    });

    return Response.json({
      success: true,
      reminder_sent: true,
      sales_email: salesEmail,
      client_name: quote.client_name,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});