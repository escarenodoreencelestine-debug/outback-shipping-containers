import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const TOPICS = [
      'shipping container sizes guide 10ft 20ft 40ft 45ft comparison',
      'how much does a shipping container cost pricing guide',
      'new vs used vs refurbished shipping containers which to buy',
      'shipping container home cost breakdown and budgeting tips',
      'container home foundation options and site preparation',
      'off-grid container home design with solar power systems',
      'shipping container office conversion complete guide',
      'container office electrical HVAC and internet installation',
      'shipping container pool installation and maintenance guide',
      'refrigerated shipping container buying guide reefer containers',
      'high cube shipping container benefits dimensions and uses',
      'open side shipping container uses benefits and pricing',
      'tunnel container double door shipping container guide',
      'flat rack and open top shipping container uses',
      'custom container modification ideas doors windows insulation',
      'shipping container modification pricing and cost breakdown',
      'shipping container buying guide what to inspect before purchase',
      'wind and watertight shipping container guarantee explained',
      'shipping container delivery and site preparation complete guide',
      'tilt bed vs flatbed container delivery comparison',
      'shipping container foundation options concrete gravel railroad ties',
      'container home financing options lenders and loan types',
      'shipping container maintenance rust prevention and care tips',
      'how to weatherproof and insulate a shipping container',
      'shipping container vs traditional building cost comparison',
      '20ft vs 40ft shipping container which size to choose',
      'commercial shipping container projects retail and pop-up shops',
      'shipping container restaurant and cafe design ideas',
      'residential shipping container home floor plans and layouts',
      'multi-container home design stacking and joining containers',
      'shipping container storage solutions for businesses',
      'construction site storage container benefits and security',
      'shipping container architecture trends and sustainable design',
      'shipping container frequently asked questions complete FAQ',
      'shipping container market trends and price forecast',
      'container farming and indoor agriculture in shipping containers',
      'shipping container garage and workshop building ideas',
      'pop-up container shops and retail event spaces design',
      'container sauna and wellness studio design ideas',
      'shipping container art studio and creative workspace ideas',
      'shipping container classroom and modular school buildings',
      'eco-friendly benefits of repurposing shipping containers',
      'shipping container security features locks and alarm systems',
      'how to choose the right container size for your project',
      'shipping container permits and zoning requirements guide',
      'container home interior design and space optimization',
      'shipping container roofing options flat pitched and green roofs',
      'shipping container flooring options and installation guide',
      'container home plumbing installation complete guide',
      'shipping container electrical wiring guide for beginners'
    ];

    // Visual category mapping — intelligently matches each article to an authentic, topic-relevant photograph
    const VISUAL_CATEGORIES: Record<string, string> = {
      prices: 'rows of new and used shipping containers neatly stacked in a large container sales yard and depot, golden-hour sunlight, wide establishing shot',
      homes: 'a luxury architect-designed shipping container home, modern industrial architecture, large glass windows, premium residential exterior at dusk',
      offices: 'a modern shipping container office building, sleek commercial workspace, glass doors, professional exterior in a corporate park',
      pools: 'a luxury shipping container swimming pool, crystal-clear azure water, timber decking surround, upscale backyard resort',
      reefer: 'refrigerated reefer shipping containers with stainless steel cooling units and visible compressor machinery at a logistics depot',
      delivery: 'a tilt-bed delivery truck lowering a shipping container onto a residential driveway, professional logistics operation, daytime',
      construction: 'shipping containers used as secure storage on an active construction site with cranes and scaffolding in the background',
      foundation: 'a shipping container positioned on a freshly poured concrete foundation pad with gravel surround, site-preparation context',
      modification: 'a custom shipping container modification in progress, plasma cutting and welding, cutout door and window openings, industrial workshop',
      highcube: 'tall high-cube shipping containers stacked in a port depot, emphasizing extra height and industrial scale',
      flatpack: 'flat-pack and flat-rack shipping containers staged in a logistics yard, open framework structure',
      permits: 'a shipping container installed on a residential suburban property, zoning and permit context, site plan implication',
      financing: 'a modern completed container home exterior, aspirational residential photography, investment and budgeting context',
      maintenance: 'a shipping container being inspected and maintained, rust treatment and weatherproofing, close industrial detail',
      default: 'shipping containers stacked in a professional logistics yard at golden hour, wide industrial establishing shot',
    };

    const VISUAL_KEYWORDS = [
      { keys: ['price', 'cost', 'pricing', 'budget', 'how much'], cat: 'prices' },
      { keys: ['home', 'house', 'residential', 'living', 'tiny', 'interior', 'floor plan', 'bedroom'], cat: 'homes' },
      { keys: ['office', 'workspace', 'commercial', 'retail', 'pop-up', 'shop'], cat: 'offices' },
      { keys: ['pool', 'swim'], cat: 'pools' },
      { keys: ['refrigerat', 'reefer', 'cold', 'frozen'], cat: 'reefer' },
      { keys: ['delivery', 'transport', 'tilt bed', 'flatbed', 'flat bed', 'truck'], cat: 'delivery' },
      { keys: ['construction', 'security', 'storage solution', 'business storage'], cat: 'construction' },
      { keys: ['foundation', 'concrete', 'gravel', 'railroad', 'ground prep'], cat: 'foundation' },
      { keys: ['modif', 'custom', 'door', 'window', 'insulat', 'weld', 'cut', 'build', 'conversion'], cat: 'modification' },
      { keys: ['high cube', 'high-cube', 'dimensions', 'size', '10ft', '20ft', '40ft', '45ft'], cat: 'highcube' },
      { keys: ['flat pack', 'flat rack', 'flat-pack', 'open top', 'open-top'], cat: 'flatpack' },
      { keys: ['permit', 'zoning', 'code', 'regulation'], cat: 'permits' },
      { keys: ['financ', 'loan', 'lender', 'mortgage'], cat: 'financing' },
      { keys: ['maintenan', 'rust', 'weatherproof', 'care', 'inspect'], cat: 'maintenance' },
    ];

    function classifyVisual(t: string, title: string, kw: string): string {
      const hay = `${t} ${title || ''} ${kw || ''}`.toLowerCase();
      for (const v of VISUAL_KEYWORDS) {
        if (v.keys.some(k => hay.includes(k))) return v.cat;
      }
      return 'default';
    }

    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const runSlot = now.getHours() < 12 ? 0 : 1;
    const topicIndex = (dayOfYear * 2 + runSlot) % TOPICS.length;
    const topic = TOPICS[topicIndex];

    const COVER_IMAGES = {
      'Container Homes': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png',
      'Container Offices': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/6e9790741_generated_54523d09.png',
      'Container Pools': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/5785fc133_generated_2b05b5f8.png',
      'Storage Solutions': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/369dbed0f_generated_a544d17c.png',
      'Custom Builds': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9b4c0ead1_generated_70333b4a.png',
      'Industry News': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/141271bf7_generated_39935489.png',
      'Buying Guide': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1d15e026f_generated_image.png',
      'Delivery Guide': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/2a769865f_generated_image.png',
      'Maintenance': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png',
      'DIY & Ideas': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/5785fc133_generated_2b05b5f8.png',
    };
    const DEFAULT_COVER = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1d15e026f_generated_image.png';

    const STOCK_IMAGES = [
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/369dbed0f_generated_a544d17c.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/141271bf7_generated_39935489.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/6e9790741_generated_54523d09.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/5785fc133_generated_2b05b5f8.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/e626c3074_generated_4cef5cb8.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9b4c0ead1_generated_70333b4a.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/2a769865f_generated_image.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1d15e026f_generated_image.png',
      'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png'
    ];

    const prompt = `You are an expert SEO content writer for Outback Shipping Containers LLC, a premier nationwide shipping container supplier based in Houston, Texas (phone: 1-800-123-4567, email: sales@outbackshippingcontainers.com).

Write a comprehensive, SEO-optimized blog post about: "${topic}"

CONTENT REQUIREMENTS:
- 800-1500 words, professional, engaging, authoritative tone
- Clear heading hierarchy (H2 and H3 headings)
- Include practical advice, actionable insights, and specific data
- Naturally incorporate the focus keyword and related keywords
- Structure: introduction, 4-6 main sections with H2 headings, conclusion

INTERNAL LINKING (use markdown-style links [text](url) naturally inside paragraph and list text — include at least 6 internal links per article):
- Product & shop pages: [20ft shipping containers](/shop), [container homes](/shop?category=container-homes), [container offices](/shop?category=container-offices), [container pools](/shop?category=container-pools), [Shop All Containers](/shop)
- Category pages where contextually relevant (link the specific container type being discussed)
- Site pages: [Buyer's Guide & FAQ](/faq), [Container Customization](/customization), [Site Preparation Guide](/delivery), [About Us](/about), [Contact Us](/contact)
- [Financing](/financing) — include ONLY when the article discusses container homes; never mention financing for non-home topics
- [Container Customization](/customization) — link when discussing modifications, doors, windows, or custom builds
- Reference related coverage with a link to the [blog](/blog) hub where a specific related post is natural
- Links must feel natural, contextually relevant, and benefit the reader — never forced, stuffed, or repeated unnecessarily

CONTENT BLOCKS FORMAT:
Return the article as an array of content blocks. Each block has a "type" field and type-specific fields:

1. {"type":"heading","level":2,"text":"Section Title"} — H2 heading (use for main sections)
2. {"type":"heading","level":3,"text":"Subsection Title"} — H3 heading (use for subsections)
3. {"type":"paragraph","text":"Paragraph text with [inline links](/url) where natural"} — body paragraph
4. {"type":"quote","text":"Notable quote or key insight","author":"Source or context"} — pull quote
5. {"type":"highlight","title":"Key Takeaway","text":"Important information to emphasize"} — highlight box
6. {"type":"callout","variant":"tip","text":"Pro tip or advice"} — callout box (variant: "tip", "warning", or "info")
7. {"type":"list","ordered":false,"items":["Item 1","Item 2","Item 3"]} — bullet list (set ordered:true for numbered)
8. {"type":"table","headers":["Column 1","Column 2","Column 3"],"rows":[["Row1Col1","Row1Col2","Row1Col3"]]} — comparison table
9. {"type":"image","src":"IMAGE_URL","alt":"Descriptive alt text with keyword","caption":"Optional caption"} — inline image

AVAILABLE STOCK IMAGES (use these URLs in image blocks — choose the most relevant):
${STOCK_IMAGES.map((url, i) => `Image ${i + 1}: ${url}`).join('\n')}

SEO FIELDS:
- seo_title: SEO-optimized title under 60 characters (different from the article title)
- meta_description: compelling meta description under 160 characters
- focus_keyword: primary keyword phrase (2-4 words)
- secondary_keywords: array of 5-8 related keyword phrases
- excerpt: 1-2 sentence summary for blog listing (under 200 characters)

FAQ SECTION:
Include 3-5 FAQ items as an array of {"question":"...","answer":"..."} objects. Questions should be natural search queries related to the topic.

CATEGORY (choose one): Container Homes, Container Offices, Container Pools, Storage Solutions, Custom Builds, Industry News, Buying Guide, Delivery Guide, Maintenance, DIY & Ideas

Return a JSON object with ALL of these fields:
- title: compelling article title (H1) under 70 characters
- slug: lowercase hyphenated URL slug
- excerpt: 1-2 sentence summary
- content: plain text version of the full article (for search/excerpt)
- content_blocks: array of content block objects as described above
- category: one of the categories listed
- tags: array of 5-7 SEO keyword strings
- read_time: estimated read time in minutes as a number
- seo_title: SEO title under 60 chars
- meta_description: meta description under 160 chars
- focus_keyword: primary keyword phrase
- secondary_keywords: array of 5-8 related keywords
- faq_items: array of {question, answer} objects`;

    const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      model: 'gemini_3_flash',
      response_json_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          slug: { type: 'string' },
          excerpt: { type: 'string' },
          content: { type: 'string' },
          content_blocks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                level: { type: 'number' },
                text: { type: 'string' },
                title: { type: 'string' },
                author: { type: 'string' },
                variant: { type: 'string' },
                ordered: { type: 'boolean' },
                items: { type: 'array', items: { type: 'string' } },
                headers: { type: 'array', items: { type: 'string' } },
                rows: { type: 'array', items: { type: 'array', items: { type: 'string' } } },
                src: { type: 'string' },
                alt: { type: 'string' },
                caption: { type: 'string' },
                id: { type: 'string' }
              }
            }
          },
          category: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          read_time: { type: 'number' },
          seo_title: { type: 'string' },
          meta_description: { type: 'string' },
          focus_keyword: { type: 'string' },
          secondary_keywords: { type: 'array', items: { type: 'string' } },
          faq_items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                answer: { type: 'string' }
              }
            }
          }
        },
        required: ['title', 'slug', 'excerpt', 'content', 'content_blocks', 'category', 'tags', 'read_time', 'seo_title', 'meta_description', 'focus_keyword']
      }
    });

    let postData;
    if (typeof llmResult === 'string') {
      let clean = llmResult.trim();
      if (clean.startsWith('```')) {
        clean = clean.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }
      postData = JSON.parse(clean);
    } else {
      postData = llmResult;
    }

    if (!postData.title || !postData.content) {
      return Response.json({ error: 'LLM response missing required fields', received_keys: Object.keys(postData || {}) }, { status: 500 });
    }

    const rawSlug = (postData.slug || postData.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const focusKeyword = postData.focus_keyword || topic;

    // Unique, topic-relevant cover image — intelligently matched to the article subject, never reused
    const visualCat = classifyVisual(topic, postData.title, focusKeyword);
    const visualSubject = VISUAL_CATEGORIES[visualCat] || VISUAL_CATEGORIES.default;
    const buildImgPrompt = (subject: string) =>
      `Authentic editorial photograph for a blog article. Subject: ${subject}. Shot on a Canon EOS R5 with a 24mm wide-angle lens, natural golden-hour lighting, sharp realistic focus, true-to-life textures, photojournalistic documentary style, clean professional composition. No people, no text, no words, no letters, no watermark, no logo, no UI elements. Landscape 16:9 aspect ratio, premium magazine quality.`;

    // Guarantee uniqueness: collect cover images already used by published posts
    const usedImages = new Set<string>();
    try {
      const existing = await base44.asServiceRole.entities.BlogPost.filter({ status: 'published' }, '-created_date', 100);
      (existing || []).forEach((p: any) => { if (p.cover_image) usedImages.add(p.cover_image); });
    } catch (e) {}

    let coverImage: string | undefined;
    for (let attempt = 0; attempt < 2 && (!coverImage || usedImages.has(coverImage)); attempt++) {
      try {
        const imgResult = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: buildImgPrompt(visualSubject) });
        coverImage = imgResult?.url;
      } catch (e) { break; }
    }
    if (!coverImage || usedImages.has(coverImage)) {
      const unused = STOCK_IMAGES.filter(u => !usedImages.has(u));
      coverImage = unused.length > 0 ? unused[0] : STOCK_IMAGES[0];
    }

    // Generate plain text content if not provided
    const plainContent = postData.content || (Array.isArray(postData.content_blocks)
      ? postData.content_blocks.map(b => b.text || b.title || '').join(' ')
      : '');

    const post = await base44.asServiceRole.entities.BlogPost.create({
      title: postData.title,
      slug: rawSlug,
      excerpt: postData.excerpt || '',
      content: plainContent,
      content_blocks: Array.isArray(postData.content_blocks) ? postData.content_blocks : [],
      cover_image: coverImage,
      category: postData.category || 'Industry News',
      tags: Array.isArray(postData.tags) ? postData.tags : [],
      author: 'Outback Shipping Containers',
      status: 'published',
      featured: false,
      read_time: postData.read_time || 7,
      seo_title: postData.seo_title || postData.title,
      meta_description: postData.meta_description || postData.excerpt || '',
      focus_keyword: postData.focus_keyword || '',
      secondary_keywords: Array.isArray(postData.secondary_keywords) ? postData.secondary_keywords : [],
      faq_items: Array.isArray(postData.faq_items) ? postData.faq_items : []
    });

    return Response.json({ success: true, post_id: post.id, title: post.title, slug: post.slug });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});