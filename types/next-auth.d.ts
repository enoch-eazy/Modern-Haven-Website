import type { DefaultSession } from "next-auth";
import type { Gender } from "@/lib/api";

type Role = "customer" | "admin";

declare module "next-auth" {
    interface Session {
        accessToken?: string;
        user: DefaultSession["user"] & { id: string; role: Role; gender?: Gender };
    }
    interface User {
        role: Role;
        gender?: Gender;
        accessToken: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id?: string;
        role?: Role;
        gender?: Gender;
        accessToken?: string;
    }
}
