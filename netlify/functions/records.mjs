import { getStore } from "@netlify/blobs";
import { createRecordsApi } from "../../lib/netlify-api.mjs";

const api = createRecordsApi({
  openStore: () => getStore({ name: "seat-records", consistency: "strong" }),
});

export default (request) => api.records(request);

export const config = { path: "/api/records" };
