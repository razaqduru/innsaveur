import type {
  DataWorkerRequest,
  DataWorkerResponse,
} from "./types";

self.onmessage = (event: MessageEvent<DataWorkerRequest>) => {
  if (event.data.type !== "COUNT") return;

  const response: DataWorkerResponse = {
    type: "COUNT_RESULT",
    count: event.data.items.length,
  };

  self.postMessage(response);
};

export {};
