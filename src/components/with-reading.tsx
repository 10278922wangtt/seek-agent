export function WithReading({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} className={lineIndex === 0 ? "block" : "mt-1 block"}>
          {line.split(/（([^）]+)）/g).map((part, index) =>
            index % 2 === 1 ? (
              <span key={index} className="mx-0.5 text-[0.85em] opacity-75">
                （{part}）
              </span>
            ) : (
              <span key={index}>{part}</span>
            ),
          )}
        </span>
      ))}
    </>
  );
}
