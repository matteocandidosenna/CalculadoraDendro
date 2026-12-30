export default async function teardown() {
  // End our fixture cleanly on Windows without relying on process-tree commands.
  await fetch('http://127.0.0.1:4173/__test__/shutdown', { method: 'POST' });
}
