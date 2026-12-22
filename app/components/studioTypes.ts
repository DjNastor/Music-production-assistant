export type ProjectContext = {
  title: string;
  parent: string;
  genre: string;
  bpm: string;
  musicalKey: string;
  duration: string;
  analysisAvailable: boolean;
};

export type ArrangementSection = {
  name: string;
  start: number;
  end: number;
  color: string;
};

export const sections: ArrangementSection[] = [
  { name: "Intro", start: 0, end: 12, color: "var(--oxide-light)" },
  { name: "Foundation", start: 12, end: 34, color: "var(--copper)" },
  { name: "Vocal", start: 34, end: 51, color: "var(--amber)" },
  { name: "Break", start: 51, end: 66, color: "var(--bone-dim)" },
  { name: "Peak", start: 66, end: 89, color: "var(--signal)" },
  { name: "Outro", start: 89, end: 100, color: "var(--oxide-light)" },
];

export const waveform: number[] = Array.from({ length: 96 }, (_, index) => {
  const swing = 24 + Math.sin(index * 0.48) * 13 + Math.sin(index * 0.16) * 12;
  const structure = index > 62 && index < 86 ? 26 : index > 46 && index < 61 ? -8 : index < 12 ? -5 : 7;
  return Math.max(12, Math.min(92, Math.round(swing + structure + ((index * 11) % 19))));
});
