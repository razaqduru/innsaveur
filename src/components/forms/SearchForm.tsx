import { SearchBar } from "@/components/common/SearchBar";

export function SearchForm({ value, onChange, onSubmit }: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="flex gap-2">
      <div className="flex-1"><SearchBar value={value} onChange={onChange} /></div>
      <button type="submit" className="rounded-xl bg-orange-500 px-5 text-white">Search</button>
    </form>
  );
}
