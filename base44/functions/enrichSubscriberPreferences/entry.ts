import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    // Support workflow calls (no auth — service role)
    if (!body.workflow_trigger) {
      const user = await base44.auth.me();
      if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });
    }

    const { subscriber_id } = body;
    if (!subscriber_id) return Response.json({ error: 'subscriber_id is required' }, { status: 400 });

    const subscriber = await base44.asServiceRole.entities.NewsletterSubscriber.get(subscriber_id);
    if (!subscriber) return Response.json({ error: 'Subscriber not found' }, { status: 404 });

    // Use LLM to analyze the subscriber and generate container preferences
    let preferences = null;
    try {
      const aiRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `You are the AI behind a premium shipping container company's newsletter personalization system. Analyze this new newsletter subscriber and generate personalized container preferences for marketing purposes.

Subscriber Email: ${subscriber.email}

Based on the email domain (business vs personal, industry hints) and general context, generate container preferences that will be used to personalize their welcome email and recommend relevant products. Be intelligent and specific — consider the likely use case, preferred container sizes, types, and budget range.

Generate these fields:
1. likely_use_case: What they probably need containers for (e.g., "on-site storage", "shipping & logistics", "office conversion", "container home", "pool conversion", "workshop", "pop-up retail")
2. recommended_sizes: Array of 1-3 container sizes that fit their use case (choose from: 10FT, 16FT, 20FT, 30FT, 40FT, 45FT, 53FT)
3. recommended_types: Array of 1-2 container types (e.g., "Standard", "High Cube", "Reefer", "Open Side", "Double Door")
4. budget_range: Estimated budget range as a string (e.g., "$2,000 - $5,000")
5. personalized_message: A 1-2 sentence personalized welcome message referencing their likely needs. Be warm and specific.
6. recommended_product_keywords: Array of 2-3 keywords that could be used to search for relevant products on the website`,
        response_json_schema: {
          type: 'object',
          properties: {
            likely_use_case: { type: 'string' },
            recommended_sizes: { type: 'array', items: { type: 'string' } },
            recommended_types: { type: 'array', items: { type: 'string' } },
            budget_range: { type: 'string' },
            personalized_message: { type: 'string' },
            recommended_product_keywords: { type: 'array', items: { type: 'string' } }
          }
        }
      });
      preferences = aiRes;
    } catch (e) {}

    // Update subscriber with preferences
    await base44.asServiceRole.entities.NewsletterSubscriber.update(subscriber_id, {
      container_preferences: preferences,
    });

    return Response.json({ success: true, subscriber_id, preferences });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});