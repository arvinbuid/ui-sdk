import { Input, InputClear, InputGroup } from "@ui-sdk/react/input";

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

function App() {
  return (
    <section className="search-demo">
      <h1>Search</h1>
      <InputGroup className="search-field">
        <span className="search-field-icon" aria-hidden="true">
          <SearchIcon />
        </span>
        <Input
          type="search"
          aria-label="Search"
          placeholder="Search anything"
          autoComplete="off"
        />
        <InputClear aria-label="Clear search">
          <ClearIcon />
        </InputClear>
      </InputGroup>
    </section>
  );
}

export default App;
