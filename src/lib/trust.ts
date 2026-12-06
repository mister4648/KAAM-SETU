export interface TrustInput {
  bio: string;
  skills: string;
  area: string;
  city: string;
  workProofCount: number;
  completedJobsCount: number;
  avgRating: number;
  totalRatings: number;
}

export function calculateActivityScore(input: TrustInput): number {
  let score = 15; // base registration

  if (input.bio.trim().length >= 30) score += 10;
  const skillList = input.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (skillList.length >= 2) score += 10;
  if (input.area.trim() && input.city.trim()) score += 5;

  // Work proof portfolio contributions
  score += Math.min(input.workProofCount * 8, 24);

  // Completed platform jobs
  score += Math.min(input.completedJobsCount * 3, 21);

  // Client feedback
  if (input.totalRatings > 0) {
    score += Math.round((input.avgRating / 5) * 15);
  }

  return Math.min(100, Math.max(15, score));
}

export function getCredentialMeta(credentialStatus: string, isDemo: boolean) {
  if (isDemo || credentialStatus === "DEMO_SAMPLE") {
    return {
      label: "Demo Sample Profile",
      shortLabel: "Demo Sample",
      description:
        "Sample profile preloaded for evaluation. Activity metrics are illustrative demo records, not government-verified IDs.",
      tone: "amber" as const,
    };
  }

  return {
    label: "Self-Declared Profile",
    shortLabel: "Self-Declared",
    description:
      "Profile details are self-declared by the worker. Activity score reflects platform work logs and client reviews only (no external ID verification claimed).",
    tone: "slate" as const,
  };
}
