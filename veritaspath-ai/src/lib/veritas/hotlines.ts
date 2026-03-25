export type Hotline = {
  label: string;
  phone: string;
  href: string;
  description: string;
};

const DEFAULT_HOTLINES: Hotline[] = [
  {
    label: "National Domestic Violence Hotline",
    phone: "1-800-799-7233",
    href: "tel:18007997233",
    description: "24/7 help for domestic violence and immediate safety planning.",
  },
  {
    label: "988 Suicide & Crisis Lifeline",
    phone: "988",
    href: "tel:988",
    description: "Immediate mental health crisis support in the United States.",
  },
  {
    label: "Legal Services / State Bar Referral",
    phone: "Find local referral",
    href: "https://www.americanbar.org/groups/legal_services/flh-home/flh-bar-directories-and-lawyer-finders/",
    description: "Find jurisdiction-specific legal referral services quickly.",
  },
];

const STATE_OVERRIDES: Record<string, Hotline[]> = {
  california: [
    {
      label: "California Courts Self-Help / Emergency Resources",
      phone: "Statewide court resources",
      href: "https://selfhelp.courts.ca.gov/",
      description: "Emergency housing, DV, restraining order, and family court resources.",
    },
    ...DEFAULT_HOTLINES,
  ],
  texas: [
    {
      label: "Texas Advocacy Project",
      phone: "1-800-374-4673",
      href: "tel:18003744673",
      description: "Free legal support for survivors facing urgent family safety issues.",
    },
    ...DEFAULT_HOTLINES,
  ],
  florida: [
    {
      label: "Florida Domestic Violence Hotline",
      phone: "1-800-500-1119",
      href: "tel:18005001119",
      description: "Statewide domestic violence help and shelter coordination.",
    },
    ...DEFAULT_HOTLINES,
  ],
};

export function getHotlinesForJurisdiction(jurisdiction: string) {
  const normalized = jurisdiction.trim().toLowerCase();
  return STATE_OVERRIDES[normalized] ?? DEFAULT_HOTLINES;
}
