/** The templates and data of docs/benchmark-rules.md. Only `&` and `<` in the data need escaping. */
export type CaseName = "title" | "link" | "condition" | "list10" | "list1000";

const students = (length: number): { name: string; grade: number }[] =>
  Array.from({ length }, (_, index) => ({ name: `Student & ${index}`, grade: index % 12 }));

const people = {
  first_name: "Ann & Bo",
  nickname: "",
  school: "North <Hill",
  start_date: "January 5, 2027",
  approved: true,
  id: "a1b2",
};

export const DATA = {
  title: people,
  link: people,
  condition: people,
  list10: { ...people, students: students(10) },
  list1000: { ...people, students: students(1000) },
};

export type Data = (typeof DATA)[CaseName] & {
  readonly students?: readonly { readonly name: string; readonly grade: number }[];
};

export const CASES = Object.keys(DATA).filter((name): name is CaseName => name in DATA);

const escape = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

/** What every engine must write, worked out without any of them. */
export function expected(name: CaseName, isEscaped = true): string {
  const data: Data = DATA[name];
  const write = isEscaped ? escape : (text: string): string => text;
  switch (name) {
    case "title":
      return `${write(data.first_name)} at ${write(data.school)}, ${data.start_date}`;
    case "link":
      return `https://school.example/s/${data.id}/edit`;
    case "condition":
      return `<p>Hello ${write(data.first_name)},</p><p>Your place is confirmed. School starts on ${data.start_date}.</p><p>See you soon at ${write(data.school)}!</p>`;
    case "list10":
    case "list1000": {
      const items = (data.students ?? []).map(
        (one) => `<li>${write(one.name)}: grade ${one.grade}</li>`,
      );
      return `<p>Hello ${write(data.first_name)},</p><ul>${items.join("")}</ul>`;
    }
  }
}
