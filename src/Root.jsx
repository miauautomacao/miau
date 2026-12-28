import { lazy, Suspense, useEffect, useState } from "react";
import App from "./App.jsx";

const ForjaApp = lazy(() => import("./forja/ForjaApp.jsx").then((mod) => ({ default: mod.ForjaApp })));
const MobileApp = lazy(() => import("./mobile/MobileApp.jsx").then((mod) => ({ default: mod.MobileApp })));
const AdminApp = lazy(() => import("./admin/AdminApp.jsx").then((mod) => ({ default: mod.AdminApp })));

export function Root() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  if (path === "/forja" || path.startsWith("/forja/")) {
    return (
      <Suspense fallback={<p className="p-8 font-sans text-ink">Abrindo a Forja…</p>}>
        <ForjaApp path={path} />
      </Suspense>
    );
  }
  if (path === "/app" || path.startsWith("/app/")) {
    return (
      <Suspense fallback={<p className="p-8 font-sans text-ink">Abrindo o app…</p>}>
        <MobileApp />
      </Suspense>
    );
  }
  if (path === "/admin" || path.startsWith("/admin/")) {
    return (
      <Suspense fallback={<p className="p-8 font-sans text-ink">Abrindo o admin…</p>}>
        <AdminApp path={path} />
      </Suspense>
    );
  }
  return <App />;
}
