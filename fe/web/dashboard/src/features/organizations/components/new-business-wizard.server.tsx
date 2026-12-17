import { Country } from "country-state-city";
import { NewBusinessWizardClient } from "./new-business-wizard.client";
import type { CountryRaw } from "@/features/onboarding/types";

/**
 * Server Component container for the New Business Wizard under organizations.
 * Fetches the countries server-side and passes them to the Client Component
 * as initialData to enable fast Progressive Rendering and SEO indexing.
 */
export async function NewBusinessWizardServer({ referredByCode }: { referredByCode?: string }) {
  let countries: CountryRaw[] = [];
  try {
    countries = Country.getAllCountries().map((c) => ({
      name: {
        common: c.name,
      },
      cca2: c.isoCode,
      flags: {
        png: `https://flagcdn.com/w320/${c.isoCode.toLowerCase()}.png`,
        svg: `https://flagcdn.com/${c.isoCode.toLowerCase()}.svg`,
        alt: c.name,
      },
    }));
  } catch (error) {
    console.error("Failed to map countries on server for wizard:", error);
  }

  return <NewBusinessWizardClient initialCountries={countries} referredByCode={referredByCode} />;
}

