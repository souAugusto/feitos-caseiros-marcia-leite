import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat({ link }: { link: string }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener"
      aria-label="Conversar com a Márcia no WhatsApp"
      className="fixed right-4 bottom-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-whats text-white shadow-xl shadow-whats/40 transition hover:scale-105 hover:bg-whats-escuro sm:right-6 sm:bottom-6 sm:h-16 sm:w-16"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-whats/40 motion-reduce:hidden" aria-hidden="true" />
      <WhatsAppIcon className="relative h-8 w-8" />
    </a>
  );
}
