export function getBasicAuthHeader(username: string, password: string): string {
  const base64Credentials = Buffer.from(`${username}:${password}`).toString(
    'base64',
  );

  return `Basic ${base64Credentials}`;
}
