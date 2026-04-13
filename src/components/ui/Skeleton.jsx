/**
 * Animated shimmer skeleton placeholder.
 * Pass className to control shape, size, and border-radius.
 * Example: <Skeleton className="h-6 w-48 rounded-xl" />
 */
const Skeleton = ({ className = "" }) => (
  <div className={`skeleton-shimmer ${className}`} aria-hidden="true" />
);

export default Skeleton;
