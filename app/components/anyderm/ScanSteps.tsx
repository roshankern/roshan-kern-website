const DIR = "/anyderm/figures";

/** Where the black dot sits on unwrap.webp, as shares of the picture's width. */
const DOT = { x: 0.694, y: 0.658 };

/** Followed follicles, in mm from the centre of the patch, with their plug size at week 0 and week 3 (0 is clear).
 *  Printed by .render/diagrams.py ("DBG follicles"), so rings always sit on the rendered follicles. */
const FOLLICLES: [x: number, y: number, week0: number, week3: number][] = [
  [0.1, -0.06, 1, 0],
  [-0.24, -0.48, 1, 1.3],
  [0.4, 0.56, 1, 0],
  [0.41, -1.05, 1, 1],
  [-0.15, 0.83, 1, 0.6],
  [-0.47, 0.01, 1, 1],
  [0.94, -0.72, 1, 0.6],
  [-0.92, -0.19, 0, 1],
  [0.8, 0.3, 1, 1],
  [0.56, -0.42, 1, 1],
  [-0.48, -0.92, 1, 0],
];

function Week({ week, alt, className }: { week: 0 | 3; alt: string; className: string }) {
  return (
    <div className={`w-[46%] lg:absolute lg:left-[9%] lg:w-[80%] ${className}`}>
      <div className="relative">
        <img
          src={`${DIR}/week${week}.webp`}
          alt={alt}
          width={720}
          height={720}
          loading="lazy"
          className="block h-auto w-full rounded-full"
        />
        <svg viewBox="-1.6 -1.6 3.2 3.2" aria-hidden className="absolute inset-0 h-full w-full">
          {FOLLICLES.map(([x, y, week0, week3]) => (
            <g key={`${x},${y}`} fill="none" strokeDasharray={(week === 0 ? week0 : week3) ? undefined : "0.05 0.039"}>
              <circle cx={x} cy={-y} r={0.17} stroke="#000" strokeOpacity={0.45} strokeWidth={0.04} />
              <circle cx={x} cy={-y} r={0.17} stroke="#fff" strokeWidth={0.019} />
            </g>
          ))}
        </svg>
      </div>
      <p className="mt-2 text-center text-[15px] font-semibold leading-none text-[var(--ink)] lg:mt-1.5">
        Week {week}
      </p>
    </div>
  );
}

function Caption({ title, children, col }: { title: string; children: React.ReactNode; col: string }) {
  return (
    <div className={`relative z-10 mx-auto mb-12 mt-7 max-w-[min(20rem,100%-5rem)] text-center lg:row-start-2 lg:max-w-xs lg:self-start lg:mb-0 lg:mt-10 lg:px-3 ${col}`}>
      <h4 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{title}</h4>
      <p className="mt-2 text-pretty text-[17px] leading-snug text-[var(--quiet)]">{children}</p>
    </div>
  );
}

/** Sweep, unwrap, match: how two scans weeks apart come to show the same follicles. */
export default function ScanSteps() {
  return (
    <figure className="my-[var(--gap)] w-full">
      <div className="mx-auto grid max-w-lg items-center lg:max-w-none lg:grid-cols-[33fr_44fr_23fr]">
        <img
          src={`${DIR}/sweep.webp`}
          alt="A slim white robot arm holds a small shrouded scanner just off the forehead of a young woman lying in bed. Fine lines trace its path across her face, following the skin and parting around her eyes and lips."
          width={960}
          height={960}
          loading="lazy"
          className="-mb-[3%] h-auto w-full lg:col-start-1 lg:row-start-1 lg:mb-0"
        />
        <Caption title="Sweep" col="lg:col-start-1">
          The arm glides over the face, line by line. The lines trace its scan path.
        </Caption>

        <div className="relative @container lg:contents">
          <img
            src={`${DIR}/unwrap.webp`}
            alt="The same young woman’s facial skin seen from the front, opened out into one flat map, with her closed eyes, brows, lips and spots in place. Fine scan lines run across it. A black dot marks one spot on her cheek."
            width={1200}
            height={1120}
            loading="lazy"
            className="-mb-[12.2%] -mt-[10.9%] h-auto w-full lg:col-start-2 lg:row-start-1 lg:my-0"
          />
          <Caption title="Unwrap" col="lg:col-start-2">
            The scan becomes one surface, opened out into a flat map of the skin.
          </Caption>

          <div className="relative flex justify-between lg:col-start-3 lg:row-start-1 lg:block lg:aspect-[230/430]">
            <Week week={0} className="lg:top-0" alt="A 3 mm wide close-up of one spot on the map at week 0. Ten plugged follicles and one clear one are ringed." />
            <Week week={3} className="lg:top-[50.7%]" alt="The same spot at week 3. Of the same follicles, three are now clear, two are smaller, one is red and swollen, and the clear one is plugged." />
          </div>

          {/* Narrow screens: the same link from the dot to both close-ups, led round the caption. */}
          <div
            aria-hidden
            className="pointer-events-none absolute right-[2cqw] lg:hidden"
            style={{ left: `${DOT.x * 100}cqw`, top: `${(DOT.y - 0.109) * 100}cqw`, bottom: "calc(46cqw + 2.9375rem)" }}
          >
            {/* The two pieces overlap, and each open end is clipped: browsers draw a faint tick there. */}
            <div className="absolute inset-0 rounded-r-xl border-y border-r border-[var(--ink)] [clip-path:inset(-1px_-1px_-1px_1px)]" />
            <div
              className="absolute right-full top-[calc(100%-1px)] -mr-1 h-[1.9375rem] rounded-tl-xl border-l border-t border-[var(--ink)] [clip-path:inset(-1px_1px_1px_-1px)]"
              style={{ left: `${23 - DOT.x * 100}cqw` }}
            />
            <div className="absolute right-[21cqw] top-[calc(100%-1px)] h-[1.9375rem] border-r border-[var(--ink)]" />
          </div>
        </div>
        <Caption title="Match" col="lg:col-start-3">
          Later, the same follicles are found again and compared.
        </Caption>

        {/* From the dot on the map to both close-ups. Units are thousandths of the figure's width; path printed by .render/diagrams.py ("DBG leaders"). */}
        <svg
          viewBox="0 0 1000 430"
          aria-hidden
          className="pointer-events-none relative hidden h-auto w-full lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:block"
          fill="none"
          stroke="var(--ink)"
          strokeWidth={1.25}
        >
          <path d="M635.4 299.2 814.5 149.2M635.4 299.2 793.8 306.1" />
        </svg>
      </div>
      <figcaption className="text-balance text-center text-sm text-[var(--quiet)] lg:mt-10">
        The Week 0 and Week 3 circles are 3 mm wide. Rings mark the follicles being followed; a dashed ring means clear. This is an illustration, not data.
      </figcaption>
    </figure>
  );
}
