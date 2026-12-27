import { isLoose } from "./address.ts";
import type { Step } from "./check.ts";

/** Adds fixed text. An address that lost its steps can leave a text right before it, and then the two become one. */
export function addText(steps: Step[], text: string, canJoin: boolean): void {
  const last = canJoin ? steps.at(-1) : undefined;
  if (last?.type === "text") {
    steps[steps.length - 1] = { type: "text", text: last.text + text };
  } else {
    steps.push({ type: "text", text });
  }
}

/** A number is never empty, "." or "..", so it cannot change where an address goes unless fixed text helps it. */
const isNumber = ({ parts, format }: Step & { readonly type: "value" }): boolean =>
  parts.length === 1 &&
  typeof parts[0] === "object" &&
  parts[0].shape.kind === "number" &&
  format === undefined;

/**
 * Only values that are a part of an address can change where it goes. One that has only numbers in plain text does not
 * have to be looked at when it is complete. So rendering does not have to know where it starts.
 */
function leaveOutMarks(steps: Step[]): boolean {
  let start = steps.length - 1;
  let hasPart = false;
  let hasMark = false;
  for (; ; start--) {
    const step = steps[start];
    if (step?.type === "address-start") {
      break;
    }
    if (step?.type === "value" && isNumber(step)) {
      hasPart = true;
    } else if (step?.type === "slash" || step?.type === "loose") {
      hasMark = true;
    } else if (step?.type !== "text") {
      return false;
    }
  }
  if (hasPart && hasMark) {
    return false;
  }
  for (const step of steps.splice(start)) {
    if (step.type === "text") {
      addText(steps, step.text, true);
    } else if (step.type === "value") {
      steps.push(step);
    }
  }
  return true;
}

/** Ends an address that has a step for its start. */
export function endAddress(steps: Step[], start: number, end: number): void {
  if (!leaveOutMarks(steps)) {
    steps.push({ type: "address-end", start, end });
  }
}

/**
 * Whether all that was written of the address so far can be a "/". Not when it starts here with any other text, unless a
 * block behind that ends the address and starts another one.
 */
function canBeSlash(steps: readonly Step[]): boolean {
  for (let at = steps.length - 1; at >= 0; at--) {
    const step = steps[at]!;
    const before = steps[at - 1]?.type;
    if (step.type === "if" || step.type === "each") {
      return true;
    }
    if (step.type === "text" && step.text.startsWith("/") && before !== "address-start") {
      // It was asked for this text, and nothing behind it changes the answer.
      return before === "slash";
    }
    if (step.type === "address-start") {
      const first = steps[at + 1];
      return first !== undefined && (first.type !== "text" || first.text === "/");
    }
  }
  return true;
}

/** Adds fixed text of an address, and what it can do to the values beside it. */
export function addAddress(steps: Step[], text: string): void {
  if (text !== "") {
    if (text.startsWith("/") && canBeSlash(steps)) {
      steps.push({ type: "slash" });
    }
    steps.push({ type: "text", text });
    if (isLoose(text)) {
      steps.push({ type: "loose" });
    }
  }
}
