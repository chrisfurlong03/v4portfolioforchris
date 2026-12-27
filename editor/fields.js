const box =
  "w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black";

export const Button = ({ primary, danger, className = "", ...props }) => (
  <button
    type="button"
    className={`rounded border px-3 py-1.5 text-sm disabled:cursor-default disabled:opacity-40 ${
      primary
        ? "border-black bg-black text-white enabled:hover:bg-gray-800"
        : danger
          ? "border-red-300 bg-white text-red-700 enabled:hover:bg-red-50"
          : "border-gray-300 bg-white enabled:hover:bg-gray-100"
    } ${className}`}
    {...props}
  />
);

export const Field = ({ label, hint, value, onChange, lines, ...props }) => {
  const Input = lines ? "textarea" : "input";
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="ml-2 text-xs text-gray-500">{hint}</span>}
      <Input
        className={`${box} mt-1`}
        rows={lines}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
    </label>
  );
};

export const ColorField = ({ label, value, onChange }) => (
  <div>
    <Field
      label={label}
      value={value}
      onChange={onChange}
      placeholder="#bae6fd"
    />
    <input
      type="color"
      aria-label={`${label} picker`}
      className="mt-1 h-7 w-full cursor-pointer rounded border border-gray-300"
      value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#e5e7eb"}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

export const UploadButton = ({ children, onFile }) => (
  <label className="inline-block cursor-pointer rounded border border-gray-300 bg-white px-2 py-0.5 text-xs focus-within:ring-1 focus-within:ring-black hover:bg-gray-100">
    {children}
    <input
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={(event) => {
        const [file] = event.target.files;
        event.target.value = "";
        if (file) onFile(file);
      }}
    />
  </label>
);

// One item per line. Blank lines are kept while typing and dropped on saving.
export const LinesField = ({ value = [], onChange, ...props }) => (
  <Field
    hint="One per line"
    value={value.join("\n")}
    onChange={(text) => onChange(text ? text.split("\n") : [])}
    {...props}
  />
);

// A list of groups of fields that can be added, removed and reordered.
export function Rows({ label, one, items = [], blank, onChange, children }) {
  const replace = (index, ...next) =>
    onChange([...items.slice(0, index), ...next, ...items.slice(index + 1)]);
  const moveUp = (index) => {
    const next = [...items];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      {items.map((item, index) => (
        <div
          key={index}
          className="mt-2 space-y-2 rounded border border-gray-200 bg-gray-50 p-3"
        >
          {children(item, (change) => replace(index, { ...item, ...change }))}
          <div className="flex gap-4 text-xs text-gray-600">
            <button
              type="button"
              className="underline disabled:opacity-40"
              disabled={index === 0}
              onClick={() => moveUp(index)}
            >
              Move up
            </button>
            <button
              type="button"
              className="text-red-700 underline"
              onClick={() => replace(index)}
            >
              Remove {one}
            </button>
          </div>
        </div>
      ))}
      <Button className="mt-2" onClick={() => onChange([...items, blank])}>
        Add {one}
      </Button>
    </fieldset>
  );
}
