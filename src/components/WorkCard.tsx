import { Link } from "@/i18n/navigation";
import type { WorkItem } from "@/content/work";
import { PlateHover } from "@/components/PlateHover";
import { SchematicPlate } from "@/components/schematic/SchematicPlate";
import { ArrowRight } from "@/components/ui/CTALink";
import { TAG } from "@/components/ui/type";

interface WorkCardProps {
  item: WorkItem;
  title: string;
  tagline: string;
  linkLabel: string;
}

export function WorkCard({ item, title, tagline, linkLabel }: WorkCardProps) {
  return (
    <PlateHover className="h-full border border-hairline bg-surface transition-colors duration-300 hover:border-accent">
      <div className="flex h-full flex-col">
        {/* Generated cover: a plan view derived from the slug and stack. */}
        <div className="border-b border-hairline bg-raised/60 px-5 pt-5">
          <SchematicPlate slug={item.slug} moduleCount={item.stack.length} className="h-28" />
        </div>

        <div className="flex flex-grow flex-col p-6">
          <h3 className="font-display text-lg font-medium leading-snug tracking-tight text-ink">
            {/* Stretched link: the whole card is the target, but only one focusable
                element ends up in the tab order. */}
            <Link href={item.href} className="after:absolute after:inset-0 after:content-['']">
              {title}
            </Link>
          </h3>

          <p className="mt-2.5 flex-grow text-base leading-relaxed text-ink-muted">{tagline}</p>

          <ul className="mt-5 flex flex-wrap gap-1.5">
            {item.stack.map((tech) => (
              <li
                key={tech}
                className={TAG}
              >
                {tech}
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-center gap-2 text-base text-accent underline decoration-control underline-offset-4">
            {linkLabel}
            <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </p>
        </div>
      </div>
    </PlateHover>
  );
}
