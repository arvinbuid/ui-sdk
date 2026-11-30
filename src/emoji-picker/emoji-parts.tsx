"use client";

import { createParts } from "@ui-sdk/react/primitive";
import { emojiGrid } from "./emoji-grid";

const {
  Root: EmojiPicker,
  Search: EmojiSearch,
  Grid: EmojiGrid,
  Row: EmojiRow,
  Cell: EmojiCell,
  Empty: EmojiEmpty,
} = createParts(emojiGrid, {
  root: "div",
  search: "div",
  grid: "div",
  row: "div",
  cell: "div",
  empty: "p",
});

export { EmojiCell, EmojiEmpty, EmojiGrid, EmojiPicker, EmojiRow, EmojiSearch };
