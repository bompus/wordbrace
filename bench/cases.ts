/** The templates and data of docs/benchmark-rules.md. Only `&` and `<` in the data need escaping. */
export type CaseName = "title" | "link" | "condition" | "list10" | "list1000" | "designed";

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

type WithStudents = typeof people & { readonly students: ReturnType<typeof students> };
let ten: WithStudents | undefined;
let thousand: WithStudents | undefined;

export const DATA = {
  title: people,
  link: people,
  condition: people,
  // Made when they are asked for, so that a process that renders a title does not make them.
  get list10() {
    return (ten ??= { ...people, students: students(10) });
  },
  get list1000() {
    return (thousand ??= { ...people, students: students(1000) });
  },
  designed: people,
};

export type Data = (typeof DATA)[CaseName] & {
  readonly students?: readonly { readonly name: string; readonly grade: number }[];
};

export const CASES = Object.keys(DATA).filter((name): name is CaseName => name in DATA);

const SANS = "font-family:Arial,Helvetica,sans-serif";
const CLASSES = Array.from(
  { length: 24 },
  (_, index) =>
    `      .column-${index} { width: ${(index + 1) * 25}px !important; padding: 0 ${index}px; }\n`,
).join("");
const OUTLOOK =
  '<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->';

/** An e-mail as design tools write it: styles for phones, tables with styles in each tag, and a comment for Outlook. */
export function designed(
  value: (name: "first_name" | "school" | "start_date") => string,
  id: string,
): string {
  const row = (inner: string): string =>
    `        <tr>\n          <td align="left" valign="top" style="padding:0 24px 16px 24px;${SANS};font-size:16px;line-height:24px;color:#333333;">${inner}</td>\n        </tr>\n`;
  const rows = [
    `<img src="https://school.example/logo.png" alt="" width="120" height="40" style="display:block;border:0;">`,
    `Hello ${value("first_name")},`,
    `Your place at <strong>${value("school")}</strong> is confirmed. School starts on ${value("start_date")}.`,
    "Please bring the signed papers on the first day. The office is open from 8 to 4, and you can call us when a date does not suit you.",
    `<a href="https://school.example/s/${id}/edit" target="_blank" style="display:inline-block;padding:12px 20px;background:#0055aa;color:#ffffff;text-decoration:none;border-radius:4px;">Open your form</a>`,
    `See you soon at ${value("school")}!`,
    `<a href="https://school.example/help" style="color:#0055aa;text-decoration:underline;">Help</a>`,
  ];
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your place</title>
    <style type="text/css">
      body { margin: 0; padding: 0; background: #f4f4f4; }
      @media only screen and (max-width: 600px) {
${CLASSES}      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f4f4f4;">
    ${OUTLOOK}
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;background:#ffffff;">
${rows.map(row).join("")}      </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </body>
</html>`;
}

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
    case "designed":
      return designed((one) => write(data[one]), data.id);
    case "list10":
    case "list1000": {
      const items = (data.students ?? []).map(
        (one) => `<li>${write(one.name)}: grade ${one.grade}</li>`,
      );
      return `<p>Hello ${write(data.first_name)},</p><ul>${items.join("")}</ul>`;
    }
  }
}
