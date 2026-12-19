# Comparison method

This is the procedure for a white paper that is not yet in the wiki. Apply it in this order. It is the answer to brief question 8.

A page or PDF opened at its publisher URL, with an exact locator, can support KEEP. An empty `research/raw/` directory is not a reason to drop a claim. Do not invent a number, a date, or a quotation. A search snippet is not an opened page. A mirror, a staging host, or a news rewrite is not the publisher's text.

## Fields, in order

Record one row per claim, with these fields in this order:

1. Publisher
2. Report title
3. Edition date, as printed
4. URL
5. Locator: page, section, article, table, figure, or heading
6. Claim, in the publisher's words
7. Quantity
8. Unit
9. Horizon or year, if the claim has one
10. Evidence type: survey sentiment, measured series, expert judgment, scenario, or a model fitted to a survey
11. Sample size, respondent type, fieldwork dates, and weighting, or "not stated"
12. Disclosure sentence, or "none in the section opened"
13. Gate: KEEP, CONTESTED, or DROP, and the reason

## Sequence

1. Find the report on the publisher's own site. Fill fields 1–5.
2. Extract each dated claim. Fill fields 6–12. If a field is missing on the page, write "not stated". Do not fill it from another site.
3. Gate the claim in field 13.
   - KEEP when the quote or number is at that locator on the publisher URL you opened.
   - CONTESTED when two such sources disagree. Keep both rows. Do not collapse them.
   - DROP when the claim is unsupported, misquoted, or not openable; when the only copy is a mirror or a staging host; when rates from different populations, questions, or years are averaged; or when a "could" range with no outcome year is scored against a later statistic.
4. Compare across publishers only after the gate. A shared theme is not agreement on a number. Put two KEEP rows side by side only when the population, the quantity, and the horizon match.
5. Set a forecast beside a later outcome only when the forecast names a quantity, a unit, and a year, and a later primary measurement reports that same quantity. If the year has not arrived, leave the forecast unscored. An unscored forecast can still be KEEP as a statement of what the publisher wrote.

## Stop a pass

Stop after three consecutive cycles with no new KEEP, when every question in `research-brief.md` has a gate, or after six cycles, whichever comes first.
