import type { Metadata, Viewport } from "next";
import { ServiceWorkerManager } from "@/components/ServiceWorkerManager";
import "./globals.css";

export const metadata: Metadata = {
  title: "Martins Veículos Contratos",
  description: "Gestão de contratos, parcelas e clientes da Martins Veículos",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Martins Veículos"
  }
};

export const viewport: Viewport = {
  themeColor: "#881337",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ServiceWorkerManager />
        {children}
      </body>
    </html>
  );
}
