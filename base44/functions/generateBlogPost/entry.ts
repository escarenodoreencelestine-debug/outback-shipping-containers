import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/* ===================================================================
   generateBlogPost — Automated SEO blog post generator
   - 100 trending topics organized by category
   - Dedup against existing posts (topics, slugs, keywords)
   - Product-aware internal linking (fetches live product DB)
   - Related blog post linking (fetches existing posts)
   - Curated external authority links
   - Unique cover image generation per topic
   =================================================================== */

/* ---------- Trending Topic Pool (100 topics) ---------- */
const TOPICS = [
  // Container Homes
  'shipping container home cost breakdown 2025 budgeting guide',
  'container home foundation options concrete pillars gravel comparison',
  'off-grid container home solar power and water systems',
  'container home insulation spray foam vs sandwich panels r-value',
  'container home plumbing installation complete guide',
  'container home electrical wiring and code compliance',
  'container home roof options green roof rainwater collection',
  'multi-container home design stacking joining cutting openings',
  'container home interior design space optimization tips',
  'luxury container home features and premium finishes',
  'container home vs traditional house cost comparison',
  'prefab container home vs diy conversion pros and cons',
  'container home resale value and market appreciation',
  'container home hvac mini-split sizing and efficiency',
  'container home flooring options vinyl vs concrete vs wood',
  // Container Offices
  'shipping container office conversion complete guide',
  'mobile container office for construction and remote sites',
  'container office electrical hvac and internet setup',
  'container office vs traditional office cost comparison',
  'multi-container office building design and layout',
  'container office security features and access control',
  // Container Pools
  'shipping container pool installation complete guide',
  'container pool vs traditional pool cost comparison',
  'container pool maintenance filtration and water chemistry',
  'above ground vs in-ground container pool pros and cons',
  'container pool heating options solar heat pump electric',
  'container pool decking and surround design ideas',
  // Refrigerated Containers
  'refrigerated shipping container buying guide reefer containers',
  'reefer container temperature control and monitoring systems',
  'used reefer container inspection checklist what to check',
  'reefer container maintenance and compressor repair guide',
  'reefer container electrical requirements three phase power',
  'reefer container vs cold room storage comparison',
  // General Shipping Containers
  'shipping container sizes 10ft 20ft 40ft 45ft comparison guide',
  'how much does a shipping container cost 2025 pricing guide',
  'new vs used vs refurbished shipping containers which to buy',
  'shipping container buying guide inspection checklist',
  'high cube vs standard container dimensions and uses',
  'open side container benefits uses and pricing guide',
  'double door tunnel container complete guide',
  'shipping container weight capacity and load limits',
  'shipping container lifespan and durability factors',
  'wind and watertight container guarantee explained',
  'one-trip container what does it mean and is it worth it',
  'cargo worthy vs wind watertight container grades explained',
  // Modifications & Custom
  'shipping container modification ideas doors windows vents',
  'container modification pricing and cost breakdown',
  'custom container build process timeline and steps',
  'container roll-up door installation guide',
  'container window installation framing and sealing',
  'container partition walls and interior framing',
  'container paint and coating options for longevity',
  // Storage & Commercial
  'construction site storage container security ultimate guide',
  'shipping container storage for business inventory solutions',
  'commercial shipping container building projects case studies',
  'container restaurant and food truck design ideas',
  'pop-up container shop and retail event space design',
  'container garage and workshop building ideas',
  'shipping container storage unit business opportunity',
  // Delivery & Site Prep
  'shipping container delivery complete guide what to expect',
  'tilt bed vs flatbed container delivery comparison',
  'container site preparation checklist for smooth delivery',
  'shipping container foundation options comparison guide',
  'container delivery access requirements and permits',
  'container placement leveling and ground preparation',
  // Permits & Regulations
  'container home permits and zoning requirements complete guide',
  'shipping container building codes and icc standards',
  'container office permit requirements and compliance',
  'container pool regulations safety barriers and fencing',
  'shipping container transportation regulations dot rules',
  // Maintenance
  'shipping container maintenance and rust prevention guide',
  'container weatherproofing and sealing complete guide',
  'container door maintenance and hardware replacement',
  'container roof maintenance and drainage solutions',
  'container ventilation condensation and moisture control',
  // Financing & Buying
  'container home financing options lenders and loan types',
  'shipping container rental vs buying cost analysis',
  'container insurance requirements and coverage options',
  'shipping container warranty and guarantee options',
  // Industry & Trends
  'shipping container market trends and price forecast 2025',
  'shipping container architecture and sustainable design trends',
  'eco-friendly benefits of repurposing shipping containers',
  'container farming indoor agriculture vertical farming',
  'modular container construction future trends 2025',
  'shipping container reuse recycling and sustainability',
  // DIY & Ideas
  'container sauna and wellness studio design ideas',
  'container art studio and creative workspace design',
  'container classroom and modular school buildings',
  'container greenhouse and urban farming setup guide',
  'container guest house and adu building guide',
  'container bar and outdoor entertainment space design',
  'container gym and fitness studio design ideas',
  // FAQ & Guides
  'shipping container frequently asked questions complete guide',
  'how to choose the right container size for your project',
  'shipping container vs traditional building cost comparison',
  'what to know before buying a shipping container',
  'shipping container grading system and csc plate explained',
];

/* ---------- Visual Category Mapping ---------- */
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
  { keys: ['price', 'cost', 'pricing', 'budget', 'how much', 'financ', 'loan', 'lender', 'rental', 'insurance', 'warranty'], cat: 'prices' },
  { keys: ['home', 'house', 'residential', 'living', 'tiny', 'interior', 'floor plan', 'bedroom', 'adu', 'guest', 'villa', 'luxury'], cat: 'homes' },
  { keys: ['office', 'workspace', 'commercial', 'retail', 'pop-up', 'shop', 'restaurant', 'cafe', 'food truck'], cat: 'offices' },
  { keys: ['pool', 'swim'], cat: 'pools' },
  { keys: ['refrigerat', 'reefer', 'cold', 'frozen'], cat: 'reefer' },
  { keys: ['delivery', 'transport', 'tilt bed', 'flatbed', 'flat bed', 'truck', 'placement', 'leveling'], cat: 'delivery' },
  { keys: ['construction', 'security', 'storage solution', 'business storage', 'jobsite', 'garage', 'workshop', 'gym', 'fitness'], cat: 'construction' },
  { keys: ['foundation', 'concrete', 'gravel', 'railroad', 'ground prep', 'site prep', 'site preparation'], cat: 'foundation' },
  { keys: ['modif', 'custom', 'door', 'window', 'insulat', 'weld', 'cut', 'build', 'conversion', 'partition', 'paint', 'coating', 'roll-up', 'sauna', 'art studio', 'bar', 'greenhouse'], cat: 'modification' },
  { keys: ['high cube', 'high-cube', 'dimensions', 'size', '10ft', '20ft', '40ft', '45ft', 'capacity', 'load', 'lifespan'], cat: 'highcube' },
  { keys: ['flat pack', 'flat rack', 'flat-pack', 'open top', 'open-top', 'open side', 'open-side'], cat: 'flatpack' },
  { keys: ['permit', 'zoning', 'code', 'regulation', 'csc', 'grading'], cat: 'permits' },
  { keys: ['maintenan', 'rust', 'weatherproof', 'care', 'inspect', 'sealing', 'ventilation', 'condensation', 'moisture', 'door maintenance', 'roof maintenance'], cat: 'maintenance' },
  { keys: ['trend', 'market', 'forecast', 'architecture', 'eco', 'sustainab', 'recycl', 'farm', 'agriculture', 'modular'], cat: 'default' },
];

function classifyVisual(t: string, title: string, kw: string): string {
  const hay = `${t} ${title || ''} ${kw || ''}`.toLowerCase();
  for (const v of VISUAL_KEYWORDS) {
    if (v.keys.some(k => hay.includes(k))) return v.cat;
  }
  return 'default';
}

/* ---------- External Authority Links ---------- */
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

function buildExternalLinksText(): string {
  return EXTERNAL_LINKS.map(l => `- [${l.label}](${l.url}) — best for: ${l.ctx}`).join('\n');
}

/* ---------- Helpers ---------- */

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
  for (let i = 0; i < 5; i++) {
    const batch = await base44.asServiceRole.entities.Product.filter({ status: 'active' }, '-created_date', 200, skip);
    if (!batch || !batch.length) break;
    all.push(...batch);
    skip += batch.length;
    if (batch.length < 200) break;
  }
  return all;
}

function findRelevantProducts(topic: string, products: any[]): any[] {
  const text = topic.toLowerCase();
  const isReefer = text.includes('reefer') || text.includes('refrig') || text.includes('cold') || text.includes('frozen');
  const isPool = text.includes('pool') || text.includes('swim');
  const isHome = text.includes('home') || text.includes('house') || text.includes('residential') || text.includes('living') || text.includes('cabin') || text.includes('adu') || text.includes('tiny') || text.includes('guest') || text.includes('villa');
  const isOffice = text.includes('office') || text.includes('workspace') || text.includes('commercial') || text.includes('restaurant') || text.includes('shop') || text.includes('retail');
  const isHighCube = text.includes('high cube') || text.includes('high-cube');
  const isDoubleDoor = text.includes('double door') || text.includes('tunnel');
  const isOpenSide = text.includes('open side') || text.includes('open-side');
  const isCustom = text.includes('modif') || text.includes('custom') || text.includes('conversion') || text.includes('build') || text.includes('door') || text.includes('window');

  const matches = products.filter(p => {
    const pt = `${p.category} ${p.container_type} ${p.name} ${(p.applications || []).join(' ')}`.toLowerCase();
    if (isReefer) return pt.includes('reefer') || pt.includes('refrig');
    if (isPool) return pt.includes('pool') || pt.includes('swim');
    if (isHome) return pt.includes('home') || pt.includes('house') || pt.includes('cabin') || pt.includes('living') || pt.includes('villa') || pt.includes('tiny');
    if (isOffice) return pt.includes('office') || pt.includes('canteen') || pt.includes('workspace') || pt.includes('bar');
    if (isHighCube) return pt.includes('high cube');
    if (isDoubleDoor) return pt.includes('double door');
    if (isOpenSide) return pt.includes('open side');
    if (isCustom) return pt.includes('home') || pt.includes('office') || pt.includes('cabin') || pt.includes('custom') || pt.includes('modular');
    return p.category === '20FT Containers' || p.category === '40FT Containers';
  });

  const seen = new Set<string>();
  const result: any[] = [];
  for (const p of matches) {
    if (seen.has(p.name)) continue;
    seen.add(p.name);
    result.push({ id: p.id, name: p.name, size: p.size, type: p.container_type, condition: p.condition, price: p.sale_price || p.price, link: `/product/${p.id}` });
    if (result.length >= 5) break;
  }
  return result;
}

function findRelatedPosts(topic: string, allPosts: any[]): any[] {
  const topicWords = topic.toLowerCase().split(/\s+/).filter(w => w.length > 4);
  return allPosts
    .map(p => {
      const text = `${p.title} ${p.focus_keyword || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
      const score = topicWords.filter(w => text.includes(w)).length;
      return { id: p.id, title: p.title, category: p.category, link: `/blog/${p.id}`, score };
    })
    .filter(p => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function isTopicUsed(topic: string, existingPosts: any[]): boolean {
  const topicLower = topic.toLowerCase();
  const topicKeyWords = topicLower.split(/\s+/).filter(w => w.length > 4).slice(0, 5);
  return existingPosts.some(p => {
    const text = `${p.title} ${p.focus_keyword || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
    // If 3+ key words match, the topic is considered used
    const matches = topicKeyWords.filter(w => text.includes(w)).length;
    return matches >= 3;
  });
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

function buildProductLinks(products: any[]): string {
  if (!products.length) return 'No specific products available — use shop category links instead.';
  return products.map(p => `- [${p.name}](${p.link}) — ${p.size || ''}, ${p.type || ''}, ${p.condition || ''}, $${(p.price || 0).toLocaleString()}`).join('\n');
}

function buildRelatedPostLinks(posts: any[]): string {
  if (!posts.length) return 'No related blog posts available yet — link to [the blog](/blog) hub instead.';
  return posts.map(p => `- "${p.title}": [related article](${p.link})`).join('\n');
}

function countLinks(blocks: any[]): { internal: number; external: number } {
  let internal = 0, external = 0;
  const linkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
  for (const block of blocks || []) {
    const texts = [block.text, block.title, ...(block.items || []), ...(block.headers || [])];
    for (const text of texts) {
      if (!text) continue;
      linkRe.lastIndex = 0;
      let m;
      while ((m = linkRe.exec(text)) !== null) {
        if (m[2].startsWith('/')) internal++;
        else if (m[2].startsWith('http')) external++;
      }
    }
  }
  return { internal, external };
}

/* ---------- Prompt Builder ---------- */

function buildGenerationPrompt(topic: string, products: any[], relatedPosts: any[], existingTitles: string[], existingKeywords: string[]): string {
  const productLinks = buildProductLinks(products);
  const relatedPostLinks = buildRelatedPostLinks(relatedPosts);
  const externalLinksText = buildExternalLinksText();

  return `You are an elite SEO content strategist and writer for Outback Shipping Containers LLC, a premier nationwide shipping container supplier based in Houston, Texas.

TASK: Write a completely original, SEO-optimized blog post about: "${topic}"

UNIQUENESS REQUIREMENTS — CRITICAL:
- The topic, primary keyword, secondary keywords, content structure, and meta data must all be UNIQUE
- Do NOT reuse topics, keywords, or article structures from existing posts
- Existing post titles (do NOT duplicate these topics or angles): ${existingTitles.slice(0, 15).map(t => `"${t}"`).join(', ')}
- Existing focus keywords (do NOT reuse these): ${existingKeywords.slice(0, 15).map(k => `"${k}"`).join(', ')}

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
- Do NOT include image blocks in the content — the cover image is handled separately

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

=== SEO FIELDS ===

- seo_title: SEO-optimized title under 60 characters (different from the article title)
- meta_description: compelling meta description under 160 characters
- focus_keyword: unique 2-4 word primary keyword phrase (must NOT match any existing focus keyword listed above)
- secondary_keywords: 5-8 unique related keyword phrases
- excerpt: 1-2 sentence summary under 200 characters
- tags: 5-7 SEO keyword strings
- read_time: estimated read time in minutes as a number
- faq_items: 3-5 {"question":"...","answer":"..."} objects (natural search queries)

Return a JSON object with ALL of these fields:
- title: compelling article title (H1) under 70 characters — must be unique
- slug: lowercase hyphenated URL slug — must be unique
- excerpt, content (plain text), content_blocks (array), category, tags, read_time
- seo_title, meta_description, focus_keyword, secondary_keywords, faq_items
- category: one of (Container Homes, Container Offices, Container Pools, Storage Solutions, Custom Builds, Industry News, Buying Guide, Delivery Guide, Maintenance, DIY & Ideas)`;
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
    const overrideTopic = body.topic;

    // Fetch existing posts for dedup + related linking
    const existingPosts = await fetchAllPosts(base44);
    // Fetch products for contextual product linking
    const allProducts = await fetchAllProducts(base44);

    // --- Topic Selection with Dedup ---
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const runSlot = now.getHours() < 12 ? 0 : 1;

    let topic: string;
    let topicSource: string;
    if (overrideTopic) {
      topic = overrideTopic;
      topicSource = 'manual override';
    } else {
      // Find the next unused topic
      let found: string | null = null;
      for (let i = 0; i < TOPICS.length; i++) {
        const idx = (dayOfYear * 2 + runSlot + i) % TOPICS.length;
        if (!isTopicUsed(TOPICS[idx], existingPosts)) {
          found = TOPICS[idx];
          break;
        }
      }
      topic = found || TOPICS[(dayOfYear * 2 + runSlot) % TOPICS.length];
      topicSource = found ? 'dedup rotation' : 'fallback (all topics used)';
    }

    // --- Build Linking Context ---
    const relevantProducts = findRelevantProducts(topic, allProducts);
    const relatedPosts = findRelatedPosts(topic, existingPosts);
    const existingTitles = existingPosts.map(p => p.title).filter(Boolean);
    const existingKeywords = existingPosts.map(p => p.focus_keyword).filter(Boolean);

    const prompt = buildGenerationPrompt(topic, relevantProducts, relatedPosts, existingTitles, existingKeywords);

    // --- Call LLM with web search for trending content ---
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

    if (!postData.title || !postData.content) {
      return Response.json({ error: 'LLM response missing required fields', received_keys: Object.keys(postData || {}) }, { status: 500 });
    }

    // --- Ensure Slug Uniqueness ---
    const usedSlugs = new Set<string>();
    existingPosts.forEach(p => { if (p.slug) usedSlugs.add(p.slug.toLowerCase()); });
    const rawSlug = (postData.slug || postData.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
    const uniqueSlug = ensureUniqueSlug(rawSlug, usedSlugs);

    const focusKeyword = postData.focus_keyword || topic;

    // --- Generate Unique Cover Image ---
    const visualCat = classifyVisual(topic, postData.title, focusKeyword);
    const visualSubject = VISUAL_CATEGORIES[visualCat] || VISUAL_CATEGORIES.default;
    const buildImgPrompt = (subject: string) =>
      `Authentic editorial photograph for a blog article. Subject: ${subject}. Shot on a Canon EOS R5 with a 24mm wide-angle lens, natural golden-hour lighting, sharp realistic focus, true-to-life textures, photojournalistic documentary style, clean professional composition. No people, no text, no words, no letters, no watermark, no logo, no UI elements. Landscape 16:9 aspect ratio, premium magazine quality.`;

    // Collect cover images already used to guarantee uniqueness
    const usedImages = new Set<string>();
    existingPosts.forEach(p => { if (p.cover_image) usedImages.add(p.cover_image); });

    let coverImage: string | undefined;
    for (let attempt = 0; attempt < 2 && (!coverImage || usedImages.has(coverImage)); attempt++) {
      try {
        const imgResult = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt: buildImgPrompt(visualSubject) });
        coverImage = imgResult?.url;
      } catch (e) { break; }
    }

    // --- Generate Plain Text Content ---
    const plainContent = postData.content || (Array.isArray(postData.content_blocks)
      ? postData.content_blocks.map((b: any) => b.text || b.title || '').join(' ')
      : '');

    const linkCounts = countLinks(postData.content_blocks);

    if (dryRun) {
      return Response.json({
        success: true,
        dryRun: true,
        topic,
        topicSource,
        title: postData.title,
        slug: uniqueSlug,
        category: postData.category,
        focusKeyword: postData.focus_keyword,
        secondaryKeywords: postData.secondary_keywords,
        seoTitle: postData.seo_title,
        metaDescription: postData.meta_description,
        excerpt: postData.excerpt,
        blockCount: postData.content_blocks?.length || 0,
        internalLinks: linkCounts.internal,
        externalLinks: linkCounts.external,
        faqCount: postData.faq_items?.length || 0,
        relatedProductCount: relevantProducts.length,
        relatedPostCount: relatedPosts.length,
        coverImage,
      });
    }

    const post = await base44.asServiceRole.entities.BlogPost.create({
      title: postData.title,
      slug: uniqueSlug,
      excerpt: postData.excerpt || '',
      content: plainContent,
      content_blocks: Array.isArray(postData.content_blocks) ? postData.content_blocks : [],
      cover_image: coverImage || undefined,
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
      faq_items: Array.isArray(postData.faq_items) ? postData.faq_items : [],
    });

    return Response.json({
      success: true,
      post_id: post.id,
      title: post.title,
      slug: post.slug,
      topic,
      topicSource,
      category: post.category,
      focusKeyword: post.focus_keyword,
      internalLinks: linkCounts.internal,
      externalLinks: linkCounts.external,
      blockCount: postData.content_blocks?.length || 0,
      faqCount: postData.faq_items?.length || 0,
    });
  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});