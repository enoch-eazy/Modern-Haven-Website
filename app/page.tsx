import { getServerSession } from "next-auth";
import { audienceForGender } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import HomePage from "./components/Homepage/HomePage";

export default async function Home() {
    const session = await getServerSession(authOptions);
    return (
        <HomePage
            audience={audienceForGender(session?.user.gender)}
            firstName={session?.user.name?.split(" ")[0]}
        />
    );
}
