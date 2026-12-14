import { Fragment } from "react";

/** Lower-case and drop Vietnamese accents one character at a time, so indexes still match the original text. */
function fold(text: string): string {
  let out = "";
  for (const ch of text.normalize("NFC")) {
    const lower = ch.toLowerCase();
    const base = lower === "đ" ? "d" : lower.normalize("NFD").replace(/\p{M}+/gu, "");
    out += base.length === 1 ? base : lower.length === 1 ? lower : " ";
  }
  return out;
}

/** Words of a search, folded the same way. */
export function searchTerms(query: string | undefined): string[] {
  if (!query) return [];
  return Array.from(new Set(fold(query).split(/[^\p{L}\p{N}]+/u).filter((t) => t.length > 0))).slice(0, 8);
}

/** Wraps every place a search word appears (accents optional) in <mark>, as in the search results design. */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const source = text.normalize("NFC");
  const folded = fold(source);
  const hits: boolean[] = new Array(source.length).fill(false);
  for (const term of terms) {
    let from = folded.indexOf(term);
    while (from !== -1) {
      for (let i = from; i < from + term.length; i++) hits[i] = true;
      from = folded.indexOf(term, from + term.length);
    }
  }
  const parts: { text: string; hit: boolean }[] = [];
  const chars = Array.from(source);
  // Array.from splits by code point; Vietnamese text in NFC has no surrogate pairs, so indexes line up.
  if (chars.length !== source.length) return <>{text}</>;
  chars.forEach((ch, i) => {
    const last = parts[parts.length - 1];
    if (last && last.hit === hits[i]) last.text += ch;
    else parts.push({ text: ch, hit: hits[i] });
  });
  return (
    <>
      {parts.map((p, i) =>
        p.hit ? (
          <mark key={i} className="bg-accent/30 text-on-surface px-0.5 rounded-sm">
            {p.text}
          </mark>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
}
