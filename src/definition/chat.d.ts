import type { Character } from './character'

type TS_TYPE = number | string;

export interface Conversation {
  conversation: string;
  image: string;
  message: {
    content: string;
    ts: TS_TYPE;
  };
  paid: boolean,
  sku: string,
  topic: string[];
  type: {
    type: string;
  }
}

export interface MessageType1{
  content: string;
  ts: TS_TYPE;
  type: 1;
}

export interface MessageType2{
  conversation: string;
  finished: boolean;
  message: MessageType1
  ts: TS_TYPE;
  type: 0;
}

export interface Chat {
  info: Character;
  init: Conversation;
  messages: (MessageType1 | MessageType2)[];
  ts: TS_TYPE;
  model?: string;
}
