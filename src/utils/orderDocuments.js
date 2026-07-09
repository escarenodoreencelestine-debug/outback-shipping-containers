import { base44 } from '@/api/base44Client';
import {
  generateProductSpecSheet, generateCertificationDocument, generateInspectionReport, docToBlob,
} from '@/utils/productPdf';
import { generateProductDocument } from '@/utils/productDocuments';
import { generateSpecifications, generateWarranty, generateDescription } from '@/utils/productIntelligence';

function refOf(product) {
  return product.container_id || (product.id ? product.id.slice(-8).toUpperCase() : 'N/A');
}

export async function buildOrderDocuments(order, products) {
  const purchaseDate = new Date(order.created_date || Date.now()).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const customer = { name: order.customer_name, email: order.customer_email };
  const bundles = [];

  for (const item of order.items || []) {
    const product = products.find(p => p.id === item.product_id) || products.find(p => p.name === item.name);
    if (!product) continue;
    const specGroups = generateSpecifications(product);
    const warranty = generateWarranty(product);
    const description = generateDescription(product);
    const ctx = { product, specGroups, warranty, description, order, customer, purchaseDate };
    const ref = refOf(product);

    const docs = [
      { title: 'Certification Document', filename: `OSC-Certification-${ref}.pdf`, blob: docToBlob(await generateCertificationDocument(ctx, true)) },
      { title: 'Inspection Report', filename: `OSC-Inspection-${ref}.pdf`, blob: docToBlob(await generateInspectionReport(ctx, true)) },
      { title: 'Product Specification Sheet', filename: `OSC-SpecSheet-${ref}.pdf`, blob: docToBlob(await generateProductSpecSheet(ctx, true)) },
      { title: 'Warranty Information', filename: `OSC-Warranty-${ref}.pdf`, blob: docToBlob(await generateProductDocument('warranty', { product, specGroups, warranty, description }, { returnDoc: true })) },
    ];
    bundles.push({ product, docs });
  }
  return bundles;
}

export async function uploadOrderDocuments(bundles) {
  const uploaded = [];
  for (const bundle of bundles) {
    for (const d of bundle.docs) {
      const file = new File([d.blob], d.filename, { type: 'application/pdf' });
      const res = await base44.integrations.Core.UploadFile({ file });
      uploaded.push({ name: d.title, filename: d.filename, url: res.file_url, productName: bundle.product.name });
    }
  }
  return uploaded;
}

export async function sendDocumentationEmail({ to, customerName, orderNumber, orderDate, documents }) {
  const rows = documents.map(d =>
    `<tr>
      <td style="padding:12px;border:1px solid #e5e5e5;font-family:Arial,sans-serif;font-size:13px;color:#151515;font-weight:bold;">${d.productName}<br><span style="font-weight:normal;color:#666;font-size:11px;">${d.name}</span></td>
      <td style="padding:12px;border:1px solid #e5e5e5;text-align:right;">
        <a href="${d.url}" style="background:#C1121F;color:#fff;text-decoration:none;padding:8px 16px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;text-transform:uppercase;">Download PDF</a>
      </td>
    </tr>`
  ).join('');

  const body = `
  <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
    <div style="background:#151515;padding:20px;text-align:left;">
      <div style="display:inline-block;background:#C1121F;color:#fff;font-weight:bold;font-size:13px;padding:6px 10px;">OC</div>
      <span style="color:#fff;font-weight:bold;font-size:14px;margin-left:10px;vertical-align:middle;">OUTBACK SHIPPING CONTAINERS</span>
    </div>
    <div style="height:3px;background:#C1121F;"></div>
    <div style="padding:24px;background:#ffffff;">
      <h1 style="font-size:20px;color:#151515;margin:0 0 8px;text-transform:uppercase;">Your Documentation Is Ready</h1>
      <p style="color:#444;font-size:14px;line-height:1.6;margin:0 0 16px;">
        Hello ${customerName || 'Customer'},<br><br>
        Thank you for your purchase. As promised, full certification and inspection documentation is included with your order.
        Your product-specific documents have been generated, verified, and stamped for order
        <strong style="color:#C1121F;">${orderNumber}</strong>${orderDate ? ` on ${orderDate}` : ''}.
      </p>
      <p style="color:#444;font-size:13px;line-height:1.6;margin:0 0 16px;">
        Each PDF below is unique to the container purchased and includes the product name, Container ID, SKU, condition, dimensions,
        inspection status, and certification status.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">${rows}</table>
      <div style="background:#151515;color:#fff;padding:14px 16px;font-size:12px;text-align:center;">
        <strong style="color:#FFD500;">FULL CERTIFICATION &amp; INSPECTION DOCUMENTATION INCLUDED WITH EVERY PURCHASE</strong>
      </div>
      <p style="color:#888;font-size:11px;line-height:1.5;margin:18px 0 0;">
        Outback Shipping Containers LLC &nbsp;·&nbsp; Houston, TX &nbsp;·&nbsp; Nationwide Delivery to All 50 States<br>
        1-800-123-4567 &nbsp;·&nbsp; sales@outbackshippingcontainers.com
      </p>
    </div>
  </div>`;

  await base44.integrations.Core.SendEmail({
    to,
    subject: `Your Documentation — Order ${orderNumber} | Outback Shipping Containers`,
    body,
    from_name: 'Outback Shipping Containers',
  });
}