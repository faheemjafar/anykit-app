import { cn } from "@/lib/utils";
import { surface } from "./surface";

export function FaqList({ faqs, className }: { faqs: { question: string; answer: string }[]; className?: string }) {
  return (
    <dl className={cn(surface({ divided: true }), className)}>
      {faqs.map((faq) => (
        <div key={faq.question} className="p-3">
          <dt className="text-[13px] font-medium">{faq.question}</dt>
          <dd className="mt-1 text-xs text-muted-foreground leading-relaxed">{faq.answer}</dd>
        </div>
      ))}
    </dl>
  );
}
