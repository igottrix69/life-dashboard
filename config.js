// ============================================================
// Site lock configuration
// The PIN itself is never stored here — only its SHA-256 hash.
// To change the PIN: hash "cc-2026" + newPin with SHA-256 and
// replace pinHash below (or ask Claude to do it), then redeploy.
// ============================================================
const LOCK_CONFIG = {
  enabled: true,
  salt: 'cc-2026',
  pinLen: 6,
  pinHash: '28ca3337f42a2ba8984b3f78f2f64962b0dfe44341e9fb2bf48d7b9c36257cd2',
};
