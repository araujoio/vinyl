import { cookies } from "next/headers";
import type { User } from "@/types/auth";

/**
 * Reads the user's current session from request cookies in Server Components.
 * Central integration point for HttpOnly tokens issued by the Spring Boot backend.
 */
export async function getServerAuthSession(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("vinyl_session")?.value;

  if (!sessionToken) {
    return null;
  }

  // Future validation via JWT or internal call to Spring Boot (http://localhost:8080/api/auth/me)
  return null;
}
