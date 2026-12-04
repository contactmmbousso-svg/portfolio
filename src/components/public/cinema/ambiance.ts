// Ambiance sonore de la salle de cinéma, fabriquée entièrement dans le navigateur (Web Audio API) :
// aucun fichier audio téléchargé, rien n'est envoyé à un service extérieur.
// - une courte fanfare de cuivres à l'ouverture, comme au début d'un film ;
// - un piano « ragtime » joyeux façon cinéma muet (basse « oum-pa », mélodie bondissante, ton majeur),
//   avec un son légèrement vintage (étouffé, qui ondule un peu) ;
// - le crépitement d'une vieille pellicule et le cliquetis du projecteur pendant la lecture.

export type Ambiance = {
  /** Démarre le son. Renvoie vrai si le navigateur l'autorise (il faut souvent un clic du visiteur avant). */
  demarrer: () => Promise<boolean>;
  /** Monte ou coupe le volume général. */
  audible: (actif: boolean) => void;
  /** Allume ou éteint le cliquetis du projecteur. */
  projecteur: (actif: boolean) => void;
  /** Arrête tout et libère le son (en quittant la page). */
  fermer: () => void;
};

const VOLUME = 1;
const TEMPS = 0.4; // durée d'un temps (4 temps par mesure) : environ 150 battements par minute

// Accords : basse, quinte (jouée au 3e temps) et notes de l'accord (numéros MIDI)
const DO = { basse: 48, quinte: 55, notes: [64, 67, 72] };
const LA7 = { basse: 45, quinte: 52, notes: [61, 64, 67] };
const REm = { basse: 50, quinte: 57, notes: [62, 65, 69] };
const SOL7 = { basse: 43, quinte: 50, notes: [59, 62, 65] };
const MI7 = { basse: 52, quinte: 47, notes: [56, 59, 62] };
const FA = { basse: 53, quinte: 48, notes: [60, 65, 69] };

// 8 mesures : accord de la 1re moitié, accord de la 2de moitié, mélodie [temps, note, durée]
type Mesure = { accords: [typeof DO, typeof DO]; melodie: [number, number, number][] };
const MESURES: Mesure[] = [
  { accords: [DO, DO], melodie: [[0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 0.5], [1.5, 76, 0.5], [2, 77, 0.5], [2.5, 76, 0.5], [3, 74, 1]] },
  { accords: [LA7, LA7], melodie: [[0, 73, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 81, 1.5], [3.5, 79, 0.5]] },
  { accords: [REm, REm], melodie: [[0, 77, 0.5], [0.5, 76, 0.5], [1, 74, 0.5], [1.5, 72, 0.5], [2, 74, 1.5]] },
  { accords: [SOL7, SOL7], melodie: [[0, 71, 1], [1, 74, 1], [2, 79, 1], [3, 77, 1]] },
  { accords: [DO, DO], melodie: [[0, 76, 0.5], [0.5, 79, 0.5], [1, 84, 1], [2, 83, 0.5], [2.5, 81, 0.5], [3, 79, 1]] },
  { accords: [MI7, MI7], melodie: [[0, 80, 1], [1, 76, 1], [2, 71, 1], [3, 76, 1]] },
  { accords: [FA, SOL7], melodie: [[0, 77, 0.5], [0.5, 81, 0.5], [1, 79, 1], [2, 77, 0.5], [2.5, 74, 0.5], [3, 71, 1]] },
  { accords: [DO, DO], melodie: [[0, 72, 1], [1, 79, 0.5], [1.5, 76, 0.5], [2, 72, 1.5]] },
];

// Fanfare d'ouverture : trois accords de cuivres [début (s), notes, durée]
const FANFARE: [number, number[], number][] = [
  [0, [48, 55, 60, 64, 67], 0.55],
  [0.6, [43, 55, 59, 62, 67], 0.55],
  [1.2, [48, 55, 60, 64, 67, 72], 1.8],
];
const DUREE_FANFARE = 3.2;

const frequence = (note: number) => 440 * 2 ** ((note - 69) / 12);

export function creerAmbiance(): Ambiance | null {
  const Contexte =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Contexte) return null;

  const ctx = new Contexte();
  const sr = ctx.sampleRate;

  // Sortie : léger côté « vieux haut-parleur », puis un limiteur (évite que le son sature quand il est fort)
  const general = ctx.createGain();
  general.gain.value = 0;
  const sansAigus = ctx.createBiquadFilter();
  sansAigus.type = "lowpass";
  sansAigus.frequency.value = 4200;
  const sansGraves = ctx.createBiquadFilter();
  sansGraves.type = "highpass";
  sansGraves.frequency.value = 80;
  const limiteur = ctx.createDynamicsCompressor();
  limiteur.threshold.value = -14;
  limiteur.ratio.value = 6;
  limiteur.attack.value = 0.005;
  limiteur.release.value = 0.2;
  sansAigus.connect(sansGraves).connect(limiteur).connect(general).connect(ctx.destination);

  // Pleurage : le son ondule très légèrement, comme une vieille bande
  const pleurage = ctx.createOscillator();
  pleurage.frequency.value = 0.5;
  const profondeurPleurage = ctx.createGain();
  profondeurPleurage.gain.value = 4; // en centièmes de demi-ton
  pleurage.connect(profondeurPleurage);

  // Crépitement : un léger souffle et des petits « pops » au hasard
  const crepitement = ctx.createBuffer(1, sr * 4, sr);
  const donnees = crepitement.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) {
    donnees[i] = (Math.random() * 2 - 1) * 0.01;
    if (Math.random() < 0.0003) {
      const force = (Math.random() * 2 - 1) * 0.6;
      for (let j = 0; j < 40 && i + j < donnees.length; j++) donnees[i + j] += force * Math.exp(-j / 6);
    }
  }
  const sourceCrepitement = ctx.createBufferSource();
  sourceCrepitement.buffer = crepitement;
  sourceCrepitement.loop = true;
  const volumeCrepitement = ctx.createGain();
  volumeCrepitement.gain.value = 0.35;
  sourceCrepitement.connect(volumeCrepitement).connect(sansAigus);

  // Projecteur : un bruit filtré qui « claque » 18 fois par seconde, plus le ronronnement du moteur
  const bruit = ctx.createBuffer(1, sr * 2, sr);
  const donneesBruit = bruit.getChannelData(0);
  for (let i = 0; i < donneesBruit.length; i++) donneesBruit[i] = Math.random() * 2 - 1;
  const sourceBruit = ctx.createBufferSource();
  sourceBruit.buffer = bruit;
  sourceBruit.loop = true;
  const bandeProjecteur = ctx.createBiquadFilter();
  bandeProjecteur.type = "bandpass";
  bandeProjecteur.frequency.value = 1700;
  bandeProjecteur.Q.value = 1.4;
  const claquement = ctx.createGain();
  claquement.gain.value = 0.03;
  const rythme = ctx.createOscillator();
  rythme.type = "square";
  rythme.frequency.value = 18;
  const profondeurRythme = ctx.createGain();
  profondeurRythme.gain.value = 0.03;
  rythme.connect(profondeurRythme).connect(claquement.gain);
  const moteur = ctx.createOscillator();
  moteur.type = "sawtooth";
  moteur.frequency.value = 58;
  const filtreMoteur = ctx.createBiquadFilter();
  filtreMoteur.type = "lowpass";
  filtreMoteur.frequency.value = 180;
  const volumeMoteur = ctx.createGain();
  volumeMoteur.gain.value = 0.04;
  const niveauProjecteur = ctx.createGain();
  niveauProjecteur.gain.value = 0;
  sourceBruit.connect(bandeProjecteur).connect(claquement).connect(niveauProjecteur);
  moteur.connect(filtreMoteur).connect(volumeMoteur).connect(niveauProjecteur);
  niveauProjecteur.connect(sansAigus);

  const volumeMusique = ctx.createGain();
  volumeMusique.gain.value = 0.42;
  volumeMusique.connect(sansAigus);

  // Note de piano : attaque nette, puis le son s'éteint (fondamentale + harmoniques)
  function piano(note: number, debut: number, force: number, duree: number) {
    const enveloppe = ctx.createGain();
    enveloppe.gain.setValueAtTime(0.0001, debut);
    enveloppe.gain.exponentialRampToValueAtTime(force, debut + 0.006);
    enveloppe.gain.exponentialRampToValueAtTime(force * 0.35, debut + 0.15);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + duree + 0.25);
    enveloppe.connect(volumeMusique);
    for (const [multiple, type, niveau] of [
      [1, "triangle", 1],
      [2, "sine", 0.35],
      [3, "sine", 0.12],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequence(note) * multiple;
      profondeurPleurage.connect(osc.detune);
      const mix = ctx.createGain();
      mix.gain.value = niveau;
      osc.connect(mix).connect(enveloppe);
      osc.start(debut);
      osc.stop(debut + duree + 0.3);
      osc.onended = () => profondeurPleurage.disconnect(osc.detune);
    }
  }

  // Accord de cuivres : sons « dents de scie » qui s'ouvrent progressivement, comme une trompette
  function cuivres(notes: number[], debut: number, duree: number) {
    const filtre = ctx.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.setValueAtTime(500, debut);
    filtre.frequency.linearRampToValueAtTime(2600, debut + 0.12);
    filtre.frequency.linearRampToValueAtTime(1600, debut + duree);
    const enveloppe = ctx.createGain();
    enveloppe.gain.setValueAtTime(0.0001, debut);
    enveloppe.gain.linearRampToValueAtTime(0.11, debut + 0.06);
    enveloppe.gain.setValueAtTime(0.11, debut + duree - 0.15);
    enveloppe.gain.linearRampToValueAtTime(0.0001, debut + duree);
    filtre.connect(enveloppe).connect(sansAigus);
    for (const note of notes) {
      for (const desaccord of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = frequence(note);
        osc.detune.value = desaccord;
        osc.connect(filtre);
        osc.start(debut);
        osc.stop(debut + duree + 0.05);
      }
    }
  }

  // Programmation des notes un peu à l'avance (méthode classique de l'« horloge » Web Audio)
  let prochaineMesure = 0;
  let indexMesure = 0;
  let horloge: ReturnType<typeof setInterval> | null = null;
  function programmer() {
    while (prochaineMesure < ctx.currentTime + 0.6) {
      const m = MESURES[indexMesure % MESURES.length];
      const t = prochaineMesure;
      // Main gauche « oum-pa » : basse, accord, quinte, accord
      m.accords.forEach((accord, moitie) => {
        const base = t + moitie * 2 * TEMPS;
        piano(moitie === 0 ? accord.basse : accord.quinte, base, 0.5, TEMPS * 0.9);
        accord.notes.forEach((n) => piano(n, base + TEMPS, 0.16, TEMPS * 0.5));
      });
      // Main droite : la mélodie
      for (const [temps, note, duree] of m.melodie) piano(note, t + temps * TEMPS, 0.42, duree * TEMPS);
      prochaineMesure += TEMPS * 4;
      indexMesure += 1;
    }
  }

  let lance = false;
  let veutEntendre = true;

  return {
    async demarrer() {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
      if (ctx.state !== "running") return false;
      if (!lance) {
        lance = true;
        pleurage.start();
        sourceCrepitement.start();
        sourceBruit.start();
        rythme.start();
        moteur.start();
        const debut = ctx.currentTime + 0.15;
        for (const [decalage, notes, duree] of FANFARE) cuivres(notes, debut + decalage, duree);
        prochaineMesure = debut + DUREE_FANFARE;
        programmer();
        horloge = setInterval(programmer, 150);
      }
      general.gain.setTargetAtTime(veutEntendre ? VOLUME : 0, ctx.currentTime, 0.1);
      return true;
    },
    audible(actif) {
      veutEntendre = actif;
      general.gain.setTargetAtTime(actif ? VOLUME : 0, ctx.currentTime, actif ? 0.3 : 0.1);
    },
    projecteur(actif) {
      niveauProjecteur.gain.setTargetAtTime(actif ? 1 : 0, ctx.currentTime, 0.25);
    },
    fermer() {
      if (horloge) clearInterval(horloge);
      void ctx.close();
    },
  };
}
