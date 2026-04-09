"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { XCircle, ArrowLeft, ShoppingCart } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-10 h-10 text-red-500" />
        </div>

        <h1 className="text-2xl font-bold text-[#111] mb-3">Pago cancelado</h1>
        <p className="text-[#6B7280] mb-8">
          Tu pedido no fue procesado. No se realizó ningún cargo a tu tarjeta. Podés intentar de nuevo cuando quieras.
        </p>

        <div className="flex gap-3">
          <Link href="/" className="flex-1">
            <button className="w-full btn-secondary py-3 text-sm flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Volver al Inicio
            </button>
          </Link>
          <Link href="/cart" className="flex-1">
            <button className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2">
              <ShoppingCart className="w-4 h-4" /> Volver al Carrito
            </button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
