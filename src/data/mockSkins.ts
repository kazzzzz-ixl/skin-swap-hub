export type SkinRarity = "consumer" | "industrial" | "milspec" | "restricted" | "classified" | "covert" | "contraband";
export type SkinWear = "FN" | "MW" | "FT" | "WW" | "BS";

export interface Skin {
  id: string;
  name: string;
  weapon: string;
  skinName: string;
  wear: SkinWear;
  price: number;
  rarity: SkinRarity;
  statTrak?: boolean;
  float?: number;
  tradeLockDays?: number;
  image?: string;
  category: string;
  marketHashName?: string;
  tradable?: boolean;
}

const weaponCategories = {
  rifles: ["AK-47", "M4A4", "M4A1-S", "AWP", "AUG", "SG 553", "FAMAS", "Galil AR"],
  pistols: ["Desert Eagle", "Glock-18", "USP-S", "P250", "Five-SeveN", "CZ75-Auto", "R8 Revolver"],
  smgs: ["MP9", "MAC-10", "UMP-45", "P90", "PP-Bizon", "MP7"],
  heavy: ["Nova", "XM1014", "MAG-7", "Negev", "M249"],
  knives: ["Karambit", "Butterfly Knife", "M9 Bayonet", "Bayonet", "Huntsman Knife", "Falchion Knife"],
  gloves: ["Sport Gloves", "Specialist Gloves", "Driver Gloves", "Hand Wraps", "Moto Gloves"],
};

const skinNames: Record<string, string[]> = {
  "AK-47": ["Asiimov", "Vulcan", "Fire Serpent", "Neon Rider", "Redline", "Phantom Disruptor", "Ice Coaled"],
  "AWP": ["Dragon Lore", "Asiimov", "Hyper Beast", "Lightning Strike", "Fade", "Wildfire"],
  "M4A4": ["Howl", "Asiimov", "Neo-Noir", "Desolate Space", "Buzz Kill", "The Emperor"],
  "M4A1-S": ["Hyper Beast", "Golden Coil", "Chantico's Fire", "Printstream", "Player Two"],
  "Desert Eagle": ["Blaze", "Kumicho Dragon", "Mecha Industries", "Code Red", "Crimson Web"],
  "Karambit": ["Fade", "Doppler", "Tiger Tooth", "Marble Fade", "Crimson Web", "Slaughter"],
  "Butterfly Knife": ["Fade", "Doppler", "Tiger Tooth", "Marble Fade", "Crimson Web", "Slaughter"],
  "M9 Bayonet": ["Fade", "Doppler", "Tiger Tooth", "Marble Fade", "Crimson Web", "Lore"],
  "Glock-18": ["Fade", "Water Elemental", "Wasteland Rebel", "Neo-Noir", "Bullet Queen"],
  "USP-S": ["Kill Confirmed", "Neo-Noir", "Printstream", "Cortex", "Caiman"],
  "Sport Gloves": ["Pandora's Box", "Hedge Maze", "Superconductor", "Vice", "Arid"],
};

const wears: SkinWear[] = ["FN", "MW", "FT", "WW", "BS"];
const rarities: SkinRarity[] = ["consumer", "industrial", "milspec", "restricted", "classified", "covert", "contraband"];

function getRandomPrice(rarity: SkinRarity): number {
  const ranges: Record<SkinRarity, [number, number]> = {
    consumer: [0.03, 0.5],
    industrial: [0.1, 2],
    milspec: [0.5, 15],
    restricted: [5, 80],
    classified: [20, 300],
    covert: [50, 2000],
    contraband: [500, 30000],
  };
  const [min, max] = ranges[rarity];
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function generateSkins(count: number, source: "user" | "site"): Skin[] {
  const skins: Skin[] = [];
  const allWeapons = Object.entries(weaponCategories).flatMap(([cat, weapons]) =>
    weapons.map((w) => ({ weapon: w, category: cat }))
  );

  for (let i = 0; i < count; i++) {
    const { weapon, category } = allWeapons[Math.floor(Math.random() * allWeapons.length)];
    const names = skinNames[weapon] || ["Vanilla", "Safari Mesh", "Boreal Forest", "Urban Masked"];
    const name = names[Math.floor(Math.random() * names.length)];
    const wear = wears[Math.floor(Math.random() * wears.length)];
    const isKnifeOrGlove = category === "knives" || category === "gloves";
    const rarity: SkinRarity = isKnifeOrGlove
      ? (Math.random() > 0.3 ? "covert" : "contraband")
      : rarities[Math.floor(Math.random() * (rarities.length - 1))];
    const statTrak = !isKnifeOrGlove && Math.random() > 0.7;
    const price = getRandomPrice(rarity);

    skins.push({
      id: `${source}-${i}`,
      name: `${statTrak ? "StatTrak™ " : ""}${weapon} | ${name}`,
      weapon,
      skinName: name,
      wear,
      price,
      rarity,
      statTrak,
      float: parseFloat((Math.random() * (wear === "FN" ? 0.07 : wear === "MW" ? 0.15 : wear === "FT" ? 0.38 : wear === "WW" ? 0.45 : 1)).toFixed(6)),
      tradeLockDays: source === "site" ? (Math.random() > 0.6 ? Math.floor(Math.random() * 8) : 0) : 0,
      category,
    });
  }

  return skins.sort((a, b) => b.price - a.price);
}

export const userInventory: Skin[] = generateSkins(42, "user");
export const siteInventory: Skin[] = generateSkins(80, "site");

export function calculateFee(skinPrice: number): number {
  if (skinPrice <= 1) return 0.67;
  if (skinPrice <= 5) return 1.2;
  if (skinPrice <= 20) return 2.5;
  if (skinPrice <= 100) return 4.0;
  if (skinPrice <= 500) return 6.5;
  return 10.0;
}

export function getDisplayPrice(skin: Skin): number {
  return parseFloat((skin.price + calculateFee(skin.price)).toFixed(2));
}
