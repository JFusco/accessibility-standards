"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { mergeGh } = require("./merge-reads.cjs");
const { mergeWikiSync } = require("../merge-wiki-sync.cjs");
const env = { GH_TOKEN: "bot", WIKI_READ_TOKEN: "repository" };

test("sweeps use the repository token and recover after two temporary failures", () => {
  const pauses = [];
  const gh = mergeGh({ env, random: () => 0.5, pause: ms => pauses.push(ms), execute(args, child) {
    assert.equal(child.GH_TOKEN, "repository");
    assert.equal(child.WIKI_READ_TOKEN, undefined);
    if (pauses.length < 2) throw new Error("gh: HTTP 503");
    return "ok";
  } });
  assert.equal(gh("api", "--paginate", "--slurp", "repos/org/project/pulls"), "ok");
  assert.deepEqual(pauses, [1500, 2500]);
});

test("writes, identity and quota failures are never retried, and bad gateways stop after three reads", () => {
  for (const [args, message, token, count] of [
    [["api", "user"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b/dispatches", "--method", "POST"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b/comments/1", "--method", "PATCH"], "HTTP 503", "bot", 1],
    [["pr", "merge", "1"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b"], "HTTP 403", "repository", 1],
    [["api", "repos/a/b"], "HTTP 429", "repository", 1],
    [["api", "repos/a/b"], "HTTP 503 Retry-After: 30", "repository", 1],
    [["api", "repos/a/b", "--jq", ".default_branch"], "HTTP 502", "repository", 3],
  ]) {
    let calls = 0;
    const gh = mergeGh({ env, pause() {}, execute(_args, child) {
      calls++;
      assert.equal(child.GH_TOKEN, token);
      throw new Error(message);
    } });
    assert.throws(() => gh(...args), error => error.message === message);
    assert.equal(calls, count);
  }
});

test("failed merges are reconciled by reading the PR without repeating the write", async () => {
  const head = "a".repeat(40);
  const baseOid = "b".repeat(40);
  const bot = { id: 123 };
  const actionsBot = { login: "github-actions[bot]", id: 41898282 };
  const pull = {
    number: 6, state: "open", draft: false, user: bot,
    head: { ref: "bot/wiki-sync/5", sha: head, repo: { full_name: "o/r" } },
    base: { ref: "main" },
    title: "docs(wiki): reconcile PR #5",
    body: "Automated, reviewable wiki reconciliation for merged PR #5.",
  };
  const view = {
    state: "OPEN", isDraft: false, isCrossRepository: false,
    headRefName: pull.head.ref, headRefOid: head, baseRefName: "main", baseRefOid: baseOid,
    title: pull.title, body: pull.body, mergeable: "MERGEABLE", changedFiles: 1,
    statusCheckRollup: [{ workflowName: "Wiki integrity", name: "check", status: "COMPLETED", conclusion: "SUCCESS" }],
  };
  const reads = new Map([
    ["api repos/o/r --jq .default_branch", "main"],
    ["api --paginate --slurp repos/o/r/pulls?state=open&base=main&per_page=100", JSON.stringify([[pull]])],
    ["api user", JSON.stringify(bot)],
    ["api --paginate --slurp repos/o/r/pulls/6/files?per_page=100", JSON.stringify([[{ filename: "wiki/journal/x.md" }]])],
    ["api --paginate --slurp repos/o/r/pulls/6/commits?per_page=100", JSON.stringify([[{ sha: head, author: actionsBot, committer: actionsBot }]])],
    ["api repos/o/r/pulls/5", JSON.stringify({ merged_at: "2026-12-21T12:00:00Z", base: { ref: "main" }, head: { ref: "feature" } })],
    ["api repos/o/r/git/ref/heads/main --jq .object.sha", baseOid],
    [`api repos/o/r/actions/runs?head_sha=${head}&per_page=100`, JSON.stringify({ workflow_runs: [], total_count: 0 })],
  ]);

  for (const [outcome, stderr, after, afterTip = baseOid] of [
    ["merged", "Connection lost", { state: "MERGED" }],
    ["moved before merge", "Base branch was modified", { baseRefOid: "c".repeat(40) }],
    ["error", "Base branch was modified", {}],
    ["moved before merge", "Base branch was modified", {}, "c".repeat(40)],
    ["error", "Merge failed", {}],
  ]) {
    let mergeCalls = 0;
    let postMergeReads = 0;
    const unexpected = [];
    function gh(...args) {
      if (args[0] === "pr" && args[1] === "merge") {
        mergeCalls++;
        throw Object.assign(new Error("gh pr merge failed"), { stderr });
      }
      if (args[0] === "pr" && args[1] === "view" && args[2] === "6") {
        if (mergeCalls > 0) {
          postMergeReads++;
          return JSON.stringify({ ...view, ...after });
        }
        return JSON.stringify(view);
      }
      const command = args.join(" ");
      if (command === "api repos/o/r/git/ref/heads/main --jq .object.sha" && mergeCalls > 0) return afterTip;
      if (reads.has(command)) return reads.get(command);
      unexpected.push(command);
      throw new Error(`Unexpected gh call: ${command}`);
    }

    const results = await mergeWikiSync({ repository: "o/r", checks: "Wiki integrity", gh, wait: async () => {}, log() {} });
    assert.deepEqual(unexpected, [], outcome);
    assert.deepEqual(results, [{ number: 6, outcome }]);
    assert.equal(mergeCalls, 1, outcome);
    assert.equal(postMergeReads, 1, outcome);
  }
});
