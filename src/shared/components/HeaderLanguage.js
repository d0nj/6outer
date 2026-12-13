"use client";

import { useState, useSyncExternalStore } from "react";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getPreferredLocale } from "@/i18n/preference";
import { onLocaleChange } from "@/i18n/runtime";
import { LOCALE_FLAGS } from "@/shared/constants/locales";
import LanguageSwitcher from "./LanguageSwitcher";

const getServerLocale = () => DEFAULT_LOCALE;

export default function HeaderLanguage() {
  const [open, setOpen] = useState(false);
  const locale = useSyncExternalStore(onLocaleChange, getPreferredLocale, getServerLocale);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-8 place-items-center rounded-brand text-text-muted transition-colors hover:bg-surface-2 hover:text-text-main"
        title="Language"
        aria-label="Change language"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-i18n-skip="true"
      >
        <span className="text-lg leading-none">{LOCALE_FLAGS[locale] || "🌐"}</span>
      </button>

      <LanguageSwitcher
        hideTrigger
        isOpen={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
