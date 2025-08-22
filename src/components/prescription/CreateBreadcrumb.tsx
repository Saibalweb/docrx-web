import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import type { CreateSection } from '@/types/prescription';

const steps: { key: CreateSection; label: string }[] = [
  { key: 'basic', label: 'Basic' },
  { key: 'chief', label: 'Cheif Complain' },
  { key: 'history', label: 'Medical History' },
  { key: 'investigation', label: 'Investigation' },
  { key: 'medicine', label: 'Medicine' },
];

export function CreateBreadcrumb({ current, onChange }: { current: CreateSection; onChange: (s: CreateSection) => void; }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {steps.map((s, i) => (
          <>
            <BreadcrumbItem key={s.key}>
              <BreadcrumbLink asChild>
                <button
                  type="button"
                  className={`text-lg ${current === s.key ? 'text-primary font-medium' : ''}`}
                  onClick={() => onChange(s.key)}
                >
                  {s.label}
                </button>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {i < steps.length - 1 && <BreadcrumbSeparator />}
          </>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
