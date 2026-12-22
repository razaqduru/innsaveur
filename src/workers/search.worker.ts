import type {
  SearchWorkerRequest,
  SearchWorkerResponse,
} from "./types";

self.onmessage = (event: MessageEvent<SearchWorkerRequest>) => {
  const { type, items, query } = event.data;

  if (type !== "SEARCH") return;

  const normalizedQuery = query.trim().toLowerCase();

  const results = items.filter((item) =>
    item.toLowerCase().includes(normalizedQuery)
  );

  const response: SearchWorkerResponse = {
    type: "SEARCH_RESULT",
    results,
  };

  self.postMessage(response);
};

export {};
