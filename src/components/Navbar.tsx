import { getCurrentUser } from "@/lib/auth";
import { NavbarClient } from "@/components/NavbarClient";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <NavbarClient
      user={
        user
          ? {
              id: user.id,
              name: user.name,
              role: user.role === "WORKER" ? "WORKER" : "CUSTOMER",
              isDemo: user.isDemo,
              publicCode: user.workerProfile?.publicCode ?? null,
            }
          : null
      }
    />
  );
}
