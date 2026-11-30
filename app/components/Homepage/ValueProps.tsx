import { HiOutlineChatBubbleLeftRight, HiOutlineClipboardDocumentCheck, HiOutlineDevicePhoneMobile, HiOutlineTruck } from "react-icons/hi2";
import Reveal from "@/app/ui/Reveal";
import { sectionPadding } from "@/app/styles/styles";

const items = [
    { icon: HiOutlineDevicePhoneMobile, title: "Gadgets + fashion", text: "Tech and clothing in a single cart" },
    { icon: HiOutlineTruck, title: "Lagos delivery", text: "Fees shown upfront by landmark" },
    { icon: HiOutlineClipboardDocumentCheck, title: "Track your orders", text: "See every order's status online" },
    { icon: HiOutlineChatBubbleLeftRight, title: "Real people", text: "Questions? Call or email us" },
];

export default function ValueProps() {
    return (
        <section aria-label="Why shop with us" className="bg-white">
            <ul className={`${sectionPadding} grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4`}>
                {items.map(({ icon: Icon, title, text }, i) => (
                    <Reveal as="li" key={title} delay={i * 80} className="group flex items-start gap-3.5">
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:-rotate-6 group-hover:bg-brand-950 group-hover:text-volt-400">
                            <Icon className="size-6" />
                        </span>
                        <div>
                            <p className="font-semibold text-brand-950">{title}</p>
                            <p className="text-sm text-gray-600">{text}</p>
                        </div>
                    </Reveal>
                ))}
            </ul>
        </section>
    );
}
