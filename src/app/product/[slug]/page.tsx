"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
/* eslint-disable @typescript-eslint/no-unused-vars */
import { products } from "@/data/mock-products";
import { useApp } from "@/context/AppContext";
import {
  Star,
  ShoppingCart,
  Heart,
  Share2,
  MessageCircle,
  Shield,
  Truck,
  RotateCcw,
  Sparkles,
  Package,
  ChevronRight,
  Minus,
  Plus,
  CheckCircle2,
  ArrowRight,
  Zap,
  Copy,
  CreditCard,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, toggleFavorite, isFavorite, openWhatsApp, shareProduct, showToast } = useApp();
  const product = products.find((p) => p.slug === params.slug) || products[0];
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(product.minOrder);
  const [activeTab, setActiveTab] = useState("description");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isStripeLoading, setIsStripeLoading] = useState(false);
  const fav = isFavorite(product.id);

  const relatedProducts = products.filter(
    (p) => p.categorySlug === product.categorySlug && p.id !== product.id
  ).slice(0, 4);

  const totalPrice = product.price * quantity;
  const savings = product.originalPrice
    ? (product.originalPrice - product.price) * quantity
    : 0;

  const handleAddToCart = () => {
    setIsAddingToCart(true);
    addToCart(product, quantity);
    setTimeout(() => setIsAddingToCart(false), 600);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push("/cart");
  };

  const handleStripeDirectCheckout = async () => {
    setIsStripeLoading(true);
    try {
      const items = [{
        name: product.name,
        price: product.price,
        quantity: quantity,
        description: product.category,
        image: product.images[0]?.startsWith('http') ? product.images[0] : undefined,
      }];

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Error creating checkout session');
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Error al procesar el pago';
      showToast('error', 'Error de pago', message);
    } finally {
      setIsStripeLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-[#6B7280] mb-8">
            <Link href="/" className="hover:text-[#111] transition-colors">Inicio</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/catalogo" className="hover:text-[#111] transition-colors">Catálogo</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/catalogo?category=${product.categorySlug}`} className="hover:text-[#111] transition-colors">{product.category}</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#9CA3AF] truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* Product Grid */}
          <div className="grid lg:grid-cols-2 gap-10 mb-16">
            {/* Images */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="relative aspect-square rounded-2xl overflow-hidden glass mb-4">
                <Image
                  src={product.images[selectedImage]}
                  alt={product.name}
                  fill
                  className="object-cover transition-all duration-500"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {product.hot && (
                    <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-500 text-white flex items-center gap-1">
                      <Zap className="w-3 h-3" /> HOT SALE
                    </span>
                  )}
                  {product.seoScore && product.seoScore > 90 && (
                    <span className="ai-badge">
                      <Sparkles className="w-3 h-3" />
                      SEO Score: {product.seoScore}%
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === i
                        ? "border-[#111] shadow-sm"
                        : "border-[#E5E7EB] opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Product Info */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
              <span className="text-sm text-[#111] font-medium">{product.category}</span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#111] mt-2 mb-4">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? "text-amber-400 fill-amber-400" : "text-[#E5E7EB]"}`} />
                  ))}
                  <span className="text-sm text-[#6B7280] ml-1">{product.rating}</span>
                </div>
                <span className="text-sm text-[#9CA3AF]">{product.reviews} opiniones</span>
                <span className="text-sm text-[#9CA3AF]">{product.seller.sales.toLocaleString()} ventas</span>
              </div>

              {/* Price Block */}
              <div className="glass rounded-2xl p-6 mb-6">
                <div className="flex items-end gap-3 mb-2">
                  <span className="text-4xl font-bold text-[#111]">${product.price.toFixed(2)}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-[#9CA3AF] line-through">${product.originalPrice.toFixed(2)}</span>
                  )}
                  <span className="text-[#6B7280]">/unidad</span>
                </div>

                {product.aiPriceSuggestion && (
                  <div className="ai-badge mt-3 text-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    IA sugiere precio de venta: ${product.aiPriceSuggestion.toFixed(2)} — Margen potencial:{" "}
                    {Math.round(((product.aiPriceSuggestion - product.price) / product.price) * 100)}%
                  </div>
                )}

                {/* Quantity */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-[#6B7280]">Cantidad (mín. {product.minOrder} uds)</span>
                    <span className="text-sm text-[#6B7280]">Stock: {product.stock.toLocaleString()} uds</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center rounded-xl border border-[#E5E7EB] overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(product.minOrder, quantity - product.minOrder))}
                        className="px-4 py-3 text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val >= product.minOrder && val <= product.stock) setQuantity(val);
                        }}
                        className="w-20 text-center bg-transparent text-[#111] font-semibold outline-none"
                      />
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + product.minOrder))}
                        className="px-4 py-3 text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <motion.div key={totalPrice} initial={{ scale: 1.1 }} animate={{ scale: 1 }} className="text-2xl font-bold text-[#111]">
                        ${totalPrice.toFixed(2)}
                      </motion.div>
                      {savings > 0 && <div className="text-xs text-emerald-400">Ahorrás ${savings.toFixed(2)}</div>}
                    </div>
                  </div>
                </div>

                {/* Quick qty buttons */}
                <div className="flex gap-2 mt-3">
                  {[product.minOrder, product.minOrder * 2, product.minOrder * 5, product.minOrder * 10].map((qty) => (
                    qty <= product.stock && (
                      <button
                        key={qty}
                        onClick={() => setQuantity(qty)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          quantity === qty
                            ? "bg-[#111] text-white border border-[#111]"
                            : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:border-[#D1D5DB]"
                        }`}
                      >
                        {qty} uds
                      </button>
                    )
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                    className={`flex-1 btn-primary flex items-center justify-center gap-2 py-4 ${isAddingToCart ? "opacity-80" : ""}`}
                  >
                    {isAddingToCart ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        ¡Agregado!
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Agregar al Carrito
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleFavorite(product.id)}
                    className={`p-4 rounded-full border transition-colors ${
                      fav
                        ? "border-red-400/40 text-red-400 bg-red-500/10"
                        : "border-[#E5E7EB] text-[#6B7280] hover:text-red-400 hover:border-red-400/30"
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${fav ? "fill-red-400" : ""}`} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => shareProduct(product)}
                    className="p-4 rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-[#6B7280] hover:border-cyan-400/30 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Buy Now */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBuyNow}
                  className="w-full mt-3 flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#F7F7F8] border border-[#E5E7EB] text-[#111] font-medium text-sm hover:bg-[#F1F1F3] transition-colors"
                >
                  <Zap className="w-5 h-5 text-amber-400" />
                  Comprar Ahora
                </motion.button>

                {/* Stripe Direct Checkout */}
                <motion.button
                  whileHover={{ scale: isStripeLoading ? 1 : 1.02 }}
                  whileTap={{ scale: isStripeLoading ? 1 : 0.98 }}
                  onClick={handleStripeDirectCheckout}
                  disabled={isStripeLoading}
                  className="w-full mt-3 flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#635BFF] text-white font-medium text-sm hover:bg-[#5851DB] transition-colors disabled:opacity-60"
                >
                  {isStripeLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Redirigiendo a Stripe...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      Pagar con Stripe — ${totalPrice.toFixed(2)}
                    </>
                  )}
                </motion.button>

                {/* WhatsApp */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openWhatsApp(product, quantity)}
                  className="w-full mt-3 flex items-center justify-center gap-2 py-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium text-sm hover:bg-emerald-100 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  Comprar por WhatsApp
                </motion.button>
              </div>

              {/* Seller */}
              <div className="glass rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden">
                    <Image src={product.seller.avatar} alt={product.seller.name} fill className="object-cover" sizes="48px" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111]">{product.seller.name}</span>
                      {product.seller.verified && (
                        <svg className="w-4 h-4 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#6B7280] mt-1">
                      <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {product.seller.rating}</span>
                      <span>{product.seller.sales.toLocaleString()} ventas</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      showToast("info", "Tienda del vendedor", `Próximamente: perfil completo de ${product.seller.name}`);
                    }}
                    className="text-sm text-[#111] hover:text-[#374151] font-medium flex items-center gap-1"
                  >
                    Ver tienda <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Shield, label: "Pago Seguro", sub: "SSL Bancario" },
                  { icon: Truck, label: "Envío Rápido", sub: "2-5 días" },
                  { icon: RotateCcw, label: "Devolución", sub: "30 días" },
                ].map((trust) => (
                  <div key={trust.label} className="glass rounded-xl p-3 text-center">
                    <trust.icon className="w-5 h-5 text-[#111] mx-auto mb-1.5" />
                    <span className="text-xs font-semibold text-[#111] block">{trust.label}</span>
                    <span className="text-[10px] text-[#9CA3AF]">{trust.sub}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Tabs */}
          <div className="glass rounded-2xl overflow-hidden mb-16">
            <div className="flex border-b border-[#E5E7EB]">
              {[
                { id: "description", label: "Descripción" },
                { id: "specs", label: "Especificaciones" },
                { id: "reviews", label: `Opiniones (${product.reviews})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 text-sm font-medium transition-colors relative ${
                    activeTab === tab.id ? "text-[#111]" : "text-[#6B7280] hover:text-[#111]"
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div layoutId="tab-product" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#111]" />
                  )}
                </button>
              ))}
            </div>
            <div className="p-6">
              {activeTab === "description" && (
                <div className="text-[#374151] leading-relaxed">
                  <p className="mb-4">{product.description}</p>
                  <div className="grid sm:grid-cols-2 gap-4 mt-6">
                    {[
                      "Empaque individual premium",
                      "Etiqueta personalizable disponible",
                      "Certificación de calidad incluida",
                      "Soporte post-venta garantizado",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === "specs" && (
                <div className="space-y-3">
                  {[
                    ["Categoría", product.category],
                    ["Pedido mínimo", `${product.minOrder} unidades`],
                    ["Stock disponible", `${product.stock.toLocaleString()} unidades`],
                    ["Tiempo de envío", "2-5 días hábiles"],
                    ["Origen", "Importación directa"],
                    ["Garantía", "30 días por defecto de fábrica"],
                  ].map(([key, val]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-[#E5E7EB]">
                      <span className="text-sm text-[#6B7280]">{key}</span>
                      <span className="text-sm text-[#111] font-medium">{val}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === "reviews" && (
                <div className="text-center py-8">
                  <Star className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <p className="text-lg font-semibold text-[#111]">{product.rating} / 5.0</p>
                  <p className="text-sm text-[#6B7280] mt-1">Basado en {product.reviews} opiniones verificadas</p>
                  <div className="mt-6 max-w-md mx-auto space-y-2">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const pct = stars === 5 ? 62 : stars === 4 ? 24 : stars === 3 ? 9 : stars === 2 ? 3 : 2;
                      return (
                        <div key={stars} className="flex items-center gap-3">
                          <span className="text-xs text-[#6B7280] w-4">{stars}★</span>
                          <div className="flex-1 h-2 rounded-full bg-[#F1F1F3] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.2, duration: 0.8 }}
                              className="h-full rounded-full bg-amber-400/60"
                            />
                          </div>
                          <span className="text-xs text-[#9CA3AF] w-8 text-right">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related */}
          {relatedProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-[#111] mb-6">Productos Relacionados</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
