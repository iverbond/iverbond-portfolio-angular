// Point d'entrée pour cPanel (« Setup Node.js App » > Application startup file : app.cjs).
// Passenger charge les fichiers en CommonJS : on importe ici le serveur écrit en modules ES.
import('./server/index.js').catch((err) => {
  console.error(err);
  process.exit(1);
});
