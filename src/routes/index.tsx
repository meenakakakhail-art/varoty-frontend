import { createFileRoute } from "@tanstack/react-router";
import { Hero3D } from "@/components/site/Hero3D";
import { SignatureCollection } from "@/components/site/SignatureCollection";
import { BestSellers } from "@/components/site/BestSellers";
import { FragranceStory } from "@/components/site/FragranceStory";
import { FragranceNotes } from "@/components/site/FragranceNotes";
import { VarotyPolicy } from "@/components/site/VarotyPolicy";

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
      <SignatureCollection />
      <BestSellers />
      <FragranceStory />
      <FragranceNotes />
      <VarotyPolicy />
    </>
  );
}
