import { useId } from "react";
import { motion } from "motion/react";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface IntentTabsProps<T extends string> {
  legend: string;
  name: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  form?: string;
  className?: string;
  legendVisible?: boolean;
}

/**
 * Segmented radio group. One roofline underline moves between equal-width
 * options with a transform over 170 ms (instant under reduced motion).
 */
export function IntentTabs<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  form,
  className = "",
  legendVisible = false,
}: IntentTabsProps<T>) {
  const id = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset className={`intent ${className}`} style={{ "--count": options.length } as React.CSSProperties}>
      <legend className={legendVisible ? "intent__legend" : "visually-hidden"}>{legend}</legend>
      <div className="intent__options">
        {options.map((o) => (
          <label key={o.value} className="intent__option" htmlFor={`${id}-${o.value}`}>
            <input
              id={`${id}-${o.value}`}
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
              form={form}
            />
            <span>{o.label}</span>
          </label>
        ))}
        <motion.span
          className="intent__marker"
          aria-hidden="true"
          initial={false}
          animate={{ x: `${index * 100}%` }}
          transition={{ duration: 0.17, ease: [0.16, 1, 0.3, 1] }}
        >
          <svg viewBox="0 0 40 8" width="40" height="8" focusable="false">
            <polyline points="0,7.5 20,1 40,7.5" />
          </svg>
        </motion.span>
      </div>
    </fieldset>
  );
}
