import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Workflow-called function (no user auth — runs as service role).
// Sends the stored proposal email template to the client and updates
// the QuoteRecord proposal_status to "sent".
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { quote_record_id } = body;

    if (!quote_record_id) return Response.json({ error: 'quote_record_id is required' }, { status: 400 });

    const quote = await base44.asServiceRole.entities.QuoteRecord.get(quote_record_id);
    if (!quote) return Response.json({ error: 'Quote record not found' }, { status: 404 });
    if (!quote.proposal_document_id) return Response.json({ error: 'No proposal generated for this quote' }, { status: 400 });
    if (!quote.client_email) return Response.json({ error: 'Client email not available on quote record' }, { status: 400 });

    // Fetch the GeneratedDocument with the stored email template
    const doc = await base44.asServiceRole.entities.GeneratedDocument.get(quote.proposal_document_id);
    if (!doc) return Response.json({ error: 'Proposal document not found' }, { status: 404 });
    if (!doc.email_subject || !doc.email_body) {
      return Response.json({ error: 'No email template stored for this proposal' }, { status: 400 });
    }

    const fromName = quote.brand_key === 'leaselane' ? 'Lease Lane Containers' : 'Outback Shipping Containers';

    // Send the proposal email to the client
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: quote.client_email,
      subject: doc.email_subject,
      body: doc.email_body,
      from_name: fromName,
    });

    // Mark the GeneratedDocument as emailed
    await base44.asServiceRole.entities.GeneratedDocument.update(doc.id, {
      emailed: true,
      email_sent_date: new Date().toISOString(),
      client_email: quote.client_email,
    });

    // Update QuoteRecord proposal_status to "sent"
    await base44.asServiceRole.entities.QuoteRecord.update(quote_record_id, {
      proposal_status: 'sent',
    });

    return Response.json({
      success: true,
      emailed: true,
      client_email: quote.client_email,
      proposal_number: quote.proposal_number,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});