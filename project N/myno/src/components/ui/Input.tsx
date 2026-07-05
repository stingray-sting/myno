import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', id, ...props }, ref) => {
  const inputId = id ?? props.name;
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-beige/70">{label}</span>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`gold-ring w-full rounded-md border border-beige/25 bg-black/20 px-3.5 py-2.5 text-sm text-parchment placeholder:text-parchment/30 transition-colors focus:border-gold ${className}`}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-ember">{error}</span>}
    </label>
  );
});
Input.displayName = 'Input';
