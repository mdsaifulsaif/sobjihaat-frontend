import Link from "next/link";

interface Props {
  eyebrow?: string;
  title?: string;
  linkLabel?: string;
  linkHref?: string;
  id?: string;
}

// "Eyebrow / Title ........ View all" — প্রায় সব section এর মাথা
export default function SectionHead({ eyebrow, title, linkLabel, linkHref, id }: Props) {
  if (!eyebrow && !title && !linkHref) return null;
  return (
    <div className="mm-head">
      <div>
        {eyebrow && <div className="mm-eyebrow">{eyebrow}</div>}
        {title && <h2 className="mm-h2" id={id} style={{ marginTop: eyebrow ? 8 : 0 }}>{title}</h2>}
      </div>
      {linkHref && (
        <Link href={linkHref} className="mm-link">
          {linkLabel || "View all"}
        </Link>
      )}
    </div>
  );
}
