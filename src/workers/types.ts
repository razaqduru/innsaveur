export interface SearchWorkerRequest {
  type: "SEARCH";
  items: string[];
  query: string;
}

export interface SearchWorkerResponse {
  type: "SEARCH_RESULT";
  results: string[];
}

export interface DataWorkerRequest {
  type: "COUNT";
  items: unknown[];
}

export interface DataWorkerResponse {
  type: "COUNT_RESULT";
  count: number;
}
