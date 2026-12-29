import qaNeighborhoods from "@/lib/seed-data/qa-neighborhoods.json";

export const placeKey = (n: { name: string; zip: string }) => `${n.name}, ${n.zip}`;

// Intown Atlanta neighborhoods from the City of Atlanta's official
// neighborhood dataset (244 total; this is the well-known subset).
const intown = [
  { name: "Virginia-Highland", city: "Atlanta", stateCode: "GA", zip: "30306" },
  { name: "Morningside/Lenox Park", city: "Atlanta", stateCode: "GA", zip: "30306" },
  { name: "Poncey-Highland", city: "Atlanta", stateCode: "GA", zip: "30306" },
  { name: "Inman Park", city: "Atlanta", stateCode: "GA", zip: "30307" },
  { name: "Candler Park", city: "Atlanta", stateCode: "GA", zip: "30307" },
  { name: "Lake Claire", city: "Atlanta", stateCode: "GA", zip: "30307" },
  { name: "Edgewood", city: "Atlanta", stateCode: "GA", zip: "30307" },
  { name: "Kirkwood", city: "Atlanta", stateCode: "GA", zip: "30317" },
  { name: "East Atlanta", city: "Atlanta", stateCode: "GA", zip: "30316" },
  { name: "Ormewood Park", city: "Atlanta", stateCode: "GA", zip: "30316" },
  { name: "Reynoldstown", city: "Atlanta", stateCode: "GA", zip: "30316" },
  { name: "Grant Park", city: "Atlanta", stateCode: "GA", zip: "30312" },
  { name: "Cabbagetown", city: "Atlanta", stateCode: "GA", zip: "30312" },
  { name: "Sweet Auburn", city: "Atlanta", stateCode: "GA", zip: "30312" },
  { name: "Old Fourth Ward", city: "Atlanta", stateCode: "GA", zip: "30308" },
  { name: "Midtown", city: "Atlanta", stateCode: "GA", zip: "30309" },
  { name: "Ansley Park", city: "Atlanta", stateCode: "GA", zip: "30309" },
  { name: "Piedmont Heights", city: "Atlanta", stateCode: "GA", zip: "30324" },
  { name: "Atlantic Station", city: "Atlanta", stateCode: "GA", zip: "30363" },
  { name: "Home Park", city: "Atlanta", stateCode: "GA", zip: "30318" },
  { name: "Berkeley Park", city: "Atlanta", stateCode: "GA", zip: "30318" },
  { name: "Underwood Hills", city: "Atlanta", stateCode: "GA", zip: "30318" },
  { name: "Castleberry Hill", city: "Atlanta", stateCode: "GA", zip: "30313" },
  { name: "West End", city: "Atlanta", stateCode: "GA", zip: "30310" },
  { name: "Adair Park", city: "Atlanta", stateCode: "GA", zip: "30310" },
  { name: "Westview", city: "Atlanta", stateCode: "GA", zip: "30310" },
  { name: "Sylvan Hills", city: "Atlanta", stateCode: "GA", zip: "30310" },
  { name: "Garden Hills", city: "Atlanta", stateCode: "GA", zip: "30305" },
  { name: "Peachtree Hills", city: "Atlanta", stateCode: "GA", zip: "30305" },
  { name: "North Buckhead", city: "Atlanta", stateCode: "GA", zip: "30342" },
  { name: "Chastain Park", city: "Atlanta", stateCode: "GA", zip: "30327" },
  { name: "Summerhill", city: "Atlanta", stateCode: "GA", zip: "30315" },
];

// The rest are the metro Atlanta neighborhoods from the old qa.btphub.com.
export const NEIGHBORHOODS = [
  ...qaNeighborhoods,
  ...intown.filter((n) => !qaNeighborhoods.some((q) => placeKey(q) === placeKey(n))),
];
