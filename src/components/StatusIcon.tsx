import { Flex, Tooltip } from "@radix-ui/themes";
import { useAtomValue } from "jotai";
import { useRef, useState } from "react";
import { getSlotStatus, slotDurationAtom } from "../atoms";
import { isAlpenglowAtom } from "../api/atoms";
import { useRafLoop } from "react-use";

import processedIcon from "../assets/check_outline.svg";
import processedSkippedIcon from "../assets/check_outline_skipped.svg";
import optimisticalyConfirmedIcon from "../assets/check_fill.svg";
import optimisticalyConfirmedSkippedIcon from "../assets/check_fill_skipped.svg";
import rootedIcon from "../assets/rooted.svg";
import rootedSkippedIcon from "../assets/rooted_skipped.svg";
import finalizedIcon from "../assets/finalized.svg";
import finalizedSkippedIcon from "../assets/finalized_skipped.svg";
import notarizedIcon from "../assets/notarized.svg";
import notarizedSkippedIcon from "../assets/notarized_skipped.svg";
import skippedIcon from "../assets/skipped.svg";

import {
  circularProgressPathColor,
  circularProgressTrailColor,
} from "../colors";

import styles from "./statusIcon.module.css";
import clsx from "clsx";
import type { SlotLevel } from "../api/types";

type IconSize = "small" | "large";
type IconInfo = { src: string; alt: string };

function getIconInfo(
  status: SlotLevel,
  isAlpenglow: boolean | undefined,
  isSkipped: boolean | undefined,
): IconInfo | null {
  const skipSuffix = isSkipped ? " (skipped)" : "";
  switch (status) {
    case "incomplete":
      return isSkipped ? { src: skippedIcon, alt: "Slot was skipped" } : null;
    case "completed":
      return {
        src: isSkipped ? processedSkippedIcon : processedIcon,
        alt:
          (isAlpenglow ? "Slot was replayed" : "Slot was processed") +
          skipSuffix,
      };
    case "optimistically_confirmed":
      return {
        src: isSkipped
          ? optimisticalyConfirmedSkippedIcon
          : optimisticalyConfirmedIcon,
        alt: "Slot was optimistically confirmed" + skipSuffix,
      };
    case "notarized":
    case "skip_notarized":
      return {
        src: isSkipped ? notarizedSkippedIcon : notarizedIcon,
        alt: "Slot was notarized" + skipSuffix,
      };
    case "rooted":
    case "finalized":
    case "skipped":
      return {
        src: isSkipped
          ? isAlpenglow
            ? finalizedSkippedIcon
            : rootedSkippedIcon
          : isAlpenglow
            ? finalizedIcon
            : rootedIcon,
        alt:
          (isAlpenglow ? "Slot was finalized" : "Slot was rooted") + skipSuffix,
      };
  }
}

export function StatusIcon({
  slot,
  isCurrent,
  size,
  isSkipped,
}: {
  slot: number;
  isCurrent: boolean;
  size: IconSize;
  isSkipped?: boolean;
}) {
  const status = useAtomValue(getSlotStatus(slot));
  const isAlpenglow = useAtomValue(isAlpenglowAtom);

  if (isCurrent) return <LoadingIcon size={size} />;

  const info = getIconInfo(status, isAlpenglow, isSkipped);
  if (!info) return <PlaceholderIcon size={size} />;

  return (
    <Tooltip content={info.alt}>
      <img src={info.src} alt={info.alt} className={styles[`${size}Icon`]} />
    </Tooltip>
  );
}

export function PlaceholderIcon({ size }: { size: IconSize }) {
  return <div className={styles[`${size}Icon`]} />;
}

const loadingStrokeWidth = 25;
const loadingRadius = 50 - loadingStrokeWidth / 2;
const loadingCircumference = 2 * Math.PI * loadingRadius;

export function LoadingIcon({ size }: { size: IconSize }) {
  const startRef = useRef(performance.now());
  const slotDuration = useAtomValue(slotDurationAtom);
  const [progress, setProgress] = useState(0);

  useRafLoop(() => {
    if (progress >= 100) return;

    const diff = performance.now() - startRef.current;
    const newProgress = Math.min(Math.floor((diff / slotDuration) * 100), 100);
    setProgress(newProgress);
  });

  const dashOffset = loadingCircumference * (1 - progress / 100);

  return (
    <Flex
      className={clsx(styles[`${size}Icon`])}
      align="center"
      justify="center"
    >
      <svg
        className={clsx(styles[`${size}Loading`])}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          cx={50}
          cy={50}
          r={loadingRadius}
          fill="none"
          stroke={circularProgressTrailColor}
          strokeWidth={loadingStrokeWidth}
        />
        <circle
          cx={50}
          cy={50}
          r={loadingRadius}
          fill="none"
          stroke={circularProgressPathColor}
          strokeWidth={loadingStrokeWidth}
          strokeLinecap="round"
          strokeDasharray={loadingCircumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 50 50)"
        />
      </svg>
    </Flex>
  );
}
