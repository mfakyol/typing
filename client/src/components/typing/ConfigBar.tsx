import type { ReactNode } from "react";
import type { TestConfig } from "@/types/typing";
import { t } from "@/i18n/strings";

const TIME_AMOUNTS = [15, 30, 60, 120];
const WORD_AMOUNTS = [10, 25, 50, 100];

interface Props {
  config: TestConfig;
  onChange: (c: TestConfig) => void;
}

function Item({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="mono rounded px-2.5 py-1 text-sm transition"
      style={{ color: active ? "var(--main)" : "var(--sub)" }}
    >
      {children}
    </button>
  );
}

export function ConfigBar({ config, onChange }: Props) {
  const amounts = config.type === "time" ? TIME_AMOUNTS : WORD_AMOUNTS;
  const set = (patch: Partial<TestConfig>) => onChange({ ...config, ...patch });

  return (
    <div
      className="mono mx-auto flex flex-wrap items-center justify-center gap-1 rounded-lg px-3 py-2 text-sm"
      style={{ background: "var(--sub-alt)" }}
    >
      <Item active={config.punctuation} onClick={() => set({ punctuation: !config.punctuation })}>
        {t.config.punctuation}
      </Item>
      <Item active={config.numbers} onClick={() => set({ numbers: !config.numbers })}>
        {t.config.numbers}
      </Item>
      <span style={{ color: "var(--sub-alt)" }}>|</span>
      <Item active={config.type === "time"} onClick={() => set({ type: "time", amount: 30 })}>
        {t.config.time}
      </Item>
      <Item active={config.type === "words"} onClick={() => set({ type: "words", amount: 25 })}>
        {t.config.words}
      </Item>
      <span style={{ color: "var(--sub-alt)" }}>|</span>
      {amounts.map((a) => (
        <Item key={a} active={config.amount === a} onClick={() => set({ amount: a })}>
          {a}
        </Item>
      ))}
    </div>
  );
}
