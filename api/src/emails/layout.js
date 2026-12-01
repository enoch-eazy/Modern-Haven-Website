// Shared shell for every Modern Haven email. Table layout + inline styles so it renders the same in
// Gmail, Outlook and Apple Mail. Preview all templates with `npm run email:preview`.

export const BRAND = {
  black: "#0b0d12",
  blue: "#3d63ff",
  blueTint: "#eef2ff",
  page: "#e9ecf1",
  ink: "#12151c",
  muted: "#5d6470",
  border: "#dfe3ea",
};

export const STORE_LOCATION = "Lagos, Nigeria";

const FONT = "Arial,Helvetica,sans-serif";

export const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
export const formatNaira = (amount) => naira.format(amount ?? 0);

export const formatDate = (date) =>
  new Date(date).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

/** Short, human order number: the last 8 characters of the id. */
export const orderNumber = (order) => String(order.id ?? order._id).slice(-8).toUpperCase();

// Small HTML building blocks. Every value passed in as text is escaped here.
export const h1 = (text) =>
  `<h1 style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${BRAND.ink};">${escapeHtml(text)}</h1>`;

export const p = (text, { muted = false, size = 15 } = {}) =>
  `<p style="margin:0 0 12px;font-family:${FONT};font-size:${size}px;line-height:1.6;color:${muted ? BRAND.muted : BRAND.ink};">${escapeHtml(text)}</p>`;

export const button = (label, href) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px;">
  <tr>
    <td style="background:${BRAND.blue};border-radius:999px;">
      <a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`;

/** A two-column list of label/value rows, e.g. order details or a new customer's profile. */
export const detailsTable = (rows) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px;border:1px solid ${BRAND.border};border-radius:12px;border-collapse:separate;">
  ${rows
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(
      ([label, value], index) => `
  <tr>
    <td style="padding:10px 14px;font-family:${FONT};font-size:13px;color:${BRAND.muted};${index ? `border-top:1px solid ${BRAND.border};` : ""}white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:10px 14px;font-family:${FONT};font-size:14px;color:${BRAND.ink};${index ? `border-top:1px solid ${BRAND.border};` : ""}text-align:right;">${escapeHtml(value)}</td>
  </tr>`,
    )
    .join("")}
</table>`;

/** Line items + subtotal/delivery/total for an order. */
export const orderItemsTable = (order) => {
  const line = (left, right, { bold = false, top = true } = {}) => `
  <tr>
    <td style="padding:10px 14px;font-family:${FONT};font-size:14px;color:${BRAND.ink};${top ? `border-top:1px solid ${BRAND.border};` : ""}${bold ? "font-weight:700;" : ""}">${left}</td>
    <td style="padding:10px 14px;font-family:${FONT};font-size:14px;color:${BRAND.ink};${top ? `border-top:1px solid ${BRAND.border};` : ""}text-align:right;white-space:nowrap;${bold ? "font-weight:700;" : ""}">${right}</td>
  </tr>`;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px;border:1px solid ${BRAND.border};border-radius:12px;border-collapse:separate;">
  ${order.items
    .map((item, index) =>
      line(
        `${escapeHtml(item.name)} <span style="color:${BRAND.muted};">&times; ${item.quantity}</span>`,
        escapeHtml(formatNaira(item.price * item.quantity)),
        { top: index > 0 },
      ),
    )
    .join("")}
  ${line("Subtotal", escapeHtml(formatNaira(order.subtotal)))}
  ${line(`Delivery <span style="color:${BRAND.muted};">(${escapeHtml(order.delivery?.landmark ?? "")})</span>`, escapeHtml(formatNaira(order.delivery?.fee)))}
  ${line("Total", escapeHtml(formatNaira(order.total)), { bold: true })}
</table>`;
};

/** Plain-text version of the order lines. */
export const orderItemsText = (order) =>
  [
    ...order.items.map((item) => `- ${item.name} x ${item.quantity}: ${formatNaira(item.price * item.quantity)}`),
    `Subtotal: ${formatNaira(order.subtotal)}`,
    `Delivery (${order.delivery?.landmark ?? ""}): ${formatNaira(order.delivery?.fee)}`,
    `Total: ${formatNaira(order.total)}`,
  ].join("\n");

/**
 * Wraps body HTML in the branded shell.
 * @param {{ title: string, preheader: string, body: string, appUrl: string, footerNote?: string, label?: string }} options
 *   `label` shows a small tag in the header (e.g. "Admin") so staff emails stand out.
 */
export function layout({ title, preheader, body, appUrl, footerNote, label }) {
  const year = new Date().getFullYear();
  const url = escapeHtml(appUrl);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BRAND.page};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${BRAND.border};">
        <tr>
          <td style="background:${BRAND.black};padding:22px 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:${FONT};font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.2px;">Modern<span style="color:${BRAND.blue};">Haven</span></td>
                ${label ? `<td align="right"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${BRAND.blue};font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#ffffff;">${escapeHtml(label)}</span></td>` : ""}
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 32px 16px;">
${body}
          </td>
        </tr>
        <tr>
          <td style="border-top:1px solid ${BRAND.border};padding:20px 32px;font-family:${FONT};font-size:12px;line-height:1.6;color:${BRAND.muted};">
            ${footerNote ? `${footerNote}<br><br>` : ""}Gadgets, fashion and beauty for the whole family.<br>
            <a href="${url}" style="color:${BRAND.blue};font-weight:700;text-decoration:none;">Visit the store</a>
            &nbsp;·&nbsp;
            <a href="${url}/contact" style="color:${BRAND.blue};font-weight:700;text-decoration:none;">Contact us</a>
          </td>
        </tr>
      </table>
      <p style="margin:16px 0 0;font-family:${FONT};font-size:11px;color:${BRAND.muted};">&copy; ${year} Modern Haven · ${STORE_LOCATION}</p>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Plain-text footer shared by every email. */
export const textFooter = (appUrl) => `Modern Haven · ${STORE_LOCATION}\n${appUrl}`;
