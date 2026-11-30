import {
  announce,
  createChange,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
} from "@ui-sdk/core";
import type { Emoji } from "./emoji-data";

export const COLUMNS = 8;

type CellProps = {
  value: string;
  label: string;
  index: number;
  columns: number;
};

type EmojiGridOptions = {
  items?: readonly Emoji[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (
    value: string,
    details: ChangeDetails<"item-press">,
  ) => void;
};

type EmojiGridState = {
  value: string | null;
  focused: string | null;
};

const emojiGrid = definePrimitive({
  name: "emoji-grid",
  options: {
    items: "value",
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
  },
  controlled: ["value"],
  state: (options: EmojiGridOptions): EmojiGridState => ({
    value: options.value ?? options.defaultValue ?? null,
    focused: null,
  }),
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  api: (context) => {
    const change = createChange(context);
    const items = () => context.options().items ?? [];

    // Emoji wrap into rows, so arrows work from the index and column count
    // rather than from a fixed grid of rows and columns.
    const grid = createRovingFocus<EmojiGridState, CellProps>(context, {
      slot: "cell",
      key: "focused",
      preferred: (item) => item.key === context.store.get().value,
      move: (event, { from, items: cells, rtl }) => {
        const count = cells.length;
        const { index, columns } = from.props;
        if (!count || columns < 1 || index < 0 || index >= count) {
          return undefined;
        }
        const last = count - 1;
        const row = Math.floor(index / columns);
        const column = index % columns;
        const corner = event.ctrlKey || event.metaKey;
        const at = (target: number) =>
          target >= 0 && target <= last ? cells[target].key : from.key;
        const previous = rtl ? index + 1 : index - 1;
        const next = rtl ? index - 1 : index + 1;
        const forward = rtl ? column > 0 : column < columns - 1;
        const backward = rtl ? column < columns - 1 : column > 0;
        const rowEnd = Math.min(row * columns + columns - 1, last);

        switch (event.key) {
          case "ArrowRight":
            return forward ? at(next) : from.key;
          case "ArrowLeft":
            return backward ? at(previous) : from.key;
          case "ArrowUp":
            return at(index - columns);
          case "ArrowDown": {
            const target = index + columns;
            if (target <= last) return at(target);
            // Down from a column the short last row lacks lands on its last item.
            return row < Math.floor(last / columns) ? cells[last].key : from.key;
          }
          case "Home":
            return corner ? cells[0].key : at(row * columns);
          case "End":
            return corner ? cells[last].key : at(rowEnd);
          default:
            return undefined;
        }
      },
    });

    const labelOf = (value: string) =>
      items().find((item) => item.value === value)?.label ?? value;

    return {
      grid,
      items: () => items().map(({ value, label }) => ({ value, label })),
      focusFirst: () => grid.focus(),
      select: (value: string, event?: Event) => {
        const item = items().find(
          (candidate) =>
            candidate.value === value || candidate.label === value,
        );
        const next = item?.value ?? value;
        const did = change("value", next, { reason: "item-press", event });
        if (did) announce(`${labelOf(next)} selected`);
        return did;
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: "group",
      attrs: () => ({ "aria-label": "Emoji picker" }),
    }),
    search: slot({
      on: {
        keydown: (event, { api }) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          api.focusFirst();
        },
      },
    }),
    grid: slot({
      role: "grid",
      keys: { none: "The cells handle the arrow keys." },
      attrs: () => ({
        "aria-label": "Emoji",
        "aria-colcount": String(COLUMNS),
      }),
    }),
    row: slot<{ value: number }>({
      role: "row",
      props: { value: "number" },
    }),
    cell: slot<CellProps>({
      role: "gridcell",
      focus: "roving",
      keys: [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
        "Enter",
        " ",
      ],
      props: {
        value: "string",
        label: "string",
        index: "number",
        columns: "number",
      },
      attrs: (state, { props, api }) => ({
        tabindex: api.grid.tabIndex(state, { key: props.value, props }),
        "aria-label": props.label,
        "aria-selected": String(state.value === props.value),
        "data-selected": state.value === props.value ? "" : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!el) return;
          if (api.grid.keydown(event, el)) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          api.select(key, event);
        },
        click: (event, { api, key }) => api.select(key, event),
        pointerdown: (event, { api, key }) => {
          if (event.button === 0) api.grid.focus(key);
        },
      },
      bind: (el, part) => part.api.grid.bind(el, part),
    }),
    empty: slot({}),
  }),
  agent: { actions: ["select"], closed: true, items: (api) => api.items() },
});

export { emojiGrid };
export type { CellProps, EmojiGridOptions };
