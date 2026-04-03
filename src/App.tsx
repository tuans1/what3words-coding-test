import TestReuseAutosuggest from "./components/test-reuse-autosuggest";
import TestAutosuggestTable from "./components/test-autosuggest-table";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 text-base">
        <header className="space-y-2 border-b border-gray-200 pb-8">
          <p className="text-base font-medium uppercase tracking-wide text-gray-500">
            Demo
          </p>
          <h1 className="text-3xl font-semibold text-gray-900">
            what3words Autosuggest
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-gray-600">
            Compound UI +{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm">
              useAutosuggest
            </code>{" "}
            calling{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm">
              /v3/autosuggest
            </code>
            {
              ", debounce, loading, and error handling (blur / fetch). Technical demo only—not a full production screen."
            }
          </p>
        </header>

        <section
          aria-labelledby="playground-heading"
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-1">
            <h2
              id="playground-heading"
              className="text-xl font-semibold text-gray-900"
            >
              Playground — two configurations
            </h2>
          </div>
          <aside
            className="rounded-lg bg-gray-50 px-4 py-3 text-base text-gray-700"
            aria-label="Input behaviors in the playground"
          >
            <p className="font-medium text-gray-800">Behaviors</p>
            <ul className="mt-2 list-inside list-disc space-y-1.5">
              <li>
                <strong>Focus</strong> an empty field → prefix is applied; type a
                valid fragment, e.g.{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  filled.count.lamp
                </code>
                {", to load suggestions."}
              </li>
              <li>
                <strong>Debounce</strong> → the API runs after you stop typing.{" "}
                <strong>Fetch</strong> calls{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  /v3/autosuggest
                </code>
                ; while waiting, a spinner reflects{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  isLoading
                </code>
                {"."}
              </li>
              <li>
                <strong>Select</strong> a suggestion → the choice is committed:
                input becomes{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  prefix + words
                </code>
                , the list closes, selected state shows (e.g. checkmark), and{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  onSelect
                </code>{" "}
                runs with the three-word string (check the Console on the first
                field).
              </li>
              <li>
                <strong>Paste</strong> → different from typing (empty field /
                select all often inserts with the prefix).
              </li>
              <li>
                <strong>Blur</strong> without a selection → field clears +
                invalid message; <strong>fetch</strong> failure (network/API) →
                a different message; both surface through{" "}
                <code className="rounded bg-gray-100 px-1.5 text-sm">
                  onError
                </code>
                {"."}
              </li>
            </ul>
          </aside>
          <TestReuseAutosuggest />
        </section>

        <section
          aria-labelledby="table-heading"
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-1">
            <h2
              id="table-heading"
              className="text-xl font-semibold text-gray-900"
            >
              Reuse — multiple fields in a table
            </h2>
            <p className="text-base text-gray-600">
              Each row is an independent{" "}
              <code className="rounded bg-gray-100 px-1.5 text-sm">
                AutosuggestField
              </code>{" "}
              — verify isolated state and layout inside a form/table.
            </p>
          </div>
          <aside
            className="rounded-lg bg-gray-50 px-4 py-3 text-base text-gray-700"
            aria-label="Table playground tips"
          >
            <p className="font-medium text-gray-800">Try:</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>
                Type or select addresses on different rows; scroll horizontally
                on small screens if needed.
              </li>
              <li>
                Confirm suggestions and committed values do not leak between
                rows.
              </li>
            </ul>
          </aside>
          <TestAutosuggestTable />
        </section>
      </main>
    </div>
  );
}
