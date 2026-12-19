import { request } from "./adminData";

/** Lists are one item per line. */
export interface EducationForm {
  intro: string;
  teaching: string;
  subjects: string;
  interests: string;
  edtechIntro: string;
}

export function getEducation() {
  return request<EducationForm>("/api/admin/education");
}

export function saveEducation(form: EducationForm) {
  return request<{ saved: boolean }>("/api/admin/education", {
    method: "PUT",
    body: JSON.stringify(form),
  });
}