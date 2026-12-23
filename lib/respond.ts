import "server-only";
import { NextResponse } from "next/server";
import { Refused } from "./staff";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const caught = (e: unknown) => {
  if (e instanceof Refused) return fail(e.message, 409);
  console.error(e);
  return fail("Could not save. Please try again.", 502);
};
