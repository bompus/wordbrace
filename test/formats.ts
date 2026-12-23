/** For the modules that test/build.test.ts writes. */
export const formats = {
  loud: { for: "text", write: (value: string) => `<${value.toUpperCase()}>` },
} as const;
