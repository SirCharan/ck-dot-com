/**
 * Reserved slot for a results section. Deliberately renders nothing and is not mounted on the page.
 *
 * Before it returns anything it will need, from a verified source only: a record taken from the
 * owner's own account while Stocky Signals is live (not a back-test, not another account), with
 * the as-of date, the period covered, whether charges and slippage are included, and a plain
 * note on how a follower's results can differ. Until that exists, the page carries one sentence
 * pointing at /track-record instead (see ResultsNote).
 */
export default function ResultsSection(): null {
  return null;
}
