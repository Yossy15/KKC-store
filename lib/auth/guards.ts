import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";
import type { User } from "../repositories/user";

export async function requirePageUser(next?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return user;
}

export async function requirePageAdmin(): Promise<User> {
  const user = await requirePageUser("/admin");
  if (user.role !== "admin") redirect("/");
  return user;
}
