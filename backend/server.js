const express = require("express");
const cors = require("cors");

const { DEFAULT_SUMMARY, buildResponse } = require("./src/constants");
const { processGraphData } = require("./src/graphService");

const app = express();

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "1mb" }));

app.post("/bfhl", (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json(
      buildResponse({
        summary: DEFAULT_SUMMARY,
        error: "Content-Type must be application/json."
      })
    );
  }

  if (!req.body || !Array.isArray(req.body.data)) {
    return res.status(400).json(
      buildResponse({
        summary: DEFAULT_SUMMARY,
        error: "Request body must be an object with a data array."
      })
    );
  }

  const result = processGraphData(req.body.data);

  return res.status(200).json(
    buildResponse({
      hierarchies: result.hierarchies,
      invalidEntries: result.invalid_entries,
      duplicateEdges: result.duplicate_edges,
      summary: result.summary
    })
  );
});

app.use((req, res) => {
  return res.status(404).json(
    buildResponse({
      summary: DEFAULT_SUMMARY,
      error: "Route not found. Use POST /bfhl."
    })
  );
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json(
      buildResponse({
        summary: DEFAULT_SUMMARY,
        error: "Invalid JSON payload."
      })
    );
  }

  console.error(error);

  return res.status(500).json(
    buildResponse({
      summary: DEFAULT_SUMMARY,
      error: "Internal server error."
    })
  );
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`SRM Graph API listening on port ${PORT}`);
});
