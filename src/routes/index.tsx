import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hero3D } from "@/components/site/Hero3D";
import { SafeBoundary } from "@/components/site/SafeBoundary";
import { lazyWithRetry } from "@/lib/lazy-with-retry";

const SignatureCollection = lazyWithRetry(() =>
  import("@/components/site/SignatureCollection").then((m) => ({ default: m.SignatureCollection })),
);
const BestSellers = lazyWithRetry(() =>
  import("@/components/site/BestSellers").then((m) => ({ default: m.BestSellers })),
);
const FragranceStory = lazyWithRetry(() =>
  import("@/components/site/FragranceStory").then((m) => ({ default: m.FragranceStory })),
);
const FragranceNotes = lazyWithRetry(() =>
  import("@/components/site/FragranceNotes").then((m) => ({ default: m.FragranceNotes })),
);
const VarotyPolicy = lazyWithRetry(() =>
  import("@/components/site/VarotyPolicy").then((m) => ({ default: m.VarotyPolicy })),
);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VAROTY — A Scent That Becomes an Identity" },
      {
        name: "description",
        content:
          "An immersive luxury fragrance house. Rare oud, amber and iris compositions, aged and bottled in limited batches.",
      },
      { property: "og:title", content: "VAROTY — A Scent That Becomes an Identity" },
      {
        property: "og:description",
        content: "Rare oud, amber and iris compositions, aged and bottled in limited batches.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <h1 className="sr-only">VAROTY — luxury fragrance house</h1>
      <Hero3D />
      <SafeBoundary>
        <Suspense fallback={<div className="min-h-[320px]" />}>
          <SignatureCollection />
        </Suspense>
      </SafeBoundary>
      <SafeBoundary>
        <Suspense fallback={<div className="min-h-[240px]" />}>
          <BestSellers />
        </Suspense>
      </SafeBoundary>
      <SafeBoundary>
        <Suspense fallback={<div className="min-h-[280px]" />}>
          <FragranceStory />
        </Suspense>
      </SafeBoundary>
      <SafeBoundary>
        <Suspense fallback={<div className="min-h-[320px]" />}>
          <FragranceNotes />
        </Suspense>
      </SafeBoundary>
      <SafeBoundary>
        <Suspense fallback={<div className="min-h-[240px]" />}>
          <VarotyPolicy />
        </Suspense>
      </SafeBoundary>
    </>
  );
}
