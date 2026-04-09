"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products, categories } from "@/data/mock-products";
import { useApp } from "@/context/AppContext";
import {
  ArrowRight,
  Bot,
  TrendingUp,
  ShoppingCart,
  MessageCircle,
  Shield,
  BarChart3,
  Users,
  DollarSign,
  Store,
  Brain,
  Star,
  Play,
  CheckCircle2,
  Globe,
} from "lucide-react";

/* eslint-disable react/no-unescaped-entities */

const stats = [
  { icon: Store, value: "342+", label: "Vendedores Activos" },
  { icon: ShoppingCart, value: "12,680+", label: "Productos" },
  { icon: DollarSign, value: "$458K", label: "GMV Mensual" },
  { icon: TrendingUp, value: "4.8%", label: "Tasa Conversión" },
];

const features = [
  {
    icon: Brain,
    title: "SEO Autopilot",
    description: "La IA analiza tu producto, genera título, descripción y tags optimizados para máxima visibilidad.",
  },
  {
    icon: Bot,
    title: "Agente Negociador 24/7",
    description: "Tu asistente IA negocia precios y cantidades automáticamente con compradores por WhatsApp.",
  },
  {
    icon: TrendingUp,
    title: "Pricing Dinámico",
    description: "Algoritmos que ajustan tus precios en tiempo real según demanda, competencia y temporada.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Commerce",
    description: "Vende directamente por WhatsApp con links de pago, catálogo y seguimiento automático.",
  },
  {
    icon: Shield,
    title: "Pagos Seguros",
    description: "Stripe, MercadoPago y transferencias bancarias con protección 360° para ambas partes.",
  },
  {
    icon: BarChart3,
    title: "Analytics Profundo",
    description: "Dashboard con métricas de ventas, tráfico, conversiones, SEO y comportamiento de compradores.",
  },
];

const howItWorks = [
  { step: "01", title: "Registrate Gratis", desc: "Creá tu cuenta como comprador o vendedor en menos de 60 segundos.", icon: Users },
  { step: "02", title: "Publicá o Explorá", desc: "Subí tus productos con IA Autopilot o explorá miles de ofertas mayoristas.", icon: Globe },
  { step: "03", title: "Negociá con IA", desc: "Nuestro agente negocia condiciones y cierra acuerdos automáticamente.", icon: Bot },
  { step: "04", title: "Vendé y Cobrá", desc: "Recibí pagos seguros y gestioná tus envíos desde el panel.", icon: DollarSign },
];

const comparison = [
  { feature: "Comisión por venta", us: "4.5%", others: "12-18%" },
  { feature: "IA Generativa incluida", us: "✓ Sí", others: "✗ No" },
  { feature: "SEO Autopilot", us: "✓ Automático", others: "✗ Manual" },
  { feature: "WhatsApp Commerce", us: "✓ Integrado", others: "✗ No" },
  { feature: "Agente Negociador", us: "✓ 24/7", others: "✗ No" },
  { feature: "Tiempo de setup", us: "60 seg", others: "2-7 días" },
];

export default function HomePage() {
  const { showToast } = useApp();
  const [animatedStats, setAnimatedStats] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedStats(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const featuredProducts = products.filter((p) => p.hot || p.new).slice(0, 4);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      {/* ===== HERO ===== */}
      <section className="relative pt-32 pb-24 overflow-hidden bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F7F7F8] border border-[#E5E7EB] text-sm text-[#6B7280] font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Plataforma B2B con Inteligencia Artificial
            </span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#111] leading-[1.1] mb-6 tracking-tight">
            La plataforma para hacer<br />
            <span className="text-emerald-600">negocios mayoristas</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            className="text-lg text-[#6B7280] max-w-2xl mx-auto mb-10 leading-relaxed">
            Comprá y vendé al por mayor con herramientas inteligentes: SEO automático, negociación con IA,
            pricing dinámico y WhatsApp Commerce integrado.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/catalogo">
              <button className="btn-primary px-8 py-3.5 text-base flex items-center gap-2">
                Explorar Catálogo <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/login">
              <button className="btn-secondary px-8 py-3.5 text-base flex items-center gap-2">
                Empezar a Vender
              </button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={animatedStats ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.5, duration: 0.6 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={animatedStats ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-[#111]">{stat.value}</div>
                <div className="text-sm text-[#6B7280] mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-24 bg-[#F7F7F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">
              Todo lo que necesitás para vender más
            </h2>
            <p className="text-[#6B7280] mt-4 max-w-xl mx-auto">6 herramientas inteligentes para dominar el comercio mayorista.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.08 }}
                className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:border-[#D1D5DB] hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F7F7F8] flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-[#374151]" />
                </div>
                <h3 className="text-base font-semibold text-[#111] mb-2">{feature.title}</h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COMPARISON TABLE ===== */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">
              ¿Por Qué Marketplace 360°?
            </h2>
            <p className="text-[#6B7280] mt-4">Mirá cómo nos comparamos con la competencia.</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div className="grid grid-cols-3 gap-0 text-center border-b border-[#E5E7EB] bg-[#F7F7F8]">
              <div className="p-4 text-sm font-semibold text-[#6B7280] text-left pl-6">Característica</div>
              <div className="p-4 text-sm font-semibold text-[#111]">Marketplace 360°</div>
              <div className="p-4 text-sm font-semibold text-[#9CA3AF]">Otros</div>
            </div>
            {comparison.map((row, i) => (
              <div key={row.feature}
                className={`grid grid-cols-3 gap-0 text-center ${i < comparison.length - 1 ? "border-b border-[#F1F1F3]" : ""} hover:bg-[#F7F7F8] transition-colors`}
              >
                <div className="p-4 text-sm text-[#374151] text-left pl-6">{row.feature}</div>
                <div className="p-4 text-sm font-semibold text-emerald-600">{row.us}</div>
                <div className="p-4 text-sm text-[#9CA3AF]">{row.others}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-24 bg-[#F7F7F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">
              Categorías Populares
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/catalogo?category=${cat.slug}`}>
                  <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 text-center cursor-pointer hover:border-[#D1D5DB] hover:shadow-sm transition-all">
                    <span className="text-2xl block mb-3">{cat.icon}</span>
                    <span className="text-sm font-medium text-[#111]">{cat.name}</span>
                    <span className="text-xs text-[#9CA3AF] block mt-1">{cat.count.toLocaleString()} productos</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}
            className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">
                Productos Destacados
              </h2>
              <p className="text-[#6B7280] mt-2">Los más vendidos y mejor valorados esta semana</p>
            </div>
            <Link href="/catalogo">
              <button className="hidden sm:flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111] font-medium transition-colors">
                Ver todos <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>

          <div className="sm:hidden text-center mt-8">
            <Link href="/catalogo">
              <button className="btn-secondary px-6 py-3 text-sm">Ver todo el catálogo →</button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-24 bg-[#F7F7F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">
              Cómo Funciona
            </h2>
            <p className="text-[#6B7280] mt-4 max-w-xl mx-auto">De cero a ventas en 4 pasos simples.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, i) => (
              <motion.div key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center relative"
              >
                <div className="w-14 h-14 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center mx-auto mb-4 relative">
                  <step.icon className="w-6 h-6 text-[#374151]" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-md bg-[#111] text-white text-[10px] font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#111] mb-2">{step.title}</h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111]">Lo Que Dicen Nuestros Usuarios</h2>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { name: "María García", role: "Vendedora de Electrónica", quote: "El SEO Autopilot triplicó mis visualizaciones en 2 semanas. Increíble.", stars: 5 },
              { name: "Carlos López", role: "Comprador Mayorista", quote: "Los precios son imbatibles y el agente IA me negocia condiciones geniales automáticamente.", stars: 5 },
              { name: "Ana Martínez", role: "Dueña de Tienda", quote: "Pasé de vender $2K a $15K mensuales usando el WhatsApp Commerce integrado.", stars: 5 },
            ].map((t, i) => (
              <motion.div key={t.name}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white border border-[#E5E7EB] rounded-xl p-6"
              >
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(t.stars)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[#374151] leading-relaxed mb-4">"{t.quote}"</p>
                <div>
                  <span className="text-sm font-semibold text-[#111]">{t.name}</span>
                  <span className="text-xs text-[#9CA3AF] block">{t.role}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="py-24 bg-[#111]">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-6">
              ¿Listo para hacer crecer tu negocio mayorista?
            </h2>
            <p className="text-lg text-gray-400 mb-10">Unite a los 342+ vendedores que ya están usando IA para vender más.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/login">
                <button className="px-8 py-3.5 text-base bg-white text-[#111] font-medium rounded-lg flex items-center gap-2 hover:bg-gray-100 transition-colors">
                  Empezar Gratis <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <button
                onClick={() => showToast("info", "Demo interactiva", "¡Ya estás viéndola! Explorá todas las secciones 🚀")}
                className="px-8 py-3.5 text-base text-gray-400 border border-gray-700 rounded-lg flex items-center gap-2 hover:text-white hover:border-gray-500 transition-colors">
                <Play className="w-4 h-4" /> Ver Demo
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-6">
              Sin tarjeta de crédito · Setup en 60 segundos · Comisiones desde 4.5%
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
