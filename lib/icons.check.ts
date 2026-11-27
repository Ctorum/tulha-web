// node --experimental-strip-types lib/icons.check.ts
import assert from "node:assert/strict";
import { catalogMatch, iconFor } from "./icons.ts";

const slug = (n: string) => catalogMatch(n)?.slug;
assert.equal(slug("Leite integral"), "leite");
assert.equal(slug("leite"), "leite");
assert.equal(slug("Feijão carioca"), "feijao");
assert.equal(slug("Feijão preto"), "feijao-preto"); // o mais longo vence
assert.equal(slug("Polpa de maracujá"), "polpa-de-fruta");
assert.equal(slug("  PÃO   francês "), "pao-frances");
assert.equal(slug("Leite de coco"), "leite-de-coco");
assert.equal(slug("Arrozeira"), undefined); // palavras inteiras
assert.equal(slug("Xyz"), undefined);
assert.equal(iconFor("Arroz", "Mercearia"), "/icons/items/arroz.png");
assert.equal(iconFor("Xyz", "Limpeza"), "/icons/sections/limpeza.png");
assert.equal(iconFor("Coisa", "Carnes e ovos"), "/icons/sections/carnes-e-ovos.png");
console.log("icons ok");
