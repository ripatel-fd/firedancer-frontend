import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

interface Size {
  width: number;
  height: number;
}

interface AutoSizerProps {
  children: (size: Size) => ReactNode;
}

function measureParent(parent: HTMLElement): Size {
  const style = window.getComputedStyle(parent);
  const paddingLeft = parseFloat(style.paddingLeft) || 0;
  const paddingRight = parseFloat(style.paddingRight) || 0;
  const paddingTop = parseFloat(style.paddingTop) || 0;
  const paddingBottom = parseFloat(style.paddingBottom) || 0;
  return {
    width: Math.max(0, parent.clientWidth - paddingLeft - paddingRight),
    height: Math.max(0, parent.clientHeight - paddingTop - paddingBottom),
  };
}

export default function AutoSizer({ children }: AutoSizerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;

    const update = () => {
      const next = measureParent(parent);
      setSize((prev) =>
        prev.width === next.width && prev.height === next.height ? prev : next,
      );
    };

    update();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ overflow: "visible", height: 0, width: 0 }}>
      {size.width > 0 && size.height > 0 ? children(size) : null}
    </div>
  );
}
