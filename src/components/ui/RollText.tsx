/* components/ui/RollText.tsx: text that rolls up on hover (the nav links). */

export function RollText({ text }: { text: string }) {
  return (
    <span className="roll">
      <span className="roll__a">{text}</span>
      <span className="roll__b" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
