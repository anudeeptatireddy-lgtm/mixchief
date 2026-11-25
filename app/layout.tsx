import type { Metadata } from "next";
import { Poppins, Barlow_Condensed, DM_Sans } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import MotionRoot from "@/components/MotionRoot";
import SprinkleLayer from "@/components/SprinkleLayer";
import Loader from "@/components/Loader";
import { getProducts } from "@/lib/products";
import "lenis/dist/lenis.css";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["900"], style: ["italic"], variable: "--font-display" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["800", "900"], style: ["normal", "italic"], variable: "--font-head" });
const dm = DM_Sans({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "MixChief | Savory protein powder. Caught adding protein again.",
  description: "Sprinkle-on savory protein powder made with pea protein isolate. 8g protein per 10g serving. No shakes, no new habits.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();
  return (
    <html lang="en" className={`${poppins.variable} ${barlow.variable} ${dm.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('mc-intro')==='1')document.documentElement.classList.add('mc-seen')}catch(e){}" }} />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <SprinkleLayer />
          <MotionRoot />
          <Loader products={products} />
        </CartProvider>
      </body>
    </html>
  );
}
