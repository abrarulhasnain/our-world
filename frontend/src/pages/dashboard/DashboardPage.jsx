import { useAuth } from "../../context/AuthContext";

export default function DashboardPage() {
  const { profile } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {profile?.display_name} 🌍
        </h1>
        <p className="text-gray-500 mt-1 text-sm">
          Your world is waiting for you.
        </p>
      </div>

      {/* Placeholder cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { icon: "💕", label: "Love", desc: "Send hugs and kisses" },
          { icon: "📸", label: "Memories", desc: "Your shared moments" },
          { icon: "🌟", label: "Future", desc: "Dreams and plans" },
          { icon: "🍦", label: "Treats", desc: "Who owes what" },
          { icon: "📅", label: "Calendar", desc: "Important dates" },
          { icon: "⏳", label: "Time Capsules", desc: "Letters to the future" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-rose-100 hover:shadow-sm transition-all cursor-pointer"
          >
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-semibold text-gray-900">{item.label}</h3>
            <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
