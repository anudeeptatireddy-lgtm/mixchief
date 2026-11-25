import type { Metadata } from "next";
import { Anton, DM_Sans } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import MotionRoot from "@/components/MotionRoot";
import "lenis/dist/lenis.css";
import "./globals.css";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
const dm = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "MixChief | Savory protein powder. Caught adding protein again.",
  description: "Sprinkle-on savory protein powder made with pea protein isolate. 8g protein per 10g serving. No shakes, no new habits.",
};

const gateScript = `window.__mcReady=true`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${dm.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: gateScript }} /></head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <MotionRoot />
        </CartProvider>
      </body>
    </html>
  );
}
