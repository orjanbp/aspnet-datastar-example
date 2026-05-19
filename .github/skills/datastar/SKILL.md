---
name: datastar
description: "Implement Datastar in backend-driven web apps. Use when adding or refactoring data-on actions, data-bind signals, patch-elements HTML responses, patch-signals JSON responses, or SSE event streams in Express and Pug pages."
argument-hint: "Describe the page flow, endpoints, and whether to use HTML patching, JSON signal patching, or SSE"
user-invocable: true
---

# Datastar Implementation Skill

Use this skill to build or refactor Datastar-driven UI flows where the backend is the source of truth.

## Best Use Cases
- Migrating submit and redirect pages to Datastar backend actions
- Building interactive forms and lists with minimal client JavaScript
- Returning patch-friendly responses from Express controllers
- Introducing request loading indicators and optimistic-looking UI without losing backend authority
- Upgrading from single-response patching to SSE streams

## Core Concepts To Apply
- Use data-on with backend actions: @get, @post, @put, @patch, @delete
- Use data-bind and data-signals for frontend state that improves UX
- Keep authoritative state on the server and patch updated UI from server responses
- Prefer stable patch targets with element IDs in the page shell
- Choose response type intentionally:
  - text/html for patch elements
  - application/json for patch signals
  - text/event-stream for multiple patch events over one response

## Datastar Page Architecture
1. Keep a thin page shell with stable IDs for regions that can change.
2. Render interactive sections as reusable components.
3. Trigger backend actions from form and button events using data-on.
4. Return top-level HTML fragments whose IDs match existing DOM elements.
5. Recompute view model on the server after each mutation.

Recommended region IDs for todo pages:
- todo-form-region
- todo-incomplete-region
- todo-completed-region
- todo-status-region

## Express Controller Patterns
### Full page render
- GET route renders the entire page with initial model.

### Mutation handlers
- Parse request data from body and signals as needed.
- Perform mutation via API or data layer.
- Re-fetch latest state.
- Return patch payload, not redirect.

For patch-elements responses:
- Set content type to text/html.
- Return one or more top-level elements with known IDs.

For patch-signals responses:
- Set content type to application/json.
- Return a merge-patch style JSON object with updated signals.

For SSE responses:
- Set content type to text/event-stream.
- Send one or more datastar events in sequence.

## Pug Component Patterns
### Datastar form component
- data-bind for field signals
- data-on:submit to call @post endpoint
- data-indicator on submit control for loading state
- optional data-show or data-attr:disabled for validation feedback

### Datastar list component
- Complete toggle control calls @patch endpoint
- Delete action calls @delete or @post endpoint
- Preserve semantic labels and accessibility attributes
- Keep CSS classes compatible with existing stylesheet

## Migration Guide: Submit and Redirect to Datastar
1. Duplicate existing form and list components into Datastar-specific components.
2. Keep non-Datastar page and routes unchanged.
3. Replace form action submit with data-on backend actions.
4. Add patch target IDs to the Datastar page template.
5. Change Datastar mutation endpoints to return patch payloads.
6. Validate create, complete, and delete flows independently.
7. Add status and loading signals for UX polish.

## Response Contract Checklist
- Every patched HTML element has an ID already present in the DOM.
- IDs are unique and stable across renders.
- Controller returns updated incomplete and completed lists after each mutation.
- Failed validation returns a visible status region patch or signals patch.
- No redirect in Datastar mutation handlers.

## Safety and Maintainability Rules
- Keep business validation in backend controllers or domain layer.
- Keep Datastar expressions short and declarative.
- If expression logic grows, move logic to backend or dedicated scripts.
- Avoid mixing legacy full postback behavior into Datastar endpoints.
- Preserve non-Datastar route behavior during migration.

## Testing Checklist
- Initial page load renders all patch target regions.
- Create todo updates list without full navigation.
- Complete toggle moves item between incomplete and completed groups.
- Delete removes the item from the correct list.
- Empty states appear correctly.
- Loading indicator toggles while requests are in flight.
- Invalid input shows backend-driven feedback.

## Troubleshooting
- Nothing updates:
  - Confirm Datastar script is loaded.
  - Confirm response content type is correct.
  - Confirm returned element IDs exist on page.
- Request sends wrong payload:
  - Confirm method and endpoint in data-on action.
  - Remember GET sends signals in datastar query param.
  - Non-GET sends signals in JSON body.
- UI flickers or stale content:
  - Return only the minimal changed regions.
  - Ensure server recomputes model after mutations.

## References
- https://data-star.dev/guide/getting_started
- https://data-star.dev/guide/reactive_signals
- https://data-star.dev/guide/datastar_expressions
- https://data-star.dev/guide/backend_requests
