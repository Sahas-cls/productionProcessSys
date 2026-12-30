import { LuCalendar, LuFlower2, LuLeaf, LuSnowflake, LuSun } from "react-icons/lu";

const STYLES = [
  {
    // Whole words only, so "Summer 26" and "SUMMER26" match but not "Springfield"
    pattern: /(?<![a-z])spring(?![a-z])/i,
    icon: LuFlower2,
    className: "bg-season-spring-tint text-season-spring",
  },
  {
    pattern: /(?<![a-z])summer(?![a-z])/i,
    icon: LuSun,
    className: "bg-season-summer-tint text-season-summer",
  },
  {
    pattern: /(?<![a-z])(fall|autumn)(?![a-z])/i,
    icon: LuLeaf,
    className: "bg-season-fall-tint text-season-fall",
  },
  {
    pattern: /(?<![a-z])winter(?![a-z])/i,
    icon: LuSnowflake,
    className: "bg-season-winter-tint text-season-winter",
  },
];

const NEUTRAL = { icon: LuCalendar, className: "bg-gray-100 text-gray-600" };

// Icon and colours for a season name. A name with no season, or with more than
// one ("Spring/Summer 26"), stays neutral.
export const getSeasonStyle = (name) => {
  const matches = STYLES.filter(({ pattern }) => pattern.test(name));
  return matches.length === 1 ? matches[0] : NEUTRAL;
};

// One group per customer, A-Z, including customers without seasons. Seasons
// keep the server order. When searching, a customer that matches keeps all its
// seasons; otherwise only the matching seasons are left.
export const groupSeasons = (customers, seasons, keyword) => {
  const groups = new Map(
    customers.map(({ customer_id, customer_name }) => [
      customer_id,
      { id: customer_id, name: customer_name, seasons: [] },
    ]),
  );
  for (const season of seasons) {
    const { customer_id, customer } = season;
    if (!groups.has(customer_id)) {
      groups.set(customer_id, {
        id: customer_id,
        name: customer?.customer_name || "N/A",
        seasons: [],
      });
    }
    groups.get(customer_id).seasons.push(season);
  }

  const words = keyword.split(/\s+/).filter(Boolean);
  const hasWords = (text) =>
    words.every((word) => text.toLowerCase().includes(word));

  return [...groups.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((group) => ({
      ...group,
      total: group.seasons.length,
      seasons: hasWords(group.name)
        ? group.seasons
        : group.seasons.filter(
            ({ season, season_id }) =>
              hasWords(`${group.name} ${season}`) ||
              season_id.toString().includes(keyword),
          ),
    }))
    .filter((group) => group.seasons.length > 0 || hasWords(group.name));
};
