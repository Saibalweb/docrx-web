import type { CreateSection } from '@/types/prescription';
import { ChevronRight } from 'lucide-react';

const steps: { key: CreateSection; label: string }[] = [
  { key: 'basic', label: 'Basic' },
  { key: 'chief', label: 'Chief Complain' },
  { key: 'history', label: 'Medical History' },
  { key: 'investigation', label: 'Investigation' },
  { key: 'medicine', label: 'Medicine' },
];

export function CreateBreadcrumb({ current, onChange }: { current: CreateSection; onChange: (s: CreateSection) => void; }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 text-sm overflow-x-auto pb-2 no-scrollbar">
      {steps.map((s, i) => {
        const isActive = current === s.key;
        return (
          <div key={s.key} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(s.key)}
              className={`text-[15px] transition-all hover:text-primary whitespace-nowrap ${
                isActive
                  ? 'text-primary font-bold underline underline-offset-8 decoration-2'
                  : 'text-on-surface-variant font-medium'
              }`}
            >
              {s.label}
            </button>
            {i < steps.length - 1 && (
              <ChevronRight className="h-4 w-4 text-outline-variant" />
            )}
          </div>
        );
      })}
    </div>
  );
}
