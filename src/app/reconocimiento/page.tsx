import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/Section";
import { Analyzer } from "./Analyzer";

export const metadata: Metadata = {
  title: "Reconocimiento visual",
  description: "Suba una imagen y descubra relaciones visuales con las obras del archivo.",
};

export default function RecognitionPage() {
  return (
    <>
      <PageHero
        label="Laboratorio · MVP"
        title="Reconocimiento visual"
        lead="Suba una imagen — una obra, un detalle, un registro de sala — y el sistema propondrá hipótesis: tipo de obra, técnicas probables, épocas y artistas afines, junto a las obras del archivo con mayor afinidad cromática."
      />
      <Container className="py-12 lg:py-16">
        <Analyzer />
      </Container>
    </>
  );
}
