export const ALL_TOWNS = [
  { hindi: "मथुरा", english: "Mathura", path: "/mathura" },
  { hindi: "वृंदावन", english: "Vrindavan", path: "/vrindavan" },
  { hindi: "बरसाना", english: "Barsana", path: "/barsana" },
  { hindi: "गोकुल", english: "Gokul", path: "/gokul" },
  { hindi: "नंदगाँव", english: "Nandgaon", path: "/nandgaon" },
];

export const otherTownsExcept = (path: string) =>
  ALL_TOWNS.filter((t) => t.path !== path);
