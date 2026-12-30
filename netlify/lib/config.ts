// ─── INSTELLINGEN VAN DE CHATBOT ───────────────────────────────────
// Pas hier de getallen aan. Na opnieuw publiceren gelden ze meteen.
export const CONFIG = {
  // Modellen (zie platform.claude.com/docs voor de actuele namen)
  model: 'claude-sonnet-5-6', // schrijft de antwoorden
  zoekModel: 'claude-haiku-5-5', // maakt zoekwoorden van de vraag (goedkoop)

  // Gratis gebruik
  gratisVragenPerDag: 10,

  // Lengtes
  maxBerichtTekens: 600, // langste bericht dat een bezoeker mag sturen
  maxAntwoordTokens: 500, // ongeveer 300 woorden
  geschiedenisBerichten: 8, // hoeveel eerdere berichten meegaan (houdt kosten laag)
  aantalStukken: 5, // hoeveel stukken uit de kennisbank per vraag

  // Inloggen
  codeGeldigMinuten: 10,
  maxCodesPerUur: 3,
  maxCodePogingen: 5,
  sessieDagen: 30,
} as const;
// ───────────────────────────────────────────────────────────────────

export type Lang = 'nl' | 'en';
