"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Package, ShoppingCart } from "lucide-react";

export default function CheckoutSuccessPage() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </motion.div>

          <h1 className="text-2xl font-bold text-[#111] mb-3">¡Pago exitoso!</h1>
          <p className="text-[#6B7280] mb-8">
            Tu pedido ha sido procesado correctamente. Recibirás un email de confirmación con los detalles de tu compra.
          </p>

          <div className="bg-[#F7F7F8] border border-[#E5E7EB] rounded-xl p-5 mb-8">
            <div className="flex items-center gap-3 text-left">
              <Package className="w-8 h-8 text-[#6B7280]" />
              <div>
                <span className="text-sm font-semibold text-[#111] block">Envío en proceso</span>
                <span className="text-xs text-[#6B7280]">Tiempo estimado: 2-5 días hábiles</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Link href="/catalogo" className="flex-1">
              <button className="w-full btn-secondary py-3 text-sm flex items-center justify-center gap-2">
                <ShoppingCart className="w-4 h-4" /> Seguir comprando
              </button>
            </Link>
            <Link href="/seller/dashboard" className="flex-1">
              <button className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2">
                Mis Pedidos <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
