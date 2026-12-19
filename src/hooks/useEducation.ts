import { useApiResource } from "../lib/useApiResource";
import { educationContent } from "../data/content";

export interface EducationData {
  intro: string;
  teaching: string[];
  subjects: string[];
  interests: string[];
  edtechIntro: string;
}

/** Built-in wording, used only when the API cannot be reached (for example on a phone). */
function builtIn(): EducationData {
  return {
    intro: educationContent.intro,
    teaching: educationContent.teachingBackground,
    subjects: [],
    interests: educationContent.interests,
    edtechIntro: educationContent.edtechIntro,
  };
}

export function useEducation() {
  return useApiResource<EducationData>("/api/education", builtIn);
}