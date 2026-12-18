import { Link, Route, Routes } from "react-router-dom";
import { restaurants } from "./data/restaurants";
import MenuPage from "./pages/MenuPage";
import ShowcasePage from "./pages/ShowcasePage";

function NotFoundPage() {
  return (
    <main className="not-found">
      <span className="eyebrow">PIXELAURA MENU</span>
      <h1>This menu isn't on the table yet.</h1>
      <p>Check the menu link or return to the sample collection.</p>
      <Link className="button button--dark" to="/">Explore sample menus</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ShowcasePage />} />
      {Object.values(restaurants).map((restaurant) => (
        <Route
          key={restaurant.slug}
          path={`/${restaurant.slug}`}
          element={<MenuPage restaurant={restaurant} />}
        />
      ))}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
