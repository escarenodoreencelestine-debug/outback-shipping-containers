import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden - admin only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const autoFix = body.auto_fix === true;

    // Fetch all products and categories
    const products = await base44.asServiceRole.entities.Product.list('-created_date', 500);
    let categories = [];
    try { categories = await base44.asServiceRole.entities.Category.list('-created_date', 100); } catch {}
    const categoryNames = categories.map(c => c.name);

    // Track SKUs for duplicate detection
    const skuMap = {};
    const corrections = [];

    const auditResults = products.map(product => {
      const issues = [];
      const autoCorrected = [];

      // === Required fields ===
      if (!product.name) issues.push({ field: 'name', severity: 'critical', message: 'Missing product name' });
      if (!product.sku) issues.push({ field: 'sku', severity: 'high', message: 'Missing SKU' });
      else {
        if (skuMap[product.sku]) issues.push({ field: 'sku', severity: 'critical', message: 'Duplicate SKU "' + product.sku + '" also used by "' + skuMap[product.sku] + '"' });
        else skuMap[product.sku] = product.name;
      }
      if (!product.slug) {
        if (autoFix && product.name) {
          const slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          autoCorrected.push({ field: 'slug', message: 'Generated slug from name', value: slug });
        } else {
          issues.push({ field: 'slug', severity: 'medium', message: 'Missing URL slug' });
        }
      }
      if (!product.price || product.price <= 0) issues.push({ field: 'price', severity: 'critical', message: 'Missing or invalid price' });
      if (!product.category) issues.push({ field: 'category', severity: 'high', message: 'Missing category' });
      else if (categoryNames.length && !categoryNames.includes(product.category)) issues.push({ field: 'category', severity: 'medium', message: 'Category "' + product.category + '" not found in category records' });
      if (!product.condition) issues.push({ field: 'condition', severity: 'high', message: 'Missing condition' });

      // === Descriptions ===
      if (!product.description) issues.push({ field: 'description', severity: 'high', message: 'Missing product description' });
      if (!product.short_description) {
        if (autoFix && product.description) {
          const short = product.description.substring(0, 150).replace(/\s+\S*$/, '') + (product.description.length > 150 ? '...' : '');
          autoCorrected.push({ field: 'short_description', message: 'Generated short description from full description', value: short });
        } else {
          issues.push({ field: 'short_description', severity: 'medium', message: 'Missing short description' });
        }
      }

      // === Images ===
      if (!product.images || product.images.length === 0) {
        issues.push({ field: 'images', severity: 'critical', message: 'No product images — product cannot be displayed properly' });
      } else {
        if (product.images.length < 3) issues.push({ field: 'images', severity: 'low', message: 'Only ' + product.images.length + ' image(s) — recommend at least 3 for gallery' });
        // Check for broken/placeholder image URLs
        const badImages = (product.images || []).filter(url => !url || typeof url !== 'string' || url.length < 20);
        if (badImages.length) issues.push({ field: 'images', severity: 'high', message: badImages.length + ' broken or invalid image URL(s)' });
      }

      // === Technical specifications ===
      if (!product.specifications || Object.keys(product.specifications).length === 0) {
        issues.push({ field: 'specifications', severity: 'high', message: 'Missing technical specifications — customers and documents need this data' });
      }
      if (!product.dimensions || Object.keys(product.dimensions).length === 0) {
        issues.push({ field: 'dimensions', severity: 'high', message: 'Missing dimensions — critical for delivery and installation planning' });
      }

      // === Features and applications ===
      if (!product.features || product.features.length === 0) {
        issues.push({ field: 'features', severity: 'medium', message: 'No features listed — products need features for comparison and SEO' });
      }
      if (!product.applications || product.applications.length === 0) {
        issues.push({ field: 'applications', severity: 'low', message: 'No applications listed' });
      }

      // === Commerce fields ===
      if (!product.warranty) issues.push({ field: 'warranty', severity: 'medium', message: 'Missing warranty information' });
      if (!product.delivery_estimate) {
        if (autoFix) {
          autoCorrected.push({ field: 'delivery_estimate', message: 'Set default delivery estimate', value: '4-10 Business Days' });
        } else {
          issues.push({ field: 'delivery_estimate', severity: 'low', message: 'Missing delivery estimate' });
        }
      }
      if (product.stock_quantity === undefined || product.stock_quantity === null) {
        issues.push({ field: 'stock_quantity', severity: 'low', message: 'Missing stock quantity' });
      }
      if (!product.size) issues.push({ field: 'size', severity: 'medium', message: 'Missing container size' });
      if (!product.container_type) issues.push({ field: 'container_type', severity: 'low', message: 'Missing container type' });
      if (!product.status) issues.push({ field: 'status', severity: 'low', message: 'Missing product status' });

      // === Documents and downloads ===
      const hasGeneratedDocs = product.documents && Object.keys(product.documents).length > 1;
      const hasUploadedDocs = product.uploaded_documents && product.uploaded_documents.length > 0;
      if (!hasGeneratedDocs && !hasUploadedDocs) {
        issues.push({ field: 'documents', severity: 'medium', message: 'No technical documents, spec sheets, or downloads — customers and quotes need these' });
      }

      // === Content quality checks ===
      if (product.description && /placeholder|lorem ipsum|^todo$|^tbd$|coming soon/i.test(product.description)) {
        issues.push({ field: 'description', severity: 'high', message: 'Description contains placeholder or incomplete text' });
      }
      if (product.name && product.name.length < 5) {
        issues.push({ field: 'name', severity: 'medium', message: 'Product name is very short — may affect SEO and clarity' });
      }

      // === Determine status ===
      let status = 'verified';
      const criticalCount = issues.filter(i => i.severity === 'critical').length;
      const highCount = issues.filter(i => i.severity === 'high').length;
      const mediumCount = issues.filter(i => i.severity === 'medium').length;

      if (criticalCount > 0) status = 'needs_review';
      else if (highCount > 0) status = 'missing_information';
      else if (mediumCount > 0 || issues.length > 0) status = 'incomplete';

      if (autoCorrected.length > 0 && issues.length === 0) status = 'corrected';

      return {
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        slug: product.slug,
        category: product.category,
        price: product.price,
        sale_price: product.sale_price,
        condition: product.condition,
        size: product.size,
        image_count: (product.images || []).length,
        status: product.status,
        audit_status: status,
        issues,
        auto_corrected: autoCorrected,
        issue_count: issues.length,
        has_documents: hasGeneratedDocs || hasUploadedDocs,
      };
    });

    // Apply auto-corrections if requested
    if (autoFix) {
      for (const result of auditResults) {
        if (result.auto_corrected.length > 0) {
          const product = products.find(p => p.id === result.product_id);
          const updates = {};
          for (const ac of result.auto_corrected) {
            if (ac.field === 'slug' && ac.value) updates.slug = ac.value;
            if (ac.field === 'short_description' && ac.value) updates.short_description = ac.value;
            if (ac.field === 'delivery_estimate' && ac.value) updates.delivery_estimate = ac.value;
          }
          if (Object.keys(updates).length > 0) {
            try {
              await base44.asServiceRole.entities.Product.update(result.product_id, updates);
              corrections.push({ product_id: result.product_id, product_name: result.product_name, fields: Object.keys(updates) });
            } catch {}
          }
        }
      }
    }

    // === Summary ===
    const summary = {
      total_products: products.length,
      verified: auditResults.filter(r => r.audit_status === 'verified').length,
      corrected: auditResults.filter(r => r.audit_status === 'corrected').length,
      needs_review: auditResults.filter(r => r.audit_status === 'needs_review').length,
      missing_information: auditResults.filter(r => r.audit_status === 'missing_information').length,
      incomplete: auditResults.filter(r => r.audit_status === 'incomplete').length,
      total_issues: auditResults.reduce((s, r) => s + r.issues.length, 0),
      critical_issues: auditResults.reduce((s, r) => s + r.issues.filter(i => i.severity === 'critical').length, 0),
      high_issues: auditResults.reduce((s, r) => s + r.issues.filter(i => i.severity === 'high').length, 0),
      medium_issues: auditResults.reduce((s, r) => s + r.issues.filter(i => i.severity === 'medium').length, 0),
      low_issues: auditResults.reduce((s, r) => s + r.issues.filter(i => i.severity === 'low').length, 0),
      auto_corrections_applied: corrections.length,
      audit_date: new Date().toISOString(),
    };

    return Response.json({ success: true, summary, products: auditResults, corrections });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});