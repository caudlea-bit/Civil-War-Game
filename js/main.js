// ─── Entry Point ──────────────────────────────────────────────────────────────
(function () {
  const game = new GameState();
  const ui   = new UI(game);
  ui.render();
})();
