export async function executeJavaScriptSandbox(source: string): Promise<string[]> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.setAttribute("title", "Execução isolada de JavaScript");
    frame.style.display = "none";

    const output: string[] = [];
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener("message", handleMessage);
      window.clearTimeout(timeout);
      frame.remove();
      resolve(output);
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      const data = event.data as { source?: string; type?: string; message?: string };
      if (!data || data.source !== "codequest-sandbox") return;

      if (data.type === "log" || data.type === "error") {
        if (output.length < 40) {
          const prefix = data.type === "error" ? "Erro: " : "";
          output.push((prefix + String(data.message ?? "")).slice(0, 2000));
        }
      } else if (data.type === "done") {
        finish();
      }
    };

    const timeout = window.setTimeout(() => {
      output.push("Tempo limite atingido (2,5 segundos). A execução foi interrompida.");
      finish();
    }, 2500);

    window.addEventListener("message", handleMessage);

    // Escape "<" so user input cannot terminate the surrounding script element.
    const safeSource = source
      .replace(/</g, "\\u003c")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");

    frame.srcdoc = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; style-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<script>
(() => {
  const emit = (type, message) => parent.postMessage({ source: "codequest-sandbox", type, message }, "*");
  const format = (value) => {
    if (typeof value === "string") return value;
    if (typeof value === "undefined") return "undefined";
    try {
      const serialized = JSON.stringify(value);
      return serialized === undefined ? String(value) : serialized;
    } catch {
      return String(value);
    }
  };
  const write = (...values) => emit("log", values.map(format).join(" "));
  console.log = write;
  console.info = write;
  console.warn = (...values) => emit("log", "Aviso: " + values.map(format).join(" "));
  console.error = (...values) => emit("error", values.map(format).join(" "));
  window.alert = (message) => write(message);
  window.addEventListener("error", (event) => emit("error", event.message || "Erro JavaScript"));
  window.addEventListener("unhandledrejection", (event) => emit("error", format(event.reason)));
})();
</script>
<script>
${safeSource}
</script>
<script>
parent.postMessage({ source: "codequest-sandbox", type: "done" }, "*");
</script>`;

    document.body.appendChild(frame);
  });
}
