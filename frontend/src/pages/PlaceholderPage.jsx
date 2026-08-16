import { useLocation } from "react-router-dom";

export default function PlaceholderPage() {
  const location = useLocation();
  const name = location.pathname.replace("/", "").replace("-", " ");

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-4">🚧</div>
      <h2 className="text-xl font-semibold text-gray-700 capitalize">{name}</h2>
      <p className="text-gray-400 mt-2 text-sm">Coming soon in a future phase</p>
    </div>
  );
}
