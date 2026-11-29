import {
  Mic,
  ShieldCheck,
  LogOut,
  Stethoscope,
  LoaderCircle,
} from "lucide-react";

import type { DoctorProfile } from "../types/auth";

interface HeaderProps {
  doctor: DoctorProfile;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function Header({
  doctor,
  onLogout,
  loggingOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <Mic size={23} strokeWidth={2.3} />
          </div>

          <div>
            <h1 className="font-heading text-xl font-extrabold tracking-tight">
              Voice<span className="text-primary">Rx</span>
            </h1>

            <p className="text-[11px] text-muted">
              Voice-first prescriptions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">

          <div className="hidden items-center gap-2 rounded-full bg-teal-50 px-3 py-2 text-xs font-medium text-primary-dark sm:flex">
            <ShieldCheck size={15} />
            Doctor workspace
          </div>

          <button
            type="button"
            disabled={loggingOut}
            onClick={() => {
              if (
                window.confirm(
                  "Sign out? Any unfinished consultation will be discarded.",
                )
              ) {
                onLogout();
              }
            }}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            {loggingOut ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <LogOut size={16} />
            )}

            {loggingOut ? "Signing out..." : "Sign out"}
          </button>

        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">

          <div className="rounded-lg bg-primary-light p-2 text-primary">
            <Stethoscope size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">
              {doctor.full_name}
            </p>

            <p className="text-xs text-muted">
              {doctor.clinic_name}
            </p>
          </div>

        </div>
      </div>

    </header>
  );
}