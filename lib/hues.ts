/* What colour means on this site, in one place: a colour always names
   a category of part, and nothing else gets one. Pages, links and
   other things that aren't a category stay in ink. Where something
   stands for the whole kit, it gets all eight colours at once.     */

export type Hue = "lilac" | "peach" | "mint" | "sky" | "butter" | "rose" | "sand" | "aqua";

export const categoryHue: Record<string, Hue> = {
  forms: "lilac",
  actions: "peach",
  feedback: "mint",
  "data display": "sky",
  navigation: "butter",
  overlays: "rose",
  cards: "sand",
  layout: "aqua",
};

/** every category's colour, in a fixed order, for things that stand for the whole kit */
export const kitHues = Object.values(categoryHue);

/** a category's colour as a css value: the pale floor tone, or the deeper one */
export const hueVar = (category: string, deep = true) => {
  const h = categoryHue[category];
  return h ? `var(--iso-${h}${deep ? "-2" : ""})` : undefined;
};

