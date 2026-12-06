---
name: deploy
description: Deploy the app to staging. Runs all tests, builds the production bundle, then pushes to the staging branch. Use only when the user asks to deploy.
disable-model-invocation: true
---

# Deploy to staging

Run these steps in order from the project root. Stop at the first failure and report the output; never skip a step or push after a failure.

## 1. Pre-flight

- Run `git status --short`. If there are uncommitted changes, tell the user and ask whether to continue, since only committed work gets deployed.
- Run `git branch --show-current` and note the branch being deployed.

## 2. Run all tests

- Run `npm run lint` and `npm test` if a `test` script exists in `package.json`.
- This project currently has no test runner. If there is no `test` script, say so plainly in the report. Lint is then the only check. Do not claim tests passed.
- Any failure aborts the deploy.

## 3. Build the production bundle

- Run `npm run build`. A non-zero exit aborts the deploy.
- Chunk-size warnings are not failures, but mention them.

## 4. Push to staging

- Push the current branch to the `staging` branch on `origin`: `git push origin HEAD:staging`.
- Never use `--force`. If the push is rejected, report why and stop.
- If `origin` has no `staging` branch, tell the user before creating it.

## 5. Report

Summarize each step as passed, failed or skipped, the commit SHA deployed, and the branch it was pushed to.
