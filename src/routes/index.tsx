import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hero3D } from "@/components/site/Hero3D";

const SignatureCollection = lazy(() =>
  import("@/components/site/SignatureCollection").then((m) => ({ default: m.SignatureCollection })),
);
const BestSellers = lazy(() =>
  import("@/components/site/BestSellers").then((m) => ({ default: m.BestSellers })),
);
const FragranceStory = lazy(() =>
  import("@/components/site/FragranceStory").then((m) => ({ default: m.FragranceStory })),
);
const FragranceNotes = lazy(() =>
  import("@/components/site/FragranceNotes").then((m) => ({ default: m.FragranceNotes })),
);
const VarotyPolicy = lazy(() =>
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
      <Suspense fallback={<div className="min-h-[320px]" />}>
        <SignatureCollection />
        <BestSellers />
        <FragranceStory />
        <FragranceNotes />
        <VarotyPolicy />
      </Suspense>
    </>
  );
}
