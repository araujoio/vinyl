"use client";

import { CircleAlert, Smartphone, X } from "lucide-react";
import { Bricolage_Grotesque } from "next/font/google";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";

const logoFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["800"],
});

export default function LoginPage() {
  const t = useTranslations("Login");
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      const ref = document.referrer;
      const isInternalReferrer =
        ref.startsWith(window.location.origin) &&
        !ref.includes("/login") &&
        !ref.includes("/sign-up");
      if (isInternalReferrer || !ref) {
        router.back();
        return;
      }
    }
    router.push("/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError(t("emailErrorRequired"));
      return;
    }

    const isEmail = trimmed.includes("@");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const usernameRegex = /^[a-zA-Z0-9._-]{3,}$/;
    const isValid = isEmail ? emailRegex.test(trimmed) : usernameRegex.test(trimmed);

    if (!isValid) {
      setError(t("emailErrorInvalid"));
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      // Future integration point with Spring Boot (/api/auth/login)
      setError(t("authNotConfigured"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialLogin = () => {
    setError(t("authNotConfigured"));
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between px-4 py-10 sm:py-14">
      {/* Close Button (Top Right) */}
      <button
        type="button"
        onClick={handleClose}
        aria-label={t("close")}
        title={t("close")}
        className="absolute top-2 right-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-black/5 hover:text-foreground dark:text-neutral-400 dark:hover:bg-white/10"
      >
        <X className="h-5 w-5" strokeWidth={2} />
      </button>

      {/* Main Container */}
      <div className="flex w-full max-w-[324px] flex-col items-center">
        {/* Official Vinyl Brand (static and elegant) */}
        <Link
          href="/"
          className={`${logoFont.className} mb-6 select-none text-[38px] leading-none font-extrabold tracking-[-0.065em] text-foreground`}
        >
          vinyl
        </Link>

        {/* Bold & Catchy Title */}
        <h1 className="mb-8 text-center text-[28px] sm:text-[32px] font-black tracking-tight text-foreground">
          {t("welcomeBack")}
        </h1>

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="w-full space-y-3.5">
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-[13px] font-bold text-foreground"
            >
              {t("emailLabel")}
            </label>
            <input
              id="login-email"
              type="text"
              autoComplete="username"
              required
              aria-invalid={Boolean(error)}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder={t("emailPlaceholder")}
              className={`w-full rounded-lg border bg-neutral-100/60 px-3.5 py-3 text-[14px] text-foreground placeholder:text-neutral-500 transition-colors focus:ring-1 focus:outline-none dark:bg-white/5 dark:placeholder:text-neutral-400 ${
                error
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500 dark:border-red-500"
                  : "border-neutral-300 focus:border-[#FF4EB8] focus:ring-[#FF4EB8] dark:border-white/15"
              }`}
            />
            {error && (
              <div className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium text-red-500 dark:text-red-400">
                <CircleAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Official Vinyl Pink Button (minimalist color transition) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-full bg-[#FF4EB8] py-3.5 text-[14.5px] font-bold text-[#11001F] shadow-xs transition-colors hover:bg-[#ff69c4] disabled:opacity-60"
          >
            {t("continueBtn")}
          </button>
        </form>

        {/* "or" Divider */}
        <div className="relative my-7 flex w-full items-center justify-center">
          <div className="w-full border-t border-neutral-200 dark:border-white/10" />
          <span className="absolute bg-background px-3 text-[12.5px] font-semibold text-neutral-500 dark:text-neutral-400">
            {t("orDivider")}
          </span>
        </div>

        {/* Alternative Methods (Google and Phone only) */}
        <div className="w-full space-y-2.5">
          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleSocialLogin}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-neutral-300 bg-transparent px-4 py-3 text-[13.5px] font-bold text-foreground transition-colors hover:border-neutral-500 hover:bg-black/5 dark:border-white/20 dark:hover:border-white/40 dark:hover:bg-white/5"
          >
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{t("googleBtn")}</span>
          </button>

          {/* Continue with Phone */}
          <button
            type="button"
            onClick={handleSocialLogin}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-neutral-300 bg-transparent px-4 py-3 text-[13.5px] font-bold text-foreground transition-colors hover:border-neutral-500 hover:bg-black/5 dark:border-white/20 dark:hover:border-white/40 dark:hover:bg-white/5"
          >
            <Smartphone className="h-5 w-5 shrink-0 text-neutral-500 transition-colors dark:text-neutral-400" />
            <span>{t("phoneBtn")}</span>
          </button>
        </div>

        {/* Alternative Section: Sign Up Button */}
        <div className="mt-8 flex w-full flex-col items-center border-t border-neutral-200 pt-6 text-center dark:border-white/10">
          <p className="text-[13.5px] text-neutral-500 dark:text-neutral-400">{t("noAccount")}</p>
          <Link
            href="/sign-up"
            replace
            className="mt-3.5 flex w-full cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-transparent px-4 py-3 text-[13.5px] font-bold text-foreground transition-colors hover:border-neutral-500 hover:bg-black/5 dark:border-white/20 dark:hover:border-white/40 dark:hover:bg-white/5"
          >
            {t("signUpBtn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
