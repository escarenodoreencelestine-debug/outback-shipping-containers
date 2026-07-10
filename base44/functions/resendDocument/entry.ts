import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { document_id, email } = body;
    if (!document_id) return Response.json({ error: 'document_id is required' }, { status: 400 });
    if (!email) return Response.json({ error: 'email is required' }, { status: 400 });

    const doc = await base44.asServiceRole.entities.GeneratedDocument.get(document_id);
    if (!doc) return Response.json({ error: 'Document not found' }, { status: 404 });
    if (!doc.email_subject || !doc.email_body) {
      return Response.json({ error: 'No email template stored for this document' }, { status: 400 });
    }

    const fromName = doc.brand_key === 'leaselane' ? 'Lease Lane Containers' : 'Outback Shipping Containers';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: doc.email_subject,
      body: doc.email_body,
      from_name: fromName,
    });

    await base44.asServiceRole.entities.GeneratedDocument.update(document_id, {
      emailed: true,
      email_sent_date: new Date().toISOString(),
      client_email: email,
    });

    return Response.json({ success: true, emailed: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});