import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import MobileBar from "./MobileBar";

export default function SiteShell({ children, user = false }: { children: ReactNode; user?: boolean }) {
  return (
    <>
      <Header user={user} />
      <main>{children}</main>
      <Footer />
      <MobileBar />
    </>
  );
}
