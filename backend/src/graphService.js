const EDGE_PATTERN = /^([A-Z][A-Z0-9]*)->([A-Z][A-Z0-9]*)$/;

function parseEdge(entry) {
  if (typeof entry !== "string") {
    return null;
  }

  const match = EDGE_PATTERN.exec(entry);
  if (!match) {
    return null;
  }

  const parent = match[1];
  const child = match[2];

  if (parent === child) {
    return null;
  }

  return { parent, child, edge: entry };
}

function buildTree(node, adjacency) {
  const children = adjacency.get(node) ?? [];
  const branch = {};

  for (const child of children) {
    branch[child] = buildTree(child, adjacency);
  }

  return branch;
}

function getMaxDepth(node, adjacency) {
  const children = adjacency.get(node) ?? [];

  if (children.length === 0) {
    return 1;
  }

  let maxChildDepth = 0;

  for (const child of children) {
    const childDepth = getMaxDepth(child, adjacency);
    if (childDepth > maxChildDepth) {
      maxChildDepth = childDepth;
    }
  }

  return maxChildDepth + 1;
}

function findComponent(startNode, undirected, visitedUndirected) {
  const stack = [startNode];
  const componentNodes = [];

  visitedUndirected.add(startNode);

  while (stack.length > 0) {
    const current = stack.pop();
    componentNodes.push(current);

    const neighbors = undirected.get(current) ?? new Set();
    for (const neighbor of neighbors) {
      if (!visitedUndirected.has(neighbor)) {
        visitedUndirected.add(neighbor);
        stack.push(neighbor);
      }
    }
  }

  return componentNodes;
}

function getLexicographicallySmallestNode(nodes) {
  let smallest = "";

  for (const node of nodes) {
    if (smallest === "" || node.localeCompare(smallest) < 0) {
      smallest = node;
    }
  }

  return smallest;
}

function hasDirectedCycle(componentNodes, adjacency) {
  const componentSet = new Set(componentNodes);
  const visitState = new Map();

  for (const node of componentNodes) {
    visitState.set(node, 0);
  }

  function visit(node) {
    visitState.set(node, 1);

    const children = adjacency.get(node) ?? [];
    for (const child of children) {
      if (!componentSet.has(child)) {
        continue;
      }

      const state = visitState.get(child) ?? 0;

      if (state === 1) {
        return true;
      }

      if (state === 0 && visit(child)) {
        return true;
      }
    }

    visitState.set(node, 2);
    return false;
  }

  for (const node of componentNodes) {
    if ((visitState.get(node) ?? 0) === 0 && visit(node)) {
      return true;
    }
  }

  return false;
}

function processGraphData(rawData) {
  const data = Array.isArray(rawData) ? rawData : [];
  const invalidEntries = [];
  const duplicateEdges = [];

  const seenEdges = new Set();
  const duplicateSeen = new Set();
  const childToParent = new Map();

  const adjacency = new Map();
  const allNodes = new Set();
  const childNodes = new Set();
  const acceptedEdges = [];

  for (const entry of data) {
    const parsed = parseEdge(entry);

    if (!parsed) {
      invalidEntries.push(entry);
      continue;
    }

    if (seenEdges.has(parsed.edge)) {
      if (!duplicateSeen.has(parsed.edge)) {
        duplicateSeen.add(parsed.edge);
        duplicateEdges.push(parsed.edge);
      }
      continue;
    }

    seenEdges.add(parsed.edge);

    if (childToParent.has(parsed.child)) {
      continue;
    }

    childToParent.set(parsed.child, parsed.parent);

    if (!adjacency.has(parsed.parent)) {
      adjacency.set(parsed.parent, []);
    }

    adjacency.get(parsed.parent).push(parsed.child);

    allNodes.add(parsed.parent);
    allNodes.add(parsed.child);
    childNodes.add(parsed.child);

    acceptedEdges.push([parsed.parent, parsed.child]);
  }

  const undirected = new Map();
  for (const node of allNodes) {
    undirected.set(node, new Set());
  }

  for (const [parent, child] of acceptedEdges) {
    undirected.get(parent).add(child);
    undirected.get(child).add(parent);
  }

  const hierarchies = [];
  const visitedUndirected = new Set();

  const nodes = [...allNodes];

  for (const node of nodes) {
    if (visitedUndirected.has(node)) {
      continue;
    }

    const componentNodes = findComponent(node, undirected, visitedUndirected);

    if (hasDirectedCycle(componentNodes, adjacency)) {
      hierarchies.push({
        root: getLexicographicallySmallestNode(componentNodes),
        tree: {},
        has_cycle: true
      });
      continue;
    }

    const roots = componentNodes.filter((candidate) => !childNodes.has(candidate));

    for (const root of roots) {
      const tree = {
        [root]: buildTree(root, adjacency)
      };

      hierarchies.push({
        root,
        tree,
        depth: getMaxDepth(root, adjacency)
      });
    }
  }

  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = "";
  let largestDepth = 0;

  for (const hierarchy of hierarchies) {
    if (hierarchy.has_cycle) {
      totalCycles += 1;
      continue;
    }

    totalTrees += 1;

    if (
      hierarchy.depth > largestDepth ||
      (hierarchy.depth === largestDepth &&
        (largestTreeRoot === "" || hierarchy.root.localeCompare(largestTreeRoot) < 0))
    ) {
      largestDepth = hierarchy.depth;
      largestTreeRoot = hierarchy.root;
    }
  }

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: totalTrees === 0 ? "" : largestTreeRoot
    }
  };
}

module.exports = {
  processGraphData
};