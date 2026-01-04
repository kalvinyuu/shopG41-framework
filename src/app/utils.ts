"use server";
import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { Roles } from "@/app/types";

export const checkRole = async (role: Roles) => {
  const { sessionClaims } = await auth();
  return sessionClaims?.metadata.role === role;
};

export const getAuthenticatedUser = cache(async () => {
  const { userId } = await auth();
  return userId;
});