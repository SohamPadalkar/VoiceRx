import axios from "axios";
import type { PatientLookupResponse } from "../types/auth";
import type { ConfirmedPrescription } from "../types";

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

export async function getMyPrescriptions(): Promise<
  ConfirmedPrescription[]
> {
  const response = await axios.get<ConfirmedPrescription[]>(
    "/api/patients/prescriptions",
    {
      withCredentials: true,
      timeout: 15000,
    },
  );

  return response.data;
}