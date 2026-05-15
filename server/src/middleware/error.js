export const notFound = (req, res) =>
  res.status(404).json({ error: `Not found: ${req.method} ${req.path}` });

export const onError = (err, _req, res, _next) => {
  console.error("[error]", err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
};
