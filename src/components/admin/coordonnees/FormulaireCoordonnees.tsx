"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerCoordonnees } from "@/app/admin/(protege)/contact/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, ChampTexte, messageErreur } from "@/components/admin/Champs";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesCoordonneesAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_TITRES,
  LIMITE_EMAIL,
  LIMITE_LIEN,
  LIMITE_WHATSAPP,
  LIMITES_RESEAU,
  NOMBRE_RESEAUX,
  validerCoordonnees,
} from "@/lib/validations/schema-coordonnees";

const t = textesAdmin.coordonnees;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// E-mail et WhatsApp, réseaux sociaux et textes de la section Contact.
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireCoordonnees({ donnees }: { donnees: DonneesCoordonneesAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerCoordonnees, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  // Après un changement dans la liste : les erreurs des champs qui n'existent plus (réseau retiré) sont effacées
  const apresChangement = () => {
    effacer("reseau_liste");
    requestAnimationFrame(() => {
      for (const nom of Object.keys(toutes)) {
        if (!nom.endsWith("_liste") && !formulaire.current?.querySelector(`[name="${nom}"]`)) effacer(nom);
      }
    });
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerCoordonnees(donneesFormulaire);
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

  const titres = [
    { nom: "sur_titre", libelle: t.titres.surTitre, multiligne: false },
    { nom: "titre_debut", libelle: t.titres.titreDebut, multiligne: false },
    { nom: "titre_mot_cle", libelle: t.titres.titreMotCle, multiligne: false },
    { nom: "introduction", libelle: t.titres.introduction, multiligne: true },
    { nom: "titre_coordonnees", libelle: t.titres.titreCoordonnees, multiligne: false },
    { nom: "libelle_email", libelle: t.titres.libelleEmail, multiligne: false },
    { nom: "libelle_whatsapp", libelle: t.titres.libelleWhatsapp, multiligne: false },
    { nom: "libelle_lieu", libelle: t.titres.libelleLieu, multiligne: false },
    { nom: "lieu", libelle: t.titres.lieu, multiligne: false },
    { nom: "titre_reseaux", libelle: t.titres.titreReseaux, multiligne: false },
  ] as const;

  return (
    <form ref={formulaire} onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.coordonnees.titre} id="bloc-coordonnees">
        <p className="-mt-2 text-petit text-muted-foreground">{t.coordonnees.aide}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <ChampTexte
            nom="email"
            libelle={t.coordonnees.email}
            valeur={donnees.email}
            max={LIMITE_EMAIL}
            erreur={erreurs.email}
            onModification={effacer}
          />
          <ChampTexte
            nom="whatsapp"
            libelle={t.coordonnees.whatsapp}
            valeur={donnees.whatsapp}
            max={LIMITE_WHATSAPP}
            aide={t.coordonnees.aideWhatsapp}
            erreur={erreurs.whatsapp}
            onModification={effacer}
          />
        </div>
      </BlocFormulaire>

      <BlocFormulaire titre={t.reseaux.titre} id="bloc-reseaux">
        <p className="-mt-2 text-petit text-muted-foreground">{t.reseaux.aide}</p>
        <ListeEditable
          key={version(donnees.reseaux)}
          compacte
          nom="reseau"
          min={NOMBRE_RESEAUX.min}
          max={NOMBRE_RESEAUX.max}
          initiaux={donnees.reseaux}
          libelleElement={t.reseaux.element}
          libelleAjouter={t.reseaux.ajouter}
          onChangement={apresChangement}
          nouveau={(cle) => ({ cle, reseau: "", url: "" })}
          rendu={(r) => {
            const p = `reseau_${r.cle}_`;
            return (
              <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
                <ChampTexte
                  nom={`${p}nom`}
                  libelle={t.reseaux.nom}
                  valeur={r.reseau}
                  max={LIMITES_RESEAU[1]}
                  erreur={erreurs[`${p}nom`]}
                  onModification={effacer}
                />
                <ChampTexte
                  nom={`${p}url`}
                  libelle={t.reseaux.url}
                  valeur={r.url}
                  max={LIMITE_LIEN}
                  aide={t.reseaux.aideUrl}
                  erreur={erreurs[`${p}url`]}
                  onModification={effacer}
                />
              </div>
            );
          }}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.titres.titre} id="bloc-titres">
        <p className="-mt-2 text-petit text-muted-foreground">{t.titres.aide}</p>
        {titres.map((c) => (
          <ChampBilingue
            key={c.nom}
            base={c.nom}
            libelle={c.libelle}
            valeurs={donnees.titres[c.nom]}
            max={CHAMPS_TITRES[c.nom][1]}
            erreurs={erreurs}
            multiligne={c.multiligne}
            onModification={effacer}
          />
        ))}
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
