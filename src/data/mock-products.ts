export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  minOrder: number;
  category: string;
  categorySlug: string;
  images: string[];
  seller: {
    id: string;
    name: string;
    avatar: string;
    rating: number;
    sales: number;
    verified: boolean;
  };
  rating: number;
  reviews: number;
  stock: number;
  tags: string[];
  aiPriceSuggestion?: number;
  seoScore?: number;
  featured?: boolean;
  hot?: boolean;
  new?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  count: number;
  image: string;
}

export const categories: Category[] = [
  { id: "1", name: "Electrónica", slug: "electronica", icon: "📱", count: 2450, image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&q=80" },
  { id: "2", name: "Moda & Textil", slug: "moda", icon: "👕", count: 3200, image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80" },
  { id: "3", name: "Accesorios", slug: "accesorios", icon: "⌚", count: 1890, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80" },
  { id: "4", name: "Hogar & Deco", slug: "hogar", icon: "🏠", count: 1560, image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80" },
  { id: "5", name: "Calzado", slug: "calzado", icon: "👟", count: 980, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80" },
  { id: "6", name: "Salud & Belleza", slug: "salud", icon: "💄", count: 2100, image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80" },
  { id: "7", name: "Deportes", slug: "deportes", icon: "⚽", count: 870, image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80" },
  { id: "8", name: "Herramientas", slug: "herramientas", icon: "🔧", count: 650, image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&q=80" },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Auriculares Bluetooth Pro TWS - Cancelación de Ruido ANC",
    slug: "auriculares-bluetooth-pro-tws",
    description: "Auriculares inalámbricos de alta fidelidad con cancelación activa de ruido, batería de 40h, estuche de carga rápida USB-C. Ideal para reventa en tiendas de tecnología y accesorios.",
    price: 8.50,
    originalPrice: 12.00,
    minOrder: 50,
    category: "Electrónica",
    categorySlug: "electronica",
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=600&q=80",
      "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600&q=80",
    ],
    seller: { id: "s1", name: "TechImport Pro", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80", rating: 4.8, sales: 12500, verified: true },
    rating: 4.7,
    reviews: 342,
    stock: 5000,
    tags: ["bluetooth", "auriculares", "tws", "anc"],
    aiPriceSuggestion: 9.20,
    seoScore: 94,
    featured: true,
    hot: true,
  },
  {
    id: "2",
    name: "Smartwatch Deportivo IP68 - Monitor Cardíaco + SpO2",
    slug: "smartwatch-deportivo-ip68",
    description: "Reloj inteligente resistente al agua IP68, monitor de frecuencia cardíaca, oxímetro, 20+ modos deportivos, pantalla AMOLED 1.43\". Empaque individual listo para retail.",
    price: 11.00,
    originalPrice: 16.50,
    minOrder: 30,
    category: "Electrónica",
    categorySlug: "electronica",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
      "https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=600&q=80",
    ],
    seller: { id: "s2", name: "Global Watch Co.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80", rating: 4.6, sales: 8900, verified: true },
    rating: 4.5,
    reviews: 189,
    stock: 3200,
    tags: ["smartwatch", "reloj", "deportivo"],
    aiPriceSuggestion: 12.50,
    seoScore: 91,
    featured: true,
  },
  {
    id: "3",
    name: "Camisetas Algodón Premium Unisex - Pack 6 Colores",
    slug: "camisetas-algodon-premium-pack",
    description: "Pack de 6 camisetas 100% algodón peinado 180gsm, corte regular fit, costuras reforzadas. Colores sólidos básicos. Tallas S-XXL disponibles. Etiqueta personalizable.",
    price: 4.20,
    originalPrice: 6.00,
    minOrder: 100,
    category: "Moda & Textil",
    categorySlug: "moda",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
      "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&q=80",
    ],
    seller: { id: "s3", name: "TextilMaster SA", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&q=80", rating: 4.9, sales: 25000, verified: true },
    rating: 4.8,
    reviews: 567,
    stock: 50000,
    tags: ["camiseta", "algodón", "unisex", "básica"],
    aiPriceSuggestion: 4.80,
    seoScore: 97,
    featured: true,
    hot: true,
  },
  {
    id: "4",
    name: "Zapatillas Running Ultra Boost - Suela Air Max",
    slug: "zapatillas-running-ultra-boost",
    description: "Zapatillas deportivas con suela de amortiguación Air, malla transpirable, soporte lateral reforzado. Diseño similar a las grandes marcas a precio mayorista.",
    price: 14.50,
    originalPrice: 22.00,
    minOrder: 24,
    category: "Calzado",
    categorySlug: "calzado",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80",
    ],
    seller: { id: "s4", name: "ShoeFactory Direct", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80", rating: 4.4, sales: 6700, verified: true },
    rating: 4.3,
    reviews: 98,
    stock: 8000,
    tags: ["zapatillas", "running", "deportivas"],
    aiPriceSuggestion: 15.00,
    seoScore: 88,
    new: true,
  },
  {
    id: "5",
    name: "Set de Maquillaje Profesional 24 Piezas + Estuche",
    slug: "set-maquillaje-profesional-24",
    description: "Kit completo de maquillaje profesional: bases, sombras, brochas, labiales. Estuche elegante apto para regalo. Alto margen de reventa en retail.",
    price: 7.80,
    originalPrice: 13.00,
    minOrder: 40,
    category: "Salud & Belleza",
    categorySlug: "salud",
    images: [
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&q=80",
    ],
    seller: { id: "s5", name: "BeautyWholesale", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80", rating: 4.7, sales: 15200, verified: true },
    rating: 4.6,
    reviews: 423,
    stock: 12000,
    tags: ["maquillaje", "belleza", "set"],
    aiPriceSuggestion: 8.90,
    seoScore: 92,
    featured: true,
  },
  {
    id: "6",
    name: "Parlante Bluetooth Portátil 20W - RGB LED + TWS",
    slug: "parlante-bluetooth-portatil-20w",
    description: "Altavoz portátil con sonido envolvente 360°, luces LED RGB sincronizadas, resistencia IPX5, batería 12h. Función TWS para emparejar dos unidades.",
    price: 9.00,
    originalPrice: 14.00,
    minOrder: 30,
    category: "Electrónica",
    categorySlug: "electronica",
    images: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80",
    ],
    seller: { id: "s1", name: "TechImport Pro", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80", rating: 4.8, sales: 12500, verified: true },
    rating: 4.4,
    reviews: 156,
    stock: 4500,
    tags: ["parlante", "bluetooth", "rgb"],
    aiPriceSuggestion: 10.00,
    seoScore: 86,
  },
  {
    id: "7",
    name: "Lentes de Sol Polarizados UV400 - Colección 2025",
    slug: "lentes-sol-polarizados-uv400",
    description: "Gafas de sol polarizadas con protección UV400, marco TR90 ultraligero, múltiples modelos unisex. Incluye estuche + paño de limpieza. Pack mixto disponible.",
    price: 2.80,
    originalPrice: 5.00,
    minOrder: 100,
    category: "Accesorios",
    categorySlug: "accesorios",
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80",
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
    ],
    seller: { id: "s6", name: "OpticMayor", avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&q=80", rating: 4.5, sales: 18700, verified: true },
    rating: 4.5,
    reviews: 287,
    stock: 25000,
    tags: ["lentes", "sol", "polarizado"],
    aiPriceSuggestion: 3.50,
    seoScore: 95,
    hot: true,
  },
  {
    id: "8",
    name: "Set Organizadores de Cocina Bambú - 5 Piezas",
    slug: "set-organizadores-cocina-bambu",
    description: "Organizadores de cocina en bambú natural: especiero, porta cubiertos, soporte tablets, porta utensilios, tabla cortar. Packaging premium para regalo.",
    price: 6.50,
    originalPrice: 9.80,
    minOrder: 50,
    category: "Hogar & Deco",
    categorySlug: "hogar",
    images: [
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80",
    ],
    seller: { id: "s7", name: "HomeDeco Import", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80", rating: 4.6, sales: 7800, verified: true },
    rating: 4.7,
    reviews: 134,
    stock: 6000,
    tags: ["bambú", "cocina", "organizador"],
    aiPriceSuggestion: 7.20,
    seoScore: 89,
    new: true,
  },
];

export const dashboardStats = [
  { title: "Ingresos Totales", value: "$127.4K", change: "+23.5%" },
  { title: "Pedidos", value: "3,847", change: "+18.2%" },
  { title: "Productos Activos", value: "12,680", change: "+7.3%" },
  { title: "Tasa Conversión", value: "4.8%", change: "+0.6%" },
];

export const revenueData = [
  { month: "Ene", revenue: 18500, orders: 420 },
  { month: "Feb", revenue: 22300, orders: 510 },
  { month: "Mar", revenue: 19800, orders: 475 },
  { month: "Abr", revenue: 28400, orders: 620 },
  { month: "May", revenue: 32100, orders: 710 },
  { month: "Jun", revenue: 35800, orders: 780 },
  { month: "Jul", revenue: 41200, orders: 890 },
  { month: "Ago", revenue: 38500, orders: 845 },
  { month: "Sep", revenue: 45300, orders: 980 },
  { month: "Oct", revenue: 52100, orders: 1120 },
  { month: "Nov", revenue: 61800, orders: 1340 },
  { month: "Dic", revenue: 74200, orders: 1580 },
];

export const recentOrders = [
  { id: "#M360-4820", customer: "Ana M.", product: "Auriculares TWS × 200", amount: 1700, date: "Hoy 14:30", status: "Completado" },
  { id: "#M360-4819", customer: "Carlos R.", product: "Camisetas Pack × 500", amount: 2100, date: "Hoy 11:15", status: "En proceso" },
  { id: "#M360-4818", customer: "Laura S.", product: "Smartwatch × 100", amount: 1100, date: "Ayer 18:45", status: "Enviado" },
  { id: "#M360-4817", customer: "Diego P.", product: "Lentes UV400 × 300", amount: 840, date: "Ayer 09:20", status: "Pendiente" },
  { id: "#M360-4816", customer: "Valentina F.", product: "Set Maquillaje × 80", amount: 624, date: "2 abr", status: "Completado" },
];

export const topProducts = [
  { name: "Auriculares Bluetooth Pro TWS", sales: 1247, revenue: 10600, seo: 94 },
  { name: "Camisetas Algodón Pack 6", sales: 3420, revenue: 14364, seo: 97 },
  { name: "Lentes Sol Polarizados UV400", sales: 2890, revenue: 8092, seo: 95 },
  { name: "Smartwatch Deportivo IP68", sales: 890, revenue: 9790, seo: 91 },
  { name: "Set Maquillaje 24 Piezas", sales: 1560, revenue: 12168, seo: 92 },
];

export const aiNotifications = [
  { id: "ai1", icon: "🤖", action: "Negociación automática cerrada: 200 uds Auriculares → Carlos R. ($1,700)", time: "Hace 5 min" },
  { id: "ai2", icon: "📈", action: "SEO Autopilot: optimizó título + tags de 'Camisetas Pack 6' → +34% views", time: "Hace 20 min" },
  { id: "ai3", icon: "💡", action: "Pricing dinámico: sugiere $9.20 para Auriculares TWS (margen +8.2%)", time: "Hace 1h" },
  { id: "ai4", icon: "📱", action: "WhatsApp Commerce: 3 consultas respondidas automáticamente", time: "Hace 2h" },
  { id: "ai5", icon: "🔍", action: "Análisis competencia: detectó bajada de precio en Lentes UV400 de rival", time: "Hace 3h" },
  { id: "ai6", icon: "📊", action: "Reporte semanal: +23.5% ingresos vs semana anterior", time: "Hace 5h" },
];

export const topSellers = [
  { name: "TechImport Pro", revenue: 45200, growth: 32, avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80" },
  { name: "TextilMaster SA", revenue: 38900, growth: 28, avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&q=80" },
  { name: "BeautyWholesale", revenue: 31400, growth: 45, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80" },
  { name: "OpticMayor", revenue: 27800, growth: 19, avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&q=80" },
  { name: "ShoeFactory Direct", revenue: 22100, growth: 15, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80" },
];
