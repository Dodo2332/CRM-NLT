import { NavBottom } from "@/components/layout/nav-bottom";

export default function AnalyticsPage() {
  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <h1 className="text-xl font-semibold text-brand-900">Analytics</h1>
      </header>
      <main className="flex flex-1 items-center justify-center pb-20">
        <p className="text-brand-400">Modulo 8 — in arrivo</p>
      </main>
      <NavBottom />
    </div>
  );
}
