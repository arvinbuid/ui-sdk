import { checkDirection, checkServer, mount } from "@ui-sdk/core/testing";
import { describe, expect, test } from "vitest";
import { EMOJI } from "./emoji-data";
import { emojiGrid } from "./emoji-grid";

const ITEMS = EMOJI.slice(0, 5);

function markup(columns = 3, items = ITEMS, search = true) {
  const rows: string[] = [];
  for (let start = 0; start < items.length; start += columns) {
    const cells = items
      .slice(start, start + columns)
      .map((item, offset) => {
        const index = start + offset;
        return `<cell value="${item.value}" label="${item.label}" index="${index}" columns="${columns}">${item.value}</cell>`;
      })
      .join("");
    rows.push(`<row value="${start / columns}">${cells}</row>`);
  }
  const field = search ? '<search><input aria-label="Search emoji" /></search>' : "";
  return `<root>${field}<grid>${rows.join("")}</grid></root>`;
}

describe("emoji grid", () => {
  test("Down from the search focuses the first result", async () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      const input = view.part("search")!.querySelector("input")!;
      await view.keys("Tab");
      expect(document.activeElement).toBe(input);

      const event = new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      });
      input.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(view.part("cell", "😀"));
    } finally {
      view.unmount();
    }
  });

  test("arrows move by row and keep focus at the edges", async () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      await view.keys("Tab", "ArrowDown");
      expect(document.activeElement).toBe(view.part("cell", "😀"));

      await view.keys("ArrowRight");
      expect(document.activeElement).toBe(view.part("cell", "😃"));

      await view.keys("ArrowDown");
      expect(document.activeElement).toBe(view.part("cell", "😆"));

      await view.keys("ArrowLeft");
      expect(document.activeElement).toBe(view.part("cell", "😁"));

      await view.keys("ArrowUp");
      expect(document.activeElement).toBe(view.part("cell", "😀"));

      await view.keys("ArrowLeft");
      expect(document.activeElement).toBe(view.part("cell", "😀"));

      await view.keys("End");
      expect(document.activeElement).toBe(view.part("cell", "😄"));

      await view.keys("ArrowDown");
      expect(document.activeElement).toBe(view.part("cell", "😆"));

      await view.keys("End");
      expect(document.activeElement).toBe(view.part("cell", "😆"));
    } finally {
      view.unmount();
    }
  });

  test("exactly one cell holds the tab stop", () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      const cells = [...view.root.querySelectorAll('[role="gridcell"]')];
      expect(cells.filter((cell) => cell.getAttribute("tabindex") === "0")).toHaveLength(1);
      expect(cells[0].getAttribute("tabindex")).toBe("0");
      expect(cells.slice(1).every((cell) => cell.getAttribute("tabindex") === "-1")).toBe(true);
    } finally {
      view.unmount();
    }
  });

  test("Enter selects the focused emoji and announces it", async () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      await view.keys("Tab", "ArrowDown", "ArrowRight", "Enter");
      await view.settle();

      expect(view.state.value).toBe("😃");
      expect(view.changes.at(-1)).toMatchObject({
        key: "value",
        value: "😃",
        reason: "item-press",
        source: "keyboard",
      });
      expect(view.announced).toContain("Grinning face with big eyes selected");
    } finally {
      view.unmount();
    }
  });

  test("Space selects the focused emoji", async () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      await view.keys("Tab", "ArrowDown", "ArrowDown", "Space");
      await view.settle();

      expect(view.state.value).toBe("😁");
      expect(view.announced).toContain("Beaming face selected");
    } finally {
      view.unmount();
    }
  });

  test("clicking a cell selects it", async () => {
    const view = mount(emojiGrid, { items: ITEMS }, markup());
    try {
      await view.click(view.part("cell", "😄")!);
      await view.settle();

      expect(view.state.value).toBe("😄");
      expect(view.announced).toContain("Grinning face with smiling eyes selected");
    } finally {
      view.unmount();
    }
  });

  test("renders on the server and moves both ways", async () => {
    checkServer(emojiGrid, { items: ITEMS }, markup());
    await checkDirection(
      emojiGrid,
      { items: ITEMS },
      markup(3, ITEMS, false),
    );
  });
});
