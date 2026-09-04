"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { initializeMetaPixel, trackMetaPageView } from "../lib/meta-pixel";

const bootstrap = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`;

function RouteTracker({ ready }: { ready: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!ready) return;
    trackMetaPageView(window.location.href);
    window.dispatchEvent(new Event("dawn:meta-pageview"));
  }, [pathname, ready, searchParams]);

  return null;
}

export default function MetaPixel() {
  const [ready, setReady] = useState(false);

  function startTracking() {
    initializeMetaPixel();
    setReady(true);
  }

  return (
    <>
      <Script id="dawn-meta-pixel" strategy="afterInteractive" onReady={startTracking}>
        {bootstrap}
      </Script>
      <Suspense fallback={null}>
        <RouteTracker ready={ready} />
      </Suspense>
    </>
  );
}
