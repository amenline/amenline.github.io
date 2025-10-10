// src/terminal.ts
export function initTerminal() {
  const mount = document.getElementById("app")!;
  mount.innerHTML = `
      <div id="terminal" class="w-full h-[70vh] rounded-xl overflow-hidden shadow-lg ring-1 ring-black/20 bg-[var(--panel)]">
        <div id="terminal-output" class="p-4 h-full overflow-y-auto text-[var(--text)]">
          <div class="mb-2 text-[var(--muted)]">Welcome to Aaron's Terminal. Type <span class="text-[var(--yellow)]">help</span> to get started.</div>
          <div id="output" class="space-y-1"></div>
  
          <div id="prompt" class="flex items-start gap-3 mt-4">
            <span class="text-[var(--prompt)]">$</span>
            <input id="command-input" class="bg-transparent outline-none flex-1 caret-[var(--cursor)]" autocomplete="off" />
            <span id="cursor" class="w-2 h-5 ml-1 rounded cursor-blink bg-[var(--cursor)]" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    `;

  const input = document.getElementById("command-input") as HTMLInputElement;
  const output = document.getElementById("output") as HTMLDivElement;
  const terminalOutput = document.getElementById(
    "terminal-output"
  ) as HTMLDivElement;

  input.focus();

  // Simple command registry
  const commands: Record<string, (args: string[]) => string | void> = {
    help: () => `Available commands:
    - help: Show this help message
    - whoami: Show user info
    - clear: Clear the terminal
    (more coming soon...)`,
    whoami: () => `aaronmensah
  Full-Stack Developer | Elixir • Next.js • Node.js`,
    clear: () => {
      output.innerHTML = "";
      return;
    },
  };

  // history
  const history: string[] = [];
  let historyIndex = -1;

  function appendCommandEcho(cmd: string) {
    const line = document.createElement("div");
    line.className = "text-[var(--text)]";
    line.innerHTML = `<span class="text-[var(--prompt)]">$</span> ${escapeHtml(
      cmd
    )}`;
    output.appendChild(line);
  }

  function appendResult(text: string) {
    const el = document.createElement("div");
    el.className = "whitespace-pre-wrap text-[var(--text)]";
    el.textContent = text;
    output.appendChild(el);
  }

  function appendError(text: string) {
    const el = document.createElement("div");
    el.className = "text-red-400";
    el.textContent = text;
    output.appendChild(el);
  }

  function runCommand(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    appendCommandEcho(trimmed);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const handler = commands[cmd];
    if (!handler) {
      appendError(`command not found: ${cmd}`);
    } else {
      const res = handler(args);
      if (typeof res === "string" && res.length > 0) appendResult(res);
    }

    // scroll to bottom
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const value = input.value;
      if (value.trim()) {
        history.unshift(value);
      }
      historyIndex = -1;
      runCommand(value);
      input.value = "";
    } else if (e.key === "ArrowUp") {
      if (history.length === 0) return;
      historyIndex = Math.min(history.length - 1, historyIndex + 1);
      input.value = history[historyIndex] ?? "";
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (history.length === 0) return;
      historyIndex = Math.max(-1, historyIndex - 1);
      input.value = historyIndex === -1 ? "" : history[historyIndex] ?? "";
      e.preventDefault();
    }
  });

  // small helper
  function escapeHtml(str: string) {
    return str.replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[m] as string)
    );
  }
}
