// Ambiance sonore de la salle de cinéma, fabriquée entièrement dans le navigateur (Web Audio API) :
// aucun fichier audio téléchargé, rien n'est envoyé à un service extérieur.
// - une petite valse nostalgique façon boîte à musique, légèrement « fatiguée » (son étouffé, pleurage) ;
// - le crépitement d'une vieille pellicule ;
// - le cliquetis du projecteur, seulement pendant la lecture.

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

const VOLUME = 0.7;
const TEMPS = 0.6; // durée d'un temps de la valse, en secondes (3 temps par mesure)

// Valse en 8 mesures : basse, trois notes d'accompagnement et une note de mélodie (numéros MIDI)
const MESURES = [
  { basse: 53, accord: [69, 72, 76], melodie: 81 }, // Fa majeur 7
  { basse: 52, accord: [67, 71, 74], melodie: 79 }, // Mi mineur 7
  { basse: 50, accord: [65, 69, 72], melodie: 77 }, // Ré mineur 7
  { basse: 48, accord: [64, 67, 71], melodie: 76 }, // Do majeur 7
  { basse: 53, accord: [69, 72, 76], melodie: 77 },
  { basse: 52, accord: [67, 71, 74], melodie: 76 },
  { basse: 50, accord: [65, 69, 72], melodie: 74 },
  { basse: 55, accord: [65, 71, 74], melodie: 71 }, // Sol 7, qui ramène au début
];

const frequence = (note: number) => 440 * 2 ** ((note - 69) / 12);

export function creerAmbiance(): Ambiance | null {
  const Contexte =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Contexte) return null;

  const ctx = new Contexte();
  const sr = ctx.sampleRate;

  // Chaîne de sortie : « vieux haut-parleur » (sans graves ni aigus), puis volume général
  const general = ctx.createGain();
  general.gain.value = 0;
  const sansAigus = ctx.createBiquadFilter();
  sansAigus.type = "lowpass";
  sansAigus.frequency.value = 3000;
  const sansGraves = ctx.createBiquadFilter();
  sansGraves.type = "highpass";
  sansGraves.frequency.value = 110;
  sansAigus.connect(sansGraves).connect(general).connect(ctx.destination);

  // Pleurage : le son « ondule » légèrement, comme une vieille bande
  const pleurage = ctx.createOscillator();
  pleurage.frequency.value = 0.6;
  const profondeurPleurage = ctx.createGain();
  profondeurPleurage.gain.value = 9; // en centièmes de demi-ton
  pleurage.connect(profondeurPleurage);

  // Crépitement : un léger souffle et des petits « pops » au hasard
  const crepitement = ctx.createBuffer(1, sr * 4, sr);
  const donnees = crepitement.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) {
    donnees[i] = (Math.random() * 2 - 1) * 0.012;
    if (Math.random() < 0.00035) {
      const force = (Math.random() * 2 - 1) * 0.7;
      for (let j = 0; j < 40 && i + j < donnees.length; j++) donnees[i + j] += force * Math.exp(-j / 6);
    }
  }
  const sourceCrepitement = ctx.createBufferSource();
  sourceCrepitement.buffer = crepitement;
  sourceCrepitement.loop = true;
  const volumeCrepitement = ctx.createGain();
  volumeCrepitement.gain.value = 0.5;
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
  claquement.gain.value = 0.035;
  const rythme = ctx.createOscillator();
  rythme.type = "square";
  rythme.frequency.value = 18;
  const profondeurRythme = ctx.createGain();
  profondeurRythme.gain.value = 0.035;
  rythme.connect(profondeurRythme).connect(claquement.gain);
  const moteur = ctx.createOscillator();
  moteur.type = "sawtooth";
  moteur.frequency.value = 58;
  const filtreMoteur = ctx.createBiquadFilter();
  filtreMoteur.type = "lowpass";
  filtreMoteur.frequency.value = 180;
  const volumeMoteur = ctx.createGain();
  volumeMoteur.gain.value = 0.05;
  const niveauProjecteur = ctx.createGain();
  niveauProjecteur.gain.value = 0;
  sourceBruit.connect(bandeProjecteur).connect(claquement).connect(niveauProjecteur);
  moteur.connect(filtreMoteur).connect(volumeMoteur).connect(niveauProjecteur);
  niveauProjecteur.connect(sansAigus);

  // Boîte à musique : chaque note est un son bref qui s'éteint doucement
  const volumeMusique = ctx.createGain();
  volumeMusique.gain.value = 0.16;
  volumeMusique.connect(sansAigus);

  function jouerNote(note: number, debut: number, force: number, duree: number) {
    const enveloppe = ctx.createGain();
    enveloppe.gain.setValueAtTime(0.0001, debut);
    enveloppe.gain.exponentialRampToValueAtTime(force, debut + 0.01);
    enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    enveloppe.connect(volumeMusique);
    for (const [multiple, type, niveau] of [
      [1, "sine", 1],
      [2, "triangle", 0.25],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequence(note) * multiple;
      profondeurPleurage.connect(osc.detune);
      const mix = ctx.createGain();
      mix.gain.value = niveau;
      osc.connect(mix).connect(enveloppe);
      osc.start(debut);
      osc.stop(debut + duree + 0.05);
      osc.onended = () => profondeurPleurage.disconnect(osc.detune);
    }
  }

  // Programmation des notes un peu à l'avance (méthode classique de l'« horloge » Web Audio)
  let prochaineMesure = 0;
  let indexMesure = 0;
  let horloge: ReturnType<typeof setInterval> | null = null;
  function programmer() {
    while (prochaineMesure < ctx.currentTime + 0.5) {
      const m = MESURES[indexMesure % MESURES.length];
      const t = prochaineMesure;
      jouerNote(m.basse, t, 0.5, 2.2);
      jouerNote(m.melodie, t, 0.45, 2.6);
      jouerNote(m.accord[0], t + TEMPS, 0.22, 1.2);
      jouerNote(m.accord[1], t + TEMPS * 1.5, 0.18, 1.1);
      jouerNote(m.accord[2], t + TEMPS * 2, 0.22, 1.2);
      jouerNote(m.accord[1], t + TEMPS * 2.5, 0.16, 1);
      prochaineMesure += TEMPS * 3;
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
        prochaineMesure = ctx.currentTime + 0.3;
        programmer();
        horloge = setInterval(programmer, 150);
      }
      general.gain.setTargetAtTime(veutEntendre ? VOLUME : 0, ctx.currentTime, 0.8);
      return true;
    },
    audible(actif) {
      veutEntendre = actif;
      general.gain.setTargetAtTime(actif ? VOLUME : 0, ctx.currentTime, actif ? 0.6 : 0.15);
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
