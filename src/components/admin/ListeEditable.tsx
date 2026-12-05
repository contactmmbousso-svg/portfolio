"use client";

import { useRef, useState, type ReactNode } from "react";
import { AlertDialog } from "radix-ui";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import textesAdmin from "@/i18n/dictionnaires/admin.json";

const tl = textesAdmin.liste;

type Element = { cle: string };

// Compteur commun à toutes les listes de la page : deux nouveaux éléments n’ont jamais la même clé,
// même dans deux listes différentes (utile quand une liste est rangée dans une autre)
let compteurNouveaux = 0;
/** Clé d’un nouvel élément (« n1 », « n2 »…), unique dans toute la page. */
export const nouvelleCle = () => `n${++compteurNouveaux}`;

// Liste de l'Admin dont on peut ajouter, déplacer (flèches) et retirer les éléments.
// Chaque élément envoie un champ caché « <nom>_cle » : leur ordre dans le formulaire = ordre sur le site.
// Rien n'est écrit en base avant le clic sur « Enregistrer » ; retirer un élément demande une confirmation.
export function ListeEditable<T extends Element>({
  nom,
  initiaux,
  min,
  max,
  libelleElement,
  libelleAjouter,
  nouveau,
  rendu,
  onChangement,
  compacte = false,
  deplacable = true,
}: {
  nom: string;
  initiaux: T[];
  min: number;
  max: number;
  libelleElement: string;
  libelleAjouter: string;
  /** Crée un élément vide (la clé « n1 », « n2 »… est fournie). */
  nouveau: (cle: string) => T;
  rendu: (element: T, index: number) => ReactNode;
  /** Appelé à chaque changement ; reçoit la clé de l’élément retiré, s’il y en a un. */
  onChangement?: (cleRetiree?: string) => void;
  /** Présentation plus serrée, pour une liste rangée dans l’élément d’une autre liste. */
  compacte?: boolean;
  /** Faux : pas de flèches ↑ ↓ (quand le site range lui-même les éléments, par exemple par date). */
  deplacable?: boolean;
}) {
  const [elements, setElements] = useState(initiaux);
  const bloc = useRef<HTMLDivElement>(null);

  // Après un déplacement ou un retrait, on remet le focus clavier à un endroit logique.
  // « :scope > ol > » : on ne cherche que parmi les éléments de CETTE liste (pas ceux d’une liste rangée dedans).
  const focaliser = (selecteur: string) => requestAnimationFrame(() => bloc.current?.querySelector<HTMLElement>(selecteur)?.focus());
  const dans = (cle: string, cible: string) => `:scope > ol > [data-cle="${cle}"] ${cible}`;
  const PREMIER_CHAMP = ":is(input:not([type=hidden]), select, textarea)";

  const modifier = (suivants: T[], cleRetiree?: string) => {
    setElements(suivants);
    onChangement?.(cleRetiree);
  };
  const deplacer = (index: number, sens: -1 | 1) => {
    const suivants = [...elements];
    [suivants[index], suivants[index + sens]] = [suivants[index + sens], suivants[index]];
    modifier(suivants);
    // Le focus suit l’élément déplacé ; arrivé en haut (ou en bas), il passe sur l’autre flèche
    const auBord = index + sens === 0 || index + sens === elements.length - 1;
    focaliser(dans(elements[index].cle, `[data-sens="${auBord ? -sens : sens}"]`));
  };
  const retirer = (index: number) => {
    modifier(
      elements.filter((_, i) => i !== index),
      elements[index].cle,
    );
    const voisin = elements[index + 1] ?? elements[index - 1];
    focaliser(voisin ? dans(voisin.cle, PREMIER_CHAMP) : ":scope > div > [data-ajout]");
  };
  const ajouter = () => {
    const element = nouveau(nouvelleCle());
    modifier([...elements, element]);
    focaliser(dans(element.cle, PREMIER_CHAMP));
  };

  const plein = elements.length >= max;

  return (
    <div ref={bloc} className="flex flex-col gap-4">
      {elements.length === 0 && <p className="text-petit text-muted-foreground">{tl.vide}</p>}
      <ol className={cn("flex flex-col", compacte ? "gap-2" : "gap-4")}>
        {elements.map((element, i) => (
          <li
            key={element.cle}
            data-cle={element.cle}
            className={cn("flex flex-col rounded-2xl", compacte ? "gap-2 border bg-background p-4" : "gap-4 bg-muted p-4 sm:p-6")}
          >
            <input type="hidden" name={`${nom}_cle`} value={element.cle} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-bold">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary font-heading text-petit font-extrabold text-primary-foreground">
                  {i + 1}
                </span>
                {libelleElement}
              </p>
              <div className="flex items-center gap-1">
                {deplacable && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      data-sens={-1}
                      disabled={i === 0}
                      onClick={() => deplacer(i, -1)}
                      aria-label={`${tl.monter} : ${libelleElement} ${tl.position}${i + 1}`}
                    >
                      <ArrowUp aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      data-sens={1}
                      disabled={i === elements.length - 1}
                      onClick={() => deplacer(i, 1)}
                      aria-label={`${tl.descendre} : ${libelleElement} ${tl.position}${i + 1}`}
                    >
                      <ArrowDown aria-hidden />
                    </Button>
                  </>
                )}
                <ConfirmerRetrait
                  desactive={elements.length <= min}
                  libelle={`${tl.retirer} : ${libelleElement} ${tl.position}${i + 1}`}
                  onConfirmer={() => retirer(i)}
                />
              </div>
            </div>
            {rendu(element, i)}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" variant="outline" size="sm" data-ajout onClick={ajouter} disabled={plein}>
          <Plus aria-hidden />
          {libelleAjouter}
        </Button>
        {plein && <p className="text-petit text-muted-foreground">{tl.maximum.replace("{n}", String(max))}</p>}
      </div>
    </div>
  );
}

// Bouton « Retirer » + boîte de dialogue de confirmation (REGLES_PROJET.md : toute suppression est confirmée)
function ConfirmerRetrait({ desactive, libelle, onConfirmer }: { desactive: boolean; libelle: string; onConfirmer: () => void }) {
  const c = tl.confirmation;
  // Le retrait se fait une fois la boîte fermée : le focus peut alors aller sur l’élément voisin
  // (sinon la boîte essaierait de le rendre au bouton « Retirer », qui n’existe plus)
  const confirme = useRef(false);
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" disabled={desactive} aria-label={libelle} className="text-erreur">
          <Trash2 aria-hidden />
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
        <AlertDialog.Content
          onCloseAutoFocus={(e) => {
            if (!confirme.current) return;
            confirme.current = false;
            e.preventDefault();
            onConfirmer();
          }}
          className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8"
        >
          <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{c.texte}</AlertDialog.Description>
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="ghost">
                {c.annuler}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" variant="destructive" onClick={() => (confirme.current = true)}>
                {c.confirmer}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
