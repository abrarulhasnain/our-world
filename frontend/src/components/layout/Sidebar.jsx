import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { path: "/dashboard", icon: "🏠", label: "Home" },
  { path: "/love", icon: "💕", label: "Love" },
  { path: "/memories", icon: "📸", label: "Memories" },
  { path: "/us", icon: "💬", label: "Us" },
  { path: "/future", icon: "🌟", label: "Future" },
  { path: "/treats", icon: "🍦", label: "Treats & Gifts" },
  { path: "/calendar", icon: "📅", label: "Calendar" },
  { path: "/know-me", icon: "🌸", label: "Know Me" },
  { path: "/dictionary", icon: "📖", label: "Our Language" },
  { path: "/fun", icon: "🎮", label: "Fun" },
  { path: "/our-story", icon: "📚", label: "Our Story" },
  { path: "/time-capsules", icon: "⏳", label: "Time Capsules" },
  { path: "/ai", icon: "🤖", label: "AI" },
  { path: "/my-space", icon: "🔒", label: "My Space" },
];

export default function Sidebar() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <aside className="fixed top-0 left-0 h-screen w-[260px] bg-white border-r border-gray-100 flex flex-col z-40">
      {/* Header */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌍</span>
          <div>
            <h1 className="font-bold text-gray-900 text-base leading-tight">
              Our World
            </h1>
            <p className="text-xs text-gray-400">
              {profile?.display_name || "Loading..."}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                isActive
                  ? "bg-rose-50 text-rose-600 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all"
        >
          <span>🚪</span>
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
