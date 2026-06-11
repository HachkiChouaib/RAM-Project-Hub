/**
 * Royal Air Maroc logo.
 * The source SVG is a single red color → `white` flips it to white
 * (via CSS filter) so it reads cleanly on the red / dark backgrounds.
 */
export default function Logo({ className = 'h-12 w-auto', white = false }) {
  return (
    <img
      src="/ram-logo.svg"
      alt="Royal Air Maroc"
      draggable={false}
      className={`${white ? 'brightness-0 invert' : ''} ${className}`}
    />
  )
}
