import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Suivi Tickets", description: "Tableau de bord suivi de tickets" };
export default function RootLayout({ children }: { children: React.ReactNode }) { return (<html lang="fr"><body>{children}</body></html>); }