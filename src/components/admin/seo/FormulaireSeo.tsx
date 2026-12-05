"use client";

import { startTransition, useActionState, useState } from "react";
import Image from "next/image";
import { CircleAlert, CircleCheck, ImageOff, Info, LoaderCircle, Save } from "lucide-react";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { enregistrerSeo, envoyerImagePartage } from "@/app/admin/(protege)/seo/actions";
import { BlocFormulaire, ChampBilingue, messageErreur } from "@/components/admin/Champs";
import { ChampImage } from "@/components/admin/projets/ChampImage";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesSeoAdmin } from "@/lib/data/admin";
import { urlImage } from "@/lib/supabase/public";
import type { Erreurs } from "@/lib/validations/schema-profil";
import { CHAMPS_SEO, CONSEILS_SEO, validerSeo } from "@/lib/validations/schema-seo";

const t = textesAdmin.seo;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const LANGUES = ["fr", "en"] as const;

// Titre et description du site (FR/EN), image de partage, avec un aperçu en direct
// de ce qu'affichent Google et les réseaux sociaux. Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireSeo({ donnees }: { donnees: DonneesSeoAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerSeo, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());

  // Valeurs tapées, pour l'aperçu
  const [valeurs, setValeurs] = useState<Record<string, string>>({
    titre_site_fr: donnees.titre_site.fr,
    titre_site_en: donnees.titre_site.en,
    description_fr: donnees.description.fr,
    description_en: donnees.description.en,
  });
  const [image, setImage] = useState(donnees.image);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  const saisie = (e: React.FormEvent<HTMLFormElement>) => {
    const champ = e.target as HTMLInputElement;
    if (champ.name in valeurs) setValeurs((v) => ({ ...v, [champ.name]: champ.value }));
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerSeo(donneesFormulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donneesFormulaire));
  };

  const message = erreursNavigateur
    ? Object.keys(erreurs).length > 0
      ? { type: "erreur" as const, texte: messageErreur("invalide") }
      : null
    : etat.statut === "erreur"
      ? { type: "erreur" as const, texte: messageErreur(etat.code ?? "inconnue") }
      : etat.statut === "succes"
        ? { type: "succes" as const, texte: tf.succes }
        : null;

  // Conseil (non bloquant) : texte plus long que ce que Google affiche
  const tropLongs = (["titre_site", "description"] as const).filter((nom) =>
    LANGUES.some((l) => valeurs[`${nom}_${l}`].trim().length > CONSEILS_SEO[nom]),
  );
  const src = urlImage(image);

  return (
    <form onSubmit={soumettre} onInput={saisie} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.textes.titre} id="bloc-textes">
        <p className="-mt-2 text-petit text-muted-foreground">{t.textes.aide}</p>
        <ChampBilingue
          base="titre_site"
          libelle={t.textes.titreSite}
          valeurs={donnees.titre_site}
          max={CHAMPS_SEO.titre_site[1]}
          aide={t.textes.aideTitre}
          erreurs={erreurs}
          onModification={effacer}
        />
        <ChampBilingue
          base="description"
          libelle={t.textes.description}
          valeurs={donnees.description}
          max={CHAMPS_SEO.description[1]}
          aide={t.textes.aideDescription}
          erreurs={erreurs}
          multiligne
          onModification={effacer}
        />
        {tropLongs.length > 0 && (
          <p className="flex items-center gap-2 rounded-xl bg-muted p-4 text-petit font-medium">
            <Info className="size-4 shrink-0" aria-hidden />
            {t.textes.conseil}
          </p>
        )}
      </BlocFormulaire>

      <BlocFormulaire titre={t.image.titre} id="bloc-image">
        <ChampImage
          key={donnees.image}
          nom="image_partage_url"
          libelle={t.image.libelle}
          valeur={donnees.image}
          alt=""
          erreur={erreurs.image_partage_url}
          retirable
          format="image/jpeg"
          aide={t.image.aide}
          envoyer={envoyerImagePartage}
          onModification={effacer}
          onChemin={setImage}
        />
      </BlocFormulaire>

      {/* Aperçu en direct (décoratif : les mêmes textes sont dans les champs ci-dessus) */}
      <BlocFormulaire titre={t.apercu.titre} id="bloc-apercu">
        <div className="grid gap-6 lg:grid-cols-2" aria-hidden>
          {LANGUES.map((l) => (
            <div key={l} className="flex flex-col gap-4">
              <p className="text-petit font-bold">{l === "fr" ? t.apercu.francais : t.apercu.anglais}</p>
              <div className="flex flex-col gap-1 rounded-2xl border bg-background p-4">
                <p className="text-etiquette font-medium text-muted-foreground">{t.apercu.google}</p>
                <p className="truncate text-corps font-medium text-lien">{valeurs[`titre_site_${l}`]}</p>
                <p className="line-clamp-2 text-petit text-muted-foreground">{valeurs[`description_${l}`]}</p>
              </div>
              <div className="flex flex-col overflow-hidden rounded-2xl border bg-background">
                <div className="relative aspect-[1200/630] bg-muted">
                  {src ? (
                    <Image src={src} alt="" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center gap-2 text-petit text-muted-foreground">
                      <ImageOff className="size-4" aria-hidden />
                      {t.apercu.sansImage}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1 p-4">
                  <p className="text-etiquette font-medium text-muted-foreground">{t.apercu.partage}</p>
                  <p className="truncate font-bold">{valeurs[`titre_site_${l}`]}</p>
                  <p className="line-clamp-2 text-petit text-muted-foreground">{valeurs[`description_${l}`]}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </BlocFormulaire>

      {/* Barre d'enregistrement toujours visible en bas de l'écran */}
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-full border bg-background/90 py-2 pr-2 pl-6 shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_60%)] backdrop-blur-md">
        <p
          role="status"
          aria-live="polite"
          key={etat.horodatage}
          className={`flex items-center gap-1.5 text-petit font-medium ${message?.type === "erreur" ? "text-erreur" : "text-foreground"}`}
        >
          {message?.type === "erreur" && <CircleAlert className="size-4 shrink-0" aria-hidden />}
          {/* Vert du thème sur l'icône seulement : trop clair pour un petit texte (contraste < 4,5:1) */}
          {message?.type === "succes" && <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />}
          {message?.texte}
        </p>
        <Button type="submit" disabled={enCours} className="ml-auto">
          {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {enCours ? tf.enregistrement : tf.enregistrer}
        </Button>
      </div>
    </form>
  );
}
