# Code style

- No artificial optionality. Fallbacks for the sake of optionality are poison. Trust the type-checker for internal contracts. Validate at the boundary of the library and I/O.
- No speculative complexity. Take on only the complexity that is strictly needed. Don't close doors unnecessarily; however only open them when we actually want to go through.
- Comment as if the reader is familiar with the intent of the project but new to the codebase. No jargon.
- Avoid pass-through functions that don't add any distinct value of their own. Avoid typed identity functions.

# Project workflow

- Start public API work from executable tests that express the intended developer experience.
- Keep the bridge focused on Sandbox lifecycle ownership. Sandbox configuration belongs to `@torkbot/sandbox`; code-mode protocol behavior belongs to `@torkbot/code-mode`.
- Keep state identity, session caching, and prompt presentation in the embedding application.
- Do not commit or publish compatibility shims for APIs that have not shipped.
