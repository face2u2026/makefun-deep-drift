// DEEP DRIFT — every word the player reads that is not a site's own
// discovery (those live in chart.js): the pitch, the how-to, the log's
// first entry, and the win and stranded endings.

export const TITLE = "DEEP DRIFT";

export const PITCH =
  "Chart the Vesper Reach. Fly the survey ship Drift between nine strange worlds, " +
  "scan what sleeps there, and fill the ship's log — before the fuel gauge reads empty.";

export const HOWTO = [
  "Click a world to fly there — the dashed line shows the route, the label shows the fuel it costs.",
  "Click your own world, or the Survey button, to survey it once (4 fuel). Each survey logs one discovery.",
  "Log 6 discoveries to chart the Reach. Watch the fuel gauge: a survey ship that cannot move is a tomb.",
  "Out of fuel? Port Anvil sells it — 10 credits buys 25 fuel. Tidemother's seas can be skimmed, too.",
];

export const BEGIN_LABEL = "Begin the survey";

export const DEPARTURE = {
  title: "Departure — Port Anvil",
  text: "Out of Port Anvil at first dark, tanks full, log empty, the Reach unrolling ahead like a held question.",
};

export const WIN_TITLE = "THE REACH IS CHARTED";
export const WIN_TEXT =
  "Six discoveries in the log, and the Vesper Reach is a map now instead of a rumour. " +
  "The Drift comes home slow, heavy with strange news, and Port Anvil lights every lamp it has.";
export const WIN_AGAIN = "Chart again";

export const LOSE_TITLE = "THE DRIFT GOES DARK";
export const LOSE_TEXT =
  "No fuel to burn, no way to move. The Drift dims her lights one by one and joins the quiet " +
  "furniture of the Reach — one more shape for some later surveyor to wonder at.";
export const LOSE_AGAIN = "Drift again";

export const MSG_START =
  "The Drift clears Port Anvil's dock. Nine lights on the chart, six discoveries to make.";
export const MSG_PLAY_PRESET = "Survey complete. The log grows heavier and stranger.";
