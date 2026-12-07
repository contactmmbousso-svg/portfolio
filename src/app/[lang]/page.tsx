// Page d'accueil. Étape 6 : les sections sont ajoutées une par une, dans l'ordre
// du cahier des charges (Hero, À propos, Ce que j'apporte, Compétences, Projets, Parcours, Contact).
import { APropos } from "@/components/public/APropos";
import { Atouts } from "@/components/public/Atouts";
import { Contact } from "@/components/public/Contact";
import { Competences } from "@/components/public/Competences";
import { Hero } from "@/components/public/Hero";
import { Parcours } from "@/components/public/Parcours";
import { Projets } from "@/components/public/Projets";

export default function Accueil() {
  return (
    <>
      <Hero />
      <APropos />
      <Atouts />
      <Competences />
      <Projets />
      <Parcours />
      <Contact />
    </>
  );
}
