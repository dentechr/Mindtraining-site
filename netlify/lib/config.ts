// ─── INSTELLINGEN VAN DE CHATBOT ───────────────────────────────────
// Pas hier de getallen aan. Na opnieuw publiceren gelden ze meteen.
export const CONFIG = {
  // Modellen (zie platform.claude.com/docs voor de actuele namen)
  model: 'claude-sonnet-5-6', // schrijft de antwoorden
  zoekModel: 'claude-haiku-5-5', // maakt zoekwoorden van de vraag (goedkoop)

  // Gratis gebruik
  gratisVragenPerDag: 5,
  extraVragenPerDonatie: 10, // extra vragen na een donatie van minstens 1 euro

  // Lengtes
  maxBerichtTekens: 600, // langste bericht dat een bezoeker mag sturen
  maxAntwoordTokens: 900, // ruim genoeg voor ongeveer 350 woorden
  geschiedenisBerichten: 16, // hoeveel eerdere berichten meegaan, zodat Kompas het gesprek onthoudt
  aantalStukken: 6, // hoeveel stukken uit de kennisbank per vraag

  // Inloggen
  codeGeldigMinuten: 10,
  maxCodesPerUur: 3,
  maxCodePogingen: 5,
  sessieDagen: 30,
} as const;
// ───────────────────────────────────────────────────────────────────

export type Lang = 'nl' | 'en';
