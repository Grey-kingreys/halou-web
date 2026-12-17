export type NavIconName = "stats" | "missions" | "voices" | "languages" | "export" | "home" | "contributors" | "accounts" | "roles" | "journal" | "moderation" | "rewards" | "campaigns";

// Same grid (24), same stroke, currentColor: they follow the text color.
const paths: Record<NavIconName, string[]> = {
  stats: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  missions: ["M5 3v18", "M5 4h12l-2 4 2 4H5"],
  voices: ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M5 11a7 7 0 0 0 14 0", "M12 18v3"],
  languages: ["M4 5h9", "M8.5 3v2", "M6 5c0 4 3 7 6 8", "M11 5c0 4-3 7-6 8", "M13 21l4-10 4 10", "M14.5 17.5h5"],
  export: ["M12 3v12", "M7 10l5 5 5-5", "M4 20h16"],
  home: ["M4 11l8-7 8 7", "M6 10v10h12V10"],
  contributors: ["M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6", "M16 5.5a3 3 0 0 1 0 5.5", "M18 14.3c2 .8 3 2.7 3 5.7"],
  accounts: ["M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"],
  roles: ["M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z", "M9 12l2 2 4-4"],
  journal: ["M6 3h12v18H6z", "M9 8h6", "M9 12h6", "M9 16h4"],
  moderation: ["M12 3l9.5 17h-19L12 3z", "M12 10v4", "M12 17h.01"],
  campaigns: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M12 12h.01"],
  rewards: ["M3 8h18v4H3z", "M5 12v9h14v-9", "M12 8v13", "M12 8c-1.5-3-5-4-5-1.5S10 8 12 8z", "M12 8c1.5-3 5-4 5-1.5S14 8 12 8z"],
};

/** Decorative line icon, sized by the icon token and aligned with the label. */
export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-icon shrink-0"
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
