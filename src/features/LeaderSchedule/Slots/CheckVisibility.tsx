import { useEffect, useRef, type PropsWithChildren } from "react";

interface CheckVisibilityCardProps {
  slot: number;
  lastCardSlot: number;
  setCardCount: (dir: "increase" | "decrease") => void;
}

function InView({
  onChange,
  children,
}: PropsWithChildren<{ onChange: (inView: boolean) => void }>) {
  const ref = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        onChangeRef.current(entry.isIntersecting);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{children}</div>;
}

export default function CheckVisibilityCard({
  slot,
  lastCardSlot,
  setCardCount,
  children,
}: PropsWithChildren<CheckVisibilityCardProps>) {
  if (slot !== lastCardSlot) {
    return children;
  }

  return (
    <>
      <InView
        onChange={(inView) => {
          if (!inView) {
            setCardCount("decrease");
          }
        }}
      >
        {children}
      </InView>
      <InView
        onChange={(inView) => {
          if (inView) {
            setCardCount("increase");
          }
        }}
      />
    </>
  );
}
