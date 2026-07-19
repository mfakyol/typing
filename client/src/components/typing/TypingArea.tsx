import { useLayoutEffect, useRef, useState } from "react";

interface Props {
  words: string[];
  typed: string[];
  active: number;
}

function Caret() {
  return (
    <span
      className="caret"
      style={{
        display: "inline-block",
        width: 2,
        height: "1.4em",
        margin: "0 -1px",
        verticalAlign: "text-bottom",
        background: "var(--caret)",
        borderRadius: 1,
      }}
    />
  );
}

function Char({ ch, color }: { ch: string; color: string }) {
  return <span style={{ color }}>{ch}</span>;
}

export function TypingArea({ words, typed, active }: Props) {
  const activeRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  // Keep the active word's line near the top (vertical scroll like Monkeytype).
  useLayoutEffect(() => {
    const el = activeRef.current;
    if (el) setOffset(el.offsetTop);
  }, [active, words]);

  return (
    <div
      className="mono relative mx-auto w-full max-w-4xl overflow-hidden"
      style={{ height: "7.8rem", fontSize: "1.6rem", lineHeight: "2.6rem" }}
    >
      <div
        className="flex flex-wrap content-start"
        style={{ transform: `translateY(${-offset}px)`, transition: "transform 0.15s ease" }}
      >
        {words.map((word, i) => {
          const typ = typed[i] ?? "";
          const isActive = i === active;
          const len = Math.max(word.length, typ.length);
          const nodes = [];
          for (let j = 0; j < len; j++) {
            if (isActive && j === typ.length) nodes.push(<Caret key={`c${j}`} />);
            let color = "var(--sub)"; // untyped
            let ch = word[j] ?? "";
            if (j < typ.length) {
              if (j < word.length) color = typ[j] === word[j] ? "var(--text)" : "var(--error)";
              else {
                color = "var(--error-extra)";
                ch = typ[j];
              }
            }
            nodes.push(<Char key={j} ch={ch} color={color} />);
          }
          if (isActive && typ.length >= len) nodes.push(<Caret key="cend" />);

          return (
            <span
              key={i}
              ref={isActive ? activeRef : undefined}
              style={{ marginRight: "0.6em" }}
            >
              {nodes}
            </span>
          );
        })}
      </div>
    </div>
  );
}
