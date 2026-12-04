// PAGE TEMPORAIRE — étape 4 : sert uniquement à vérifier que les couleurs et les
// polices correspondent à REGLES_DESIGN.md. Elle sera remplacée à l'étape 6.

const couleurs = [
  { nom: "Principale (orange)", classe: "bg-primary", texte: "text-primary-foreground" },
  { nom: "Secondaire (encre)", classe: "bg-secondary", texte: "text-secondary-foreground" },
  { nom: "Surface douce", classe: "bg-muted", texte: "text-foreground" },
  { nom: "Fond", classe: "bg-background border", texte: "text-foreground" },
  { nom: "Succès", classe: "bg-succes", texte: "text-secondary" },
  { nom: "Erreur", classe: "bg-erreur", texte: "text-secondary" },
  { nom: "Avertissement", classe: "bg-avertissement", texte: "text-secondary" },
];

export default function VerificationTheme() {
  return (
    <main className="conteneur flex flex-col gap-12 py-16">
      <header className="flex flex-col gap-4">
        <p className="text-petit font-medium uppercase tracking-widest text-muted-foreground">
          Étape 4 · Vérification du thème
        </p>
        <h1>
          Mame Bousso<span className="text-primary">.</span>
        </h1>
        <p className="texte-lisible text-muted-foreground">
          Ce texte utilise DM Sans (police du texte). Les titres utilisent Bricolage
          Grotesque. Cette page est temporaire et disparaîtra à l&apos;étape 6.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2>Titre de niveau 2</h2>
        <h3>Titre de niveau 3</h3>
        <p>Texte courant (16 → 18 px), hauteur de ligne 1,6.</p>
        <p className="text-petit text-muted-foreground">Petit texte (14 px).</p>
        <p>
          <a href="#">Un lien en orange foncé</a>, lisible sur fond blanc.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {couleurs.map((c) => (
          <div key={c.nom} className={`${c.classe} ${c.texte} rounded-2xl p-6 text-petit font-medium`}>
            {c.nom}
          </div>
        ))}
      </section>

      <section className="flex flex-wrap gap-4">
        <span className="rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">
          Bouton principal (texte encre sur orange)
        </span>
        <span className="rounded-full border border-foreground px-6 py-3 font-medium">
          Bouton secondaire
        </span>
      </section>
    </main>
  );
}
