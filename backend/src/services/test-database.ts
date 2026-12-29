/** Vrai seulement pour une base locale dont le nom finit par « _test ». */
export function isTestDatabase(address = process.env['DATABASE_URL']) {
  if (!address) return false;
  const url = new URL(address);
  return (
    ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    url.pathname.endsWith('_test')
  );
}
