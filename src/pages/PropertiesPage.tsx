import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { PropertyCard } from "../components/PropertyCard";
import { IntentTabs } from "../components/IntentTabs";
import { Sheet } from "../components/Sheet";
import { announce } from "../components/Announcer";
import { GemRoof } from "../components/Brand";
import { areas, formatPeso, properties, types } from "../lib/properties";
import {
  activeCount,
  applyFilters,
  budgetSteps,
  countLabel,
  emptyFilters,
  parseFilters,
  toParams,
  withIntent,
  type Filters,
  type IntentFilter,
} from "../lib/filters";
import { useSaved } from "../lib/saved";
import { track } from "../lib/demoCounts";

const areaSlugs = areas.map((a) => a.slug);
const typeSlugs = types.map((t) => t.slug);

export function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const filters = useMemo(() => parseFilters(params, areaSlugs, typeSlugs), [params]);
  const { ids } = useSaved();
  const results = applyFilters(properties, filters, ids);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(filters);
  const draftResults = applyFilters(properties, draft, ids);

  const commit = useCallback(
    (next: Filters) => {
      setParams(toParams(next), { replace: true, preventScrollReset: true });
      track("search_applied", { intent: next.intent, page: "/properties" });
    },
    [setParams],
  );

  // Announce result counts after a filter change (not on first load).
  const firstCount = useRef(true);
  useEffect(() => {
    if (firstCount.current) {
      firstCount.current = false;
      return;
    }
    announce(results.length ? `${countLabel(results.length)} shown.` : "No sample properties match those choices.");
    if (!results.length) track("no_results", { intent: filters.intent, page: "/properties" });
  }, [location.search]); // eslint-disable-line react-hooks/exhaustive-deps

  const openSheet = () => {
    setDraft(filters);
    setSheetOpen(true);
  };
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const isSavedView = filters.saved;
  const anyFilter = filters.intent !== "all" || activeCount(filters) > 0;

  return (
    <div className="browse">
      <header className="browse__head draft on-dark">
        <div className="wrap browse__head-inner">
          <div>
            <h1 className="h1 page-title">
              <span className="ln">
                <span>Properties in</span>
              </span>{" "}
              <span className="ln">
                <span>Cagayan de Oro</span>
              </span>
            </h1>
            <p className="lede">Choose a price range and an area. Save a few options to compare as you go.</p>
          </div>
          <div className="browse__head-mark" aria-hidden="true">
            <GemRoof />
          </div>
        </div>
      </header>

      <div className="browse__bar">
      <div className="browse__controls wrap">
        <IntentTabs<IntentFilter>
          legend="Show properties to"
          name="intent-filter"
          className="browse__intent"
          value={filters.intent}
          onChange={(v) => commit(withIntent(filters, v))}
          options={[
            { value: "all", label: "All" },
            { value: "buy", label: "Buy" },
            { value: "rent", label: "Rent" },
          ]}
        />

        <div className="filters filters--inline" role="group" aria-label="Filters">
          <FilterFields value={filters} onChange={commit} idPrefix="f" savedCount={ids.length} />
        </div>

        <div className="browse__mobile-bar">
          <button type="button" className="button button--outline" onClick={openSheet} aria-haspopup="dialog">
            Filters{activeCount(filters) ? ` (${activeCount(filters)})` : ""}
          </button>
          <Link
            to={isSavedView ? "/properties" : "/properties?saved=1"}
            className="button button--quiet"
            replace
            preventScrollReset
          >
            {isSavedView ? "Show all" : `Saved (${ids.length})`}
          </Link>
        </div>
      </div>
      </div>

      <div className="wrap browse__body">

      <div className="browse__status">
        <p className="browse__count" aria-live="off">
          <strong>{countLabel(results.length)}</strong>
          {results.length !== properties.length && <span> of {properties.length}</span>}
        </p>
        {anyFilter && (
          <button type="button" className="text-button" onClick={() => commit(emptyFilters)}>
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <ul className="results" role="list">
          <AnimatePresence initial={false} mode="popLayout">
            {results.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
              >
                <PropertyCard
                  property={p}
                  headingLevel="h2"
                  priority={i < 3}
                  sizes="(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 100vw"
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : isSavedView && ids.length === 0 ? (
        <div className="empty">
          <h2 className="h3">Nothing saved yet</h2>
          <p>Tap the bookmark on a property to keep it here.</p>
          <button type="button" className="button" onClick={() => commit(emptyFilters)}>
            Browse all
          </button>
        </div>
      ) : (
        <div className="empty">
          <h2 className="h3">No matches</h2>
          <p>Nothing matches those choices yet. Try another area or clear your filters.</p>
          <div className="empty__actions">
            <button type="button" className="button" onClick={() => commit(emptyFilters)}>
              Clear filters
            </button>
            <Link
              to={`/contact?${new URLSearchParams({
                ...(filters.intent !== "all" ? { goal: filters.intent } : {}),
                ...(filters.area ? { area: filters.area } : {}),
              })}`}
              className="text-link"
            >
              Talk to the team
            </Link>
          </div>
        </div>
      )}

      </div>

      <Sheet
        open={sheetOpen}
        onClose={closeSheet}
        title="Filters"
        footer={
          <>
            <button type="button" className="button button--outline" onClick={() => setDraft({ ...emptyFilters, intent: draft.intent })}>
              Clear
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                commit(draft);
                closeSheet();
              }}
            >
              Apply · {countLabel(draftResults.length)}
            </button>
          </>
        }
      >
        <IntentTabs<IntentFilter>
          legend="Show properties to"
          legendVisible
          name="intent-sheet"
          value={draft.intent}
          onChange={(v) => setDraft(withIntent(draft, v))}
          options={[
            { value: "all", label: "All" },
            { value: "buy", label: "Buy" },
            { value: "rent", label: "Rent" },
          ]}
        />
        <div className="filters filters--stacked">
          <FilterFields value={draft} onChange={setDraft} idPrefix="s" savedCount={ids.length} />
        </div>
        <p className="sheet__count" aria-live="polite">
          {countLabel(draftResults.length)} match
        </p>
      </Sheet>
    </div>
  );
}

function FilterFields({
  value,
  onChange,
  idPrefix,
  savedCount,
}: {
  value: Filters;
  onChange: (f: Filters) => void;
  idPrefix: string;
  savedCount: number;
}) {
  const priceLabel = value.intent === "rent" ? "Maximum monthly rent" : "Maximum price";
  return (
    <>
      <div className="field">
        <label htmlFor={`${idPrefix}-area`}>Area</label>
        <select
          id={`${idPrefix}-area`}
          value={value.area ?? ""}
          onChange={(e) => onChange({ ...value, area: e.target.value || null })}
        >
          <option value="">All areas</option>
          {areas.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${idPrefix}-type`}>Property type</label>
        <select
          id={`${idPrefix}-type`}
          value={value.type ?? ""}
          onChange={(e) => onChange({ ...value, type: e.target.value || null })}
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${idPrefix}-max`}>{priceLabel}</label>
        {value.intent === "all" ? (
          <p className="field__hint field__hint--box" id={`${idPrefix}-max`}>
            Choose Buy or Rent to set a price limit.
          </p>
        ) : (
          <select
            id={`${idPrefix}-max`}
            value={value.max ?? ""}
            onChange={(e) => onChange({ ...value, max: e.target.value ? Number(e.target.value) : null })}
          >
            <option value="">No limit</option>
            {budgetSteps[value.intent].map((n) => (
              <option key={n} value={n}>
                {formatPeso(n)}
                {value.intent === "rent" ? " a month" : ""}
              </option>
            ))}
          </select>
        )}
      </div>
      {value.intent !== "all" && (
        <div className="field">
          <label htmlFor={`${idPrefix}-sort`}>Sort by</label>
          <select
            id={`${idPrefix}-sort`}
            value={value.sort}
            onChange={(e) => onChange({ ...value, sort: e.target.value as Filters["sort"] })}
          >
            <option value="featured">Suggested order</option>
            <option value="price-asc">{value.intent === "rent" ? "Rent" : "Price"}: low to high</option>
            <option value="price-desc">{value.intent === "rent" ? "Rent" : "Price"}: high to low</option>
          </select>
        </div>
      )}
      <div className="field field--check">
        <input
          id={`${idPrefix}-saved`}
          type="checkbox"
          checked={value.saved}
          onChange={(e) => onChange({ ...value, saved: e.target.checked })}
        />
        <label htmlFor={`${idPrefix}-saved`}>Saved only ({savedCount})</label>
      </div>
    </>
  );
}
