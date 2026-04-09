"use client";

import Link from "next/link";
import { ArrowRight, Globe, MessageSquare, Briefcase, Star, Mail, MapPin, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function Footer() {
  const { showToast } = useApp();

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("success", "¡Suscripción exitosa!", "Te enviaremos las mejores ofertas mayoristas cada semana 🎉");
  };

  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F7F7F8]">
      {/* Newsletter */}
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h3 className="text-xl font-semibold text-[#111] mb-2">
          Suscribite al newsletter mayorista
        </h3>
        <p className="text-[#6B7280] text-sm mb-6 max-w-md mx-auto">
          Ofertas flash, nuevos proveedores y tips para vender más — directo a tu inbox.
        </p>
        <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
          <input
            type="email"
            placeholder="tu@email.com"
            required
            className="flex-1 bg-white border border-[#E5E7EB] rounded-lg py-3 px-4 text-[#111] text-sm placeholder:text-[#9CA3AF] outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/5 transition-all"
          />
          <button type="submit" className="btn-primary px-6 py-3 flex items-center justify-center gap-2 text-sm">
            Suscribirme <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E5E7EB]">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-[#111] flex items-center justify-center text-white text-xs font-bold">M</div>
              <span className="text-sm font-semibold text-[#111]">Marketplace 360°</span>
            </Link>
            <p className="text-xs text-[#9CA3AF] leading-relaxed mb-4">Comercio mayorista potenciado por IA.</p>
            <div className="flex gap-1.5">
              {[
                { icon: MessageSquare, label: "Twitter" },
                { icon: Briefcase, label: "LinkedIn" },
                { icon: Star, label: "Instagram" },
                { icon: Globe, label: "GitHub" },
              ].map(({ icon: Icon, label }) => (
                <button key={label}
                  onClick={() => showToast("info", label, `Próximamente: seguinos en ${label}`)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-[#111] hover:bg-white transition-colors">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-semibold text-[#111] uppercase tracking-wider mb-4">Plataforma</h4>
            <div className="space-y-2.5">
              {[
                { label: "Catálogo Mayorista", href: "/catalogo" },
                { label: "Panel Vendedor", href: "/seller/dashboard" },
                { label: "Precios y Comisiones", href: "#", toast: true },
                { label: "API para Desarrolladores", href: "#", toast: true },
              ].map((link) => (
                <div key={link.label}>
                  {link.toast ? (
                    <button onClick={() => showToast("info", link.label, "Sección próximamente disponible")}
                      className="text-sm text-[#6B7280] hover:text-[#111] transition-colors block">
                      {link.label}
                    </button>
                  ) : (
                    <Link href={link.href} className="text-sm text-[#6B7280] hover:text-[#111] transition-colors block">{link.label}</Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold text-[#111] uppercase tracking-wider mb-4">Empresa</h4>
            <div className="space-y-2.5">
              {["Sobre Nosotros", "Blog", "Prensa", "Carreras"].map((link) => (
                <button key={link} onClick={() => showToast("info", link, "Sección próximamente disponible")}
                  className="text-sm text-[#6B7280] hover:text-[#111] transition-colors block">
                  {link}
                </button>
              ))}
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-semibold text-[#111] uppercase tracking-wider mb-4">Soporte</h4>
            <div className="space-y-2.5">
              {[
                { label: "Centro de Ayuda", toast: true },
                { label: "Contacto", toast: true },
                { label: "WhatsApp", href: "wa" },
              ].map((link) => (
                <button key={link.label}
                  onClick={() => {
                    if (link.href === "wa") {
                      window.open("https://wa.me/?text=" + encodeURIComponent("Hola, necesito ayuda con Marketplace 360°"), "_blank");
                      showToast("success", "Abriendo WhatsApp...");
                    } else {
                      showToast("info", link.label, "Sección próximamente disponible");
                    }
                  }}
                  className="text-sm text-[#6B7280] hover:text-[#111] transition-colors block">
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold text-[#111] uppercase tracking-wider mb-4">Legal</h4>
            <div className="space-y-2.5">
              {["Términos y Condiciones", "Política de Privacidad", "Política de Cookies"].map((link) => (
                <button key={link} onClick={() => showToast("info", link, "Documento legal próximamente disponible")}
                  className="text-sm text-[#6B7280] hover:text-[#111] transition-colors block">
                  {link}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Contact bar */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-12 pt-8 border-t border-[#E5E7EB]">
          <button onClick={() => showToast("info", "Email copiado", "soporte@marketplace360.com")} className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111] transition-colors">
            <Mail className="w-4 h-4" /> soporte@marketplace360.com
          </button>
          <button onClick={() => showToast("info", "Teléfono", "+54 11 5555-0360")} className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111] transition-colors">
            <Phone className="w-4 h-4" /> +54 11 5555-0360
          </button>
          <span className="flex items-center gap-2 text-sm text-[#6B7280]">
            <MapPin className="w-4 h-4" /> Buenos Aires, Argentina
          </span>
        </div>

        {/* Bottom */}
        <div className="text-center mt-8">
          <p className="text-xs text-[#9CA3AF]">
            © {new Date().getFullYear()} Marketplace 360°. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
