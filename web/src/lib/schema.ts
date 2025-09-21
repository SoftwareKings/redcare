import * as Yup from "yup";

// Custom date validation function
const isValidDate = (dateString: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const [year, month, day] = dateString.split('-').map(Number);
  
  // Check if the date is valid
  const date = new Date(year, month - 1, day);
  
  return date.getFullYear() === year && 
         date.getMonth() === month - 1 && 
         date.getDate() === day;
};

export const searchSchema = Yup.object({
language: Yup.string().required("Language is required"),
createdAfter: Yup.string()
  .required("Earliest created date is required")
  .matches(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .test('is-valid-date', 'Use YYYY-MM-DD', isValidDate),
keywords: Yup.string().max(100, "Keep it concise")
});
export type SearchFormValues = Yup.InferType<typeof searchSchema>;