import { createContext } from "react";
import type { SendMessage } from "./types";
import type { FromWorkerMessage } from "../worker/types";

export const messageEventType = "m";

type MessageListener = (msg: FromWorkerMessage) => void;

export class MessageEmitter {
  private listeners = new Set<MessageListener>();

  addListener(_event: typeof messageEventType, listener: MessageListener) {
    this.listeners.add(listener);
    return this;
  }

  removeListener(_event: typeof messageEventType, listener: MessageListener) {
    this.listeners.delete(listener);
    return this;
  }

  emit(_event: typeof messageEventType, msg: FromWorkerMessage) {
    for (const listener of [...this.listeners]) {
      listener(msg);
    }
    return this.listeners.size > 0;
  }
}

export interface ConnectionContextType {
  emitter: MessageEmitter;
  sendMessage: SendMessage;
}

export const defaultCtxValue: ConnectionContextType = {
  emitter: new MessageEmitter(),
  sendMessage(_msg) {
    // noop
  },
};

export const ConnectionContext = createContext(defaultCtxValue);
