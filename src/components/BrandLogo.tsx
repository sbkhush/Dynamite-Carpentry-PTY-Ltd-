interface BrandLogoProps {
  /** Use 'light' on dark backgrounds (#0D0D0D), 'dark' on white/print backgrounds */
  variant?: 'light' | 'dark';
  /** Show compact icon + short name, or include legal suffix PTY Ltd */
  showLegalName?: boolean;
  /** Optional subtitle below the wordmark (e.g. Workspace or Build. Renovate. Transform.) */
  subtitle?: string;
  /** Icon size in pixels */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Dynamite Carpentry PTY Ltd brand mark:
 * Architectural gable roof silhouette enclosing a precision carpentry framing hammer.
 */
export function BrandLogoMark({
  variant = 'light',
  className = 'w-8 h-8',
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const roofStroke = variant === 'light' ? '#FFFFFF' : '#0D0D0D';
  const hammerFill = '#EA580C';
  const baseLine = variant === 'light' ? '#FFFFFF' : '#0D0D0D';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Architectural house roof gable */}
      <path
        d="M5 20L20 6L35 20"
        stroke={roofStroke}
        strokeWidth="3"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Roof eave/wall verticals */}
      <path
        d="M9.5 19.5V33H30.5V19.5"
        stroke={roofStroke}
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Framing hammer head + claw in construction orange */}
      <path
        d="M14 16.5H23.5L26 19L23.5 19.8H21.2V20.5H18.4V19.8H14V16.5Z"
        fill={hammerFill}
      />
      {/* Hammer shaft in construction orange */}
      <path d="M18.6 20.5H21V31.5H18.6V20.5Z" fill={hammerFill} />
      {/* Precision datum baseline */}
      <path d="M6 34.5H34" stroke={baseLine} strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

export function BrandLogo({
  variant = 'light',
  showLegalName = false,
  subtitle,
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const primaryText = variant === 'light' ? 'text-white' : 'text-[#0D0D0D]';
  const legalText = variant === 'light' ? 'text-neutral-300' : 'text-neutral-600';
  const subText = variant === 'light' ? 'text-[#FB923C]' : 'text-[#C2410C]';

  const iconSize =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';
  const titleSize =
    size === 'sm'
      ? 'text-sm sm:text-base'
      : size === 'lg'
        ? 'text-xl sm:text-2xl'
        : 'text-base sm:text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <BrandLogoMark variant={variant} className={`${iconSize} shrink-0`} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} font-bold tracking-tight whitespace-nowrap ${primaryText}`}
        >
          Dynamite Carpentry
          {showLegalName && (
            <span className={`font-medium ml-1.5 text-[0.72em] ${legalText}`}>
              PTY Ltd
            </span>
          )}
        </span>
        {subtitle && (
          <span
            className={`mt-1 text-[10px] font-mono uppercase tracking-[0.14em] whitespace-nowrap ${subText}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
