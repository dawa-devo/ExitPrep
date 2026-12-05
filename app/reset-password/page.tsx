import { Suspense } from "react";
import ResetPasswordForm from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-page flex items-center justify-center px-4">
          <p className="text-sm text-slate-600">Loading password reset form...</p>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
