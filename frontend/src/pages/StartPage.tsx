import { useState } from "react";
import {
  ArrowRight,
  UserRound,
  Phone,
  Languages,
  Mic,
  ShieldCheck,
  Link2,
  LockKeyhole,
} from "lucide-react";

import PatientIdentification from "../components/PatientIdentification";

import type { Patient, Language } from "../types";
import type { PatientLookupResponse } from "../types/auth";

interface StartPageProps {
  onStart: (patient: Patient) => void;
}

const languages: {
  value: Language;
  label: string;
  native: string;
}[] = [
  { value: "hi-IN", label: "Hindi", native: "हिन्दी" },
  { value: "mr-IN", label: "Marathi", native: "मराठी" },
  { value: "en-IN", label: "English", native: "English" },
];

const initialPatient: Patient = {
  name: "",
  phone: "",
  language: "hi-IN",
  consent: false,
};

export default function StartPage({ onStart }: StartPageProps) {
  const [patient, setPatient] = useState<Patient>({
    ...initialPatient,
  });

  const isRegistered = Boolean(patient.patient_id);

  const isValid =
    patient.name.trim().length > 0 &&
    /^[6-9]\d{9}$/.test(patient.phone) &&
    patient.consent;

  function handlePatientFound(
    registeredPatient: PatientLookupResponse,
  ) {
    const phone = registeredPatient.phone
      .replace(/^\+91/, "")
      .replace(/\D/g, "");

    setPatient({
      patient_id: registeredPatient.patient_id,
      name: registeredPatient.full_name,
      phone,
      language: registeredPatient.language,
      consent: false,
    });
  }

  function handleClearPatient() {
    setPatient({ ...initialPatient });
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-10 sm:py-16">

      {/* Introduction */}

      <div className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary-dark">
          <span className="h-2 w-2 rounded-full bg-primary" />
          New consultation
        </div>

        <h2 className="font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Care begins with
          <br />
          <span className="text-primary">
            a conversation.
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Speak naturally. VoiceRx turns your instructions
          into a structured prescription for your review.
        </p>
      </div>

      {/* Patient identification */}

      <div className="mb-6 rounded-2xl border border-line bg-white p-6 shadow-sm">
        <PatientIdentification
          onPatientFound={handlePatientFound}
          onClear={handleClearPatient}
        />
      </div>

      {/* Consultation form */}

      <form
        className="space-y-6 rounded-2xl border border-line bg-white p-6 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();

          if (isValid) {
            onStart({
              ...patient,
              name: patient.name.trim(),
            });
          }
        }}
      >

        {/* Form heading */}

        <div>
          <h3 className="font-heading text-lg font-bold text-ink">
            Patient details
          </h3>

          <p className="mt-1 text-xs text-muted">
            {isRegistered
              ? "Details retrieved from the patient's VoiceRx account."
              : "Enter patient details manually."}
          </p>
        </div>

        {/* Registered patient indicator */}

        {isRegistered && (
          <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-light p-3">
            <Link2
              size={19}
              className="mt-0.5 shrink-0 text-primary"
            />

            <div>
              <p className="text-sm font-semibold text-primary-dark">
                Patient account linked
              </p>

              <p className="mt-1 text-xs text-muted">
                This consultation is associated with the
                selected patient account.
              </p>
            </div>
          </div>
        )}

        {/* Patient name */}

        <div>
          <label
            htmlFor="patient-name"
            className="mb-2 flex items-center gap-2 text-sm font-semibold"
          >
            <UserRound size={16} className="text-muted" />
            Patient name

            {isRegistered && (
              <LockKeyhole
                size={13}
                className="ml-auto text-muted"
              />
            )}
          </label>

          <input
            id="patient-name"
            type="text"
            placeholder="Enter full name"
            maxLength={100}
            value={patient.name}
            readOnly={isRegistered}
            onChange={(event) =>
              setPatient((previous) => ({
                ...previous,
                name: event.target.value,
              }))
            }
            className={`w-full rounded-xl border border-line bg-background px-4 py-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 ${
              isRegistered ? "cursor-default opacity-75" : ""
            }`}
            required
          />
        </div>

        {/* Phone number */}

        <div>
          <label
            htmlFor="patient-phone"
            className="mb-2 flex items-center gap-2 text-sm font-semibold"
          >
            <Phone size={16} className="text-muted" />
            Mobile number

            {isRegistered && (
              <LockKeyhole
                size={13}
                className="ml-auto text-muted"
              />
            )}
          </label>

          <div className="flex overflow-hidden rounded-xl border border-line bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">

            <span className="flex items-center border-r border-line px-4 text-sm font-semibold text-muted">
              +91
            </span>

            <input
              id="patient-phone"
              type="tel"
              inputMode="numeric"
              placeholder="Enter mobile number"
              maxLength={10}
              value={patient.phone}
              readOnly={isRegistered}
              onChange={(event) =>
                setPatient((previous) => ({
                  ...previous,
                  phone: event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10),
                }))
              }
              className={`min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm outline-none ${
                isRegistered ? "cursor-default opacity-75" : ""
              }`}
              required
            />
          </div>

          <p className="mt-2 text-xs text-muted">
            {isRegistered
              ? "Mobile number associated with the patient's account."
              : "Contact information for the consultation record."}
          </p>
        </div>

        {/* Language selection */}

        <fieldset>
          <legend className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Languages size={17} className="text-muted" />
            Patient's preferred language
          </legend>

          <div className="grid grid-cols-3 gap-2">
            {languages.map((language) => (
              <button
                key={language.value}
                type="button"
                aria-pressed={
                  patient.language === language.value
                }
                onClick={() =>
                  setPatient((previous) => ({
                    ...previous,
                    language: language.value,
                  }))
                }
                className={`rounded-xl border px-2 py-3 text-center transition ${
                  patient.language === language.value
                    ? "border-primary bg-teal-50 text-primary-dark"
                    : "border-line hover:border-primary/40"
                }`}
              >
                <span className="block text-base font-bold">
                  {language.native}
                </span>

                <span className="mt-1 block text-xs text-muted">
                  {language.label}
                </span>
              </button>
            ))}
          </div>

          {isRegistered && (
            <p className="mt-2 text-xs text-muted">
              The patient's saved language is selected.
              You can change it for this consultation.
            </p>
          )}
        </fieldset>

        {/* Patient consent */}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-background p-4">

          <input
            type="checkbox"
            checked={patient.consent}
            onChange={(event) =>
              setPatient((previous) => ({
                ...previous,
                consent: event.target.checked,
              }))
            }
            className="mt-1 h-4 w-4 shrink-0 accent-primary"
          />

          <div>
            <span className="text-sm font-semibold">
              Patient consent obtained
            </span>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              The patient agrees to audio recording and
              AI-assisted transcription for this consultation.
              {isRegistered &&
                " The patient also agrees to associate this consultation with their VoiceRx account."}
            </p>
          </div>
        </label>

        {/* Start button */}

        <button
          type="submit"
          disabled={!isValid}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 py-4 font-semibold text-white transition hover:bg-primary-dark disabled:opacity-40"
        >
          <Mic size={19} />
          Start consultation
          <ArrowRight size={18} />
        </button>

      </form>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
        <ShieldCheck
          size={15}
          className="shrink-0 text-primary"
        />
        Every prescription requires doctor approval.
      </div>

    </main>
  );
}