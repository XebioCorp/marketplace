"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useApp } from "@/context/AppContext";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingCart,
  ArrowRight,
  Shield,
  Truck,
  MessageCircle,
  Tag,
  CreditCard,
  ChevronRight,
  Package,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { state, removeFromCart, updateCartQuantity, clearCart, cartTotal, openWhatsApp, showToast } = useApp();
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [formData, setFormData] = useState({
    name: "", surname: "", email: "", phone: "", address: "", city: "", zip: "",
    cardNumber: "", expiry: "", cvc: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, boolean>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStripeLoading, setIsStripeLoading] = useState(false);

  const discount = promoApplied ? cartTotal * 0.1 : 0;
  const shipping = cartTotal > 500 ? 0 : cartTotal > 0 ? 25 : 0;
  const total = cartTotal - discount + shipping;

  const handleApplyPromo = () => {
    if (promoCode.toLowerCase() === "demo10" || promoCode.toLowerCase() === "360") {
      setPromoApplied(true);
      showToast("success", "¡Código aplicado!", "10% de descuento activado 🎉");
    } else if (promoCode.trim()) {
      showToast("error", "Código inválido", "Probá con DEMO10 o 360");
    }
  };

  const validateCheckout = () => {
    const required = ["name", "surname", "email", "phone", "address", "city", "zip", "cardNumber", "expiry", "cvc"];
    const errors: Record<string, boolean> = {};
    let valid = true;
    required.forEach((field) => {
      if (!formData[field as keyof typeof formData].trim()) {
        errors[field] = true;
        valid = false;
      }
    });
    setFormErrors(errors);
    if (!valid) showToast("warning", "Completá todos los campos");
    return valid;
  };

  const handleConfirmPayment = async () => {
    if (!validateCheckout()) return;
    setIsProcessing(true);
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 2500));
    setIsProcessing(false);
    clearCart();
    setStep("success");
    showToast("success", "¡Pago procesado exitosamente!", "Tu pedido fue confirmado");
  };

  const handleStripeCheckout = async () => {
    if (state.cart.length === 0) return;
    setIsStripeLoading(true);
    try {
      const items = state.cart.map((item) => ({
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        description: item.product.category,
        image: item.product.images[0]?.startsWith('http') ? item.product.images[0] : undefined,
      }));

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

  const handleWhatsAppCheckout = () => {
    const items = state.cart.map((item) => `• ${item.product.name} × ${item.quantity}`).join("\n");
    const msg = `¡Hola! Quiero realizar este pedido:\n\n${items}\n\n💵 Total: $${total.toFixed(2)}\n\n¿Cómo procedo con el pago?`;
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
    showToast("success", "Abriendo WhatsApp...", "Se generó tu resumen de pedido");
  };

  // Success state
  if (step === "success") {
    const orderId = `M360-${Math.floor(Math.random() * 9000 + 1000)}`;
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md px-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", damping: 12 }}
              className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-3xl font-bold text-[#111] mb-3">
              ¡Pedido Confirmado!
            </motion.h1>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <p className="text-[#6B7280] mb-2">Tu pedido <span className="text-[#111] font-mono font-bold">#{orderId}</span> fue procesado exitosamente.</p>
              <p className="text-sm text-[#9CA3AF] mb-8">Recibirás un email de confirmación y el vendedor se pondrá en contacto contigo.</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass rounded-xl p-5 mb-8 text-left">
              <div className="flex justify-between text-sm mb-3 pb-3 border-b border-[#E5E7EB]">
                <span className="text-[#6B7280]">Número de pedido</span>
                <span className="text-[#111] font-mono font-bold">#{orderId}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[#6B7280]">Total pagado</span>
                <span className="text-[#111] font-bold text-lg">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[#6B7280]">Método</span>
                <span className="text-[#111] flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> •••• {formData.cardNumber.slice(-4) || "4242"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B7280]">Entrega estimada</span>
                <span className="text-[#111] flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> 3-5 días hábiles</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="flex gap-3">
              <Link href="/catalogo" className="flex-1">
                <button className="w-full btn-secondary py-3.5 text-sm flex items-center justify-center gap-2">
                  <ShoppingCart className="w-4 h-4" /> Seguir Comprando
                </button>
              </Link>
              <Link href="/" className="flex-1">
                <button className="w-full btn-primary py-3.5 text-sm flex items-center justify-center gap-2">
                  Ir al Inicio <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-[#6B7280] mb-8">
            <Link href="/" className="hover:text-[#111] transition-colors">Inicio</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#9CA3AF]">{step === "cart" ? "Carrito" : "Checkout"}</span>
          </nav>

          {/* Steps */}
          <div className="flex items-center justify-center gap-2 mb-10">
            {["Carrito", "Checkout", "Confirmación"].map((s, i) => {
              const stepIdx = step === "cart" ? 0 : 1;
              return (
                <div key={s} className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: i === stepIdx ? 1.1 : 1 }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      i === stepIdx ? "bg-[#111] text-white"
                      : i < stepIdx ? "bg-emerald-100 text-emerald-600"
                      : "bg-[#F7F7F8] text-[#9CA3AF]"
                    }`}
                  >
                    {i < stepIdx ? "✓" : i + 1}
                  </motion.div>
                  <span className={`text-sm hidden sm:inline ${i === stepIdx ? "text-[#111] font-medium" : "text-[#9CA3AF]"}`}>{s}</span>
                  {i < 2 && <div className={`w-12 h-px hidden sm:block ${i < stepIdx ? "bg-emerald-400" : "bg-[#E5E7EB]"}`} />}
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart or Checkout */}
            <div className="lg:col-span-2">
              {step === "cart" ? (
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {state.cart.map((item, index) => (
                      <motion.div
                        key={item.product.id}
                        layout
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0 }}
                        transition={{ type: "spring", damping: 25 }}
                        className="glass rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex gap-4">
                          <Link href={`/product/${item.product.slug}`} className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 hover:ring-2 hover:ring-[#111]/10 transition-all">
                            <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="112px" />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between gap-2">
                              <div>
                                <span className="text-xs text-[#111]">{item.product.category}</span>
                                <Link href={`/product/${item.product.slug}`}>
                                  <h3 className="text-sm font-semibold text-[#111] mt-0.5 line-clamp-2 hover:text-[#374151] transition-colors">{item.product.name}</h3>
                                </Link>
                                <p className="text-xs text-[#6B7280] mt-1">por {item.product.seller.name} {item.product.seller.verified ? "✓" : ""}</p>
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-[#9CA3AF] hover:text-red-400 transition-colors p-1.5 shrink-0 rounded-lg hover:bg-red-500/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                            <div className="flex items-end justify-between mt-3">
                              <div className="flex items-center rounded-lg border border-[#E5E7EB] overflow-hidden">
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.quantity - item.product.minOrder)}
                                  className="px-3 py-1.5 text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-3 py-1.5 text-sm font-semibold text-[#111] min-w-[45px] text-center">{item.quantity}</span>
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.quantity + item.product.minOrder)}
                                  className="px-3 py-1.5 text-[#6B7280] hover:text-[#111] hover:bg-[#F7F7F8] transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="text-right">
                                <motion.div key={item.quantity} initial={{ scale: 1.1 }} animate={{ scale: 1 }} className="text-lg font-bold text-[#111]">
                                  ${(item.product.price * item.quantity).toFixed(2)}
                                </motion.div>
                                <div className="text-xs text-[#9CA3AF]">${item.product.price.toFixed(2)} × {item.quantity}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {state.cart.length === 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20 glass rounded-2xl">
                      <ShoppingCart className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-[#111] mb-2">Tu carrito está vacío</h3>
                      <p className="text-[#6B7280] text-sm mb-6">Explorá nuestro catálogo mayorista y encontrá los mejores precios</p>
                      <Link href="/catalogo">
                        <button className="btn-primary px-8 py-3 inline-flex items-center gap-2">
                          Explorar Catálogo <ArrowRight className="w-4 h-4" />
                        </button>
                      </Link>
                    </motion.div>
                  )}

                  {state.cart.length > 0 && (
                    <div className="flex justify-between items-center pt-2">
                      <Link href="/catalogo" className="text-sm text-[#111] hover:text-[#374151] flex items-center gap-1">
                        <ArrowLeft className="w-4 h-4" /> Seguir comprando
                      </Link>
                      <button onClick={() => { clearCart(); showToast("info", "Carrito vaciado"); }} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" /> Vaciar carrito
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Checkout Form */
                <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6">
                  <button onClick={() => setStep("cart")} className="text-sm text-[#6B7280] hover:text-[#111] flex items-center gap-1 mb-6">
                    <ArrowLeft className="w-4 h-4" /> Volver al carrito
                  </button>

                  <h2 className="text-xl font-bold text-[#111] mb-6">Datos de Envío</h2>
                  <div className="grid sm:grid-cols-2 gap-4 mb-8">
                    {[
                      { key: "name", label: "Nombre", placeholder: "Tu nombre", full: false },
                      { key: "surname", label: "Apellido", placeholder: "Tu apellido", full: false },
                      { key: "email", label: "Email", placeholder: "email@ejemplo.com", full: true },
                      { key: "phone", label: "Teléfono", placeholder: "+54 9 11 1234-5678", full: true },
                      { key: "address", label: "Dirección", placeholder: "Calle y número", full: true },
                      { key: "city", label: "Ciudad", placeholder: "Buenos Aires", full: false },
                      { key: "zip", label: "Código Postal", placeholder: "1000", full: false },
                    ].map((field) => (
                      <div key={field.key} className={field.full ? "sm:col-span-2" : ""}>
                        <label className="text-xs text-[#6B7280] mb-1.5 block">{field.label} *</label>
                        <input
                          type="text"
                          placeholder={field.placeholder}
                          value={formData[field.key as keyof typeof formData]}
                          onChange={(e) => {
                            setFormData((f) => ({ ...f, [field.key]: e.target.value }));
                            setFormErrors((err) => ({ ...err, [field.key]: false }));
                          }}
                          className={`w-full bg-white border rounded-xl py-3 px-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] transition-colors ${
                            formErrors[field.key] ? "border-red-500/50 ring-1 ring-red-500/20" : "border-[#E5E7EB]"
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <h2 className="text-xl font-bold text-[#111] mb-6">Método de Pago</h2>
                  <div className="glass rounded-xl p-4 mb-4 border border-[#E5E7EB]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#111] flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-[#111]">Stripe Secure Checkout</span>
                        <span className="text-xs text-[#6B7280] block">Visa, Mastercard, AMEX</span>
                      </div>
                      <Shield className="w-5 h-5 text-emerald-400 ml-auto" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-xs text-[#6B7280] mb-1.5 block">Número de tarjeta *</label>
                      <input type="text" placeholder="4242 4242 4242 4242" maxLength={19}
                        value={formData.cardNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
                          setFormData((f) => ({ ...f, cardNumber: val }));
                          setFormErrors((err) => ({ ...err, cardNumber: false }));
                        }}
                        className={`w-full bg-white border rounded-xl py-3 px-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] transition-colors font-mono ${
                          formErrors.cardNumber ? "border-red-500/50" : "border-[#E5E7EB]"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6B7280] mb-1.5 block">Vencimiento *</label>
                      <input type="text" placeholder="MM/AA" maxLength={5}
                        value={formData.expiry}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, "");
                          if (val.length > 2) val = val.slice(0, 2) + "/" + val.slice(2, 4);
                          setFormData((f) => ({ ...f, expiry: val }));
                          setFormErrors((err) => ({ ...err, expiry: false }));
                        }}
                        className={`w-full bg-white border rounded-xl py-3 px-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] transition-colors font-mono ${
                          formErrors.expiry ? "border-red-500/50" : "border-[#E5E7EB]"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#6B7280] mb-1.5 block">CVC *</label>
                      <input type="text" placeholder="123" maxLength={4}
                        value={formData.cvc}
                        onChange={(e) => {
                          setFormData((f) => ({ ...f, cvc: e.target.value.replace(/\D/g, "") }));
                          setFormErrors((err) => ({ ...err, cvc: false }));
                        }}
                        className={`w-full bg-white border rounded-xl py-3 px-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] transition-colors font-mono ${
                          formErrors.cvc ? "border-red-500/50" : "border-[#E5E7EB]"
                        }`}
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-[#9CA3AF] mt-3 flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Tus datos están protegidos con encriptación de grado bancario
                  </p>
                </motion.div>
              )}
            </div>

            {/* Order Summary - sticky */}
            {state.cart.length > 0 && (
              <div className="lg:col-span-1">
                <div className="glass rounded-2xl p-6 sticky top-24">
                  <h3 className="text-lg font-semibold text-[#111] mb-5">Resumen del Pedido</h3>
                  <div className="space-y-3 mb-5 pb-5 border-b border-[#E5E7EB]">
                    {state.cart.map((item) => (
                      <div key={item.product.id} className="flex justify-between text-sm">
                        <span className="text-[#6B7280] truncate max-w-[180px]">{item.product.name} × {item.quantity}</span>
                        <span className="text-[#111] font-medium shrink-0 ml-2">${(item.product.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Promo */}
                  <div className="flex gap-2 mb-5">
                    <div className="flex-1 flex items-center gap-2 rounded-lg px-3 py-2 bg-white border border-[#E5E7EB]">
                      <Tag className="w-4 h-4 text-[#9CA3AF]" />
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="DEMO10"
                        disabled={promoApplied}
                        onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                        className="w-full bg-transparent text-sm text-[#111] outline-none placeholder:text-[#9CA3AF] disabled:opacity-50"
                      />
                    </div>
                    <button
                      onClick={handleApplyPromo}
                      disabled={promoApplied}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        promoApplied
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "text-[#111] border-[#E5E7EB]"
                      }`}
                    >
                      {promoApplied ? "✓ Aplicado" : "Aplicar"}
                    </button>
                  </div>

                  {/* Totals */}
                  <div className="space-y-2 mb-5 pb-5 border-b border-[#E5E7EB]">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#6B7280]">Subtotal ({state.cart.length} productos)</span>
                      <span className="text-[#111]">${cartTotal.toFixed(2)}</span>
                    </div>
                    {promoApplied && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex justify-between text-sm">
                        <span className="text-emerald-400 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Descuento 10%</span>
                        <span className="text-emerald-400 font-medium">-${discount.toFixed(2)}</span>
                      </motion.div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-[#6B7280]">Envío</span>
                      <span className={shipping === 0 ? "text-emerald-400 font-medium" : "text-[#111]"}>
                        {shipping === 0 ? "GRATIS 🎉" : `$${shipping.toFixed(2)}`}
                      </span>
                    </div>
                    {shipping > 0 && (
                      <p className="text-[10px] text-[#9CA3AF]">Envío gratis en pedidos mayores a $500</p>
                    )}
                  </div>

                  <div className="flex justify-between mb-6">
                    <span className="text-base font-semibold text-[#111]">Total</span>
                    <motion.span key={total} initial={{ scale: 1.1 }} animate={{ scale: 1 }} className="text-2xl font-bold text-[#111]">
                      ${total.toFixed(2)}
                    </motion.span>
                  </div>

                  {/* Stripe Checkout — Primary */}
                  <motion.button
                    whileHover={{ scale: isStripeLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isStripeLoading ? 1 : 0.98 }}
                    onClick={handleStripeCheckout}
                    disabled={state.cart.length === 0 || isStripeLoading}
                    className="w-full py-4 flex items-center justify-center gap-2 text-white bg-[#635BFF] hover:bg-[#5851DB] rounded-lg font-medium transition-colors disabled:opacity-60"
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
                        Pagar con Stripe — ${total.toFixed(2)}
                      </>
                    )}
                  </motion.button>

                  {/* Manual checkout fallback */}
                  {step === "cart" ? (
                    <button
                      onClick={() => setStep("checkout")}
                      disabled={state.cart.length === 0}
                      className="w-full mt-2 py-3 flex items-center justify-center gap-2 text-sm text-[#6B7280] border border-[#E5E7EB] rounded-lg hover:bg-[#F7F7F8] transition-colors disabled:opacity-50"
                    >
                      Checkout manual <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleConfirmPayment}
                      disabled={isProcessing}
                      className="w-full mt-2 py-3 flex items-center justify-center gap-2 text-sm text-[#6B7280] border border-[#E5E7EB] rounded-lg hover:bg-[#F7F7F8] transition-colors disabled:opacity-60"
                    >
                      {isProcessing ? "Procesando..." : <><Shield className="w-4 h-4" /> Confirmar Pago Manual</>}
                    </button>
                  )}

                  {/* WhatsApp */}
                  <button
                    onClick={handleWhatsAppCheckout}
                    className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium hover:bg-emerald-100 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" /> Pagar por WhatsApp
                  </button>

                  <div className="flex items-center justify-center gap-4 mt-5 pt-4 border-t border-[#E5E7EB]">
                    <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]"><Shield className="w-3 h-3" /> SSL 256-bit</div>
                    <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]"><Truck className="w-3 h-3" /> Envío 2-5d</div>
                    <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]"><Package className="w-3 h-3" /> Garantía 30d</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
