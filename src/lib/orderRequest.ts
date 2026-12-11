import { Product } from "@/types";
import { whatsappLink } from "@/lib/contact";
import { productCode } from "@/lib/productCode";

/**
 * A sold-out piece can't go through the cart (checkout refuses it), so its
 * "Sipariş Ver" button opens WhatsApp with the piece already written in the message.
 */
export const orderRequestLink = (
  product: Product,
  opts: { greeting: string; path: string; sizeLabel?: string; size?: string }
) => {
  const code = productCode(product);
  const lines = [opts.greeting, code ? `${product.title} (${code})` : product.title];
  if (opts.sizeLabel && opts.size) lines.push(`${opts.sizeLabel}: ${opts.size}`);
  lines.push(`https://veyselustam.com${opts.path}`);
  return whatsappLink(lines.join("\n"));
};
