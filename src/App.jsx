import { restaurants } from "./data/restaurants";
import MenuPage from "./pages/MenuPage";
import ShowcasePage from "./pages/ShowcasePage";
import { RouteLink, usePathname } from "./routing";

function NotFoundPage() {
  return (
    <main className="not-found">
      <span className="eyebrow">PIXELAURA MENU</span>
      <h1>This menu isn't on the table yet.</h1>
      <p>Check the menu link or return to the sample collection.</p>
      <RouteLink className="button button--dark" href="/">Explore sample menus</RouteLink>
    </main>
  );
}

export default function App() {
  const pathname = usePathname();
  const slug = decodeURIComponent(pathname)
    .replace(/^\\/+|\\/+$/g, "")
    .split("/")[0];

  if (!slug) return <ShowcasePage />;
  const restaurant = restaurants[slug];
  if (!restaurant) return <NotFoundPage />;
  return <MenuPage key={slug} restaurant={restaurant} />;
}
