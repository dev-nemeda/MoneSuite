import { expect, test } from "vitest";
import { navigationItems } from "../src/components/app-navigation";

test("assigns every sidebar accounting area its own destination", () => {
  expect(navigationItems).toEqual([
    { label: "Dashboard", href: "/" },
    { label: "Belege & Buchungen", href: "/belege-buchungen" },
    { label: "Bank & Kasse", href: "/bank-kasse" },
    { label: "Offene Posten", href: "/offene-posten" },
    { label: "Kontenplan", href: "/kontenplan" },
    { label: "Auswertungen", href: "/auswertungen" },
    { label: "Einstellungen", href: "/einstellungen" },
  ]);
});
