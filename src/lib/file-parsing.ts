import { SourceFile } from "./types";

const TEXT_EXTENSIONS: Record<string, SourceFile["kind"]> = {
  txt: "txt",
  md: "markdown",
  markdown: "markdown",
  csv: "csv",
  json: "json",
};

const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp"];

export function detectKind(filename: string): SourceFile["kind"] {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (TEXT_EXTENSIONS[ext]) return TEXT_EXTENSIONS[ext];
  if (IMAGE_EXTENSIONS.includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  return "other";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface ParsedFileResult {
  kind: SourceFile["kind"];
  canParse: boolean;
  content?: string;
  note: string;
}

const MAX_INDEXED_CHARS = 6000;

export async function parseFile(file: File): Promise<ParsedFileResult> {
  const kind = detectKind(file.name);

  if (kind === "txt" || kind === "markdown" || kind === "json") {
    const raw = await file.text();
    const content = raw.length > MAX_INDEXED_CHARS ? raw.slice(0, MAX_INDEXED_CHARS) + "\n...(truncated)" : raw;
    return { kind, canParse: true, content, note: "Full text content indexed for use in AI responses." };
  }

  if (kind === "csv") {
    const raw = await file.text();
    const content = raw.length > MAX_INDEXED_CHARS ? raw.slice(0, MAX_INDEXED_CHARS) + "\n...(truncated)" : raw;
    return { kind, canParse: true, content, note: "CSV content indexed as text. If this looks like usability feedback, you can import it directly in Feedback Synthesis." };
  }

  if (kind === "pdf") {
    return {
      kind,
      canParse: false,
      note: "PDF indexed as a reference file. Full text extraction isn't available in this prototype - add a short description of its key contents below.",
    };
  }

  if (kind === "docx") {
    return {
      kind,
      canParse: false,
      note: "DOCX indexed as a reference file. Add a short description of its key contents below.",
    };
  }

  if (kind === "image") {
    return {
      kind,
      canParse: false,
      note: "Image indexed as a reference file. Add an annotation describing what it shows, e.g. 'This is the checkout screen where users abandon after selecting delivery.'",
    };
  }

  return { kind: "other", canParse: false, note: "File indexed as a reference. Add a short description below." };
}

export function looksLikeFeedbackCsv(content: string): boolean {
  const firstLine = content.split(/\r?\n/)[0]?.toLowerCase() ?? "";
  return firstLine.includes("quote") || (firstLine.includes("severity") && firstLine.includes("task"));
}
