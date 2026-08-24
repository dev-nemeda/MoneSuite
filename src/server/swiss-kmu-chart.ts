export const swissKmuStarterAccounts = [
  { number: "1000", name: "Kasse", kind: "asset" },
  { number: "1020", name: "Bankguthaben", kind: "asset" },
  { number: "1100", name: "Forderungen aus Lieferungen und Leistungen", kind: "asset" },
  { number: "2000", name: "Verbindlichkeiten aus Lieferungen und Leistungen", kind: "liability" },
  { number: "2200", name: "Geschuldete MWST", kind: "liability" },
  { number: "2201", name: "Vorsteuer MWST", kind: "asset" },
  { number: "3000", name: "Dienstleistungserlöse", kind: "revenue" },
  { number: "4000", name: "Material- und Warenaufwand", kind: "expense" },
  { number: "4400", name: "Aufwand für bezogene Dienstleistungen", kind: "expense" },
  { number: "6000", name: "Raumaufwand", kind: "expense" },
  { number: "6500", name: "Verwaltungsaufwand", kind: "expense" },
] as const;
