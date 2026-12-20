const WATERMARK_WORDS = [
  "ଓଡ଼ିଶା",
  "ଓଡ଼ିଆ ପଲ୍ସ",
  "ଉତ୍କଳ",
  "କଳିଙ୍ଗ",
  "ଜୟ ଜଗନ୍ନାଥ",
  "ସଂସ୍କୃତି",
  "ସମ୍ବାଦ",
  "ପାଞ୍ଜି",
] as const;

const ROW_COUNT = 12;
const COLS_PER_ROW = 7;

/**
 * Full-viewport diagonal Odia heritage typography watermark using the loaded
 * Noto Sans Oriya webfont so it renders sharply in both Light and Dark modes.
 */
export function OdiaWatermark() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <div className="absolute -inset-x-[22%] -inset-y-[18%] -rotate-12 flex flex-col justify-between gap-12 sm:gap-16">
        {Array.from({ length: ROW_COUNT }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="flex items-center justify-around gap-10 sm:gap-16 whitespace-nowrap"
            style={{
              transform: rowIdx % 2 === 1 ? "translateX(6%)" : undefined,
            }}
          >
            {Array.from({ length: COLS_PER_ROW }).map((__, colIdx) => {
              const word =
                WATERMARK_WORDS[(rowIdx * 3 + colIdx) % WATERMARK_WORDS.length];
              const isCrimson = (rowIdx + colIdx) % 4 === 0;
              return (
                <span
                  key={colIdx}
                  className={`inline-flex items-center gap-6 sm:gap-8 font-odia font-bold tracking-[0.04em] text-[22px] sm:text-[30px] lg:text-[34px] ${
                    isCrimson
                      ? "text-[#B91C1C]/[0.075] dark:text-[#F87171]/[0.08]"
                      : "text-[#1A1816]/[0.055] dark:text-[#F5F3EE]/[0.055]"
                  }`}
                >
                  <span>{word}</span>
                  <span
                    className="inline-block h-2 w-2 rotate-45 bg-[#B91C1C]/[0.09] dark:bg-[#F87171]/[0.1]"
                    aria-hidden="true"
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
