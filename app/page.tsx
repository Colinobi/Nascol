// Placeholder landing page for the unmodified scaffold.
// When Claude Code builds a tool, it creates a self-contained subfolder
// with its own copy of this file replaced by the tool's UI. This file
// itself is never deployed.
import ToolShell from "@/components/ToolShell";

export default function Home() {
  return (
    <ToolShell
      title="Empty Scaffold"
      description="No tool has been built yet."
    >
      <div className="space-y-3 rounded-md border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-sm">
        <p>
          This is the unmodified Break the Paywall scaffold. It does not
          contain a working tool.
        </p>
        <p>
          To build a tool, open this directory in Claude Code and ask it to
          build something — e.g.{" "}
          <em>Use this scaffold to build a calorie tracker.</em> Claude Code
          will follow the recipe in{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">CLAUDE.md</code>{" "}
          and produce a self-contained subfolder containing your finished
          tool.
        </p>
        <p className="text-slate-500">
          See{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">README.md</code>{" "}
          for full instructions.
        </p>
      </div>
    </ToolShell>
  );
}
