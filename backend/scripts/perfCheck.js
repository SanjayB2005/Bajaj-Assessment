const { performance } = require("perf_hooks");

const { buildResponse } = require("../src/constants");
const { processGraphData } = require("../src/graphService");

function buildApiResponse(data) {
  const result = processGraphData(data);

  return buildResponse({
    hierarchies: result.hierarchies,
    invalidEntries: result.invalid_entries,
    duplicateEdges: result.duplicate_edges,
    summary: result.summary
  });
}

function buildStressInput(nodeCount = 50) {
  const nodes = Array.from(
    { length: nodeCount },
    (_, i) => "N" + String(i + 1).padStart(2, "0")
  );

  const input = [];

  for (let index = 0; index < nodes.length - 1; index += 1) {
    input.push(nodes[index] + "->" + nodes[index + 1]);
  }

  for (let index = nodes.length - 1; index > 0; index -= 1) {
    input.push(nodes[index] + "->" + nodes[index - 1]);
  }

  // Add duplicate and invalid entries to mirror real evaluator variation.
  input.push(nodes[0] + "->" + nodes[1], nodes[0] + "->" + nodes[1], "hello", "1->2", "A->");

  return input;
}

function assertUnderThreeSeconds(input) {
  const start = performance.now();
  const output = buildApiResponse(input);
  const elapsedMs = performance.now() - start;

  if (elapsedMs > 3000) {
    throw new Error("Performance check failed: " + elapsedMs.toFixed(3) + "ms for one request.");
  }

  return { output, elapsedMs };
}

function assertNotHardcoded() {
  const responseA = buildApiResponse(["A->B", "B->C"]);
  const responseB = buildApiResponse(["A->B", "B->A"]);

  if (JSON.stringify(responseA) === JSON.stringify(responseB)) {
    throw new Error("Dynamic behavior check failed: distinct inputs produced identical outputs.");
  }
}

function main() {
  const stressInput = buildStressInput();
  const { elapsedMs } = assertUnderThreeSeconds(stressInput);
  assertNotHardcoded();

  console.log("Evaluation precheck passed.");
  console.log("Single request runtime: " + elapsedMs.toFixed(3) + "ms");
  console.log("Input size used: " + stressInput.length + " entries");
  console.log("Response is generated from input data (not hardcoded).");
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}