import { MarkedHeading } from "@/components/marked-heading";

export function SectionHeading({
  id,
  eyebrow,
  title,
  lede,
  className,
  tone = "right",
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede?: string;
  className?: string;
  tone?: "right" | "left";
}) {
  return <MarkedHeading as="h2" id={id} eyebrow={eyebrow} title={title} lede={lede} className={className} tone={tone} />;
}
