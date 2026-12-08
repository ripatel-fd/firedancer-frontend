import styles from "./toast.module.css";
import { Text } from "@radix-ui/themes";
import { SocketState } from "../../api/ws/types";
import { useState } from "react";
import { useMount, usePrevious } from "react-use";
import { useAtomValue } from "jotai";
import { socketStateAtom } from "../../api/ws/atoms";
import clsx from "clsx";

function getToastProps(state?: SocketState, previousState?: SocketState) {
  if (!state) return;

  if (state === SocketState.Disconnected) {
    return { className: styles.disconnected, text: "validator disconnected." };
  }
  if (state === SocketState.Connecting) {
    return { className: styles.connecting, text: `validator connecting...` };
  }

  return getToastProps(previousState);
}

export default function Toast() {
  const socketState = useAtomValue(socketStateAtom);
  const prevSocketState = usePrevious(socketState);

  const [isInit, setIsInit] = useState(true);

  useMount(() => {
    setTimeout(() => setIsInit(false), 3_000);
  });

  const isVisible =
    !isInit &&
    (socketState === SocketState.Connecting ||
      socketState === SocketState.Disconnected);

  const props = getToastProps(socketState, prevSocketState);
  if (!props) return;

  return (
    <div className={clsx(styles.container, isVisible && styles.visible)}>
      <div className={`${styles.toast} ${props.className}`}>
        <Text className={styles.text}>{props.text}</Text>
      </div>
    </div>
  );
}
