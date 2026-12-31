import { memory, search } from "./memory.ts";
export type Role =
  | "You"
  | "Chorus"
  | "Scout"
  | "Planner"
  | "Verifier"
  | "Tool"
  | "Memory"
  | "Summary"
  | "Merge";
export type Entry = {
  role: Role;
  title: string;
  text: string;
  parents: number[];
  row: number;
  refs?: number[];
  agent?: string;
  write?: [string, string, string];
  image?: string;
};
export function lane(role: Role) {
  if (["Scout", "Planner", "Verifier", "Tool"].includes(role)) return -1;
  return role === "Memory" || role === "Summary" ? 1 : 0;
}
const seats = 6,
  ticket = 16,
  parking = 12,
  budget = 120;
const cost = seats * ticket + parking;
const episodes: Entry[] = [
  {
    role: "You",
    title: "Night at the observatory",
    text: "Plan a stargazing trip for six at Pine Ridge. Can we catch the dome show for under $120?",
    parents: [],
    row: 0,
    write: ["Group", "budget", "under $120"],
    image: "sky",
  },
  {
    role: "Chorus",
    title: "Trip briefing",
    text: "Scout will check the show. Planner will price the trip. Verifier will review both.",
    parents: [1],
    row: 1,
  },
  {
    role: "Scout",
    title: "Venue research",
    text: "Checking the Saturday schedule and ticket desk.",
    parents: [2],
    row: 1,
  },
  {
    role: "Memory",
    title: "Read visitor guide",
    text: "Last season’s guide lists the dome show at 9 pm.",
    parents: [2],
    row: 1,
    agent: "Scout",
    write: ["Dome", "show time", "9 pm"],
  },
  {
    role: "Tool",
    title: "venue.search",
    text: "Saturday bulletin · 8:30 pm show, $16 per seat. Gate opens at 8 pm.",
    parents: [3],
    row: 2,
    agent: "Scout",
  },
  {
    role: "Summary",
    title: "Schedule conflict",
    text: "The current bulletin moves the show 30 minutes earlier.",
    parents: [4],
    refs: [5],
    row: 2,
  },
  {
    role: "Chorus",
    title: "Check the new time",
    text: "Use the latest bulletin and include parking in the total.",
    parents: [5, 6],
    row: 3,
  },
  {
    role: "Memory",
    title: "Update show time",
    text: "Replaced the old guide time with Saturday’s listing.",
    parents: [7],
    refs: [5],
    agent: "Scout",
    row: 3,
    write: ["Dome", "show time", "8:30 pm"],
  },
  {
    role: "Planner",
    title: "Cost estimate",
    text: "Checking the group rate and one van pass.",
    parents: [7],
    row: 3,
  },
  {
    role: "Tool",
    title: "parking.lookup",
    text: "Pine Ridge · One van pass costs $12 for the evening.",
    parents: [9],
    agent: "Planner",
    row: 4,
  },
  {
    role: "Memory",
    title: "Recall budget",
    text: "Group limit recalled from the original request. Keep the total below $120.",
    parents: [8],
    refs: [1],
    row: 4,
    agent: "Planner",
    write: ["Group", "budget", "under $120"],
  },
  {
    role: "Tool",
    title: "cost.calculate",
    text: `${seats} × $${ticket} + $${parking} = $${cost}. That leaves $${budget - cost}.`,
    parents: [10],
    refs: [5],
    agent: "Planner",
    row: 5,
    write: ["Group", "total", `$${cost}`],
  },
  {
    role: "Chorus",
    title: "Combine findings",
    text: "The show and parking fit the budget. Request a final evidence check.",
    parents: [11, 12],
    row: 6,
  },
  {
    role: "Verifier",
    title: "Evidence review",
    text: "Checked six tickets, one van and the revised start time against the listings.",
    parents: [13],
    refs: [5, 10],
    row: 6,
  },
  {
    role: "Memory",
    title: "Retrieve active facts",
    text: "",
    parents: [13],

    agent: "Verifier",
    row: 6,
  },
  {
    role: "Summary",
    title: "Verified",
    text: "Budget and start time confirmed. No reservation has been made.",
    parents: [15],
    refs: [14],
    row: 7,
  },
  {
    role: "Chorus",
    title: "Final answer",
    text: "Yes! Arrive Saturday at 8 pm for the 8:30 dome show. Six seats and one van pass cost $108. Stay for stargazing afterward.",
    parents: [14, 16],
    row: 8,
  },
];
// Resolve the verifier's read against earlier episodes, before rendering or export.
export const script = episodes.map((episode, i) => {
  if (episode.title !== "Retrieve active facts") return episode;
  const facts = search(memory(episodes.slice(0, i)), "", "", false);
  return {
    ...episode,
    text: facts.map((f) => f.entity + " " + f.key + " · " + f.value).join(". "),
    refs: facts.map((f) => f.from),
  };
});
export function append(
  entries: Entry[],
  picked: number[],
  role: Role,
  text: string,
  refs: number[] = [],
  image?: string,
): Entry[] {
  const parents = [...new Set(picked)];
  if (
    !text.trim() ||
    !parents.length ||
    (role === "Merge" && parents.length < 2) ||
    [...parents, ...refs].some((id) => !entries[id - 1])
  )
    return entries;
  const row = entries.at(-1)!.row + 1;
  return [
    ...entries,
    {
      role,
      text: text.trim(),
      parents,
      refs,
      image,
      row,
      title: role === "Merge" ? "Joined branches" : text.trim().slice(0, 34),
      ...(role === "Memory"
        ? {
            agent: "You",
            write: ["Notebook", "note", text.trim()] as [
              string,
              string,
              string,
            ],
          }
        : {}),
    },
  ];
}
