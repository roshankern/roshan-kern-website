import styles from "./anyderm.module.css";

const DIR = "/anyderm/figures";

type Approach = Record<
  "name" | "examples" | "trade" | "scene" | "sceneAlt" | "view" | "viewAlt",
  string
> & {
  /** White built into the top of the scene, as a share of its width: taken off where the three are stacked. */
  air: number;
  traits: [time: string, detail: string, cost: "$" | "$$" | "$$$"];
};

/** What a screen reader says for the dollar signs. */
const COST = { $: "Lowest cost", $$: "Middle cost", $$$: "Highest cost" };

const APPROACHES: Approach[] = [
  {
    name: "Wide-field face scanners",
    examples: "Canfield VISIA",
    trade:
      "A fixed multi-camera booth, or one camera repositioned between views, photographs the whole face at once from a distance. The record is standardized and fast, but resolution is spread across the entire face, too thinly to study a single follicle.",
    traits: ["Seconds", "Wide-field detail", "$$$"],
    scene: "booth",
    air: 0.09,
    sceneAlt:
      "A young woman with spots on her cheek and wavy brown hair, seen from the side, facing into a white, softly lit scanning bowl much larger than her head.",
    view: "see-wide",
    viewAlt: "The same patch, coarse and soft. Larger pores show as faint dots with no detail inside them.",
  },
  {
    name: "Close-range robotic scanners",
    examples: "SquareMind, iToBoS, OpenDerm, AnyDerm (planned)",
    trade:
      "A camera on an arm or gantry moves close to the skin and works across it systematically, holding distance and viewing angle constant. Imaging region by region resolves far finer detail than a distant system. The trade is time: the face is covered sequentially rather than all at once.",
    traits: ["Minutes", "Follicle-level detail", "$$"],
    scene: "bed",
    air: 0.18,
    sceneAlt:
      "A woman lying in bed while a slim white robot arm on the headboard holds a phone and a small shrouded scanner square to her skin, just above it.",
    view: "see-robot",
    viewAlt: "The same patch in sharp focus, with every follicle, plug and fine hair visible.",
  },
  {
    name: "Guided smartphone imaging",
    examples: "SkinIO, Miiskin",
    trade:
      "An app, sometimes with a clip-on lens, walks the user through a set of photographs. It needs almost no hardware and goes anywhere. Lighting, distance, pose and focus all drift between sessions, which is exactly what makes subtle longitudinal change hard to measure.",
    traits: ["Manual", "Variable detail", "$"],
    scene: "phone",
    air: 0.205,
    sceneAlt:
      "A hand holding a phone with its cameras toward the face of a young woman with wavy brown hair. Two faint outlines of the phone show how its position changes each time.",
    view: "see-phone",
    viewAlt: "The same patch, slightly smeared and doubled because the camera moved.",
  },
];

/** Three ways to image facial skin, and what each one actually resolves on the same patch. */
export default function Approaches() {
  return (
    <figure className={styles.approaches}>
      <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)] lg:gap-y-0">
        {APPROACHES.map((a) => (
          <section
            key={a.name}
            className="mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-[1.75rem] bg-white px-7 pb-8 pt-6 lg:row-span-5 lg:grid lg:max-w-none lg:grid-rows-subgrid"
          >
            <div className="relative mt-[var(--air)] lg:mt-0" style={{ "--air": `${-100 * a.air}%` } as React.CSSProperties}>
              <img
                src={`${DIR}/${a.scene}.webp`}
                alt={a.sceneAlt}
                width={960}
                height={860}
                loading="lazy"
                className="h-auto w-full"
              />
              <img
                src={`${DIR}/${a.view}.webp`}
                alt={a.viewAlt}
                width={720}
                height={720}
                loading="lazy"
                className="relative mx-auto -mt-[16%] h-auto w-[calc(46%+8px)] rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.16)] border-4 border-white bg-white"
              />
            </div>
            <h3 className="mt-7 text-2xl font-semibold tracking-tight text-[var(--ink)] lg:text-xl xl:text-2xl">
              {a.name}
            </h3>
            <p className="mt-1 text-sm text-[var(--quiet)]">{a.examples}</p>
            <p className="mt-3 text-pretty text-base leading-relaxed text-[var(--quiet)]">
              {a.trade}
            </p>
            <ul className="relative z-10 mt-5 flex flex-wrap content-start gap-1.5">
              {a.traits.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-black/15 px-2.5 py-1 text-sm leading-snug text-[var(--quiet)]"
                >
                  {t in COST ? (
                    <>
                      <span aria-hidden>{t}</span>
                      <span className="sr-only">{COST[t as keyof typeof COST]}</span>
                    </>
                  ) : (
                    t
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <figcaption className="mt-8 text-center text-sm text-[var(--quiet)]">
        Each circle is the same patch of skin, as that approach would see it. This is an illustration, not data.
        <br />
        Comparison adapted from{" "}
        <a href="https://openderm.github.io/" className="underline underline-offset-2">
          OpenDerm
        </a>
        .
      </figcaption>
    </figure>
  );
}
