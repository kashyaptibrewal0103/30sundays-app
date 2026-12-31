import { MEALS, mealLists, packageInclusions, roomTags } from "./maldivesPlan";
import { makePdf } from "../lib/tinyPdf";

// ─── A resort's documents ───
//
// They are about the resort, not a room, so they sit with its amenities. The
// real files come from the resort; these are written from the same sample data
// as the page.
const FOOT = "30 Sundays  \xB7  Sample document for the prototype";
const sentence = (yes, items) => (items.length ? [`${yes}: ${items.join(", ")}`] : []);

export function mvDocs(r) {
  const where = `${r.stars} star resort, ${r.atoll}`;
  const usual = r.rooms;
  return [
    {
      key: "facts", title: "Resort fact sheet", about: "The island, how to get there, amenities",
      ...makePdf({
        title: r.name, sub: `Fact sheet  \xB7  ${where}`, foot: FOOT,
        blocks: [
          { h: "The island" }, { p: r.about },
          { h: "Getting there" }, { li: [`${r.transfer.label.replace(" · ", ", ")} from Malé airport`, "Check-in from 2:00 pm, check-out until 12:00 noon"] },
          { h: "Amenities" }, { li: r.amenities },
          { h: "Rooms" }, { li: usual.map((x) => `${x.name}: ${x.size} sq m, ${x.view.toLowerCase()}, sleeps ${x.sleeps} adults`) },
          { h: "Good to know" }, { p: r.honestNote },
        ],
      }),
    },
    {
      key: "rooms", title: "Rooms guide", about: "Every room, its size and what is in it",
      ...makePdf({
        title: "Rooms guide", sub: `${r.name}  \xB7  ${where}`, foot: FOOT,
        blocks: usual.flatMap((x) => [
          { h: x.name }, { p: x.short },
          { li: [`${x.size} sq m, ${x.view.toLowerCase()}`, `Sleeps ${x.sleeps} adults`, ...roomTags(x), ...x.amenities].filter((t, i, l) => l.indexOf(t) === i) },
        ]).concat([{ h: "With every room" }, { li: packageInclusions(r, {}, r.meal).included.find((g) => g.key === "standard").items }]),
      }),
    },
    {
      key: "meals", title: "Meal plans and drinks", about: "What each plan covers, side by side",
      ...makePdf({
        title: "Meal plans and drinks", sub: `${r.name}  \xB7  ${where}`, foot: FOOT,
        blocks: r.meals.flatMap((m) => {
          const l = mealLists(m.id);
          return [{ h: MEALS[m.id] + (m.id === r.meal ? " (comes with every stay)" : "") }, { li: [...sentence("Included", l.yes), ...sentence("Not included", l.no)] }];
        }),
      }),
    },
  ];
}
