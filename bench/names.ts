/** What the templates may use. */
export const names = {
  first_name: "text",
  nickname: { kind: "text", optional: true },
  school: "text",
  start_date: "text",
  approved: "yes-no",
  id: "text",
  students: { list: { name: "text", grade: "number" }, optional: true },
} as const;
