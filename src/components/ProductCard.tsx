"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Star, ShoppingCart, Zap, Heart, Eye } from "lucide-react";
import type { Product } from "@/data/mock-products";
import { useApp } from "@/context/AppContext";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, toggleFavorite, isFavorite } = useApp();
  const fav = isFavorite(product.id);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-[#D1D5DB] hover:shadow-md transition-all duration-300"
    >
      <Link href={`/product/${product.slug}`}>
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-[#F7F7F8]">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount > 0 && (
              <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-red-500 text-white">
                -{discount}%
              </span>
            )}
            {product.hot && (
              <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-orange-500 text-white flex items-center gap-1">
                <Zap className="w-3 h-3" /> HOT
              </span>
            )}
            {product.new && (
              <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500 text-white">
                NUEVO
              </span>
            )}
          </div>

          {/* Quick actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <button
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                fav
                  ? "bg-red-50 text-red-500"
                  : "bg-white/90 text-[#6B7280] hover:text-red-500"
              }`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(product.id);
              }}
            >
              <Heart className={`w-4 h-4 ${fav ? "fill-red-500" : ""}`} />
            </button>
            <button
              className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#6B7280] hover:text-[#111] transition-colors"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <span className="text-xs text-[#6B7280] font-medium">{product.category}</span>
          <h3 className="text-sm font-semibold text-[#111] mt-1 line-clamp-2 group-hover:text-[#374151] transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? "text-amber-400 fill-amber-400" : "text-[#E5E7EB]"}`} />
              ))}
            </div>
            <span className="text-xs text-[#9CA3AF]">({product.reviews})</span>
          </div>
          <div className="flex items-end gap-2 mt-3">
            <span className="text-lg font-bold text-[#111]">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-sm text-[#9CA3AF] line-through mb-0.5">${product.originalPrice.toFixed(2)}</span>
            )}
            <span className="text-xs text-[#9CA3AF] mb-0.5">/unidad</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F1F1F3]">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full overflow-hidden relative">
                <Image src={product.seller.avatar} alt={product.seller.name} fill className="object-cover" sizes="20px" />
              </div>
              <span className="text-xs text-[#6B7280] truncate max-w-[100px]">{product.seller.name}</span>
              {product.seller.verified && (
                <svg className="w-3.5 h-3.5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <span className="text-xs text-[#6B7280] font-medium">Min. {product.minOrder} uds</span>
          </div>
        </div>
      </Link>

      {/* Add to Cart */}
      <div className="px-4 pb-4">
        <button
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white bg-[#111] hover:bg-[#333] transition-colors"
          onClick={(e) => {
            e.preventDefault();
            addToCart(product, product.minOrder);
          }}
        >
          <ShoppingCart className="w-4 h-4" />
          Agregar al Carrito
        </button>
      </div>
    </motion.div>
  );
}
