import { Mic, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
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

        <div className="flex items-center gap-2 rounded-full bg-teal-50 px-3 py-2 text-xs font-medium text-primary-dark">
          <ShieldCheck size={15} />
          <span className="hidden sm:inline">
            Doctor workspace
          </span>
        </div>
      </div>
    </header>
  );
}