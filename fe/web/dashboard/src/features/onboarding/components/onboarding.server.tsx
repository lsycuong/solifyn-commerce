import { Country } from "country-state-city";
import { OnboardingClient } from "./onboarding.client";
import type { CountryRaw } from "../types";

interface OnboardingServerProps {
  locale: string;
}

export async function OnboardingServer({ locale }: OnboardingServerProps) {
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
    console.error("Failed to map countries on server:", error);
  }

  return <OnboardingClient initialCountries={countries} locale={locale} />;
}

