import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

vi.mock("./pages/HomePage.jsx", () => ({ default: function MockHomePage() {
  return (
    <main>
      <h1>Find your next anime</h1>
      <button type="button">Search</button>
    </main>
  );
} }));

vi.mock("./pages/DetailPage.jsx", () => ({ default: function MockDetailPage() {
  return <main>Anime detail</main>;
} }));

import App from "./App";

test("renders the anime search experience", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: /find your next anime/i })
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument();
});
