"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { categories } from "@/data/mock-products";
import { useApp } from "@/context/AppContext";
import {
  Search,
  SlidersHorizontal,
  Grid3X3,
  LayoutList,
  X,
  Sparkles,
  ArrowUpDown,
  Heart,
} from "lucide-react";

function CatalogoContent() {
  const searchParams = useSearchParams();
  const { state, allProducts } = useApp();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || null;
  const urlFavorites = searchParams.get("favorites") === "true";

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(urlCategory);
  const [sortBy, setSortBy] = useState("relevance");
  const [showFilters, setShowFilters] = useState(!!urlCategory || urlFavorites);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFavorites, setShowFavorites] = useState(urlFavorites);

  // Sync URL params
  useEffect(() => {
    if (urlSearch) setSearchQuery(urlSearch);
    if (urlCategory) setSelectedCategory(urlCategory);
    if (urlFavorites) { setShowFavorites(true); setShowFilters(true); }
  }, [urlSearch, urlCategory, urlFavorites]);

  const filteredProducts = useMemo(() => {
    let filtered = [...allProducts];

    if (showFavorites) {
      filtered = filtered.filter((p) => state.favorites.includes(p.id));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.categorySlug === selectedCategory);
    }

    filtered = filtered.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case "price-asc": filtered.sort((a, b) => a.price - b.price); break;
      case "price-desc": filtered.sort((a, b) => b.price - a.price); break;
      case "rating": filtered.sort((a, b) => b.rating - a.rating); break;
      case "newest": filtered.sort((a, b) => (b.new ? 1 : 0) - (a.new ? 1 : 0)); break;
      case "popular": filtered.sort((a, b) => b.reviews - a.reviews); break;
    }

    return filtered;
  }, [searchQuery, selectedCategory, sortBy, priceRange, showFavorites, state.favorites, allProducts]);

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setPriceRange([0, 50]);
    setShowFavorites(false);
    setSortBy("relevance");
  };

  const activeFilterCount = [searchQuery, selectedCategory, showFavorites, priceRange[1] < 50].filter(Boolean).length;

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl font-bold text-[#111]">
              {showFavorites ? (
                <>Mis <span className="gradient-text">Favoritos</span> <Heart className="inline w-8 h-8 text-red-400 fill-red-400" /></>
              ) : selectedCategory ? (
                <>Categoría: <span className="gradient-text">{categories.find((c) => c.slug === selectedCategory)?.name}</span></>
              ) : (
                <>Catálogo <span className="gradient-text">Mayorista</span></>
              )}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-[#6B7280] mt-2">
              {filteredProducts.length} {filteredProducts.length === 1 ? "producto encontrado" : "productos disponibles"} · Precios por unidad mayorista
            </motion.p>
          </div>

          {/* Search + Filter Bar */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-4 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 flex items-center gap-3 rounded-xl px-4 py-3 bg-white border border-[#E5E7EB]">
                <Search className="w-5 h-5 text-[#6B7280] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos, categorías, marcas..."
                  className="w-full bg-transparent text-[#111] text-sm outline-none placeholder:text-[#9CA3AF]"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="text-[#6B7280] hover:text-[#111]"><X className="w-4 h-4" /></button>
                )}
                <span className="ai-badge text-xs shrink-0"><Sparkles className="w-3 h-3" />IA</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 pr-10 text-sm text-[#374151] outline-none focus:border-[#111] cursor-pointer">
                    <option value="relevance">Relevancia</option>
                    <option value="price-asc">Menor precio</option>
                    <option value="price-desc">Mayor precio</option>
                    <option value="rating">Mejor valorados</option>
                    <option value="popular">Más populares</option>
                    <option value="newest">Más nuevos</option>
                  </select>
                  <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
                </div>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm border transition-colors ${
                    showFilters ? "bg-[#F7F7F8] border-[#E5E7EB]" : "bg-white border-[#E5E7EB] text-[#374151] hover:border-[#E5E7EB]"
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filtros
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-[#111] text-[10px] font-bold flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-white border border-[#E5E7EB]">
                  <button onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-md transition-colors ${viewMode === "grid" ? "bg-[#F7F7F8] text-[#374151]" : "text-[#6B7280] hover:text-[#111]"}`}>
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setViewMode("list")}
                    className={`p-2 rounded-md transition-colors ${viewMode === "list" ? "bg-[#F7F7F8] text-[#374151]" : "text-[#6B7280] hover:text-[#111]"}`}>
                    <LayoutList className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded */}
            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="pt-4 mt-4 border-t border-[#E5E7EB]">
                    {/* Favorites toggle */}
                    <div className="mb-4">
                      <button
                        onClick={() => setShowFavorites(!showFavorites)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          showFavorites ? "bg-red-500/20 text-red-300 border border-red-500/30" : "bg-white text-[#6B7280] border border-transparent hover:border-red-500/20"
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${showFavorites ? "fill-red-400" : ""}`} />
                        Solo favoritos ({state.favorites.length})
                      </button>
                    </div>

                    {/* Categories */}
                    <div className="mb-4">
                      <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Categorías</span>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button onClick={() => setSelectedCategory(null)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            !selectedCategory ? "bg-[#F7F7F8] text-[#374151] border border-[#E5E7EB]" : "bg-white text-[#6B7280] border border-transparent hover:border-[#E5E7EB]"
                          }`}>
                          Todas
                        </button>
                        {categories.map((cat) => (
                          <button key={cat.id} onClick={() => setSelectedCategory(cat.slug === selectedCategory ? null : cat.slug)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              selectedCategory === cat.slug ? "bg-[#F7F7F8] text-[#374151] border border-[#E5E7EB]" : "bg-white text-[#6B7280] border border-transparent hover:border-[#E5E7EB]"
                            }`}>
                            {cat.icon} {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
                          Precio: ${priceRange[0]} - ${priceRange[1]}
                        </span>
                        <div className="flex items-center gap-4 mt-3">
                          <input type="range" min={0} max={50} value={priceRange[1]}
                            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                            className="flex-1 accent-purple-600 w-48" />
                        </div>
                      </div>
                      {activeFilterCount > 0 && (
                        <button onClick={clearAllFilters} className="text-xs text-[#111] hover:text-[#374151] flex items-center gap-1">
                          <X className="w-3 h-3" /> Limpiar filtros
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Products */}
          {filteredProducts.length > 0 ? (
            <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1 sm:grid-cols-2"}`}>
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 glass rounded-2xl">
              {showFavorites ? (
                <>
                  <Heart className="w-12 h-12 text-[#9CA3AF] mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-[#111] mb-2">No tenés favoritos todavía</h3>
                  <p className="text-[#6B7280] text-sm mb-4">Tocá el ❤️ en un producto para guardarlo aquí</p>
                </>
              ) : (
                <>
                  <Search className="w-12 h-12 text-[#9CA3AF] mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-[#111] mb-2">No se encontraron productos</h3>
                  <p className="text-[#6B7280] text-sm">Intentá con otros filtros o términos de búsqueda</p>
                </>
              )}
              <button onClick={clearAllFilters} className="mt-4 text-sm text-[#111] hover:text-[#374151] underline">
                Limpiar filtros
              </button>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-2 border-[#E5E7EB]" />
      </div>
    }>
      <CatalogoContent />
    </Suspense>
  );
}
