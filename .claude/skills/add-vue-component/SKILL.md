---
name: add-vue-component
description: Use when adding a new page (view) or reusable component to the RepTrack frontend (Vue 3), or adding a form or section to an existing page. Covers where the API call goes, props and events, styling with the global classes and the component test.
---

# Add a Vue page or component

## Split: view vs. component

- **View** (`frontend/src/views/<role>/<Name>View.vue`): loads data with `api` from `../../api/client.js`, holds state, handles errors with `errorMessage(err)`, navigates with `useRouter()`.
- **Component** (`frontend/src/components/<Name>.vue`): presentational only – gets data through `defineProps`, reports user actions with `defineEmits`, **never calls the API**. This keeps it testable with props only.

## Steps

1. Read the user story and the wireframes in `docs/06-wireframes.md` / `docs/wireframes/`.
2. Write the component with `<script setup>`; start with a one-line comment saying what it shows and the user story, e.g. `// Choosing the client for a copy of a plan (US-13)`.
3. Use the global classes from `src/assets/main.css` instead of new styles: `btn`, `btn primary`, `table`, `badge`, `badge pr`, `card`, `error`. Add only small `<style scoped>` rules for layout.
4. **Watch out for global styles:** inside `.table`, `input` and `select` are `width: 100%`. A select or input in a table row needs `width: auto` in the scoped style, or it pushes the buttons out of view.
5. A new page also needs a route in `src/router/index.js` with `meta: { roles: [...] }` and, if users should find it, a link in the navigation (`App.vue`) or on the role's home page.
6. UI texts in English, short; empty and error states always have a message.
7. Write the component test as in the `write-tests` skill (`mount` with props, check text, `setValue` on inputs, `trigger('submit')`, `wrapper.emitted(...)`).
8. Run `npm run lint`, `npm test` and `npm run build` in `frontend/`, then check the page in the browser (`npm run dev`) at a normal window width.
