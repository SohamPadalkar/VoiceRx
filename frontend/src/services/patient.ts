import axios from "axios";
import type { PatientLookupResponse } from "../types/auth";

export async function lookupPatient(
  identifier: string,
): Promise<PatientLookupResponse> {
  const response = await axios.post<PatientLookupResponse>(
    "/api/patients/lookup",
    {
      identifier: identifier.trim(),
    },
    {
      withCredentials: true,
      timeout: 15000,
    },
  );

  return response.data;
}