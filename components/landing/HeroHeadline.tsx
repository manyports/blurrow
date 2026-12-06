/* The promise, as plain type. Two claims, two lines, two inks: the
   first in full ink, the second in faint. No effects on the letters:
   at this size any shadow, halo or animation shows as a smear.    */
export function HeroHeadline() {
  return (
    <>
      <span className="block text-ink">buttons you want to press,</span>
      <span className="block text-ink-faint">fields you want to fill in.</span>
    </>
  );
}
