export const pageShell = "app-shell flex min-h-dvh w-full flex-col bg-surface";
export const productGrid =
  "product-grid grid grid-cols-2 gap-2.5 min-[761px]:gap-3 min-[901px]:grid-cols-3 min-[1051px]:grid-cols-4 min-[1051px]:gap-4";
export const cardBase =
  "product-card flex min-w-0 flex-col overflow-hidden rounded-md border border-[#e8e9ec] bg-white shadow-sm";
export const cardContent =
  "flex flex-1 flex-col gap-2 p-2.5 min-[761px]:gap-3 min-[761px]:px-3 min-[761px]:py-3";
export const detailColumns =
  "detail-columns grid grid-cols-1 gap-3 min-[761px]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] min-[761px]:gap-5 min-[901px]:gap-[30px]";
export const primaryButton =
  "rounded border border-brand-blue bg-brand-blue px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:enabled:bg-[#1478d7]";
export const outlineButton =
  "inline-flex items-center gap-1.5 rounded border border-[#dce0e5] bg-white px-3 py-2 text-[13px] text-gray-700 shadow-xs hover:border-[#9eafbd] hover:bg-slate-50";
export const textButton =
  "w-fit border-0 bg-transparent py-0.5 text-left text-xs font-semibold text-[#1669b8] hover:underline";
export const mutedText = "my-1 text-xs leading-normal text-muted";
export const searchInput =
  "h-full min-w-0 w-full flex-1 border-0 bg-transparent p-0 text-[13px] text-[#303a45] outline-none focus-visible:outline-none";
export const searchBox =
  "flex min-w-0 items-center gap-2 rounded-md border border-[#d4d8df] bg-white text-[#87919c] focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/20";
export const filterControl =
  "flex cursor-pointer items-center gap-2 text-[13px] leading-[1.45] wrap-anywhere";
export const filterInput =
  "size-[15px] shrink-0 cursor-pointer accent-brand-blue";
export const categoryInput = `${filterInput} grid appearance-none place-content-center rounded-[3px] border border-[#cdd3dc] bg-white checked:border-brand-blue checked:bg-brand-blue checked:before:h-[5px] checked:before:w-2 checked:before:-translate-y-px checked:before:-rotate-45 checked:before:border-b-2 checked:before:border-l-2 checked:before:border-white checked:before:content-['']`;
export const priceInput =
  "h-[35px] w-1/2 min-w-0 rounded border border-[#d9dce2] bg-white p-2 text-[13px] text-ink aria-invalid:border-[#c13232]";
export const fieldset =
  "mb-[17px] min-w-0 border-b border-[#e0e2e5] pb-[18px] last-of-type:border-0 last-of-type:pb-0";
export const legend = "mb-3 p-0 text-sm font-bold";
export const skeleton = "motion-safe:animate-pulse rounded bg-[#e8ebef]";
export const statusPanel =
  "flex min-h-[340px] flex-col items-center justify-center gap-3 rounded-md border border-dashed border-[#dce0e5] p-6 text-center text-[#657182] [&_strong]:text-[19px] [&_strong]:text-[#313b47] [&_p]:max-w-[380px] [&_p]:text-sm [&_p]:leading-normal [&_p]:text-[#67717d]";
export const iconContainer =
  "fixed inset-0 z-[9999] items-center justify-center bg-white/75";
export const loadingIcon =
  "h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-brand-blue motion-reduce:animate-none";
