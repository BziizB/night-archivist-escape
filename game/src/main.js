// Placeholder entry point. The full game is built in this session; this stub keeps
// the repository valid (game/index.html present) until the real modules land.
export function bootStub() {
  const el = document.getElementById('message');
  if (el) el.textContent = 'The Night Archivist — build in progress.';
}
bootStub();
