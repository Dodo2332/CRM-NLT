"use client";

import { useState, useTransition } from "react";
import { login } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [errore, setErrore] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setErrore(null);
    startTransition(async () => {
      const result = await login(formData);
      if (result?.error) setErrore(result.error);
    });
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 py-12 bg-white">
      <div className="w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-900">
            <span className="text-xl font-bold tracking-tighter text-white">
              NLT
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-brand-900">
            CRM Luxury NLT
          </h1>
          <p className="mt-1 text-sm text-brand-500">
            Accedi al tuo spazio di lavoro
          </p>
        </div>

        {/* Form */}
        <form action={handleSubmit} className="flex flex-col gap-5">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="nome@studio.it"
            autoComplete="email"
            required
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />

          {errore && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {errore}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full"
            disabled={isPending}
          >
            {isPending ? "Accesso in corso…" : "Accedi"}
          </Button>
        </form>

        <p className="mt-8 text-center text-xs text-brand-400">
          Gli account vengono creati dal responsabile.
          <br />
          Contatta il tuo admin per l&apos;accesso.
        </p>
      </div>
    </main>
  );
}
