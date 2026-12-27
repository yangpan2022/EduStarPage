/* Talks to public/api/courses.php. Errors carry the server's short code as their message. */
export async function ask(body) {
  let response;
  try {
    response = await fetch("/api/courses.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("offline");
  }
  const answer = await response.json().catch(() => ({ error: "server" }));
  if (answer.error) throw new Error(answer.error);
  return answer;
}
export const remoteSource = (meta, member) => ({
  meta,
  member,
  remote: true,
  search: (q, from) => ask({ a: "search", ...q, from }),
  get: async (ids, qual) => (await ask({ a: "get", ids, qual })).rows,
});
