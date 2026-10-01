import { defineConfig } from "vitest/config";

// Only the project's own tests. Without this, vitest also ran stale copies in
// .claude/worktrees/ and the video tools' own tests under investor-videos/.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
  },
});
