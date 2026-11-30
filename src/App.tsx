import { useState } from "react";
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input";
import { COLUMNS } from "./emoji-picker/emoji-grid";
import { EMOJI, filterEmojis, type Emoji } from "./emoji-picker/emoji-data";
import {
  EmojiCell,
  EmojiEmpty,
  EmojiGrid,
  EmojiPicker,
  EmojiRow,
  EmojiSearch,
} from "./emoji-picker/emoji-parts";

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

function App() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const emojis = filterEmojis(query);
  const rows = chunk(emojis, COLUMNS);
  const selectedEmoji: Emoji | undefined = EMOJI.find(
    (emoji) => emoji.value === selected,
  );

  return (
    <section className="emoji-demo">
      <h1>Emoji picker</h1>

      <EmojiPicker
        items={emojis}
        value={selected}
        onValueChange={(value) => setSelected(value)}
      >
        <EmojiSearch className="emoji-search">
          <InputGroup className="search-field">
            <span className="search-field-icon" aria-hidden="true">
              <SearchIcon />
            </span>
            <Input
              type="search"
              aria-label="Search emoji"
              placeholder="Search emoji"
              autoComplete="off"
              value={query}
              onValueChange={(value) => setQuery(value)}
            />
            <InputClear aria-label="Clear search">
              <ClearIcon />
            </InputClear>
          </InputGroup>
        </EmojiSearch>

        {emojis.length > 0 ? (
          <EmojiGrid className="emoji-grid">
            {rows.map((row, rowIndex) => (
              <EmojiRow
                key={rowIndex}
                value={rowIndex}
                className="emoji-row"
              >
                {row.map((emoji, columnIndex) => (
                  <EmojiCell
                    key={emoji.value}
                    value={emoji.value}
                    label={emoji.label}
                    index={rowIndex * COLUMNS + columnIndex}
                    columns={COLUMNS}
                    title={emoji.label}
                  >
                    <span className="emoji-glyph" aria-hidden="true">
                      {emoji.value}
                    </span>
                  </EmojiCell>
                ))}
              </EmojiRow>
            ))}
          </EmojiGrid>
        ) : (
          <EmojiEmpty className="emoji-empty">No emoji found</EmojiEmpty>
        )}

        <p className="emoji-selected">
          {selectedEmoji ? (
            <>
              Selected{" "}
              <span className="emoji-glyph" aria-hidden="true">
                {selectedEmoji.value}
              </span>{" "}
              {selectedEmoji.label}
            </>
          ) : (
            "No emoji selected yet"
          )}
        </p>
      </EmojiPicker>
    </section>
  );
}

export default App;
