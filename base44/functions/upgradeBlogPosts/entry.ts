import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/* ===================================================================
   upgradeBlogPosts — Rewrites all existing blog posts for maximum SEO
   with intelligent internal linking, contextual product links, related
   blog post links, and curated external authority links.
   Titles are NEVER changed. Slugs are made unique.
   =================================================================== */

const EXTERNAL_LINKS = [
  { label: 'OSHA', url: 'https://www.osha.gov/', ctx: 'workplace safety, construction safety regulations' },
  { label: 'International Code Council (ICC)', url: 'https://www.iccsafe.org/', ctx: 'building codes, zoning, permit requirements' },
  { label: 'ISO 668 Container Standards', url: 'https://www.iso.org/standard/6634.html', ctx: 'container specifications, dimensions, ratings' },
  { label: 'U.S. Department of Transportation', url: 'https://www.transportation.gov/', ctx: 'transportation regulations, delivery, logistics' },
  { label: 'FMCSA', url: 'https://www.fmcsa.dot.gov/', ctx: 'commercial vehicle safety, trucking regulations, delivery' },
  { label: 'FEMA', url: 'https://www.fema.gov/', ctx: 'disaster resilience, wind resistance, flood zones' },
  { label: 'American Society of Civil Engineers (ASCE)', url: 'https://www.asce.org/', ctx: 'structural engineering, foundation design, load calculations' },
  { label: 'U.S. Department of Energy', url: 'https://www.energy.gov/', ctx: 'energy efficiency, insulation, solar power, HVAC' },
  { label: 'EPA', url: 'https://www.epa.gov/', ctx: 'environmental compliance, refrigerants, recycling, sustainability' },
  { label: 'ASTM International', url: 'https://www.astm.org/', ctx: 'material testing standards, steel specifications' },
  { label: 'National Institute of Building Sciences', url: 'https://www.nibs.org/', ctx: 'building science, modular construction standards' },
  { label: 'World Shipping Council', url: 'https://www.worldshipping.org/', ctx: 'shipping industry data, container logistics, global trade' },
  { label: 'International Maritime Organization', url: 'https://www.imo.org/', ctx: 'maritime shipping, container safety, international regulations' },
];

/* ---------- Helpers ---------- */

function stripTags(s: string): string {
  return (s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchAllPosts(base44: any): Promise<any[]> {
  const all: any[] = [];
  let skip = 0;
  for (let i = 0; i < 20; i++) {
    const batch = await base44.asServiceRole.entities.BlogPost.filter({ status: 'published' }, '-created_date', 100, skip);
    if (!batch || !batch.length) break;
    all.push(...batch);
    skip += batch.length;
    if (batch.length < 100) break;
  }
  return all;
}

async function fetchAllProducts(base44: any): Promise<any[]> {
  const all: any[] = [];
  let skip = 0;
  for (let i = 0; i < 10; i++) {
    const batch = await base44.asServiceRole.entities.Product.filter({ status: 'active' }, '-created_date', 200, skip);
    if (!batch || !batch.length) break;
    all.push(...batch);
    skip += batch.length;
    if (batch.length < 200) break;
  }
  return all;
}

function findRelevantProducts(post: any, products: any[]): any[] {
  const text = `${post.title} ${post.focus_keyword || ''} ${(post.tags || []).join(' ')} ${post.category || ''}`.toLowerCase();

  const isReefer = text.includes('reefer') || text.includes('refrig') || text.includes('cold storage') || text.includes('frozen');
  const isPool = text.includes('pool') || text.includes('swim');
  const isHome = text.includes('home') || text.includes('house') || text.includes('residential') || text.includes('living') || text.includes('cabin') || text.includes('adu') || text.includes('tiny');
  const isOffice = text.includes('office') || text.includes('workspace') || text.includes('commercial');
  const isHighCube = text.includes('high cube') || text.includes('high-cube');
  const isDoubleDoor = text.includes('double door') || text.includes('tunnel');
  const isOpenSide = text.includes('open side') || text.includes('open-side');
  const isCustom = text.includes('modif') || text.includes('custom') || text.includes('conversion') || text.includes('build');

  const matches = products.filter(p => {
    const pt = `${p.category} ${p.container_type} ${p.name} ${(p.applications || []).join(' ')}`.toLowerCase();
    if (isReefer) return pt.includes('reefer') || pt.includes('refrig');
    if (isPool) return pt.includes('pool') || pt.includes('swim');
    if (isHome) return pt.includes('home') || pt.includes('house') || pt.includes('cabin') || pt.includes('living') || pt.includes('villa') || pt.includes('tiny');
    if (isOffice) return pt.includes('office') || pt.includes('canteen') || pt.includes('workspace');
    if (isHighCube) return pt.includes('high cube');
    if (isDoubleDoor) return pt.includes('double door') || pt.includes('tunnel');
    if (isOpenSide) return pt.includes('open side');
    if (isCustom) return pt.includes('home') || pt.includes('office') || pt.includes('cabin') || pt.includes('custom') || pt.includes('modular');
    return p.category === '20FT Containers' || p.category === '40FT Containers';
  });

  // Deduplicate by name and return top 5 with linkable info
  const seen = new Set<string>();
  const result: any[] = [];
  for (const p of matches) {
    if (seen.has(p.name)) continue;
    seen.add(p.name);
    result.push({
      id: p.id,
      name: p.name,
      size: p.size,
      type: p.container_type,
      condition: p.condition,
      price: p.sale_price || p.price,
      link: `/product/${p.id}`,
    });
    if (result.length >= 5) break;
  }
  return result;
}

function findRelatedPosts(post: any, allPosts: any[]): any[] {
  const postTags = post.tags || [];
  return allPosts
    .filter(p => p.id !== post.id)
    .map(p => {
      const sharedTags = (p.tags || []).filter(t => postTags.includes(t)).length;
      const sameCategory = p.category === post.category ? 2 : 0;
      return { id: p.id, title: p.title, category: p.category, link: `/blog/${p.id}`, score: sharedTags + sameCategory };
    })
    .filter(p => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function extractExistingImages(post: any): string[] {
  const imgs: string[] = [];
  for (const block of post.content_blocks || []) {
    if (block.type === 'image' && block.src) imgs.push(block.src);
  }
  return [...new Set(imgs)];
}

function ensureUniqueSlug(baseSlug: string, usedSlugs: Set<string>): string {
  let slug = baseSlug;
  let suffix = 2;
  while (usedSlugs.has(slug.toLowerCase())) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }
  usedSlugs.add(slug.toLowerCase());
  return slug;
}

function countLinks(blocks: any[]): { internal: number; external: number } {
  let internal = 0, external = 0;
  const linkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
  for (const block of blocks || []) {
    const texts = [block.text, block.title, ...(block.items || []), ...(block.headers || [])];
    for (const text of texts) {
      if (!text) continue;
      let m;
      linkRe.lastIndex = 0;
      while ((m = linkRe.exec(text)) !== null) {
        if (m[2].startsWith('/')) internal++;
        else if (m[2].startsWith('http')) external++;
      }
    }
  }
  return { internal, external };
}

function buildProductLinks(products: any[]): string {
  if (!products.length) return 'No specific products available — use shop category links instead.';
  return products.map(p =>
    `- [${p.name}](${p.link}) — ${p.size || ''}, ${p.type || ''}, ${p.condition || ''}, $${(p.price || 0).toLocaleString()}`
  ).join('\n');
}

function buildRelatedPostLinks(posts: any[]): string {
  if (!posts.length) return 'No related blog posts available yet — link to [the blog](/blog) hub instead.';
  return posts.map(p => `- "${p.title}": [related article](${p.link})`).join('\n');
}

function buildExternalLinksText(): string {
  return EXTERNAL_LINKS.map(l => `- [${l.label}](${l.url}) — best for: ${l.ctx}`).join('\n');
}

function getAngleInstruction(title: string): string {
  const t = (title || '').toLowerCase();
  if (t.includes('ultimate guide')) return 'Write a comprehensive, encyclopedic guide covering all aspects of the topic. This is the definitive resource — be thorough and authoritative.';
  if (t.includes('safety')) return 'Focus specifically on safety considerations, risk mitigation, and protective measures. Angle the content toward safety-conscious readers.';
  if (t.includes('unbreakable') || t.includes('security')) return 'Emphasize security features, strength, durability, and intrusion prevention. Angle toward readers prioritizing maximum security.';
  if (t.includes('efficiency')) return 'Focus on productivity, efficiency gains, workflow optimization, and time/cost savings. Angle toward project managers and efficiency-focused readers.';
  if (t.includes('maximizing')) return 'Focus on getting the maximum value, benefit, or performance from the subject. Provide optimization strategies and best practices.';
  if (t.includes('cost') || t.includes('pricing') || t.includes('budget')) return 'Focus on cost breakdown, pricing factors, and budgeting advice. Include specific dollar figures and cost-saving tips.';
  if (t.includes('how to') || t.includes('guide')) return 'Provide step-by-step, actionable instructions. Make it practical and easy to follow.';
  if (t.includes('vs') || t.includes('comparison') || t.includes('compare')) return 'Provide a detailed side-by-side comparison with a clear comparison table. Help readers make an informed choice.';
  return 'Write comprehensive, authoritative content that fully explores the topic from the title\'s perspective.';
}

/* ---------- Prompt Builder ---------- */

function buildUpgradePrompt(post: any, products: any[], relatedPosts: any[], existingImages: string[]): string {
  const productLinks = buildProductLinks(products);
  const relatedPostLinks = buildRelatedPostLinks(relatedPosts);
  const externalLinksText = buildExternalLinksText();
  const angle = getAngleInstruction(post.title);
  const imagesInstruction = existingImages.length > 0
    ? `AVAILABLE IMAGES (include 1-2 of these as image blocks at natural points in the article):\n${existingImages.map((u, i) => `- Image ${i + 1}: ${u}`).join('\n')}`
    : 'Do NOT include image blocks — the cover image is handled separately.';

  return `You are an elite SEO content strategist and writer for Outback Shipping Containers LLC, a premier nationwide shipping container supplier based in Houston, Texas.

TASK: Completely rewrite and enhance this blog post for maximum SEO performance. The content must be original, authoritative, and genuinely useful to readers.

CRITICAL RULE: The article title MUST NOT be changed. Use the exact title below. Write content that specifically serves this title's unique angle.

ARTICLE TITLE (DO NOT CHANGE — use exactly):
"${post.title}"

ARTICLE ANGLE: ${angle}

CURRENT CATEGORY: ${post.category}
CURRENT FOCUS KEYWORD: ${post.focus_keyword || 'Determine the best 2-4 word primary keyword for this topic'}

=== INTERNAL LINKING INSTRUCTIONS ===

Include natural, contextual internal links throughout the article using markdown-style links [link text](url). Include AT LEAST 10 internal links total — they must feel natural and useful, never forced.

RELEVANT PRODUCT PAGES (link to these where contextually appropriate — use the exact URLs):
${productLinks}

SHOP CATEGORY PAGES (use where contextually relevant):
- [shipping containers](/shop?category=shipping-containers) — standard 20ft and 40ft containers
- [container homes](/shop?category=container-homes) — container homes, tiny homes, ADUs, cabins, villas
- [container offices](/shop?category=container-offices) — mobile offices, site offices, workspaces
- [container pools](/shop?category=container-pools) — shipping container swimming pools
- [reefer containers](/shop?category=refrigerated-containers) — refrigerated containers
- [high cube containers](/shop?category=high-cube-containers) — tall 9.5ft containers
- [double door containers](/shop?category=double-door-containers) — tunnel containers, double-door containers
- [custom containers](/shop?category=custom-containers) — modified and custom containers
- [Shop All Containers](/shop) — browse all products

INFORMATIONAL PAGES (link where contextually appropriate):
- [Container Customization](/customization) — for modifications, doors, windows, custom builds
- [Delivery & Site Preparation](/delivery) — for delivery, foundations, site prep
- [Financing](/financing) — ONLY when discussing container homes or financing
- [About Us](/about) — for company background, trust signals
- [Contact Us](/contact) — for quotes, consultation, questions
- [Buyer's Guide & FAQ](/faq) — for general questions, buying advice
- [Blog](/blog) — blog hub

RELATED BLOG POSTS (link to 2-3 of these naturally within the content — use the exact URLs):
${relatedPostLinks}

EXTERNAL AUTHORITY LINKS (use ONLY these URLs for external links — do NOT invent or use any other external URL. Include 1-3 where they genuinely add credibility):
${externalLinksText}

${imagesInstruction}

=== SEO CONTENT REQUIREMENTS ===

- 1200-2000 words, professional, authoritative, genuinely useful
- Well-structured heading hierarchy: H2 for main sections, H3 for subsections, H4 for detail where appropriate
- Naturally incorporate the focus keyword in the first paragraph, headings, and throughout the body
- Include practical advice, specific data, cost estimates, dimensions, and actionable insights
- Structure: compelling introduction → 5-7 main H2 sections → H3/H4 subsections → strong conclusion → clear CTA
- Use bullet points and numbered lists where they improve readability
- Include 1 comparison table if the topic benefits from one (sizes, costs, options)
- Include 1-2 pull quotes or highlight boxes for key insights
- Write a strong, action-oriented conclusion with a clear CTA to shop, customize, or contact
- Internal links must feel natural and useful — never forced, stuffed, or repeated
- External links should reference authoritative sources for data points, regulations, or standards

=== CONTENT BLOCK FORMAT ===

Return the article as an array of content blocks. Each block has a "type" field:

1. {"type":"heading","level":2,"text":"Section Title"} — H2 heading (main sections)
2. {"type":"heading","level":3,"text":"Subsection Title"} — H3 heading (subsections)
3. {"type":"heading","level":4,"text":"Detail Title"} — H4 heading (detail within subsections)
4. {"type":"paragraph","text":"Paragraph text with [inline links](/url) where natural"} — body paragraph
5. {"type":"quote","text":"Notable quote","author":"Source"} — pull quote
6. {"type":"highlight","title":"Key Takeaway","text":"Important info"} — highlight box
7. {"type":"callout","variant":"tip","text":"Pro tip"} — callout (variant: "tip", "warning", "info")
8. {"type":"list","ordered":false,"items":["Item 1","Item 2"]} — bullet list (set ordered:true for numbered)
9. {"type":"table","headers":["Col 1","Col 2"],"rows":[["R1C1","R1C2"]]} — comparison table
10. {"type":"image","src":"IMAGE_URL","alt":"Descriptive alt text with keyword","caption":"Optional caption"} — inline image

=== SEO FIELDS ===

- seo_title: SEO-optimized title under 60 characters (different from the article title)
- meta_description: compelling meta description under 160 characters
- focus_keyword: 2-4 word primary keyword phrase
- secondary_keywords: 5-8 related keyword phrases
- excerpt: 1-2 sentence summary under 200 characters
- tags: 5-7 SEO keyword strings
- read_time: estimated read time in minutes as a number
- faq_items: 3-5 {"question":"...","answer":"..."} objects (natural search queries)

Return a JSON object with ALL of these fields:
- title: MUST be exactly "${post.title}" — do not change this
- slug: lowercase hyphenated URL slug based on the title
- excerpt: 1-2 sentence summary
- content: plain text version of the full article
- content_blocks: array of content block objects
- category: one of (Container Homes, Container Offices, Container Pools, Storage Solutions, Custom Builds, Industry News, Buying Guide, Delivery Guide, Maintenance, DIY & Ideas)
- tags: array of 5-7 SEO keyword strings
- read_time: number
- seo_title: under 60 chars
- meta_description: under 160 chars
- focus_keyword: primary keyword phrase
- secondary_keywords: array of 5-8 keywords
- faq_items: array of {question, answer} objects`;
}

/* ---------- Main Handler ---------- */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body.dryRun === true;
    const postId = body.postId;
    const limit = body.limit || 20;
    const offset = body.offset || 0;

    // Fetch all data
    const allPosts = await fetchAllPosts(base44);
    const allProducts = await fetchAllProducts(base44);

    // Determine targets
    const targets = postId ? allPosts.filter(p => p.id === postId) : allPosts.slice(offset, offset + limit);

    if (targets.length === 0) {
      return Response.json({ error: 'No blog posts found to upgrade' }, { status: 404 });
    }

    // Track used slugs for uniqueness
    const usedSlugs = new Set<string>();
    allPosts.forEach(p => { if (p.slug) usedSlugs.add(p.slug.toLowerCase()); });

    const results: any[] = [];

    for (const post of targets) {
      try {
        const relevantProducts = findRelevantProducts(post, allProducts);
        const relatedPosts = findRelatedPosts(post, allPosts);
        const existingImages = extractExistingImages(post);
        const prompt = buildUpgradePrompt(post, relevantProducts, relatedPosts, existingImages);

        const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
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
                  properties: { question: { type: 'string' }, answer: { type: 'string' } }
                }
              }
            },
            required: ['title', 'slug', 'excerpt', 'content', 'content_blocks', 'category', 'tags', 'read_time', 'seo_title', 'meta_description', 'focus_keyword']
          }
        });

        let postData: any;
        if (typeof llmResult === 'string') {
          let clean = llmResult.trim();
          if (clean.startsWith('```')) clean = clean.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
          postData = JSON.parse(clean);
        } else {
          postData = llmResult;
        }

        // CRITICAL: preserve the original title — never let the LLM change it
        postData.title = post.title;

        // Generate unique slug from the actual title
        const baseSlug = post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
        postData.slug = ensureUniqueSlug(baseSlug, usedSlugs);

        // Generate plain text content
        const plainContent = postData.content || (Array.isArray(postData.content_blocks)
          ? postData.content_blocks.map((b: any) => b.text || b.title || '').join(' ')
          : '');

        if (!dryRun) {
          await base44.asServiceRole.entities.BlogPost.update(post.id, {
            slug: postData.slug,
            excerpt: postData.excerpt || post.excerpt || '',
            content: plainContent,
            content_blocks: Array.isArray(postData.content_blocks) ? postData.content_blocks : [],
            category: postData.category || post.category,
            tags: Array.isArray(postData.tags) ? postData.tags : (post.tags || []),
            read_time: postData.read_time || post.read_time || 7,
            seo_title: postData.seo_title || post.seo_title || post.title,
            meta_description: postData.meta_description || post.meta_description || postData.excerpt || '',
            focus_keyword: postData.focus_keyword || post.focus_keyword || '',
            secondary_keywords: Array.isArray(postData.secondary_keywords) ? postData.secondary_keywords : [],
            faq_items: Array.isArray(postData.faq_items) ? postData.faq_items : (post.faq_items || []),
          });
        }

        const linkCounts = countLinks(postData.content_blocks);

        results.push({
          id: post.id,
          title: post.title,
          success: true,
          slug: postData.slug,
          blocks: postData.content_blocks?.length || 0,
          focusKeyword: postData.focus_keyword,
          category: postData.category,
          internalLinks: linkCounts.internal,
          externalLinks: linkCounts.external,
          faqCount: postData.faq_items?.length || 0,
        });
      } catch (e: any) {
        results.push({ id: post.id, title: post.title, success: false, error: String(e?.message || e) });
      }
    }

    return Response.json({
      success: true,
      dryRun,
      totalPosts: allPosts.length,
      totalProducts: allProducts.length,
      targets: targets.length,
      upgraded: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results,
    });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});