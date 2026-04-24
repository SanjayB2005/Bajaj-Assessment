const IDENTITY = Object.freeze({
  user_id: "sanjaybaskaran_01012004",
  email_id: "sanjaybaskaran@srmist.edu.in",
  college_roll_number: "RA2311003020564"
});

const DEFAULT_SUMMARY = Object.freeze({
  total_trees: 0,
  total_cycles: 0,
  largest_tree_root: ""
});

function buildResponse({
  hierarchies = [],
  invalidEntries = [],
  duplicateEdges = [],
  summary = DEFAULT_SUMMARY,
  error = ""
}) {
  const response = {
    user_id: IDENTITY.user_id,
    email_id: IDENTITY.email_id,
    college_roll_number: IDENTITY.college_roll_number,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: summary.total_trees ?? 0,
      total_cycles: summary.total_cycles ?? 0,
      largest_tree_root: summary.largest_tree_root ?? ""
    }
  };

  if (error) {
    response.error = error;
  }

  return response;
}

module.exports = {
  IDENTITY,
  DEFAULT_SUMMARY,
  buildResponse
};
