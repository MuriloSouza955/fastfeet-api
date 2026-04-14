export function bearer(token: string) {
  return { authorization: `Bearer ${token}` };
}
