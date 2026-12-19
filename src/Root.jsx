import { lazy, Suspense, useEffect, useState } from "react";
import App from "./App.jsx";

const ForjaApp = lazy(() => import("./forja/ForjaApp.jsx").then((mod) => ({ default: mod.ForjaApp })));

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
  return <App />;
}
