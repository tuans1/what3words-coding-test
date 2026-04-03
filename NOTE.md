## Trade-offs

- More UI code: separating logic from UI improves reuse and maintainability, but requires additional implementation effort.

## Future Improvements

- Integrate with different form libraries/frameworks.
- Support multiple selectable options.
- Evolve toward a “headless UI” style API (logic-only), so consumers can render UI as they prefer.
- Expand E2E coverage from simple smoke tests to specific user-facing features.
- Update alias import for readability

## Challenges

- I only know the current regex can use with English and Vietnamese; it needs expansion to support additional rules/characters.
- Make error handling more flexible and consistent (e.g., configurable messaging and behavior).
