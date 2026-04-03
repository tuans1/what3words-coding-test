import { memo, useCallback } from "react";
import { AutosuggestField } from "../w3w-autosuggest";

type LocationRow = {
  id: number;
  name: string;
  country: string;
  status: "active" | "pending" | "inactive";
};

const MOCK_DATA: LocationRow[] = [
  { id: 1, name: "Head Office", country: "United Kingdom", status: "active" },
  { id: 2, name: "Branch A", country: "Australia", status: "active" },
  { id: 3, name: "Branch B", country: "United States", status: "pending" },
  { id: 4, name: "Warehouse C", country: "Germany", status: "inactive" },
  { id: 5, name: "Distribution D", country: "Japan", status: "pending" },
];

const STATUS_STYLES: Record<LocationRow["status"], string> = {
  active: "bg-green-100 text-green-700 ring-1 ring-green-300",
  pending: "bg-yellow-100 text-yellow-700 ring-1 ring-yellow-300",
  inactive: "bg-red-100 text-red-600 ring-1 ring-red-300",
};

const W3W_FIELD_LABEL = "what3words address (optional)";

const LocationRowView = memo(function LocationRowView({
  row,
}: Readonly<{ row: LocationRow }>) {
  const onSelect = useCallback(
    (words: string) => {
      console.log(`Row ${row.id} selected: ${words}`);
    },
    [row.id],
  );

  return (
    <tr
      className="hover:bg-gray-50 transition-colors duration-150"
    >
      <td className="px-4 py-3 text-gray-400 font-mono">{row.id}</td>

      <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">
        {row.name}
      </td>

      <td className="px-2 py-2">
        <AutosuggestField
          id={`w3w-${row.id}`}
          label={W3W_FIELD_LABEL}
          onSelect={onSelect}
        />
      </td>

      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
        {row.country}
      </td>

      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[row.status]}`}
        >
          {row.status}
        </span>
      </td>
    </tr>
  );
});

export default function TestAutosuggestTable() {
  return (
    <section className="p-4 sm:p-6 lg:p-8">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Location Management
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Assign a what3words address to each location.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 bg-white text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-gray-600 w-12">
                #
              </th>
              <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-gray-600">
                Location Name
              </th>
              <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-gray-600 min-w-70">
                what3words Address
              </th>
              <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-gray-600">
                Country
              </th>
              <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-gray-600">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {MOCK_DATA.map((row) => (
              <LocationRowView key={row.id} row={row} />
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs text-gray-400 sm:hidden">
        Scroll horizontally to see all columns.
      </p>
    </section>
  );
}
