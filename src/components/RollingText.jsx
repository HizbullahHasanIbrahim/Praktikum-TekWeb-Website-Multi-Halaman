export default function RollingText({ children, className = '' }) {
  return (
    <span
      className={`group/roll relative inline-flex overflow-hidden leading-tight ${className}`}
    >
      <span className="block transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover/roll:translate-y-0">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block translate-y-full transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:translate-y-0 motion-reduce:hidden"
      >
        {children}
      </span>
    </span>
  )
}
