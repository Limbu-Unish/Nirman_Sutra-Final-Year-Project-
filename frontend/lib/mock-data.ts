// SAMPLE DATA for dashboard screens whose backend modules are built in later sprints
// (projects, BOQ, bids, escrow, site logs, disputes). Replace each export with an API call as modules ship.
// Names and amounts are illustrative only.
import type { Tone } from "@/components/dashboard/ui";

export const customerProjects = [
  { id: "PRJ-2083-04", name: "Lalitpur Residence, Ward 15", spec: "4.5 aana · 2.5 floors RCC", phase: "Plinth and ground columns", progress: 42,
    status: "Funded", tone: "green" as Tone, contractor: "Himalayan Buildcon", engineer: "Er. S. Shrestha (NEC #14892)", escrow: 1250000, budget: 7680000 },
  { id: "PRJ-2083-07", name: "Bhaktapur Family Home, Suryabinayak", spec: "3.2 aana · 2 floors", phase: "BOQ draft ready for lock", progress: 15,
    status: "In review", tone: "amber" as Tone, contractor: "Not awarded yet", engineer: "Er. R. Prajapati", escrow: 0, budget: 6840000 },
];

export const milestones = [
  { name: "Foundation and footing", pct: 20, amount: 1536000, status: "Released", tone: "green" as Tone },
  { name: "Plinth beam and DPC", pct: 15, amount: 1152000, status: "Engineer review", tone: "amber" as Tone },
  { name: "Ground floor slab", pct: 20, amount: 1536000, status: "Funded in escrow", tone: "teal" as Tone },
  { name: "First floor slab", pct: 20, amount: 1536000, status: "Not funded", tone: "gray" as Tone },
  { name: "Brickwork and plaster", pct: 15, amount: 1152000, status: "Not funded", tone: "gray" as Tone },
  { name: "Finishing and handover", pct: 10, amount: 768000, status: "Not funded", tone: "gray" as Tone },
];

export const boqLines = [
  { cat: "Preliminary", item: "Site clearing and setting out", unit: "lump", qty: 1, rate: 85000 },
  { cat: "Structural", item: "RCC M20 concrete, footing", unit: "m³", qty: 38.5, rate: 12800 },
  { cat: "Structural", item: "TMT bar Fe500, all sizes", unit: "kg", qty: 6400, rate: 112 },
  { cat: "Structural", item: "Brick masonry 9 inch, cement mortar 1:6", unit: "m³", qty: 54, rate: 14200 },
  { cat: "MEP", item: "Electrical conduit and wiring, point basis", unit: "point", qty: 96, rate: 3400 },
  { cat: "MEP", item: "Sanitary and water supply fittings", unit: "set", qty: 4, rate: 68000 },
  { cat: "Finishing", item: "Cement plaster 12 mm, internal", unit: "m²", qty: 410, rate: 520 },
  { cat: "Finishing", item: "Vitrified floor tiles, supply and fix", unit: "m²", qty: 185, rate: 2300 },
];

export const bids = [
  { name: "Himalayan Buildcon", amount: 7420000, months: 7, rating: 4.7, verified: true, note: "Class B licence · 18 projects" },
  { name: "Everest Infra Builders", amount: 7190000, months: 8, rating: 4.2, verified: true, note: "Class B licence · 9 projects" },
  { name: "Patan Heritage Builders", amount: 7850000, months: 6.5, rating: 4.9, verified: true, note: "Class A licence · 31 projects" },
];

export const ledger = [
  { id: "TXN-8812", date: "19 Dec 2026", type: "Milestone funded", project: "Lalitpur Residence", amount: 1536000, status: "Server verified", tone: "green" as Tone },
  { id: "TXN-8790", date: "02 Dec 2026", type: "Released to contractor", project: "Lalitpur Residence", amount: 1536000, status: "Engineer approved", tone: "teal" as Tone },
  { id: "TXN-8744", date: "21 Nov 2026", type: "Milestone funded", project: "Lalitpur Residence", amount: 1536000, status: "Server verified", tone: "green" as Tone },
];

export const siteLogs = [
  { title: "Daily site log #14", meta: "Lalitpur Residence · 4 GPS photos · 25 mins ago", tag: "Synced", tone: "green" as Tone },
  { title: "North plinth beam pouring", meta: "Lalitpur Residence · 4 photos · 0:48 voice note · yesterday", tag: "Verified", tone: "teal" as Tone },
  { title: "Footing backfill and compaction", meta: "Lalitpur Residence · 5 photos · 2 days ago", tag: "Verified", tone: "teal" as Tone },
];

export const chat = [
  { who: "Er. S. Shrestha", role: "Engineer", text: "Plinth beam rebar passed inspection. Please fund the next milestone.", time: "10:42" },
  { who: "Himalayan Buildcon", role: "Contractor", text: "Concrete pour scheduled for Thursday morning.", time: "10:55" },
  { who: "You", role: "Homeowner", text: "Thanks. I will fund it today.", time: "11:03" },
];

export const invitations = [
  { project: "Kirtipur 2.5F Residence", plot: "4 aana · Kirtipur-6", budget: 7680000, received: "2 days ago" },
  { project: "Budhanilkantha Villa", plot: "8 aana · Budhanilkantha-3", budget: 11500000, received: "5 days ago" },
];

export const boqWork = [
  { project: "Lalitpur Residence", version: "v3", status: "Locked", tone: "green" as Tone, total: 7680000 },
  { project: "Bhaktapur Family Home", version: "v2", status: "Awaiting customer approval", tone: "amber" as Tone, total: 6840000 },
  { project: "Patan Townhouse", version: "v1", status: "Draft", tone: "gray" as Tone, total: 9120000 },
];

export const signoffs = [
  { project: "Lalitpur Residence", milestone: "Plinth beam and DPC", logs: "12 GPS logs ready", ready: true, amount: 1152000 },
  { project: "Patan Townhouse", milestone: "Ground floor slab", logs: "Awaiting 1 photo", ready: false, amount: 1824000 },
];

export const portfolio = {
  verified: [
    { name: "Lalitpur Residence", year: 2026, note: "Ongoing · milestones approved on platform", rating: 4.8 },
    { name: "Thimi Duplex", year: 2025, note: "Completed · closeout rating received", rating: 4.9 },
  ],
  self: [
    { name: "Dhapakhel Row Houses", year: 2023, note: "Added by you · not platform verified" },
    { name: "Imadol Apartment Block", year: 2022, note: "Added by you · not platform verified" },
  ],
};

export const tenders = [
  { project: "Bhaktapur Family Home", area: "Suryabinayak", boq: 6840000, deadline: "3 days", bids: 2 },
  { project: "Kirtipur 2.5F Residence", area: "Kirtipur-6", boq: 7680000, deadline: "6 days", bids: 0 },
  { project: "Godawari Guest House", area: "Godawari-5", boq: 9250000, deadline: "9 days", bids: 1 },
];

export const myBids = [
  { project: "Bhaktapur Family Home", amount: 6990000, status: "Shortlisted", tone: "teal" as Tone },
  { project: "Godawari Guest House", amount: 9480000, status: "Submitted", tone: "blue" as Tone },
  { project: "Chapagaun Residence", amount: 5820000, status: "Lost", tone: "gray" as Tone },
];

export const phases = [
  { name: "1. Foundation", progress: 100, state: "Complete" },
  { name: "2. Plinth and DPC", progress: 85, state: "In progress" },
  { name: "3. Ground slab", progress: 0, state: "Scheduled" },
  { name: "4. Superstructure", progress: 0, state: "Scheduled" },
];

export const taskBoard = [
  { title: "Plinth curing and brick soling", meta: "Due today · Assigned: Ram T.", tag: "In progress", tone: "amber" as Tone },
  { title: "Ground column starter bars", meta: "Due 21 Dec · Assigned: Sunil M.", tag: "Queued", tone: "gray" as Tone },
  { title: "Order 12 mm TMT, 2 tonnes", meta: "Due 22 Dec · Assigned: Office", tag: "Queued", tone: "gray" as Tone },
];

export const workerTasks = [
  { id: "t1", title: "Check 12 mm TMT rebar spacing on Grid A to C", meta: "Assigned by Er. S. Shrestha · 07:30 AM", done: true },
  { id: "t2", title: "Pour M20 concrete for north plinth beam", meta: "Batch PB-04 · 14 workers on site", done: true },
  { id: "t3", title: "Capture GPS-tagged photo of DPC bitumen coat", meta: "Required for milestone 2 sign-off", done: false },
  { id: "t4", title: "Record evening cement and sand stock count", meta: "Due before 5:30 PM", done: false },
];

export const syncQueue = [
  { title: "North plinth beam pouring", meta: "4 photos · 0:48 voice note · saved 02:15 PM", state: "Queued locally", tone: "amber" as Tone },
  { title: "Rebar inspection, Grid A to C", meta: "3 photos · saved 11:40 AM", state: "Queued locally", tone: "amber" as Tone },
  { title: "Footing backfill and compaction", meta: "5 photos · GPS verified · yesterday", state: "Synced", tone: "green" as Tone },
];

export const verificationQueue = [
  { id: "VRF-402", name: "Everest Infra Builders", kind: "Contractor", docs: "CAR insurance and licence", risk: "HIGH", tone: "red" as Tone,
    file: "everest_car_insurance.pdf",
    checks: [["Licence expiry", "OK (2027-11-30)", true], ["Duplicate hash", "None found", true], ["PAN consistency", "Mismatch on certificate", false]] as [string, string, boolean][] },
  { id: "VRF-399", name: "Er. Bikram Thapa", kind: "Engineer", docs: "NEC registration", risk: "LOW", tone: "green" as Tone,
    file: "nec_certificate.pdf",
    checks: [["NEC number format", "Valid (#18201)", true], ["Duplicate hash", "None found", true], ["Name match", "Matches profile", true]] as [string, string, boolean][] },
  { id: "VRF-397", name: "Patan Heritage Builders", kind: "Contractor", docs: "Insurance renewal", risk: "MEDIUM", tone: "amber" as Tone,
    file: "wc_insurance_renewal.pdf",
    checks: [["Policy expiry", "OK (2027-06-15)", true], ["Duplicate hash", "None found", true], ["Insurer name", "Low OCR confidence", false]] as [string, string, boolean][] },
];

export const disputes = [
  { id: "DSP-19", project: "Pokhara Villa", raisedBy: "Homeowner", amount: 1600000, reason: "Slab quality disputed", status: "Open", tone: "red" as Tone, opened: "Yesterday" },
  { id: "DSP-18", project: "Chitwan Residence", raisedBy: "Contractor", amount: 900000, reason: "Sign-off delayed", status: "Under review", tone: "amber" as Tone, opened: "4 days ago" },
  { id: "DSP-16", project: "Lalitpur Annex", raisedBy: "Homeowner", amount: 450000, reason: "Material substitution", status: "Resolved", tone: "green" as Tone, opened: "2 weeks ago" },
];

export const flaggedRatings = [
  { who: "Sagar Civil Works", role: "Contractor", rating: 3.1, reviews: 7, flag: "Below 3.5 stars" },
  { who: "Er. M. Gurung", role: "Engineer", rating: 3.4, reviews: 5, flag: "Below 3.5 stars" },
];

export const auditEvents = [
  { title: "Admin #04 approved Himalayan Buildcon licence", meta: "11:12 AM" },
  { title: "Escrow TXN-8812 released Rs. 16,00,000", meta: "10:05 AM" },
  { title: "Dispute DSP-19 opened on Pokhara Villa", meta: "Yesterday" },
  { title: "BOQ v3 locked on Lalitpur Residence", meta: "Yesterday" },
];

export const escrowMonthly = [
  { label: "Sep", value: 18, display: "1.8 Cr" }, { label: "Oct", value: 27, display: "2.7 Cr" },
  { label: "Nov", value: 41, display: "4.1 Cr" }, { label: "Dec", value: 48, display: "4.8 Cr" },
];

export const notifications: Record<string, { title: string; meta: string; tag: string; tone: Tone }[]> = {
  customer: [
    { title: "Engineer submitted BOQ v2 for Bhaktapur Family Home", meta: "2 hours ago", tag: "Action needed", tone: "amber" },
    { title: "Daily site log #14 synced with 4 GPS photos", meta: "25 mins ago", tag: "Site", tone: "teal" },
    { title: "Escrow funded via eSewa, Rs. 8,50,000 server verified", meta: "Yesterday", tag: "Payment", tone: "green" },
  ],
  engineer: [
    { title: "New project invitation: Kirtipur 2.5F Residence", meta: "2 days ago", tag: "Invitation", tone: "blue" },
    { title: "12 GPS logs ready for Plinth beam sign-off", meta: "Today", tag: "Action needed", tone: "amber" },
  ],
  contractor: [
    { title: "Your bid on Bhaktapur Family Home was shortlisted", meta: "Today", tag: "Bids", tone: "teal" },
    { title: "Workmen's compensation insurance expires soon", meta: "This week", tag: "Compliance", tone: "amber" },
  ],
  admin: [
    { title: "14 compliance submissions waiting for review", meta: "Today", tag: "Queue", tone: "amber" },
    { title: "Dispute DSP-19 needs arbitration", meta: "Yesterday", tag: "Dispute", tone: "red" },
  ],
};
