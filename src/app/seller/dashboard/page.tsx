"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  BarChart3,
  Settings,
  Users,
  Bot,
  Sparkles,
  MessageCircle,
  Bell,
  ChevronDown,
  Search,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Star,
  ExternalLink,
  Zap,
  LogOut,
  Home,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  Truck,
  FileText,
  Send,
  Loader2,
  Upload,
  ImageIcon,
  Trash2,
  GripVertical,
  X,
  Tag,
  Layers,
} from "lucide-react";
import {
  dashboardStats,
  revenueData,
  recentOrders,
  topProducts,
  aiNotifications,
} from "@/data/mock-products";

const sidebarItems = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "products", icon: Package, label: "Productos" },
  { id: "orders", icon: ShoppingCart, label: "Pedidos" },
  { id: "analytics", icon: BarChart3, label: "Analytics" },
  { id: "ai-agent", icon: Bot, label: "Agente IA" },
  { id: "settings", icon: Settings, label: "Configuración" },
];

const statusColors: Record<string, { bg: string; text: string; icon: any }> = {
  "Completado": { bg: "bg-emerald-50", text: "text-emerald-700", icon: CheckCircle2 },
  "En proceso": { bg: "bg-blue-50", text: "text-blue-700", icon: Clock },
  "Pendiente": { bg: "bg-amber-50", text: "text-amber-700", icon: Clock },
  "Cancelado": { bg: "bg-red-50", text: "text-red-700", icon: XCircle },
  "Enviado": { bg: "bg-violet-50", text: "text-violet-700", icon: Truck },
};

/* ===== PRODUCTS VIEW WITH BULK UPLOAD ===== */

interface PhotoFile {
  id: string;
  file: File;
  preview: string;
  uploading: boolean;
  progress: number;
  done: boolean;
}

const productCategories = [
  { value: "electronica", label: "Electrónica", icon: "⚡" },
  { value: "moda", label: "Moda & Textil", icon: "👕" },
  { value: "calzado", label: "Calzado", icon: "👟" },
  { value: "accesorios", label: "Accesorios", icon: "👓" },
  { value: "belleza", label: "Salud & Belleza", icon: "💄" },
  { value: "hogar", label: "Hogar & Jardín", icon: "🏠" },
  { value: "deportes", label: "Deportes", icon: "⚽" },
  { value: "herramientas", label: "Herramientas", icon: "🔧" },
];

function ProductsView({ showToast }: { showToast: (type: "success" | "error" | "info" | "warning", title: string, message?: string) => void }) {
  const { addSellerProduct, state } = useApp();  
  const [showForm, setShowForm] = useState(false);
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [formData, setFormData] = useState({
    name: "", description: "", category: "", price: "", originalPrice: "", minOrder: "10",
    stock: "", sku: "", tags: "",
  });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoData, setSeoData] = useState<any>(null);
  const [publishing, setPublishing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const generateId = () => Math.random().toString(36).slice(2, 10);

  const processFiles = (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter(f => f.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      showToast("warning", "Sin imágenes", "Solo se aceptan archivos de imagen (JPG, PNG, WebP)");
      return;
    }

    const newPhotos: PhotoFile[] = imageFiles.map(file => ({
      id: generateId(),
      file,
      preview: URL.createObjectURL(file),
      uploading: true,
      progress: 0,
      done: false,
    }));

    setPhotos(prev => [...prev, ...newPhotos]);
    showToast("info", `${imageFiles.length} foto${imageFiles.length > 1 ? "s" : ""} agregada${imageFiles.length > 1 ? "s" : ""}`, "Procesando...");

    // Simulate upload with staggered progress
    newPhotos.forEach((photo, idx) => {
      const interval = setInterval(() => {
        setPhotos(prev => prev.map(p => {
          if (p.id === photo.id) {
            const newProgress = Math.min(p.progress + Math.random() * 30 + 10, 100);
            return { ...p, progress: newProgress, uploading: newProgress < 100, done: newProgress >= 100 };
          }
          return p;
        }));
      }, 200 + idx * 100);

      setTimeout(() => {
        clearInterval(interval);
        setPhotos(prev => prev.map(p => p.id === photo.id ? { ...p, progress: 100, uploading: false, done: true } : p));
      }, 1200 + idx * 300);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    dragCounter.current = 0;
    if (e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files);
  };

  const handleDragEnter = (e: React.DragEvent) => { e.preventDefault(); dragCounter.current++; setDragOver(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); dragCounter.current--; if (dragCounter.current === 0) setDragOver(false); };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };

  const removePhoto = (id: string) => {
    setPhotos(prev => {
      const photo = prev.find(p => p.id === id);
      if (photo) URL.revokeObjectURL(photo.preview);
      return prev.filter(p => p.id !== id);
    });
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    setPhotos(prev => {
      const newArr = [...prev];
      const newIdx = index + direction;
      if (newIdx < 0 || newIdx >= newArr.length) return prev;
      [newArr[index], newArr[newIdx]] = [newArr[newIdx], newArr[index]];
      return newArr;
    });
  };

  const handleField = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  const generateSEO = async () => {
    if (!formData.name) { showToast("warning", "Nombre requerido", "Ingresá el nombre del producto para generar SEO"); return; }
    setSeoLoading(true);
    try {
      const res = await fetch("/api/ai/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: formData.name, category: formData.category, price: formData.price, description: formData.description }),
      });
      const data = await res.json();
      setSeoData(data);
      showToast("success", "SEO Generado ✨", `Score: ${data.score}%`);
    } catch {
      showToast("error", "Error", "No se pudo generar SEO");
    } finally {
      setSeoLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      showToast("warning", "Campos requeridos", "Completá nombre, precio y categoría");
      return;
    }
    if (photos.length === 0) {
      showToast("warning", "Fotos requeridas", "Subí al menos una foto del producto");
      return;
    }
    setPublishing(true);

    // Convert photo previews to base64 data URLs for persistence
    const imageDataUrls: string[] = [];
    for (const photo of photos) {
      try {
        const canvas = document.createElement("canvas");
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve) => {
          img.onload = () => {
            // Resize to max 800px for localStorage efficiency
            const maxSize = 800;
            let w = img.width, h = img.height;
            if (w > maxSize || h > maxSize) {
              if (w > h) { h = (h / w) * maxSize; w = maxSize; }
              else { w = (w / h) * maxSize; h = maxSize; }
            }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
            imageDataUrls.push(canvas.toDataURL("image/webp", 0.8));
            resolve();
          };
          img.onerror = () => {
            imageDataUrls.push(photo.preview);
            resolve();
          };
          img.src = photo.preview;
        });
      } catch {
        imageDataUrls.push(photo.preview);
      }
    }

    const catMap: Record<string, { name: string; slug: string }> = {
      electronica: { name: "Electrónica", slug: "electronica" },
      moda: { name: "Moda & Textil", slug: "moda" },
      calzado: { name: "Calzado", slug: "calzado" },
      accesorios: { name: "Accesorios", slug: "accesorios" },
      belleza: { name: "Salud & Belleza", slug: "salud" },
      hogar: { name: "Hogar & Deco", slug: "hogar" },
      deportes: { name: "Deportes", slug: "deportes" },
      herramientas: { name: "Herramientas", slug: "herramientas" },
    };

    const cat = catMap[formData.category] || { name: formData.category, slug: formData.category };
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "");
    const productId = `seller-${Date.now()}`;

    const newProduct = {
      id: productId,
      name: formData.name,
      slug,
      description: formData.description || `Producto ${formData.name} disponible en Marketplace 360°`,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      minOrder: parseInt(formData.minOrder) || 10,
      category: cat.name,
      categorySlug: cat.slug,
      images: imageDataUrls,
      seller: {
        id: "seller-user",
        name: state.user?.name || "Vendedor Demo",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80",
        rating: 5.0,
        sales: 0,
        verified: true,
      },
      rating: 5.0,
      reviews: 0,
      stock: parseInt(formData.stock) || 100,
      tags: formData.tags ? formData.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      seoScore: seoData?.score || 85,
      new: true as const,
    };

    addSellerProduct(newProduct);
    setPublishing(false);
    setShowForm(false);
    setPhotos([]);
    setFormData({ name: "", description: "", category: "", price: "", originalPrice: "", minOrder: "10", stock: "", sku: "", tags: "" });
    setSeoData(null);
  };

  return (
    <motion.div key="products" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-[#111]">{showForm ? "Publicar Producto" : "Mis Productos"}</h2>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(!showForm)}
          className={`px-4 py-2.5 text-sm flex items-center gap-2 rounded-xl font-semibold transition-all ${showForm ? "bg-white/5 text-[#374151] border border-[#E5E7EB] hover:bg-[#F1F1F3]" : "btn-primary"}`}>
          {showForm ? <><X className="w-4 h-4" /> Cancelar</> : <><Plus className="w-4 h-4" /> Publicar producto</>}
        </motion.button>
      </div>

      {showForm ? (
        <div className="space-y-6">
          {/* PHOTO UPLOAD ZONE */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-[#111] flex items-center gap-2 mb-4">
              <ImageIcon className="w-4 h-4 text-[#111]" /> Fotos del Producto
              <span className="text-xs text-[#9CA3AF] font-normal ml-2">{photos.length}/20 · Arrastrá o hacé click para subir</span>
            </h3>

            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
                dragOver
                  ? "border-purple-500 bg-purple-500/10 scale-[1.01]"
                  : "border-[rgba(148,163,184,0.15)] hover:border-purple-500/40 hover:bg-purple-500/5"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && processFiles(e.target.files)}
              />
              <motion.div
                animate={dragOver ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                  dragOver ? "bg-purple-500/20" : "bg-white/[0.03]"
                }`}>
                  <Upload className={`w-7 h-7 ${dragOver ? "text-[#111]" : "text-[#9CA3AF]"}`} />
                </div>
                <div>
                  <p className="text-sm text-[#111] font-medium">
                    {dragOver ? "Soltá para subir" : "Arrastrá fotos aquí o hacé click"}
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-1">JPG, PNG, WebP · Hasta 20 fotos · 10MB máx cada una</p>
                </div>
                <div className="flex gap-2 mt-2">
                  <span className="px-3 py-1.5 rounded-lg bg-[#F7F7F8] text-[#374151] text-xs font-medium border border-[#111]">
                    📁 Seleccionar archivos
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-white/[0.03] text-[#6B7280] text-xs border border-[#E5E7EB]">
                    📋 Pegar desde portapapeles
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Photo Previews Grid */}
            {photos.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-[#6B7280]">{photos.filter(p => p.done).length}/{photos.length} subidas completadas</span>
                  {photos.length > 1 && (
                    <span className="text-[10px] text-[#9CA3AF]">Arrastrá para reordenar · La primera foto es la portada</span>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                  {photos.map((photo, idx) => (
                    <motion.div
                      key={photo.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      layout
                      className={`relative group aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        idx === 0
                          ? "border-purple-500/50 ring-2 ring-purple-500/20"
                          : "border-[#E5E7EB] hover:border-[#111]"
                      }`}
                    >
                      {/* Preview Image */}
                      <img src={photo.preview} alt="" className="w-full h-full object-cover" />

                      {/* Cover badge */}
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-purple-600/90 text-[#111] text-[9px] font-bold backdrop-blur-sm z-10">
                          PORTADA
                        </span>
                      )}

                      {/* Upload progress overlay */}
                      {photo.uploading && (
                        <div className="absolute inset-0 bg-[rgba(2,6,23,0.7)] flex flex-col items-center justify-center">
                          <Loader2 className="w-5 h-5 text-[#111] animate-spin mb-2" />
                          <span className="text-[10px] text-[#111] font-bold">{Math.round(photo.progress)}%</span>
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
                            <motion.div
                              animate={{ width: `${photo.progress}%` }}
                              className="h-full bg-[#111]"
                            />
                          </div>
                        </div>
                      )}

                      {/* Done check */}
                      {photo.done && !photo.uploading && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center z-10">
                          <CheckCircle2 className="w-3 h-3 text-[#111]" />
                        </motion.div>
                      )}

                      {/* Hover actions */}
                      <div className="absolute inset-0 bg-[rgba(2,6,23,0.6)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 z-10">
                        {idx > 0 && (
                          <button onClick={() => movePhoto(idx, -1)}
                            className="w-7 h-7 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center text-[#111] hover:bg-white/20 transition-colors text-xs">
                            ←
                          </button>
                        )}
                        <button onClick={() => removePhoto(photo.id)}
                          className="w-7 h-7 rounded-lg bg-red-500/20 backdrop-blur-sm flex items-center justify-center text-red-400 hover:bg-red-500/40 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {idx < photos.length - 1 && (
                          <button onClick={() => movePhoto(idx, 1)}
                            className="w-7 h-7 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center text-[#111] hover:bg-white/20 transition-colors text-xs">
                            →
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {/* Add More Button */}
                  {photos.length < 20 && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-[rgba(148,163,184,0.15)] hover:border-[#111] flex flex-col items-center justify-center gap-1 text-[#9CA3AF] hover:text-[#111] transition-all"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-[10px]">Agregar</span>
                    </motion.button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* PRODUCT INFO */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="glass rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-[#111] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#6B7280]" /> Información del Producto
                </h3>

                <div>
                  <label className="text-xs text-[#6B7280] mb-1.5 block">Nombre del producto *</label>
                  <input type="text" value={formData.name} onChange={e => handleField("name", e.target.value)}
                    placeholder="Ej: Auriculares Bluetooth Pro TWS"
                    className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                </div>

                <div>
                  <label className="text-xs text-[#6B7280] mb-1.5 block">Descripción</label>
                  <textarea value={formData.description} onChange={e => handleField("description", e.target.value)}
                    placeholder="Describí tu producto en detalle — características, materiales, especificaciones..."
                    rows={4}
                    className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF] resize-none" />
                </div>

                <div>
                  <label className="text-xs text-[#6B7280] mb-1.5 block">Categoría *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {productCategories.map(cat => (
                      <button key={cat.value}
                        onClick={() => handleField("category", cat.value)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                          formData.category === cat.value
                            ? "bg-[#F7F7F8] border border-purple-500/40 text-[#374151]"
                            : "bg-[#F7F7F8] border border-[#E5E7EB] text-[#6B7280] hover:text-[#111] hover:border-[#111]"
                        }`}>
                        <span>{cat.icon}</span> {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-[#6B7280] mb-1.5 block">Tags (separados por coma)</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                    <input type="text" value={formData.tags} onChange={e => handleField("tags", e.target.value)}
                      placeholder="bluetooth, inalámbrico, premium, tecnología"
                      className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="glass rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-[#111] flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" /> Precio & Stock
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#6B7280] mb-1.5 block">Precio mayorista (USD) *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm">$</span>
                      <input type="number" step="0.01" value={formData.price} onChange={e => handleField("price", e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-8 pr-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#6B7280] mb-1.5 block">Precio original (tachado)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm">$</span>
                      <input type="number" step="0.01" value={formData.originalPrice} onChange={e => handleField("originalPrice", e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-8 pr-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-[#6B7280] mb-1.5 block">Pedido mínimo</label>
                    <div className="relative">
                      <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                      <input type="number" value={formData.minOrder} onChange={e => handleField("minOrder", e.target.value)}
                        className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#6B7280] mb-1.5 block">Stock</label>
                    <input type="number" value={formData.stock} onChange={e => handleField("stock", e.target.value)}
                      placeholder="500"
                      className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#6B7280] mb-1.5 block">SKU</label>
                    <input type="text" value={formData.sku} onChange={e => handleField("sku", e.target.value)}
                      placeholder="TWS-001"
                      className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-3 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF]" />
                  </div>
                </div>

                {/* Price Preview */}
                {formData.price && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                    className="p-3 rounded-xl bg-[#F7F7F8] border border-[#E5E7EB]">
                    <span className="text-[10px] text-[#9CA3AF] uppercase tracking-widest">Vista previa precio</span>
                    <div className="flex items-end gap-2 mt-1">
                      <span className="text-xl font-bold text-[#111]">${parseFloat(formData.price || "0").toFixed(2)}</span>
                      {formData.originalPrice && (
                        <span className="text-sm text-[#9CA3AF] line-through mb-0.5">${parseFloat(formData.originalPrice).toFixed(2)}</span>
                      )}
                      <span className="text-xs text-[#9CA3AF] mb-0.5">/unidad</span>
                      {formData.originalPrice && formData.price && (
                        <span className="ml-auto px-2 py-0.5 rounded-md bg-red-50 text-red-400 text-xs font-bold">
                          -{Math.round(((parseFloat(formData.originalPrice) - parseFloat(formData.price)) / parseFloat(formData.originalPrice)) * 100)}%
                        </span>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* SEO AI */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-[#111] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#111]" /> SEO Autopilot
                  </h3>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={generateSEO} disabled={seoLoading || !formData.name}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F7F8] text-[#374151] text-xs font-medium border border-[#111] hover:border-purple-500/40 transition-colors disabled:opacity-40 flex items-center gap-1.5">
                    {seoLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Generar SEO
                  </motion.button>
                </div>
                {seoData ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#9CA3AF]">Score</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-400 font-bold">{seoData.score}%</span>
                    </div>
                    <p className="text-[#374151]"><span className="text-[#9CA3AF]">Título:</span> {seoData.title}</p>
                    <p className="text-[#374151]"><span className="text-[#9CA3AF]">Meta:</span> {seoData.description}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {seoData.tags?.map((tag: string, i: number) => (
                        <span key={i} className="px-1.5 py-0.5 rounded-md bg-purple-500/15 text-[#374151] text-[10px]">#{tag}</span>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <p className="text-xs text-[#9CA3AF]">Ingresá el nombre del producto y hacé click en &quot;Generar SEO&quot; para optimizar tu listado</p>
                )}
              </div>
            </div>
          </div>

          {/* PUBLISH BUTTON */}
          <div className="flex items-center gap-4 pt-2">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handlePublish} disabled={publishing}
              className="btn-primary px-8 py-3.5 text-sm font-semibold flex items-center gap-2 disabled:opacity-50">
              {publishing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Publicando...</>
              ) : (
                <><CheckCircle2 className="w-4 h-4" /> Publicar en Marketplace</>
              )}
            </motion.button>
            <button onClick={() => setShowForm(false)} className="px-6 py-3.5 text-sm text-[#6B7280] hover:text-[#111] transition-colors">
              Cancelar
            </button>
            <div className="flex-1 text-right">
              <span className="text-xs text-[#9CA3AF]">
                {photos.length} foto{photos.length !== 1 ? "s" : ""} · {formData.name ? "✓ Nombre" : "○ Nombre"} · {formData.price ? "✓ Precio" : "○ Precio"} · {formData.category ? "✓ Categoría" : "○ Categoría"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* EXISTING PRODUCTS GRID */
        <div className="space-y-4">
          {/* Seller-created products */}
          {state.sellerProducts.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-3">Productos publicados por vos ({state.sellerProducts.length})</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.sellerProducts.map((prod, i) => (
                  <motion.div key={prod.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="glass rounded-2xl overflow-hidden hover:border-[#111] border border-transparent transition-colors cursor-pointer">
                    {/* Product Image */}
                    {prod.images[0] && (
                      <div className="h-40 w-full overflow-hidden relative">
                        <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-500/90 text-[#111] text-[9px] font-bold">NUEVO</span>
                        {prod.images.length > 1 && (
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 text-[#111] text-[9px] backdrop-blur-sm">
                            +{prod.images.length - 1} fotos
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-400 font-medium">Activo</span>
                        <span className="text-xs text-[#111] font-semibold">${prod.price.toFixed(2)}/ud</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#111] mb-1">{prod.name}</h3>
                      <p className="text-xs text-[#9CA3AF] line-clamp-1">{prod.category} · Stock: {prod.stock}</p>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#E5E7EB]">
                        <Sparkles className="w-3.5 h-3.5 text-[#6B7280]" />
                        <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${prod.seoScore || 85}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 1 }}
                            className="h-full rounded-full bg-[#111]" />
                        </div>
                        <span className="text-[10px] text-[#6B7280]">{prod.seoScore || 85}%</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Mock base products */}
          <div>
            {state.sellerProducts.length > 0 && (
              <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-3">Productos base del marketplace</h3>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topProducts.map((prod, i) => (
                <motion.div key={prod.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass rounded-2xl p-5 hover:border-[#111] border border-transparent transition-colors cursor-pointer"
                  onClick={() => showToast("info", prod.name, `Editando producto: ${prod.name}`)}>
                  <div className="flex justify-between mb-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-400 font-medium">Activo</span>
                    <button className="text-[#6B7280] hover:text-[#111]"><MoreHorizontal className="w-4 h-4" /></button>
                  </div>
                  <h3 className="text-sm font-semibold text-[#111] mb-1">{prod.name}</h3>
                  <div className="flex items-center gap-2 mt-2 text-xs text-[#6B7280]">
                    <span>{prod.sales} vendidos</span>
                    <span>·</span>
                    <span>${prod.revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#E5E7EB]">
                    <Sparkles className="w-3.5 h-3.5 text-[#6B7280]" />
                    <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${prod.seo}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 1 }}
                        className="h-full rounded-full bg-[#111]" />
                    </div>
                    <span className="text-[10px] text-[#6B7280]">{prod.seo}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ===== AI AGENT CHAT VIEW ===== */

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

function AIAgentView({ showToast }: { showToast: (type: "success" | "error" | "info" | "warning", title: string, message?: string) => void }) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "¡Hola! 👋 Soy el **Agente Negociador IA** de Marketplace 360°. Puedo ayudarte con:\n\n🔸 Negociar precios y cantidades\n🔸 Optimizar SEO de tus productos\n🔸 Analizar pricing dinámico\n🔸 Responder consultas de clientes\n\n¿En qué puedo ayudarte hoy?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [seoResult, setSeoResult] = useState<any>(null);
  const [pricingResult, setPricingResult] = useState<any>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ Error de conexión. Intentá de nuevo." }]);
    } finally {
      setLoading(false);
    }
  };

  const runSEO = async () => {
    setLoading(true);
    setSeoResult(null);
    try {
      const res = await fetch("/api/ai/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: "Auriculares Bluetooth Pro TWS", category: "Electrónica", price: 8.5 }),
      });
      const data = await res.json();
      setSeoResult(data);
      showToast("success", "SEO Optimizado ✨", `Score: ${data.score}% — ${data.powered === "gemini" ? "Powered by Gemini" : "Análisis local"}`);
    } catch {
      showToast("error", "Error", "No se pudo analizar SEO");
    } finally {
      setLoading(false);
    }
  };

  const runPricing = async () => {
    setLoading(true);
    setPricingResult(null);
    try {
      const res = await fetch("/api/ai/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: "Auriculares Bluetooth Pro TWS", wholesalePrice: 8.5, category: "electronica", minOrder: 50 }),
      });
      const data = await res.json();
      setPricingResult(data);
      showToast("success", "Pricing Analizado 💰", `Precio sugerido: $${data.suggestedRetailPrice} (+${data.marginPercent}% margen)`);
    } catch {
      showToast("error", "Error", "No se pudo analizar pricing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div key="ai-agent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[#111] flex items-center gap-3">
            <Bot className="w-7 h-7 text-[#111]" /> Agente IA
          </h2>
          <p className="text-[#6B7280] text-sm mt-1">Tu asistente inteligente trabaja 24/7 por vos</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/30 bg-emerald-500/10">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm text-emerald-400 font-semibold">Activo 24/7</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {[
          { title: "Negociaciones cerradas", value: "23", icon: MessageCircle, desc: "Este mes" },
          { title: "SEO optimizado", value: "8", icon: Sparkles, desc: "Productos" },
          { title: "Revenue generado", value: "$4.2K", icon: DollarSign, desc: "Por IA" },
        ].map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 text-center">
            <stat.icon className="w-8 h-8 text-[#111] mx-auto mb-2" />
            <div className="text-2xl font-bold text-[#111]">{stat.value}</div>
            <span className="text-xs text-[#6B7280]">{stat.title}</span>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-6">
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={runSEO} disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600/20 to-cyan-600/20 border border-[#111] text-sm text-[#374151] font-medium hover:border-purple-500/40 transition-colors disabled:opacity-50">
          <Sparkles className="w-4 h-4" /> SEO Autopilot
        </motion.button>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={runPricing} disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 border border-emerald-500/20 text-sm text-emerald-300 font-medium hover:border-emerald-500/40 transition-colors disabled:opacity-50">
          <DollarSign className="w-4 h-4" /> Pricing Dinámico
        </motion.button>
      </div>

      {/* SEO Result */}
      {seoResult && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-[#111] flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#111]" /> SEO Autopilot Result</h4>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-400 font-bold">Score: {seoResult.score}%</span>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-[#374151]"><span className="text-[#9CA3AF]">Título:</span> {seoResult.title}</p>
            <p className="text-[#374151]"><span className="text-[#9CA3AF]">Descripción:</span> {seoResult.description}</p>
            <p className="text-[#374151]"><span className="text-[#9CA3AF]">H1:</span> {seoResult.h1}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {seoResult.tags?.map((tag: string, i: number) => <span key={i} className="px-2 py-0.5 rounded-full bg-purple-500/15 text-[#374151] text-xs">#{tag}</span>)}
            </div>
          </div>
        </motion.div>
      )}

      {/* Pricing Result */}
      {pricingResult && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-[#111] flex items-center gap-2"><DollarSign className="w-4 h-4 text-emerald-600" /> Pricing Dinámico</h4>
            <span className="text-xs px-2 py-1 rounded-full bg-cyan-500/15 text-[#6B7280] font-bold">Confianza: {pricingResult.confidence}%</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-emerald-600">${pricingResult.suggestedRetailPrice}</div>
              <span className="text-xs text-[#6B7280]">Precio retail sugerido</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#111]">+{pricingResult.marginPercent}%</div>
              <span className="text-xs text-[#6B7280]">Margen</span>
            </div>
            <div>
              <div className="text-sm font-semibold text-[#111]">${pricingResult.competitorRange?.min} - ${pricingResult.competitorRange?.max}</div>
              <span className="text-xs text-[#6B7280]">Rango competencia</span>
            </div>
          </div>
          {pricingResult.volumeDiscounts && (
            <div className="flex gap-2 mt-3 pt-3 border-t border-[#E5E7EB]">
              {pricingResult.volumeDiscounts.map((vd: any, i: number) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-white/[0.03] text-xs text-[#374151]">
                  +{vd.minQty} uds → <span className="text-emerald-400 font-semibold">-{vd.discount}%</span>
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-[#6B7280] mt-3">{pricingResult.recommendation}</p>
        </motion.div>
      )}

      {/* Chat */}
      <div className="glass rounded-2xl overflow-hidden flex flex-col" style={{ height: "420px" }}>
        <div className="flex items-center gap-3 px-5 py-3 border-b border-[#E5E7EB]">
          <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#111]" />
          </div>
          <div>
            <span className="text-sm font-semibold text-[#111]">Agente Negociador IA</span>
            <span className="text-[10px] text-emerald-600 block">● En línea</span>
          </div>
        </div>

        <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#111] text-[#111] rounded-br-md"
                  : "bg-[#F7F7F8] border border-[#E5E7EB] text-[#374151] rounded-bl-md"
              }`}>
                <div className="whitespace-pre-wrap">{msg.content.replace(/\*\*(.*?)\*\*/g, '$1')}</div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#F7F7F8] border border-[#E5E7EB] rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-[#111] animate-spin" />
                <span className="text-sm text-[#6B7280]">Pensando...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#E5E7EB]">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribí tu mensaje..."
              disabled={loading}
              className="flex-1 bg-[#F7F7F8] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-colors placeholder:text-[#9CA3AF] disabled:opacity-50"
            />
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="submit" disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#111] text-[#111] disabled:opacity-40 transition-opacity">
              <Send className="w-4 h-4" />
            </motion.button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}

export default function SellerDashboard() {
  const { state, logout, showToast } = useApp();
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [aiFeedExpanded, setAiFeedExpanded] = useState<string | null>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise((r) => setTimeout(r, 1500));
    setIsRefreshing(false);
    showToast("success", "Dashboard actualizado", "Datos sincronizados en tiempo real");
  };

  const handleAIAction = (action: string) => {
    showToast("success", "Acción IA ejecutada", action);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F8]">
      {/* Sidebar */}
      <motion.aside
        initial={{ width: 260 }}
        animate={{ width: sidebarOpen ? 260 : 72 }}
        className="sticky top-0 h-screen flex flex-col border-r border-[#E5E7EB] bg-white z-40 shrink-0"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-[#E5E7EB]">
          <Link href="/">
            <div className="w-9 h-9 rounded-lg bg-[#111] flex items-center justify-center text-[#111] font-bold text-sm shrink-0">
              M
            </div>
          </Link>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} className="overflow-hidden">
                <span className="text-sm font-semibold text-[#111] whitespace-nowrap">Marketplace 360°</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-1 mt-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
                activeView === item.id
                  ? "bg-[#F7F7F8] text-[#111]"
                  : "text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8]"
              }`}
            >
              {activeView === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#111]" />
              )}
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="whitespace-nowrap">
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {item.id === "ai-agent" && sidebarOpen && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-2 border-t border-[#E5E7EB]">
          <Link href="/">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
              <Home className="w-[18px] h-[18px] shrink-0" />
              {sidebarOpen && <span>Ir al Marketplace</span>}
            </button>
          </Link>
          <button
            onClick={() => { logout(); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#6B7280] hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {sidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 h-16 flex items-center justify-between px-6 bg-white border-b border-[#E5E7EB]">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-[#F7F7F8] text-[#6B7280] hover:text-[#111] transition-colors">
              <LayoutDashboard className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-lg px-3 py-2 bg-[#F7F7F8] border border-[#E5E7EB] w-64">
              <Search className="w-4 h-4 text-[#9CA3AF]" />
              <input type="text" placeholder="Buscar..." className="bg-transparent text-sm text-[#111] outline-none w-full placeholder:text-[#9CA3AF]"
                onKeyDown={(e) => {
                  if (e.key === "Enter") showToast("info", "Búsqueda", `Buscando: "${(e.target as HTMLInputElement).value}"`);
                }} />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleRefresh}
              className={`p-2 rounded-lg text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors ${isRefreshing ? "animate-spin" : ""}`}>
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-[#E5E7EB]">
              <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center text-[#111] text-xs font-semibold">
                {state.user?.name?.[0]?.toUpperCase() || "V"}
              </div>
              <span className="text-sm text-[#374151] font-medium hidden sm:block">{state.user?.name || "Vendedor Demo"}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {activeView === "dashboard" && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {dashboardStats.map((stat, i) => (
                    <motion.div key={stat.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="bg-white border border-[#E5E7EB] rounded-xl p-5"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs text-[#6B7280] font-medium">{stat.title}</span>
                        <span className={`flex items-center gap-0.5 text-xs font-medium ${stat.change.startsWith("+") ? "text-emerald-600" : "text-red-600"}`}>
                          {stat.change.startsWith("+") ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                          {stat.change}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-[#111]">{stat.value}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  {/* Revenue Chart */}
                  <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-xl p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-base font-semibold text-[#111]">Ingresos Mensuales</h3>
                      <select className="bg-[#F7F7F8] text-sm text-[#374151] outline-none border border-[#E5E7EB] rounded-lg px-3 py-1.5 cursor-pointer"
                        onChange={() => showToast("info", "Período actualizado", "Datos sincronizados")}>
                        <option>Últimos 6 meses</option>
                        <option>Último año</option>
                        <option>Último mes</option>
                      </select>
                    </div>
                    <div className="flex items-end gap-3 h-52 pb-7 overflow-hidden">
                      {(() => { const maxRev = Math.max(...revenueData.map(d => d.revenue)); return revenueData.map((d, i) => (
                        <motion.div key={d.month}
                          initial={{ height: 0 }}
                          animate={{ height: `${(d.revenue / maxRev) * 100}%` }}
                          transition={{ delay: i * 0.1, duration: 0.8, ease: "easeOut" }}
                          className="flex-1 relative group cursor-pointer"
                        >
                          <div className="absolute inset-0 bg-emerald-500 rounded-t-md group-hover:bg-emerald-600 transition-colors" />
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#111] rounded-md px-2 py-1 whitespace-nowrap z-10">
                            <span className="text-xs font-semibold text-white">${(d.revenue / 1000).toFixed(1)}K</span>
                          </div>
                          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-[#9CA3AF]">{d.month}</span>
                        </motion.div>
                      )); })()}
                    </div>
                  </div>

                  {/* AI Activity */}
                  <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-[#111] flex items-center gap-2">
                        <Bot className="w-4 h-4 text-[#6B7280]" /> Actividad Reciente
                      </h3>
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    </div>
                    <div className="space-y-1 max-h-[250px] overflow-y-auto">
                      {aiNotifications.map((n) => (
                        <motion.div key={n.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="group cursor-pointer"
                          onClick={() => {
                            setAiFeedExpanded(aiFeedExpanded === n.id ? null : n.id);
                            handleAIAction(n.action);
                          }}
                        >
                          <div className="flex gap-3 p-2 rounded-lg hover:bg-[#F7F7F8] transition-colors">
                            <span className="text-base shrink-0">{n.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-[#374151] leading-relaxed">{n.action}</p>
                              <span className="text-[10px] text-[#9CA3AF]">{n.time}</span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#D1D5DB] group-hover:text-[#6B7280] transition-colors shrink-0 mt-1" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <button onClick={() => showToast("info", "Centro IA", "Abriendo el panel completo del Agente IA...")}
                      className="w-full mt-3 text-xs text-[#6B7280] hover:text-[#111] text-center py-2 border-t border-[#E5E7EB]">
                      Ver toda la actividad →
                    </button>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 mt-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-base font-semibold text-[#111]">Pedidos Recientes</h3>
                    <button onClick={() => setActiveView("orders")} className="text-sm text-[#6B7280] hover:text-[#111] flex items-center gap-1">
                      Ver todos <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#E5E7EB]">
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Pedido</th>
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Cliente</th>
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Producto</th>
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Monto</th>
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Estado</th>
                          <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-2 font-medium">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order) => {
                          const statusStyle = statusColors[order.status] || statusColors["Pendiente"];
                          const StatusIcon = statusStyle.icon;
                          return (
                            <tr key={order.id}
                              className="border-b border-[#F1F1F3] hover:bg-[#F7F7F8] transition-colors cursor-pointer">
                              <td className="py-3 px-2 text-sm text-[#111] font-mono font-medium">{order.id}</td>
                              <td className="py-3 px-2 text-sm text-[#374151]">{order.customer}</td>
                              <td className="py-3 px-2 text-sm text-[#6B7280] max-w-[200px] truncate">{order.product}</td>
                              <td className="py-3 px-2 text-sm text-[#111] font-semibold">${order.amount.toLocaleString()}</td>
                              <td className="py-3 px-2">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                                  <StatusIcon className="w-3 h-3" />
                                  {order.status}
                                </span>
                              </td>
                              <td className="py-3 px-2">
                                <button onClick={() => showToast("info", `Pedido ${order.id}`, `Detalles del pedido: ${order.product} - $${order.amount}`)}
                                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors">
                                  <Eye className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 mt-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-base font-semibold text-[#111]">Top Productos</h3>
                    <button onClick={() => setActiveView("products")} className="text-sm text-[#6B7280] hover:text-[#111] flex items-center gap-1">
                      Ver todos <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {topProducts.map((prod, i) => (
                      <motion.div key={prod.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => showToast("info", prod.name, `${prod.sales} ventas · SEO Score: ${prod.seo}%`)}
                        className="flex items-center gap-4 p-3 rounded-lg hover:bg-[#F7F7F8] transition-colors cursor-pointer"
                      >
                        <span className="text-sm font-semibold text-[#9CA3AF] w-6">#{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-[#111] block truncate font-medium">{prod.name}</span>
                          <span className="text-xs text-[#9CA3AF]">{prod.sales} ventas</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-[#111]">${prod.revenue.toLocaleString()}</span>
                          <div className="flex items-center gap-1 justify-end mt-0.5">
                            <span className="text-[10px] text-[#6B7280]">SEO: {prod.seo}%</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === "products" && (
              <ProductsView showToast={showToast} />
            )}

            {activeView === "orders" && (
              <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-xl font-semibold text-[#111] mb-6">Todos los Pedidos</h2>
                <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
                  <table className="w-full">
                    <thead><tr className="border-b border-[#E5E7EB]">
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Pedido</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Fecha</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Cliente</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Producto</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Monto</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Estado</th>
                      <th className="text-left text-xs text-[#9CA3AF] uppercase tracking-wider py-3 px-4 font-medium">Acciones</th>
                    </tr></thead>
                    <tbody>
                      {[...recentOrders, ...recentOrders.map((o, i) => ({ ...o, id: `#M360-${4825+i}`, status: ["Enviado", "Completado", "Pendiente", "Cancelado", "En proceso"][i % 5] }))  ].map((order, i) => {
                        const statusStyle = statusColors[order.status] || statusColors["Pendiente"];
                        const StatusIcon = statusStyle.icon;
                        return (
                          <tr key={`${order.id}-${i}`}
                            className="border-b border-[#F1F1F3] hover:bg-[#F7F7F8] transition-colors">
                            <td className="py-3 px-4 text-sm text-[#111] font-mono">{order.id}</td>
                            <td className="py-3 px-4 text-sm text-[#9CA3AF]">{order.date}</td>
                            <td className="py-3 px-4 text-sm text-[#374151]">{order.customer}</td>
                            <td className="py-3 px-4 text-sm text-[#6B7280] max-w-[200px] truncate">{order.product}</td>
                            <td className="py-3 px-4 text-sm text-[#111] font-semibold">${order.amount.toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                                <StatusIcon className="w-3 h-3" />{order.status}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-1">
                                <button onClick={() => showToast("info", `Pedido ${order.id}`, `Ver detalles completos del pedido`)}
                                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#111] hover:bg-[#F7F7F8]"><Eye className="w-4 h-4" /></button>
                                <button onClick={() => showToast("success", "WhatsApp", `Contactando a ${order.customer}...`)}
                                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-emerald-600 hover:bg-emerald-50"><MessageCircle className="w-4 h-4" /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeView === "analytics" && (
              <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-xl font-semibold text-[#111] mb-6">Analytics</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: "Visitantes únicos", value: "2,847", change: "+18.3%", positive: true },
                    { label: "Tasa de conversión", value: "4.8%", change: "+0.6%", positive: true },
                    { label: "Ticket promedio", value: "$342", change: "+12.1%", positive: true },
                    { label: "Tasa de rebote", value: "24%", change: "-3.2%", positive: true },
                  ].map((metric, i) => (
                    <motion.div key={metric.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                      className="bg-white border border-[#E5E7EB] rounded-xl p-5">
                      <span className="text-xs text-[#6B7280] font-medium">{metric.label}</span>
                      <div className="text-2xl font-bold text-[#111] mt-1">{metric.value}</div>
                      <span className={`text-xs font-medium ${metric.positive ? "text-emerald-600" : "text-red-600"}`}>{metric.change} vs. mes anterior</span>
                    </motion.div>
                  ))}
                </div>
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 text-center py-16">
                  <BarChart3 className="w-12 h-12 text-[#D1D5DB] mx-auto mb-4" />
                  <h3 className="text-base font-semibold text-[#111] mb-2">Gráficos detallados próximamente</h3>
                  <p className="text-sm text-[#6B7280]">Integración con Recharts en progreso — disponible en MVP</p>
                </div>
              </motion.div>
            )}

            {activeView === "ai-agent" && (
              <AIAgentView showToast={showToast} />
            )}

            {activeView === "settings" && (
              <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-xl font-semibold text-[#111] mb-6">Configuración</h2>
                <div className="space-y-4 max-w-2xl">
                  {[
                    { label: "Nombre de la tienda", value: state.user?.name || "Mi Tienda Premium", placeholder: "Nombre..." },
                    { label: "Email de contacto", value: state.user?.email || "vendedor@marketplace360.com", placeholder: "Email..." },
                    { label: "Teléfono / WhatsApp", value: "+54 9 11 1234-5678", placeholder: "Teléfono..." },
                    { label: "Ubicación", value: "Buenos Aires, Argentina", placeholder: "Ciudad..." },
                  ].map((field) => (
                    <div key={field.label} className="bg-white border border-[#E5E7EB] rounded-lg p-4">
                      <label className="text-xs text-[#6B7280] font-medium mb-2 block">{field.label}</label>
                      <input type="text" defaultValue={field.value} placeholder={field.placeholder}
                        className="w-full bg-white border border-[#E5E7EB] rounded-md px-3 py-2.5 text-[#111] text-sm outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-all" />
                    </div>
                  ))}
                  <button
                    onClick={() => showToast("success", "Configuración guardada", "Tus cambios fueron aplicados")}
                    className="btn-primary px-6 py-2.5 text-sm">
                    Guardar Cambios
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
