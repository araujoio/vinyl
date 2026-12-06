"use client";

interface SettingsToggleRowProps {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
  description?: string;
}

export function SettingsToggleRow({
  checked,
  onChange,
  label,
  description,
}: SettingsToggleRowProps) {
  return (
    <div className="flex items-start gap-4">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          checked ? "bg-[#065fd4] dark:bg-[#3ea6ff]" : "bg-neutral-300 dark:bg-[#717171]"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-[#0f0f0f] transition-transform ${
            checked ? "translate-x-4.5" : "translate-x-1"
          }`}
        />
      </button>
      <div>
        <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">{label}</p>
        {description && (
          <p className="mt-0.5 text-[12.5px] text-neutral-500 dark:text-[#aaaaaa]">{description}</p>
        )}
      </div>
    </div>
  );
}
