// Shows a product with its size, for example "Milo 24g".
// Products without a size just show the name.
export function productLabel(product) {
    if (!product) return "";
    return `${product.name || ""} ${product.size || ""}`.trim();
}
