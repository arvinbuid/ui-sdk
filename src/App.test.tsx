import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/react/agent";
import { expect, test } from "vitest";
import App from "./App";

test("search filters the grid, Down enters it, and Enter selects", async () => {
  const user = userEvent.setup();
  render(<App />);
  const search = screen.getByRole("searchbox", { name: "Search emoji" });

  await user.type(search, "big eyes");
  const cell = screen.getByRole("gridcell", {
    name: "Grinning face with big eyes",
  });

  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(cell);

  await user.keyboard("{Enter}");
  expect(screen.getByText(/Selected .*Grinning face with big eyes/)).toBeTruthy();
  expect(cell.getAttribute("aria-selected")).toBe("true");
});

test("an empty search keeps focus in the input", async () => {
  const user = userEvent.setup();
  render(<App />);
  const search = screen.getByRole("searchbox", { name: "Search emoji" });

  await user.type(search, "zzzzzz");
  expect(screen.getByText("No emoji found")).toBeTruthy();

  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(search);
});

test("only one cell is in the tab order", () => {
  render(<App />);
  const cells = screen.getAllByRole("gridcell");
  expect(cells.filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
});

test("an agent can find the picker and select an emoji", async () => {
  const agent = createAgent();
  render(<App />);

  const components = agent.snapshot().filter((entry) => !entry.offPage);
  for (const entry of components) {
    expect(
      entry.label,
      `${entry.component} ${entry.ref} has no name`,
    ).toBeTruthy();
  }
  const labels = components.map((entry) => entry.label);
  expect(labels).toContain("Emoji picker");
  expect(labels).toContain("Search emoji");

  const picker = components.find((entry) => entry.component === "emoji-grid");
  expect(picker?.actions).toContain("select");

  const found = await agent.query({
    within: "Emoji picker",
    text: "Grinning face with big eyes",
  });
  if ("error" in found) throw new Error(found.error);
  const item = found[0]?.items?.find(
    (choice) => choice.label === "Grinning face with big eyes",
  );
  expect(item?.value).toBe("😃");

  const result = await agent.act({
    steps: [
      {
        ref: "Emoji picker",
        action: "select",
        args: ["Grinning face with big eyes"],
      },
    ],
  });
  expect(result.ok, result.error?.message).toBe(true);
  expect(screen.getByText(/Selected .*Grinning face with big eyes/)).toBeTruthy();
});
