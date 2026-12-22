// Display names, types and aliases. The source tables give no state for a city, so it is listed here.
const UNION_TERRITORIES = new Set([
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
])
const MERGED_UT = "Dadra and Nagar Haveli and Daman and Diu"

const STATE_ALIASES = {
  Odisha: ["orissa"],
  Puducherry: ["pondicherry"],
  Delhi: ["nct of delhi", "new delhi"],
  "Jammu and Kashmir": ["j&k"],
  Uttarakhand: ["uttaranchal"],
  [MERGED_UT]: ["dadra and nagar haveli", "daman and diu"],
  "Andaman and Nicobar Islands": ["andaman"],
}

const CITIES_BY_STATE = {
  "Uttar Pradesh": ["Agra", "Prayagraj", "Ghaziabad", "Kanpur", "Lucknow", "Meerut", "Varanasi"],
  Kerala: ["Kannur", "Kochi", "Kollam", "Kozhikode", "Malappuram", "Thiruvananthapuram", "Thrissur"],
  Maharashtra: ["Aurangabad", "Mumbai", "Nagpur", "Nashik", "Pune"],
  Gujarat: ["Ahmedabad", "Rajkot", "Surat", "Vadodara"],
  "Madhya Pradesh": ["Bhopal", "Gwalior", "Indore", "Jabalpur"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"],
  Rajasthan: ["Jaipur", "Jodhpur", "Kota"],
  Punjab: ["Amritsar", "Ludhiana"],
  "West Bengal": ["Asansol Durgapur", "Kolkata"],
  Jharkhand: ["Dhanbad", "Jamshedpur"],
  "Andhra Pradesh": ["Vijayawada", "Visakhapatnam"],
  Karnataka: ["Bengaluru"],
  Telangana: ["Hyderabad"],
  Haryana: ["Faridabad"],
  Bihar: ["Patna"],
  Chhattisgarh: ["Raipur"],
  "Jammu and Kashmir": ["Srinagar"],
  Delhi: ["Delhi"],
  Chandigarh: ["Chandigarh"],
}

const CITY_SPELLINGS = {
  "Allahabad(Prayagraj)": "Prayagraj",
  "Allahabad (Prayagraj)": "Prayagraj",
  Khozikode: "Kozhikode",
  Mallapuram: "Malappuram",
  Thiruvanthapuram: "Thiruvananthapuram",
  Tiruchirapalli: "Tiruchirappalli",
  Vadodra: "Vadodara",
  "Vijaywada city": "Vijayawada",
  "Vijayawada city": "Vijayawada",
  Vizaq: "Visakhapatnam",
  Vishakhapatnam: "Visakhapatnam",
}

const CITY_ALIASES = {
  Prayagraj: ["allahabad"],
  Bengaluru: ["bangalore"],
  Kozhikode: ["calicut"],
  Kochi: ["cochin"],
  Thiruvananthapuram: ["trivandrum"],
  Tiruchirappalli: ["trichy"],
  Vadodara: ["baroda"],
  Visakhapatnam: ["vizag"],
  Mumbai: ["bombay"],
  Chennai: ["madras"],
  Kolkata: ["calcutta"],
  Aurangabad: ["chhatrapati sambhajinagar"],
}

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

module.exports = {
  UNION_TERRITORIES, MERGED_UT, STATE_ALIASES, CITIES_BY_STATE, CITY_SPELLINGS, CITY_ALIASES, slug,
}
