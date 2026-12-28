import { PinIcon } from "@/components/icons";

/** Plain GET form, so search works before (or without) client JavaScript. */
export default function NeighborhoodSearch({ defaultValue, service }: { defaultValue?: string; service?: string }) {
  return (
    <form action="/neighborhoods" className="nbh-search" role="search">
      <label className="nbh-search-field">
        <PinIcon size={20} stroke="#6a7360" aria-hidden="true" />
        <span className="sr-only">ZIP code or neighborhood</span>
        <input name="q" defaultValue={defaultValue} placeholder="ZIP code or neighborhood" autoComplete="postal-code" />
      </label>
      {service ? <input type="hidden" name="service" value={service} /> : null}
      <button type="submit" className="btn-pill btn-pill--lime">
        Search
      </button>
    </form>
  );
}
