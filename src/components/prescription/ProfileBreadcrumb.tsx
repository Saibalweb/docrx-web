import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';

const steps = [
  { key: 'basic', label: 'Basic' },
  { key: 'academic', label: 'Academic Details' },
  { key: 'address', label: 'Address' },
];

export function ProfileBreadcrumb({ current, onChange }: { current: string; onChange: (s: string) => void; }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {steps.map((s, i) => (
          <>
            <BreadcrumbItem key={s.key}>
              <BreadcrumbLink asChild>
                <button
                  type="button"
                  className={` text-lg ${current === s.key ? ' text-primary font-medium' : ''}`}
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
