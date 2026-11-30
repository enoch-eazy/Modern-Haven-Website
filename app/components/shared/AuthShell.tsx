import Image from "next/image";
import images from "@/public/images";
import { LogoMark } from "@/app/ui/Logo";

const perks = ["Gadgets and fashion in one cart", "Track every order online", "Delivery across Lagos"];

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="grid min-h-[calc(100svh-6.5rem)] lg:grid-cols-2">
            <div className="relative hidden overflow-hidden bg-brand-950 lg:block">
                <Image src={images.storeBrowsing} alt="" fill priority sizes="50vw" placeholder="blur" className="animate-ken-burns object-cover opacity-80" style={{ animationDuration: "20s" }} />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/50 to-brand-950/10" />
                <div className="absolute inset-0 bg-tech-grid opacity-30" />
                <div className="absolute inset-x-0 bottom-0 p-12 text-white">
                    <LogoMark className="size-12 animate-float" />
                    <p className="mt-6 max-w-md font-display text-4xl font-bold leading-tight">
                        Tech that performs. <span className="text-gradient">Style that speaks.</span>
                    </p>
                    <ul className="mt-6 space-y-2 text-sm text-white/75">
                        {perks.map((perk) => (
                            <li key={perk} className="flex items-center gap-2.5">
                                <span className="size-1.5 rounded-full bg-volt-400" /> {perk}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="relative flex items-center justify-center overflow-hidden px-4 py-12 sm:px-8">
                <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-300/30 blur-3xl" aria-hidden="true" />
                <div className="relative w-full max-w-md animate-rise">
                    <h1 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">{title}</h1>
                    <p className="mt-2 text-gray-600">{subtitle}</p>
                    <div className="mt-8">{children}</div>
                </div>
            </div>
        </div>
    );
}
