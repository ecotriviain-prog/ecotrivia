/**
 * The store's starting catalog: category tree, sample products, announcements and header menu.
 * Used by seed.ts (fresh databases). After that, admins edit everything in /admin.
 *
 * The structure follows the ugaoo.com storefront layout (Plants, Seeds, Pots, Plant Care, …)
 * with our own names where theirs are brand names.
 */

export interface SeedCategory {
  slug: string;
  name: string;
  icon: string;
  description: string;
  children?: SeedCategory[];
}

const cat = (slug: string, name: string, icon: string, description: string, children?: SeedCategory[]): SeedCategory => ({
  slug,
  name,
  icon,
  description,
  children,
});

/** Category → subcategory → sub-subcategory (three levels at most). */
export const CATEGORY_TREE: SeedCategory[] = [
  cat('plants', 'Plants', '🌿', 'Healthy, nursery-grown plants for homes, balconies and offices.', [
    cat('indoor-plants', 'Indoor Plants', '🪴', 'Easy-going plants that brighten up any room.'),
    cat('xl-plants', 'XL Plants', '🌳', 'Big, statement plants that fill a corner.'),
    cat('plant-bundles', 'Bundles', '🎁', 'Hand-picked plant sets at a better price.'),
    cat('low-light-plants', 'Low Light Plants', '🌙', 'Plants that thrive away from the window.'),
    cat('cacti-succulents', 'Cacti and Succulents', '🌵', 'Water-wise plants that love the sun.'),
    cat('hanging-plants', 'Hanging Plants', '🍃', 'Trailing plants for shelves and hanging pots.'),
    cat('fruit-plants', 'Fruit Plants', '🍋', 'Grow your own lemons, guavas and more.'),
    cat('shop-by-location', 'Shop by Location', '📍', 'The right plant for every spot.', [
      cat('balcony-plants', 'Balcony', '☀️', 'Sun-loving plants for balconies and terraces.'),
      cat('workspace-plants', 'Workspace', '💻', 'Compact plants for desks and offices.'),
      cat('living-room-plants', 'Living Room', '🛋️', 'Statement plants for the living room.'),
      cat('bedroom-plants', 'Bedroom', '🛏️', 'Calm, air-friendly plants for the bedroom.'),
    ]),
  ]),
  cat('seeds', 'Seeds', '🌱', 'Seeds and bulbs ready to sow.', [
    cat('flower-seeds', 'Flower Seeds', '🌼', 'Colourful annuals and perennials.'),
    cat('vegetable-seeds', 'Vegetable Seeds', '🥕', 'Grow your own vegetables at home.'),
    cat('herb-seeds', 'Herb Seeds', '🌿', 'Basil, mint, coriander and other kitchen herbs.'),
    cat('fruit-seeds', 'Fruit Seeds', '🍉', 'Melons, strawberries and other fruits from seed.'),
    cat('tree-grass-seeds', 'Tree & Grass Seeds', '🌾', 'Lawn grass and tree seeds.'),
    cat('tiger-lily-bulbs', 'Tiger Lily Bulbs', '🌺', 'Bold, spotted lilies that come back every year.'),
  ]),
  cat('pots', 'Pots', '🏺', 'Pots and planters for every plant and every corner.', [
    cat('plastic-pots', 'Plastic Pots', '🪣', 'Light, tough and easy to move.'),
    cat('ceramic-pots', 'Ceramic Pots', '🏺', 'Glazed and terracotta pots for indoors.'),
    cat('metal-planters', 'Metal Planters', '🥫', 'Sleek metal planters and tubs.'),
    cat('3d-printed-pots', '3D Printed Pots', '🔷', 'Modern shapes, printed to order.'),
    cat('wooden-planters', 'Wooden Planters', '🪵', 'Natural wood boxes and planters.'),
    cat('hydroponic-planters', 'Hydroponic Planter', '💧', 'Grow in water, no soil needed.'),
    cat('hanging-planters', 'Hanging Planters', '🪢', 'Macramé and hanging pots.'),
    cat('seedling-trays', 'Seedling Trays', '🧫', 'Trays for starting seeds.'),
    cat('basket-planters', 'Basket Planters', '🧺', 'Woven baskets with liners.'),
    cat('plant-stands', 'Plant Stands', '🪜', 'Stands and shelves to show plants off.'),
  ]),
  cat('plant-care', 'Plant Care', '🧴', 'Everything your plants need to thrive.', [
    cat('ecotrivia-tools', 'EcoTrivia Tools', '🛠️', 'Our own range of sturdy, everyday garden tools.'),
    cat('potting-mix-fertilizers', 'Potting Mix & Fertilizers', '🪱', 'Potting mixes, compost and plant food.'),
    cat('garden-tools', 'Garden Tools', '🧰', 'Trowels, pruners, rakes and more.'),
    cat('watering-tools', 'Watering Tools and Accessories', '🚿', 'Watering cans, hoses, sprinklers and drip kits.'),
    cat('garden-decor', 'Garden Decor & Accessories', '🏡', 'Lights, chimes, feeders and outdoor decor.', [
      cat('gazebos', 'Gazebo', '⛱️', 'Shade and shelter for the garden.'),
      cat('pebbles', 'Pebbles', '🪨', 'Decorative pebbles and stones.'),
      cat('barbeque-grills', 'Barbeque Grills', '🔥', 'Grills for the garden and terrace.'),
    ]),
    cat('pest-control', 'Pest Control', '🐞', 'Safe, plant-friendly pest control.'),
  ]),
  cat('gifting', 'Gifting', '🎀', 'Plants and planters that make thoughtful gifts.'),
  cat('corporate-gifts', 'Corporate Gifts', '💼', 'Green gifts for teams and clients.'),
];

export interface SeedProduct {
  n: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  isFeatured?: boolean;
}

export const PRODUCTS: SeedProduct[] = [
  { n: 1, name: 'Terracotta Classic Pot (8")', slug: 'terracotta-classic-pot-8', category: 'ceramic-pots', price: 349, isFeatured: true, rating: 4.7, reviewCount: 132, tags: ['terracotta', 'indoor', 'outdoor'] },
  { n: 2, name: 'Self-Watering Ceramic Planter', slug: 'self-watering-ceramic-planter', category: 'ceramic-pots', price: 899, compareAtPrice: 1199, isFeatured: true, rating: 4.6, tags: ['ceramic', 'indoor'] },
  { n: 3, name: 'Hanging Macramé Planter Set', slug: 'hanging-macrame-planter-set', category: 'hanging-planters', price: 549, tags: ['hanging', 'decor'] },
  { n: 4, name: 'Stainless Steel Hand Trowel', slug: 'stainless-steel-hand-trowel', category: 'garden-tools', price: 299, isFeatured: true, rating: 4.8, reviewCount: 210, tags: ['hand-tool'] },
  { n: 5, name: 'Bypass Pruning Shears', slug: 'bypass-pruning-shears', category: 'garden-tools', price: 649, compareAtPrice: 799, rating: 4.7, tags: ['pruning'] },
  { n: 6, name: '5-Piece Garden Tool Kit', slug: '5-piece-garden-tool-kit', category: 'garden-tools', price: 1299, isFeatured: true, tags: ['kit', 'gift'] },
  { n: 7, name: 'Herb Garden Seed Pack (10 varieties)', slug: 'herb-garden-seed-pack', category: 'herb-seeds', price: 249, rating: 4.4, tags: ['herbs', 'organic'] },
  { n: 8, name: 'Heirloom Tomato Seeds', slug: 'heirloom-tomato-seeds', category: 'vegetable-seeds', price: 129, tags: ['vegetable'] },
  { n: 9, name: 'Galvanised Watering Can (5L)', slug: 'galvanised-watering-can-5l', category: 'watering-tools', price: 749, isFeatured: true, rating: 4.6, tags: ['metal'] },
  { n: 10, name: 'Drip Irrigation Starter Kit', slug: 'drip-irrigation-starter-kit', category: 'watering-tools', price: 1499, compareAtPrice: 1899, tags: ['irrigation'] },
  { n: 11, name: 'Wooden Bird Feeder', slug: 'wooden-bird-feeder', category: 'garden-decor', price: 599, tags: ['birds', 'wood'] },
  { n: 12, name: 'Bamboo Wind Chime', slug: 'bamboo-wind-chime', category: 'garden-decor', price: 399, tags: ['decor'] },
  { n: 13, name: 'Solar Pathway Lights (Pack of 6)', slug: 'solar-pathway-lights-6', category: 'garden-decor', price: 1199, isFeatured: true, rating: 4.3, tags: ['solar'] },
  { n: 14, name: 'Warm White Fairy String Lights', slug: 'warm-white-fairy-string-lights', category: 'garden-decor', price: 449, tags: ['string-lights'] },
  { n: 15, name: 'Organic Potting Mix (10kg)', slug: 'organic-potting-mix-10kg', category: 'potting-mix-fertilizers', price: 399, rating: 4.5, tags: ['organic'] },
  { n: 16, name: 'Vermicompost (5kg)', slug: 'vermicompost-5kg', category: 'potting-mix-fertilizers', price: 249, stock: 0, tags: ['organic', 'compost'] },
];

export const ANNOUNCEMENTS = [
  { emoji: '🚚', message: 'Free shipping on orders above ₹999', linkUrl: '/shop' },
  { emoji: '🪴', message: 'Self-watering planters — now up to 25% off', linkUrl: '/shop?category=pots' },
  { emoji: '🌱', message: 'New-season seeds & bulbs have landed', linkUrl: '/shop?category=seeds' },
  { emoji: '💡', message: 'Light up your garden with solar pathway lights', linkUrl: '/shop?category=garden-decor' },
];

export interface SeedMenu {
  label: string;
  emoji?: string;
  highlight?: boolean;
  /** Category slug to link to. */
  category?: string;
  url?: string;
  /** false = saved but not shown yet (e.g. its page isn't built). */
  active?: boolean;
  children?: SeedMenu[];
}

/** Links each category of a branch, nesting the way the category tree does. */
const linksFor = (slug: string): SeedMenu[] =>
  (CATEGORY_TREE.find((c) => c.slug === slug)?.children ?? []).map((c) => ({
    label: c.name,
    category: c.slug,
    children: c.children?.map((k) => ({ label: k.name, category: k.slug })),
  }));

/** Default header menu, in ugaoo.com's order. Edited later in /admin/menu. */
export const MENU: SeedMenu[] = [
  { label: 'Clearance Sale', emoji: '⚡', highlight: true, url: '/shop?sale=1' },
  { label: 'Plants', category: 'plants', children: linksFor('plants') },
  { label: 'Seeds', category: 'seeds', children: linksFor('seeds') },
  { label: 'Pots', category: 'pots', children: linksFor('pots') },
  {
    label: 'Plant Care',
    category: 'plant-care',
    children: [
      ...linksFor('plant-care'),
      // Turn on in /admin/menu once the consultation page exists.
      { label: 'Video Consultation - Plant Doctor', url: '/plant-doctor', active: false },
    ],
  },
  { label: 'Gifting', category: 'gifting' },
  { label: 'Corporate Gifts', category: 'corporate-gifts' },
  // Pages still to build: saved hidden so the admin can switch them on later.
  { label: 'Garden Services', url: '/garden-services', active: false },
  { label: 'Blog', url: '/blog', active: false },
  { label: 'Offers', url: '/offers', active: false },
  { label: 'Locate Store', url: '/stores', active: false },
];
