import type { Prescription } from "../types";

export type NarrationLanguage =
  | "hi-IN"
  | "mr-IN"
  | "en-IN";

const templates = {
  "en-IN": {
    introduction: "Please review the following prescription.",
    medicine: "Medicine",
    strength: "Strength",
    dose: "Dose",
    frequency: "Frequency",
    route: "Route",
    timings: "Timings",
    food: "Food instructions",
    duration: "Duration",
    days: "days",
    instructions: "Additional instructions",
    advice: "General advice",
    followUp: "Follow-up",
    ending: "Please confirm all instructions with your doctor.",
  },

  "hi-IN": {
    introduction: "कृपया दवाइयों के निम्नलिखित निर्देश सुनें।",
    medicine: "दवाई",
    strength: "दवाई की शक्ति",
    dose: "खुराक",
    frequency: "कितनी बार",
    route: "लेने का तरीका",
    timings: "समय",
    food: "खाने से संबंधित निर्देश",
    duration: "अवधि",
    days: "दिन",
    instructions: "अन्य निर्देश",
    advice: "सामान्य सलाह",
    followUp: "अगली मुलाकात",
    ending: "कृपया सभी निर्देशों की पुष्टि अपने डॉक्टर से करें।",
  },

  "mr-IN": {
    introduction: "कृपया औषधांच्या पुढील सूचना ऐका.",
    medicine: "औषध",
    strength: "औषधाची ताकद",
    dose: "मात्रा",
    frequency: "किती वेळा",
    route: "घेण्याची पद्धत",
    timings: "वेळ",
    food: "जेवणासंबंधी सूचना",
    duration: "कालावधी",
    days: "दिवस",
    instructions: "इतर सूचना",
    advice: "सामान्य सल्ला",
    followUp: "पुढील भेट",
    ending: "कृपया सर्व सूचनांची आपल्या डॉक्टरांकडून खात्री करून घ्या.",
  },
};

export function generateNarration(
  prescription: Prescription,
  language: NarrationLanguage
): string {
  const t = templates[language];

  const sections: string[] = [
    t.introduction,
  ];

  prescription.medicines.forEach(
    (medicine, index) => {
      const lines: string[] = [
        `${t.medicine} ${index + 1}.`,
      ];

      function add(
        label: string,
        value?: string | null
      ) {
        if (value?.trim()) {
          lines.push(`${label}: ${value}.`);
        }
      }

      if (medicine.name) {
        lines.push(`${medicine.name}.`);
      }

      add(t.strength, medicine.strength);

      add(
        t.dose,
        [medicine.dose, medicine.dose_unit]
          .filter(Boolean)
          .join(" ")
      );

      add(t.frequency, medicine.frequency);
      add(t.route, medicine.route);

      add(
        t.timings,
        medicine.timings.join(", ")
      );

      add(t.food, medicine.food_timing);

      if (medicine.days != null) {
        add(
          t.duration,
          `${medicine.days} ${t.days}`
        );
      }

      add(
        t.instructions,
        medicine.instructions
      );

      sections.push(lines.join(" "));
    }
  );

  if (prescription.advice.length > 0) {
    sections.push(
      `${t.advice}: ${prescription.advice.join(". ")}.`
    );
  }

  if (prescription.follow_up) {
    sections.push(
      `${t.followUp}: ${prescription.follow_up}.`
    );
  }

  sections.push(t.ending);

  return sections.join("\n\n");
}