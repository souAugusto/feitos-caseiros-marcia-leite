import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat({ link }: { link: string }) {
  return (
    <a href={link} target="_blank" rel="noopener" aria-label="Conversar com a Márcia no WhatsApp" className="wa-float">
      <WhatsAppIcon size={32} />
    </a>
  );
}
