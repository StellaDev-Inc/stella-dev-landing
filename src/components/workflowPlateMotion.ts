/** Each stop reserves scroll distance for the illustration before turning the page. */
export function caseStops(ids: readonly string[], width: number, height: number) {
  const holdByCase: Record<string, number> = {
    'erp-quotation': 1.35, 'video-edit': 1.05, 'item-master': .85, 'supplier-quotes': .85,
  };
  let offset = 0;
  return ids.map((id, index) => {
    const hold = (holdByCase[id] ?? .55) * height;
    const travel = index === ids.length - 1 ? 0 : Math.min(width * .70, height * .95);
    const stop = {offset, hold, travel};
    offset += hold + travel;
    return stop;
  });
}

export const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function spreadPosition(distance: number, stops: ReturnType<typeof caseStops>) {
  let index = 0;
  while (index + 1 < stops.length && distance >= stops[index + 1].offset) index++;
  const {offset, hold, travel} = stops[index];
  const progress = clamp((distance - offset) / hold);
  const moving = travel ? clamp((distance - offset - hold) / travel) : 0;
  const turn = moving * moving * (3 - 2 * moving);
  return {index, progress, turn};
}
