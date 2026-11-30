export const resume = {
  url: "/resume.pdf",
  file: "Devyansh_Agarwal_Resume.pdf",
  updated: "Dec 2026",
} as const;

export const availability = {
  label: "Incoming intern @ IndiaMART",
  when: "Jan 2027",
} as const;

export const idCard = {
  photo: "/devyansh-id.jpg",
  callsign: "DEV-2027",
  stats: [
    ["class", "AI Engineer"],
    ["typing", "75 WPM"],
    ["cgpa", "8.09 / 10"],
    ["base", "Balasore → Mohali"],
  ],
} as const;

export const caseFile = {
  open: [
    ["subject", "Devyansh Agarwal"],
    ["alias", "dev"],
    ["status", "AI Engineer @ SadakVision · incoming intern @ IndiaMART"],
    ["known locations", "Balasore (home) · Mohali (Plaksha)"],
    ["current op", "Building Cognalytix"],
  ],
  classified: [
    ["weakness", "Cannot walk past a supercar without stopping to look"],
    ["after hours", "Crime thrillers, one more episode at a time"],
    ["habit", "Gym first, then everything else"],
  ],
  stamp: "cleared for hire",
} as const;

export type LoadoutSlot = { slot: string; name: string; note: string };

export const loadout: {
  perks: LoadoutSlot[];
  streaks: LoadoutSlot[];
} = {
  perks: [
    { slot: "perk", name: "Gym", note: "consistency over intensity" },
    { slot: "perk", name: "Cars", note: "budget to hypercar, all of them" },
    { slot: "perk", name: "Travel", note: "new places, new problems" },
    { slot: "perk", name: "Crime thrillers", note: "movies and web series" },
    { slot: "perk", name: "Call of Duty", note: "the original loadout screen" },
  ],
  streaks: [
    { slot: "streak", name: "SP DUTT Award", note: "Best ILGC Project" },
    { slot: "streak", name: "INDIS 2026", note: "paper under review" },
    { slot: "streak", name: "School Topper", note: "Student of the Year, Class 12" },
  ],
};
