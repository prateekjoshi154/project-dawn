"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { trackMetaPageView } from "../lib/meta-pixel";

function RouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    trackMetaPageView(window.location.href);
    window.dispatchEvent(new Event("dawn:meta-pageview"));
  }, [pathname, searchParams]);

  return null;
}

export default function MetaPixel() {
  return (
    <Suspense fallback={null}>
      <RouteTracker />
    </Suspense>
  );
}
