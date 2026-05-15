import { NavLink } from "react-router-dom";

export default function Sidebar({ items }) {
  return (
    <aside className="hidden lg:flex flex-col gap-1 sticky top-20 self-start">
      {items.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end={i.end}
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
              isActive
                ? "bg-brand-cyan/15 text-brand-cyan"
                : "hover:bg-white/5 text-current/80"
            }`
          }
        >
          {i.icon}
          <span>{i.label}</span>
        </NavLink>
      ))}
    </aside>
  );
}
