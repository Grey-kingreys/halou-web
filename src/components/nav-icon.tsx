export type NavIconName = "stats" | "missions" | "voices" | "languages" | "export" | "home";

// Same grid (24), same stroke, currentColor: they follow the text color.
const paths: Record<NavIconName, string[]> = {
  stats: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  missions: ["M5 3v18", "M5 4h12l-2 4 2 4H5"],
  voices: ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M5 11a7 7 0 0 0 14 0", "M12 18v3"],
  languages: ["M4 5h9", "M8.5 3v2", "M6 5c0 4 3 7 6 8", "M11 5c0 4-3 7-6 8", "M13 21l4-10 4 10", "M14.5 17.5h5"],
  export: ["M12 3v12", "M7 10l5 5 5-5", "M4 20h16"],
  home: ["M4 11l8-7 8 7", "M6 10v10h12V10"],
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
