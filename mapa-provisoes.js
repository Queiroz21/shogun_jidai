const simpleRanks = new Set(["E", "D", "C"]);
const simpleMissions = new Set(["caca", "expedicao"]);

export function bentoWaiver({ mission, rank, wholeDay, staysInHomeArea }) {
  return simpleMissions.has(mission) && simpleRanks.has(rank) && wholeDay === false && staysInHomeArea;
}
