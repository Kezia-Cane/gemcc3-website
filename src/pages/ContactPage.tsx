import { useSearchParams } from "react-router";
import { InquiryForm } from "../components/InquiryForm";
import { RoofRule } from "../components/Brand";
import { areas, bySlug } from "../lib/properties";
import type { Goal } from "../lib/inquiry";

const goals: Goal[] = ["question", "viewing", "buy", "rent", "owner"];

export function ContactPage() {
  const [params] = useSearchParams();
  const property = bySlug(params.get("property") ?? undefined);
  const goalParam = params.get("goal") as Goal | null;
  const areaParam = params.get("area");
  let goal: Goal = goalParam && goals.includes(goalParam) ? goalParam : "buy";
  if (property && goal !== "viewing") goal = "question";
  if (!property && goal === "question") goal = "buy";

  return (
    <div className="contact">
      <header className="contact__hero">
        <picture className="contact__art" aria-hidden="true">
          <source media="(max-width: 700px)" srcSet="/images/sunrise-mobile.jpg" />
          <img src="/images/sunrise-desktop.jpg" alt="" width={1536} height={1024} />
        </picture>
        <div className="wrap contact__hero-inner">
          <h1 className="h1 page-title">
            <span className="ln">
              <span>What can we</span>
            </span>{" "}
            <span className="ln">
              <span>help you with?</span>
            </span>
          </h1>
          <p className="lede">Tell us what you’re looking for and how you’d like to hear from the team.</p>
        </div>
      </header>

      <div className="wrap contact__grid">
        <div className="contact__form">
          <InquiryForm
            // Remount when the context in the URL changes, so prefilled values stay in step.
            key={`${property?.slug ?? ""}|${goal}|${areaParam ?? ""}`}
            initial={{
              goal,
              property: property?.slug ?? "",
              area: areaParam && areas.some((a) => a.slug === areaParam) ? areaParam : "",
            }}
          />
        </div>
        <aside className="office" aria-labelledby="office-title">
          <div className="office__sticky">
            <RoofRule />
            <h2 id="office-title" className="h3">
              GEMCC3 office
            </h2>
            <p className="office__pending">Office details pending confirmation</p>
            <address>
              2nd floor, Pauline’s Place, Vamenta Boulevard corner Camia Street, Ilaya, Carmen, Cagayan de Oro City
            </address>
            <dl className="office__lines">
              <div>
                <dt>Phone</dt>
                <dd className="mono-num">0917 586 1077</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd className="office__email">gemcc3realtyandproperty@gmail.com</dd>
              </div>
            </dl>
            <img src="/images/icons/pin.webp" alt="" width={320} height={320} loading="lazy" className="office__pin" />
            <p className="office__note">
              Shown as text only in this preview. Nothing on this page calls, emails or books anything.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
