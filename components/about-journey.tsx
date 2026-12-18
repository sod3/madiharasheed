import type { ReactNode } from "react";
import { Copy, Photo } from "./editorial";

type Milestone = { date: string; title: string; body: string };
type ChapterPart =
  | { kind: "timeline"; items: Milestone[] }
  | { kind: "copy" | "quote"; source: string };

const paragraphBreak = /\r?\n[ \t]*\r?\n/;

function readChapter(source: string) {
  const [first, ...rest] = source.trim().split(/\r?\n[ \t]*\r?\n(?=## |> )/);
  const startsWithHeadingOrQuote = /^(## |> )/.test(first);
  const [lead = "", ...remainingIntro] = startsWithHeadingOrQuote ? [] : first.split(paragraphBreak);
  const parts: ChapterPart[] = [];
  if (remainingIntro.length) parts.push({ kind: "copy", source: remainingIntro.join("\n\n") });

  for (const block of startsWithHeadingOrQuote ? [first, ...rest] : rest) {
    const [heading, ...body] = block.split(/\r?\n/);
    const match = /^## (.+?) *\| *(\S.*)$/.exec(heading);
    if (match && /\b\d{4}\b/.test(match[1])) {
      const milestone = { date: match[1].trim(), title: match[2].trim(), body: body.join("\n").trim() };
      const lastPart = parts.at(-1);
      if (lastPart?.kind === "timeline") lastPart.items.push(milestone);
      else parts.push({ kind: "timeline", items: [milestone] });
    } else if (heading.startsWith("> ")) {
      const [quote, ...followingCopy] = block.split(paragraphBreak);
      parts.push({ kind: "quote", source: quote.replace(/^> /gm, "").trim() });
      if (followingCopy.length) parts.push({ kind: "copy", source: followingCopy.join("\n\n") });
    } else {
      parts.push({ kind: "copy", source: block });
    }
  }

  return { lead, parts };
}

export function JourneyChapter({ id, title, source, photo, author }: {
  id: string;
  title: ReactNode;
  source: string;
  photo: { src: string; alt: string };
  author: string;
}) {
  const { lead, parts } = readChapter(source);

  return (
    <section className="about-chapter about-journey" id={id} aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"} data-reveal="">{title}</h2>
      <div className="journey-opening">
        {lead && <Copy source={lead} />}
        <figure className="journey-photo">
          <div className="editorial-photo">
            <Photo
              src={photo.src}
              alt={photo.alt}
              sizes="(max-width: 44rem) 89vw, (max-width: 60rem) 70vw, (max-width: 90rem) 31vw, 28rem"
            />
          </div>
          <figcaption>Editorial image</figcaption>
        </figure>
      </div>
      {!!parts.length && (
        <div className="journey-sections">
          {parts.map((part, index) => {
            if (part.kind === "timeline") {
              return (
                <ol className="journey-milestones" role="list" aria-label="Milestones" key={index}>
                  {part.items.map(({ date, title: milestoneTitle, body }, itemIndex) => (
                    <li key={itemIndex}>
                      <p className="journey-date">{date}</p>
                      <div className="journey-milestone-copy">
                        <h3>{milestoneTitle}</h3>
                        {body && <Copy source={body} />}
                      </div>
                    </li>
                  ))}
                </ol>
              );
            }
            if (part.kind === "quote") {
              return (
                <figure className="about-quote journey-quote" key={index}>
                  <blockquote>“{part.source}”</blockquote>
                  <figcaption>{author}</figcaption>
                </figure>
              );
            }
            return <Copy source={part.source} key={index} />;
          })}
        </div>
      )}
    </section>
  );
}
