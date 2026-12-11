import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { ButtonLink, IconLink } from "@/global/components/button-link";

type Props = { year: number; currentYear: number };

const href = (year: number) => `/reports/year?year=${year}`;

/** Previous / next year links, plus a jump back to this year. Plain links, so they work without JS. */
export function YearNav({ year, currentYear }: Props) {
  return (
    <nav aria-label="Year" className="flex items-center gap-2">
      {year !== currentYear && (
        <ButtonLink href="/reports/year" variant="subtle" color="ink" size="compact-md">
          This year
        </ButtonLink>
      )}
      <IconLink href={href(year - 1)} variant="light" size={44} aria-label={`Previous year, ${year - 1}`}>
        <IconChevronLeft size={20} aria-hidden />
      </IconLink>
      {/* No years past next year: nothing can have been paid then. */}
      {year <= currentYear && (
        <IconLink href={href(year + 1)} variant="light" size={44} aria-label={`Next year, ${year + 1}`}>
          <IconChevronRight size={20} aria-hidden />
        </IconLink>
      )}
    </nav>
  );
}
