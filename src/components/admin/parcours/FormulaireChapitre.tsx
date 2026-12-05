"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerChapitre, envoyerImageParcours } from "@/app/admin/(protege)/experiences/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, ChampTexte, messageErreur } from "@/components/admin/Champs";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { ChampImage } from "@/components/admin/projets/ChampImage";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesChapitreAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import { CHAMPS_CHAPITRE, CHAMPS_SCENE, LIMITES_ALT_IMAGE, NOMBRES, validerChapitre } from "@/lib/validations/schema-parcours";

const t = textesAdmin.parcours.chapitre;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// Fiche d'un chapitre de la salle de cinéma : l'année, son titre, puis ses scènes (récit, dates, photos).
// Vérifiée dans le navigateur, puis revérifiée sur le serveur.
export function FormulaireChapitre({ chapitre }: { chapitre: DonneesChapitreAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerChapitre, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  // Après un changement dans une liste : les erreurs des champs qui n'existent plus (élément retiré) sont effacées
  const apresChangement = (liste: string) => {
    effacer(`${liste}_liste`);
    requestAnimationFrame(() => {
      for (const nom of Object.keys(toutes)) {
        if (!nom.endsWith("_liste") && !formulaire.current?.querySelector(`[name="${nom}"]`)) effacer(nom);
      }
    });
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerChapitre(donnees);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      // Le curseur va sur le premier champ en erreur (pour une photo : son bouton « Choisir »)
      const premier = Object.keys(trouvees)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${premier}"]:not([type=hidden]), #champ-${premier}`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donnees));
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

  return (
    <form ref={formulaire} onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <input type="hidden" name="id" value={chapitre.id ?? ""} />

      <BlocFormulaire titre={t.identite} id="bloc-chapitre">
        <div className="max-w-48">
          <ChampTexte nom="annee" libelle={t.annee} valeur={chapitre.annee} max={4} erreur={erreurs.annee} onModification={effacer} />
        </div>
        <ChampBilingue
          base="titre"
          libelle={t.titreChapitre}
          valeurs={chapitre.titre}
          max={CHAMPS_CHAPITRE.titre[1]}
          erreurs={erreurs}
          onModification={effacer}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.scenes} id="bloc-scenes">
        <p className="-mt-2 text-petit text-muted-foreground">{t.aideScenes}</p>
        <ListeEditable
          key={version(chapitre.scenes)}
          nom="scene"
          min={NOMBRES.scene.min}
          max={NOMBRES.scene.max}
          initiaux={chapitre.scenes}
          libelleElement={t.scene}
          libelleAjouter={t.ajouterScene}
          onChangement={() => apresChangement("scene")}
          nouveau={(cle) => ({ cle, date_debut: "", date_fin: "", titre: vide, recit: vide, images: [] })}
          rendu={(s) => {
            const p = `scene_${s.cle}_`;
            return (
              <>
                <ChampBilingue
                  base={`${p}titre`}
                  libelle={t.titreScene}
                  valeurs={s.titre}
                  max={CHAMPS_SCENE.titre[1]}
                  erreurs={erreurs}
                  onModification={effacer}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  <ChampTexte
                    nom={`${p}date_debut`}
                    libelle={t.debut}
                    valeur={s.date_debut}
                    max={7}
                    aide={t.aideDate}
                    erreur={erreurs[`${p}date_debut`]}
                    onModification={effacer}
                  />
                  <ChampTexte
                    nom={`${p}date_fin`}
                    libelle={t.fin}
                    valeur={s.date_fin}
                    max={7}
                    aide={t.aideDate}
                    erreur={erreurs[`${p}date_fin`]}
                    onModification={effacer}
                  />
                </div>
                <ChampBilingue
                  base={`${p}recit`}
                  libelle={t.recit}
                  valeurs={s.recit}
                  max={CHAMPS_SCENE.recit[1]}
                  erreurs={erreurs}
                  multiligne
                  lignes={5}
                  onModification={effacer}
                />

                {/* Liste rangée dans la scène : ses photos */}
                <fieldset className="flex flex-col gap-3 pt-2">
                  <legend className="pb-3 font-bold">{t.photos}</legend>
                  <ListeEditable
                    key={version(s.images)}
                    compacte
                    nom={`scene_${s.cle}_image`}
                    min={NOMBRES.image.min}
                    max={NOMBRES.image.max}
                    initiaux={s.images}
                    libelleElement={t.photo}
                    libelleAjouter={t.ajouterPhoto}
                    onChangement={() => apresChangement(`scene_${s.cle}_image`)}
                    nouveau={(cle) => ({ cle, url: "", alt: vide })}
                    rendu={(img) => (
                      <>
                        <ChampImage
                          nom={`image_${img.cle}_url`}
                          libelle={t.imageActuelle}
                          valeur={img.url}
                          alt={img.alt.fr}
                          erreur={erreurs[`image_${img.cle}_url`]}
                          envoyer={envoyerImageParcours}
                          onModification={effacer}
                        />
                        <ChampBilingue
                          base={`image_${img.cle}_alt`}
                          libelle={t.alt}
                          valeurs={img.alt}
                          max={LIMITES_ALT_IMAGE[1]}
                          erreurs={erreurs}
                          onModification={effacer}
                        />
                      </>
                    )}
                  />
                </fieldset>
              </>
            );
          }}
        />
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
