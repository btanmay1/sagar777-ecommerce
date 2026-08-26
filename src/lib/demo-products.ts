// DEMO DATA — for development and design review only.
// These are not real SAGAR777 products. Replace via the admin dashboard
// (Phase 9) before launch. Colors below drive placeholder swatches only.

export interface DemoProduct {
  id: string;
  slug: string;
  name: string;
  category: "Saree" | "Suit" | "Lehenga" | "Anarkali";
  price: number;
  mrp: number;
  swatch: string;
  imageUrl?: string;
  isNew?: boolean;
  isBestseller?: boolean;
  inStock: boolean;
}

export const demoProducts: DemoProduct[] = [
  {
    id: "1",
    slug: "royal-maroon-bridal-lehenga",
    name: "Royal Maroon Bridal Lehenga",
    imageUrl: "/media/products/crimson-dancing-lehenga.jpg",
    category: "Lehenga",
    price: 24999,
    mrp: 34999,
    swatch: "#6b1e2b",
    isBestseller: true,
    inStock: true,
  },
  {
    id: "2",
    slug: "ivory-zari-saree",
    name: "Ivory Zari Saree",
    imageUrl: "/media/products/magenta-saree.webp",
    category: "Saree",
    price: 8999,
    mrp: 11999,
    swatch: "#efe5d3",
    isNew: true,
    inStock: true,
  },
  {
    id: "3",
    slug: "emerald-silk-saree",
    name: "Emerald Silk Saree",
    imageUrl: "/media/products/purple-saree.webp",
    category: "Saree",
    price: 12499,
    mrp: 15999,
    swatch: "#1f4d3d",
    isBestseller: true,
    inStock: true,
  },
  {
    id: "4",
    slug: "wine-velvet-lehenga",
    name: "Wine Velvet Lehenga",
    imageUrl: "/media/products/lilac-lehenga.webp",
    category: "Lehenga",
    price: 27999,
    mrp: 38999,
    swatch: "#4a1420",
    isBestseller: true,
    inStock: false,
  },
  {
    id: "5",
    slug: "champagne-embroidered-anarkali",
    name: "Champagne Embroidered Anarkali",
    imageUrl: "/media/products/fuchsia-anarkali.webp",
    category: "Anarkali",
    price: 9499,
    mrp: 12999,
    swatch: "#b08d3e",
    isNew: true,
    inStock: true,
  },
  {
    id: "6",
    slug: "sharara-set-blush-pink",
    name: "Sharara Set — Blush Pink",
    imageUrl: "/media/products/skyblue-gown.webp",
    category: "Suit",
    price: 7999,
    mrp: 10499,
    swatch: "#d9a3ac",
    isBestseller: true,
    inStock: true,
  },
  {
    id: "7",
    slug: "gold-tissue-anarkali",
    name: "Gold Tissue Anarkali",
    imageUrl: "/media/products/mustard-gown.webp",
    category: "Anarkali",
    price: 13999,
    mrp: 17999,
    swatch: "#8f7031",
    isNew: true,
    inStock: true,
  },
  {
    id: "8",
    slug: "dusty-rose-organza-saree",
    name: "Dusty Rose Organza Saree",
    imageUrl: "/media/products/red-bridal-lehenga.jpg",
    category: "Saree",
    price: 10499,
    mrp: 13499,
    swatch: "#c79aa0",
    isNew: true,
    inStock: true,
  },
];
