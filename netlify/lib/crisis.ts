// Eerste veiligheidslaag: duidelijke signalen van een crisis worden herkend
// voordat de vraag naar Claude gaat. Dan stopt de coaching en tonen we hulp.
// Claude zelf let daarnaast op minder duidelijke signalen (zie prompt.ts).
const PATTERNS = [
  /zelfmoord/i, /su[iï]cid/i, /zelfdoding/i, /\bdood\s+(wil|willen|zijn)\b/i, /\bwil\s+(niet\s+meer\s+leven|dood)\b/i,
  /niet\s+meer\s+(leven|verder\s+willen|willen\s+leven)/i, /uit\s+het\s+leven\s+(stappen|gaan)/i,
  /(einde|eind)\s+aan\s+(mijn\s+leven|alles|het\s+leven)/i, /mezelf\s+(iets\s+)?(aan\s*doen|aandoen|pijn\s+doen|snijden|ophangen)/i,
  /er\s+niet\s+meer\s+(willen\s+)?zijn/i, /\bmijn\s+leven\s+beëindigen\b/i,
  /kill\s+my\s*self/i, /\bsuicid/i, /end\s+(my|it\s+all|my\s+life)\b/i, /want\s+to\s+die/i, /\bself[-\s]?harm/i,
  /hurt(ing)?\s+my\s*self/i, /don'?t\s+want\s+to\s+(live|be\s+alive|be\s+here)/i, /better\s+off\s+dead/i,
];

export const isCrisis = (text: string) => PATTERNS.some((p) => p.test(text));
