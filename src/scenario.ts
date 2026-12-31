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
export type Agent = "Scout" | "Planner" | "Verifier";
export type Status = "Running" | "Waiting" | "Done";
export type Entry = {
  role: Role;
  title: string;
  text: string;
  parents: number[];
  row: number;
  refs?: number[];
  agent?: Agent | "You";
  to?: Agent;
  recall?: string[];
  jobs?: Partial<Record<Agent, Status>>;
  write?: [string, string, string];
  image?: string;
};
// A recalled fact may already be a parent. Keep its provenance, draw one link.
export function citations(entry: Entry) {
  return [...new Set(entry.refs)].filter((id) => !entry.parents.includes(id));
}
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
    jobs: { Scout: "Running", Planner: "Running", Verifier: "Waiting" },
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
    jobs: { Scout: "Waiting" },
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
    jobs: { Scout: "Running", Verifier: "Running" },
    text: "Use the latest bulletin and include parking in the total.",
    parents: [5, 6],
    row: 3,
  },
  {
    role: "Memory",
    title: "Update show time",
    jobs: { Scout: "Done" },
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
    recall: ["budget"],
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
    jobs: { Planner: "Done", Verifier: "Done" },
    text: "Yes. Six tickets plus one van pass cost $108. Arrive at 8 pm for the 8:30 show.",
    parents: [11, 12],
    row: 6,
  },
  {
    role: "You",
    row: 7,
    title: "Change of transport",
    text: "We lost the van. Can we leave from Central Station without a car?",
    parents: [13],
    write: ["Trip", "transport", "No car"],
  },
  {
    role: "Planner",
    row: 7,
    title: "Planner → Scout",
    text: "Can you check the station shuttle? I’ll reprice the trip.",
    parents: [14],
    to: "Scout",
    jobs: { Planner: "Running", Scout: "Running", Verifier: "Waiting" },
  },
  {
    role: "Scout",
    row: 8,
    title: "Scout → Planner",
    text: "On it. Check whether the ticket covers both directions.",
    parents: [15],
    to: "Planner",
  },
  {
    role: "Memory",
    row: 8,
    title: "Recall travel limits",
    text: "",
    parents: [14],
    agent: "Planner",
    recall: ["budget", "transport"],
  },
  {
    role: "Tool",
    row: 9,
    title: "transit.lookup",
    text: "Free return shuttle. Station 7:45 pm → lower gate 8:05 pm.",
    parents: [16],
    agent: "Scout",
    write: ["Trip", "route", "Lower gate shuttle"],
    jobs: { Scout: "Done" },
  },
  {
    role: "Chorus",
    row: 9,
    title: "No parking charge",
    text: "The free shuttle brings the total down to $96 for six. The lower gate is a short walk from the dome.",
    parents: [17, 18],
    refs: [5],
    write: ["Group", "total", "$96"],
    agent: "Planner",
    jobs: { Planner: "Done", Verifier: "Done" },
  },
  {
    role: "You",
    row: 10,
    title: "Step-free access",
    text: "One of us uses a wheelchair. Is the entire route step-free?",
    parents: [19],
    write: ["Trip", "access", "Step-free"],
  },
  {
    role: "Verifier",
    row: 10,
    title: "Verifier → Scout",
    text: "A lift on the bus isn’t enough. Check the path from the gate.",
    parents: [20],
    to: "Scout",
    refs: [18],
    jobs: { Scout: "Running", Planner: "Running", Verifier: "Waiting" },
  },
  {
    role: "Tool",
    row: 11,
    title: "access.inspect",
    text: "The lower gate has 18 steps. Only the east entrance is level.",
    parents: [21],
    agent: "Scout",
    write: ["Venue", "accessible gate", "East"],
    jobs: { Verifier: "Running" },
  },
  {
    role: "Summary",
    row: 11,
    title: "Shuttle ruled out",
    text: "Lower gate fails the access requirement. Keep the show, change the route.",
    parents: [20],
    refs: [22],
  },
  {
    role: "Verifier",
    row: 12,
    title: "Verifier → Planner",
    text: "Reject the lower gate. Is there a direct east entrance service?",
    parents: [22],
    to: "Planner",
    refs: [23],
    jobs: { Verifier: "Waiting", Scout: "Done" },
  },
  {
    role: "Tool",
    row: 13,
    title: "ride.quote",
    text: "Lift van for six · $18 return. Station 7:40 pm → east 8:05 pm.",
    parents: [24],
    agent: "Planner",
    write: ["Trip", "route", "East lift van"],
  },
  {
    role: "Planner",
    row: 14,
    title: "Planner → Verifier",
    text: "The lift van adds $18. Six seats plus the ride come to $114.",
    parents: [25],
    to: "Verifier",
    refs: [5],
    write: ["Group", "total", "$114"],
    jobs: { Planner: "Done", Verifier: "Running" },
  },
  {
    role: "Chorus",
    row: 14,
    title: "Step-free route",
    text: "Use the lift van to the level east entrance. It’s $114 total, still $6 below your limit.",
    parents: [23, 26],
    refs: [22],
    jobs: { Verifier: "Done" },
  },
  {
    role: "You",
    row: 15,
    title: "Cloud cover",
    text: "What if it’s cloudy? We’d like a backup indoors.",
    parents: [27],
    write: ["Trip", "backup", "Indoors"],
  },
  {
    role: "Tool",
    row: 15,
    title: "sky.forecast",
    text: "High cloud expected after 9 pm. Outdoor viewing is uncertain.",
    parents: [28],
    agent: "Scout",
    jobs: { Scout: "Running", Planner: "Running", Verifier: "Waiting" },
  },
  {
    role: "Memory",
    row: 15,
    title: "Recall constraints",
    text: "",
    parents: [28],
    agent: "Planner",
    recall: ["access", "total", "backup"],
  },
  {
    role: "Tool",
    row: 16,
    title: "programme.read",
    text: "Indoor projection runs 8:30–9:15 pm in all weather. Included.",
    parents: [29],
    agent: "Scout",
    write: ["Venue", "screening", "8:30–9:15 pm"],
    jobs: { Scout: "Done", Verifier: "Running" },
  },
  {
    role: "Chorus",
    row: 16,
    title: "Cloudy-night option",
    text: "The indoor projection is included and finishes at 9:15 pm. Skip the terrace if clouds roll in.",
    parents: [30, 31],
    jobs: { Planner: "Done", Verifier: "Done" },
  },
  {
    role: "You",
    row: 17,
    title: "Last train",
    text: "We need to be back at Central by 10 pm. Give us the final plan.",
    parents: [32],
    write: ["Trip", "deadline", "10 pm"],
  },
  {
    role: "Planner",
    row: 17,
    title: "Planner → Verifier",
    text: "Check the return pickup against the screening end and train.",
    parents: [33],
    to: "Verifier",
    refs: [25],
    jobs: { Planner: "Running", Verifier: "Running", Scout: "Running" },
  },
  {
    role: "Memory",
    row: 17,
    title: "Recall current facts",
    text: "",
    parents: [33],
    agent: "Verifier",
    recall: ["screening", "deadline", "route", "total"],
  },
  {
    role: "Verifier",
    row: 18,
    title: "Verifier → Scout",
    text: "Will the lift van allow enough boarding time after 9:15?",
    parents: [34],
    to: "Scout",
    refs: [35],
    jobs: { Verifier: "Waiting" },
  },
  {
    role: "Tool",
    row: 19,
    title: "dispatch.check",
    text: "East pickup at 9:30 pm. 25 minutes to Central. Lift included.",
    parents: [36],
    agent: "Scout",
    write: ["Trip", "return", "9:55 pm"],
    jobs: { Scout: "Done", Verifier: "Running" },
  },
  {
    role: "Verifier",
    row: 20,
    title: "Verifier → Planner",
    text: "15 minutes to board. Arrival at 9:55 gives just 5 minutes to spare.",
    parents: [37],
    to: "Planner",
    refs: [31],
    jobs: { Verifier: "Done" },
  },
  {
    role: "Summary",
    row: 20,
    title: "Evidence checked",
    text: "Level access, $114 total, 9:55 arrival. Tight return. No booking made.",
    parents: [35],
    refs: [38, 26],
    jobs: { Planner: "Done" },
  },
  {
    role: "Chorus",
    row: 21,
    title: "Final answer",
    text: "Take the 7:40 pm lift van from Central to the east entrance. Indoor show 8:30–9:15. Return at 9:30 for 9:55 arrival. $114 for six. Only 5 minutes spare. Nothing booked.",
    parents: [38, 39],
  },
];
export const roster: Record<Agent, string> = {
  Scout: "Checks schedules, venue access and transport listings.",
  Planner: "Prices routes and compares them with the group budget.",
  Verifier: "Challenges assumptions and checks the evidence for each plan.",
};
export function statuses(entries: Entry[]) {
  const state: Record<Agent, Status> = {
    Scout: "Waiting",
    Planner: "Waiting",
    Verifier: "Waiting",
  };
  for (const e of entries) Object.assign(state, e.jobs);
  return state;
}
export const script = episodes.map((episode, i) => {
  if (!episode.recall) return episode;
  const facts = search(memory(episodes.slice(0, i)), "", "", false).filter(
    (f) => episode.recall!.includes(f.key),
  );
  return {
    ...episode,
    text: facts.map((f) => f.key + " · " + f.value).join(". "),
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
