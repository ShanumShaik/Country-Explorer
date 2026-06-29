import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "..", "data");
const mledozePath = join(dataDir, "mledoze-countries.json");
const outPath = join(dataDir, "countries.json");

const dr5hnRes = await fetch(
  "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries.json"
);

if (!dr5hnRes.ok) {
  throw new Error(`Failed to download dr5hn dataset: ${dr5hnRes.status}`);
}

const mledoze = JSON.parse(readFileSync(mledozePath, "utf8"));
const dr5hn = await dr5hnRes.json();

const populationByIso2 = Object.fromEntries(
  dr5hn.map((c) => [c.iso2, c.population ?? null])
);

const countries = mledoze.map((country) => ({
  name: {
    common: country.name.common,
    official: country.name.official,
  },
  capital: country.capital ?? [],
  population: populationByIso2[country.cca2] ?? null,
  currencies: country.currencies ?? null,
  languages: country.languages ?? null,
  region: country.region ?? null,
  cca2: country.cca2,
  flag: country.flag ?? null,
}));

writeFileSync(outPath, JSON.stringify(countries));
console.log(`Wrote ${countries.length} countries to ${outPath}`);
