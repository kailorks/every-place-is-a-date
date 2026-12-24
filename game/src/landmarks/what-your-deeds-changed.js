// The shape of each landmark in a given year, after everything you have done in that year or before it.
export function shapeInYear(id, year, journey) {
  const since = (labour) => journey.done[labour] !== undefined && journey.done[labour] <= year;
  switch (id) {
    case 'candle': return { year, wax: (journey.tally.feb ?? []).filter((y) => y <= year).length };
    case 'hare': return { year, scoured: (journey.tally.mar ?? []).filter((y) => y <= year).sort((a, b) => a - b) };
    case 'egg': return { year, warmed: since('apr') };
    case 'ring': return { year: since('jun') ? Math.min(year, journey.done.jun) : year };
    case 'windmill': return { year, iced: since('jul') };
    case 'arches': return { year, taught: since('aug') };
    case 'oak': return { planted: since('oct'), year: since('oct') ? year - journey.done.oct + 1 : 0 };
    default: return { year };
  }
}
