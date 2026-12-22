# Learn Cutchi

An app for learning East African Cutchi, in family voices. This first part collects the words.

- `/learn/` is the app: lessons, practice, a word list and a race. It teaches whatever has been approved.
- `/#k=…` is the recording page. Each person gets their own link.
- `/review/` is where recordings are checked, approved and deleted, and where links are made.
- `/api/words` lists the approved words, ready for the lessons and games.

`public/learn/plan.js` puts the words into topics and sets the order they're taught in. `public/words.js` is the list of English words people are asked for. Recordings live in Netlify Blobs, not in this repo.

## Setup

Set `REVIEW_CODE` in the Netlify project's environment variables: at least 10 letters, numbers or dashes. Redeploy after changing it.

`npm install`, then `npm test` checks the API. `node test/run.mjs --serve` runs the site at http://localhost:8899 with the review code `local-test-code`.
