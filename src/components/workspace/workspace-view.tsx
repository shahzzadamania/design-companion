"use client";

import { useMemo, useState } from "react";
import { PanelLeft, PanelRight, Sparkles } from "lucide-react";
import { AiMode, AttachedExcerpt, ChatMessage, Project, SavedArtifact, StructuredResponse } from "@/lib/types";
import { EMPTY_ARRAY, useStore } from "@/lib/store";
import { MODE_CONFIGS } from "@/lib/mode-config";
import { makeId } from "@/lib/utils";
import { WorkspaceLeftSidebar } from "./left-sidebar";
import { WorkspaceRightSidebar } from "./right-sidebar";
import { ChatComposer } from "./chat-composer";
import { ResponseCard } from "./response-card";
import { PromptChips } from "./prompt-chips";
import { EmptyState, ErrorState, ResponseLoadingCard } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { assessReadiness } from "@/lib/ai/context";

interface AiApiResponse {
  response: StructuredResponse;
  providerUsed: "mock" | "anthropic" | "local" | "groq";
  fallbackReason?: string;
}

export function WorkspaceView({ project }: { project: Project }) {
  const [activeMode, setActiveMode] = useState<AiMode>("ask");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<"left" | "right" | null>(null);
  const [viewingArtifact, setViewingArtifact] = useState<SavedArtifact | null>(null);

  const allMessages = useStore((s) => s.chatHistory[project.id] ?? EMPTY_ARRAY);
  const addChatMessage = useStore((s) => s.addChatMessage);
  const updateAssistantAnswer = useStore((s) => s.updateAssistantAnswer);
  const saveArtifact = useStore((s) => s.saveArtifact);
  const artifacts = useStore((s) => s.artifacts[project.id] ?? EMPTY_ARRAY);
  const feedbackRecords = useStore((s) => s.feedbackRecords[project.id] ?? EMPTY_ARRAY);
  const settings = useStore((s) => s.settings);

  const messages = useMemo(() => allMessages.filter((m) => m.mode === activeMode), [allMessages, activeMode]);
  const readiness = useMemo(() => assessReadiness(project.knowledgeBase), [project.knowledgeBase]);

  const cfg = MODE_CONFIGS[activeMode];

  async function requestAiResponse(promptText: string, existingCopy?: string, attachments?: AttachedExcerpt[]) {
    const res = await fetch("/api/ai-response", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: activeMode,
        promptText,
        project,
        existingCopy,
        attachments,
        feedbackRecords: activeMode === "feedback" ? feedbackRecords : undefined,
        preferredProvider: settings.aiProvider,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const detail = Array.isArray(body.issues) && body.issues.length > 0 ? `: ${body.issues[0].message}` : "";
      throw new Error((body.error || `Request failed with status ${res.status}`) + detail);
    }
    return (await res.json()) as AiApiResponse;
  }

  async function handleSend(promptText: string, extra?: { existingCopy?: string; attachments?: AttachedExcerpt[] }) {
    setError(null);
    const userMessage: ChatMessage = {
      id: makeId("msg"),
      role: "user",
      mode: activeMode,
      createdAt: new Date().toISOString(),
      prompt: promptText,
      existingCopy: extra?.existingCopy,
      attachments: extra?.attachments,
      isFollowUp: messages.length > 0,
    };
    addChatMessage(project.id, userMessage);
    setLoading(true);
    try {
      const result = await requestAiResponse(promptText, extra?.existingCopy, extra?.attachments);
      const assistantMessage: ChatMessage = {
        id: makeId("msg"),
        role: "assistant",
        mode: activeMode,
        createdAt: new Date().toISOString(),
        response: result.response,
        providerUsed: result.providerUsed,
        fallbackReason: result.fallbackReason,
      };
      addChatMessage(project.id, assistantMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate a response. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegenerate(sourceUserMessage: ChatMessage) {
    if (!sourceUserMessage.prompt) return;
    setError(null);
    setLoading(true);
    try {
      const result = await requestAiResponse(sourceUserMessage.prompt, sourceUserMessage.existingCopy, sourceUserMessage.attachments);
      const assistantMessage: ChatMessage = {
        id: makeId("msg"),
        role: "assistant",
        mode: activeMode,
        createdAt: new Date().toISOString(),
        response: result.response,
        providerUsed: result.providerUsed,
        fallbackReason: result.fallbackReason,
      };
      addChatMessage(project.id, assistantMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to regenerate. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSaveArtifact(message: ChatMessage) {
    if (!message.response) return;
    const artifact: SavedArtifact = {
      id: makeId("artifact"),
      kind: activeMode === "layout" ? "layout" : activeMode === "copy" ? "copy" : activeMode === "feedback" ? "feedback" : "note",
      title: message.response.headline,
      createdAt: new Date().toISOString(),
      sourceMessageId: message.id,
      content: message.response,
    };
    saveArtifact(project.id, artifact);
  }

  const latestAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[240px_1fr] lg:grid-cols-[264px_1fr_288px]">
      <aside className="hidden border-r border-line bg-surface-2 md:block">
        <WorkspaceLeftSidebar
          project={project}
          activeMode={activeMode}
          onModeChange={setActiveMode}
          artifacts={artifacts}
          onOpenArtifact={setViewingArtifact}
        />
      </aside>

      <main id="main-content" className="flex min-w-0 flex-col overflow-hidden bg-canvas">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobilePanel("left")}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-3 md:hidden"
          >
            <PanelLeft className="h-4 w-4" /> Modes & files
          </button>
          <Badge variant="purple">{cfg.label}</Badge>
          <button
            type="button"
            onClick={() => setMobilePanel("right")}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-3"
          >
            Context <PanelRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
          {messages.length === 0 && !loading && (
            <div className="mx-auto flex max-w-2xl flex-col gap-4 pt-6">
              <EmptyState
                icon={cfg.icon}
                title={`Start a conversation in ${cfg.label}`}
                description={cfg.description}
              />
              <PromptChips suggestions={cfg.suggestions} onPick={(s) => handleSend(s)} />
            </div>
          )}

          <div className="mx-auto flex max-w-3xl flex-col gap-4 pb-4">
            {messages.map((m, idx) => {
              if (m.role === "user") {
                return (
                  <div key={m.id} className="ml-auto flex max-w-[85%] flex-col items-end gap-1">
                    {m.isFollowUp && <span className="text-[10px] uppercase tracking-wide text-ink-muted">Follow-up</span>}
                    <div className="rounded-2xl rounded-tr-sm bg-surface-2 px-4 py-2.5 text-sm text-ink">{m.prompt}</div>
                  </div>
                );
              }
              const priorUser = [...messages.slice(0, idx)].reverse().find((x) => x.role === "user");
              const isSaved = artifacts.some((a) => a.sourceMessageId === m.id);
              const isLatest = m.id === latestAssistant?.id;
              return (
                <ResponseCard
                  key={m.id}
                  response={m.response!}
                  isSaved={isSaved}
                  onSave={() => handleSaveArtifact(m)}
                  onRegenerate={() => priorUser && handleRegenerate(priorUser)}
                  onEditAnswer={(text) => updateAssistantAnswer(project.id, m.id, text)}
                  fallbackReason={m.fallbackReason}
                  isRegenerating={loading}
                  readiness={isLatest ? readiness : undefined}
                  projectId={isLatest ? project.id : undefined}
                />
              );
            })}
            {loading && <ResponseLoadingCard />}
            {error && (
              <ErrorState
                description={error}
                action={
                  <Button size="sm" variant="outline" onClick={() => setError(null)}>
                    Dismiss
                  </Button>
                }
              />
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl">
          <ChatComposer
            key={activeMode}
            mode={activeMode}
            onSend={handleSend}
            disabled={loading}
            sourceFiles={project.sourceFiles}
            feedbackCount={feedbackRecords.length}
            feedbackHref={`/project/${project.id}/feedback`}
          />
        </div>
        {settings.aiProvider === "anthropic" && (
          <p className="border-t border-line bg-surface-2 px-4 py-1 text-center text-[10px] text-ink-muted">
            <Sparkles className="mr-1 inline h-3 w-3" />
            Live AI mode enabled - falls back to mock responses automatically if the API is unavailable.
          </p>
        )}
        {settings.aiProvider === "local" && (
          <p className="border-t border-line bg-surface-2 px-4 py-1 text-center text-[10px] text-ink-muted">
            <Sparkles className="mr-1 inline h-3 w-3" />
            Local LLM mode enabled - responses come from a model running on this machine via Ollama and may take a
            while to generate. Falls back to mock responses automatically if it&apos;s unavailable.
          </p>
        )}
        {settings.aiProvider === "groq" && (
          <p className="border-t border-line bg-surface-2 px-4 py-1 text-center text-[10px] text-ink-muted">
            <Sparkles className="mr-1 inline h-3 w-3" />
            Groq cloud mode enabled - falls back to mock responses automatically if the API is unavailable.
          </p>
        )}
      </main>

      <aside className="hidden border-l border-line bg-surface-2 lg:block">
        <WorkspaceRightSidebar project={project} activeMode={activeMode} latestResponse={latestAssistant?.response} />
      </aside>

      {/* Mobile panels */}
      <Dialog open={mobilePanel === "left"} onOpenChange={(o) => !o && setMobilePanel(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modes & files</DialogTitle>
          </DialogHeader>
          <WorkspaceLeftSidebar
            project={project}
            activeMode={activeMode}
            onModeChange={(m) => {
              setActiveMode(m);
              setMobilePanel(null);
            }}
            artifacts={artifacts}
            onOpenArtifact={(a) => {
              setViewingArtifact(a);
              setMobilePanel(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={mobilePanel === "right"} onOpenChange={(o) => !o && setMobilePanel(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Active context</DialogTitle>
          </DialogHeader>
          <WorkspaceRightSidebar project={project} activeMode={activeMode} latestResponse={latestAssistant?.response} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingArtifact} onOpenChange={(o) => !o && setViewingArtifact(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewingArtifact?.title}</DialogTitle>
          </DialogHeader>
          {viewingArtifact && (
            <ResponseCard
              response={viewingArtifact.content}
              isSaved
              onSave={() => {}}
              onRegenerate={() => {}}
              onEditAnswer={() => {}}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
