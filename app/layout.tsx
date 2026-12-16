import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"BusinessMetrics", description:"Unternehmenscockpit, Kalkulation und Szenarioplanung für KMU." };
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="de"><body>{children}</body></html>;
}
