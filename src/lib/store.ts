"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  AiMode,
  AppSettings,
  ChatMessage,
  FeedbackRecord,
  KbSectionKey,
  KnowledgeBase,
  KnowledgeBaseEntry,
  Project,
  ProjectBrief,
  SavedArtifact,
  SessionRecord,
  SourceFile,
} from "./types";
import { makeId } from "./utils";
import { buildDemoFeedbackRecords, buildDemoProject, DEMO_PROJECT_ID } from "./demo-data";
import { KB_SECTION_KEYS } from "./types";
import { buildOnboardingSeeds, isOnboardingSeeded } from "./kb-seed";

// Stable reference so selectors like `s.chatHistory[id] ?? EMPTY_ARRAY` don't
// return a new array identity on every call, which would trigger React's
// "getSnapshot should be cached" infinite-loop warning.
export const EMPTY_ARRAY: never[] = [];

function emptyKnowledgeBase(): KnowledgeBase {
  const kb = {} as KnowledgeBase;
  for (const key of KB_SECTION_KEYS) kb[key] = [];
  return kb;
}

function emptyBrief(): ProjectBrief {
  return {
    projectName: "",
    productOrFeature: "",
    industry: "",
    targetAudience: "",
    businessGoal: "",
    userGoal: "",
    platform: "responsive web",
    stage: "concept",
    brandVoice: "",
    accessibilityRequirements: "",
    constraints: "",
    designSystemNotes: "",
    competitors: "",
    problemStatement: "",
    successCriteria: "",
  };
}

export function createBlankProject(): Project {
  const now = new Date().toISOString();
  return {
    id: makeId("proj"),
    createdAt: now,
    updatedAt: now,
    brief: emptyBrief(),
    knowledgeBase: emptyKnowledgeBase(),
    sourceFiles: [],
    sessions: [],
  };
}

interface DesignCompanionState {
  projects: Record<string, Project>;
  chatHistory: Record<string, ChatMessage[]>;
  artifacts: Record<string, SavedArtifact[]>;
  feedbackRecords: Record<string, FeedbackRecord[]>;
  settings: AppSettings;
  lastVisitedProjectId?: string;
  hasHydrated: boolean;

  setHasHydrated: (v: boolean) => void;
  ensureDemoProject: () => string;
  createProject: (brief?: Partial<ProjectBrief>) => string;
  deleteProject: (id: string) => void;
  updateBrief: (id: string, brief: Partial<ProjectBrief>) => void;
  seedKnowledgeBaseFromBrief: (id: string) => void;
  addKnowledgeEntry: (id: string, section: KbSectionKey, entry: Omit<KnowledgeBaseEntry, "id" | "createdAt">) => void;
  updateKnowledgeEntry: (id: string, section: KbSectionKey, entryId: string, text: string) => void;
  confirmKnowledgeEntry: (id: string, section: KbSectionKey, entryId: string) => void;
  removeKnowledgeEntry: (id: string, section: KbSectionKey, entryId: string) => void;
  addSourceFile: (id: string, file: Omit<SourceFile, "id" | "addedAt">) => void;
  removeSourceFile: (id: string, fileId: string) => void;
  startSession: (id: string, session: Omit<SessionRecord, "id" | "startedAt">) => void;
  addChatMessage: (id: string, message: ChatMessage) => void;
  updateAssistantAnswer: (id: string, messageId: string, answer: string) => void;
  clearChat: (id: string, mode?: AiMode) => void;
  saveArtifact: (id: string, artifact: SavedArtifact) => void;
  removeArtifact: (id: string, artifactId: string) => void;
  setFeedbackRecords: (id: string, records: FeedbackRecord[]) => void;
  addFeedbackRecords: (id: string, records: FeedbackRecord[]) => void;
  loadSampleFeedback: (id: string) => void;
  setSettings: (settings: Partial<AppSettings>) => void;
  resetAllData: () => void;
  setLastVisited: (id: string) => void;
}

export const useStore = create<DesignCompanionState>()(
  persist(
    (set, get) => ({
      projects: {},
      chatHistory: {},
      artifacts: {},
      feedbackRecords: {},
      settings: { aiProvider: "mock" },
      hasHydrated: false,

      setHasHydrated: (v) => set({ hasHydrated: v }),

      ensureDemoProject: () => {
        const existing = get().projects[DEMO_PROJECT_ID];
        if (existing) return DEMO_PROJECT_ID;
        const demo = buildDemoProject();
        set((s) => ({
          projects: { ...s.projects, [demo.id]: demo },
          feedbackRecords: { ...s.feedbackRecords, [demo.id]: buildDemoFeedbackRecords() },
        }));
        return demo.id;
      },

      createProject: (brief) => {
        const project = createBlankProject();
        if (brief) project.brief = { ...project.brief, ...brief };
        set((s) => ({ projects: { ...s.projects, [project.id]: project } }));
        return project.id;
      },

      deleteProject: (id) => {
        set((s) => {
          const projects = { ...s.projects };
          delete projects[id];
          const chatHistory = { ...s.chatHistory };
          delete chatHistory[id];
          const artifacts = { ...s.artifacts };
          delete artifacts[id];
          const feedbackRecords = { ...s.feedbackRecords };
          delete feedbackRecords[id];
          return { projects, chatHistory, artifacts, feedbackRecords };
        });
      },

      updateBrief: (id, brief) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...project, brief: { ...project.brief, ...brief }, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      seedKnowledgeBaseFromBrief: (id) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const seeds = buildOnboardingSeeds(project.brief);
          const kb = { ...project.knowledgeBase };
          for (const key of KB_SECTION_KEYS) {
            const preserved = (kb[key] ?? []).filter((e) => !isOnboardingSeeded(e));
            const newOnes = (seeds[key] ?? []).map((e) => ({ ...e, id: makeId("kbe"), createdAt: new Date().toISOString() }));
            kb[key] = [...newOnes, ...preserved];
          }
          return { projects: { ...s.projects, [id]: { ...project, knowledgeBase: kb, updatedAt: new Date().toISOString() } } };
        });
      },

      addKnowledgeEntry: (id, section, entry) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const newEntry: KnowledgeBaseEntry = { ...entry, id: makeId("kbe"), createdAt: new Date().toISOString() };
          const kb = { ...project.knowledgeBase, [section]: [...(project.knowledgeBase[section] ?? []), newEntry] };
          return { projects: { ...s.projects, [id]: { ...project, knowledgeBase: kb, updatedAt: new Date().toISOString() } } };
        });
      },

      updateKnowledgeEntry: (id, section, entryId, text) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const entries = (project.knowledgeBase[section] ?? []).map((e) => (e.id === entryId ? { ...e, text } : e));
          const kb = { ...project.knowledgeBase, [section]: entries };
          return { projects: { ...s.projects, [id]: { ...project, knowledgeBase: kb, updatedAt: new Date().toISOString() } } };
        });
      },

      confirmKnowledgeEntry: (id, section, entryId) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const entries = (project.knowledgeBase[section] ?? []).map((e) =>
            e.id === entryId ? { ...e, confidence: "explicit" as const, source: `${e.source} (confirmed)` } : e
          );
          const kb = { ...project.knowledgeBase, [section]: entries };
          return { projects: { ...s.projects, [id]: { ...project, knowledgeBase: kb, updatedAt: new Date().toISOString() } } };
        });
      },

      removeKnowledgeEntry: (id, section, entryId) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const entries = (project.knowledgeBase[section] ?? []).filter((e) => e.id !== entryId);
          const kb = { ...project.knowledgeBase, [section]: entries };
          return { projects: { ...s.projects, [id]: { ...project, knowledgeBase: kb, updatedAt: new Date().toISOString() } } };
        });
      },

      addSourceFile: (id, file) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const newFile: SourceFile = { ...file, id: makeId("file"), addedAt: new Date().toISOString() };
          return {
            projects: {
              ...s.projects,
              [id]: { ...project, sourceFiles: [...project.sourceFiles, newFile], updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      removeSourceFile: (id, fileId) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...project, sourceFiles: project.sourceFiles.filter((f) => f.id !== fileId) },
            },
          };
        });
      },

      startSession: (id, session) => {
        set((s) => {
          const project = s.projects[id];
          if (!project) return s;
          const newSession: SessionRecord = { ...session, id: makeId("session"), startedAt: new Date().toISOString() };
          return {
            projects: {
              ...s.projects,
              [id]: { ...project, sessions: [...project.sessions, newSession], updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      addChatMessage: (id, message) => {
        set((s) => ({
          chatHistory: { ...s.chatHistory, [id]: [...(s.chatHistory[id] ?? []), message] },
        }));
      },

      updateAssistantAnswer: (id, messageId, answer) => {
        set((s) => ({
          chatHistory: {
            ...s.chatHistory,
            [id]: (s.chatHistory[id] ?? []).map((m) =>
              m.id === messageId && m.response ? { ...m, response: { ...m.response, answer } } : m
            ),
          },
        }));
      },

      clearChat: (id, mode) => {
        set((s) => {
          if (!mode) return { chatHistory: { ...s.chatHistory, [id]: [] } };
          return { chatHistory: { ...s.chatHistory, [id]: (s.chatHistory[id] ?? []).filter((m) => m.mode !== mode) } };
        });
      },

      saveArtifact: (id, artifact) => {
        set((s) => ({ artifacts: { ...s.artifacts, [id]: [artifact, ...(s.artifacts[id] ?? [])] } }));
      },

      removeArtifact: (id, artifactId) => {
        set((s) => ({
          artifacts: { ...s.artifacts, [id]: (s.artifacts[id] ?? []).filter((a) => a.id !== artifactId) },
        }));
      },

      setFeedbackRecords: (id, records) => {
        set((s) => ({ feedbackRecords: { ...s.feedbackRecords, [id]: records } }));
      },

      addFeedbackRecords: (id, records) => {
        set((s) => ({ feedbackRecords: { ...s.feedbackRecords, [id]: [...(s.feedbackRecords[id] ?? []), ...records] } }));
      },

      loadSampleFeedback: (id) => {
        set((s) => ({ feedbackRecords: { ...s.feedbackRecords, [id]: buildDemoFeedbackRecords() } }));
      },

      setSettings: (settings) => {
        set((s) => ({ settings: { ...s.settings, ...settings } }));
      },

      resetAllData: () => {
        set({ projects: {}, chatHistory: {}, artifacts: {}, feedbackRecords: {}, settings: { aiProvider: "mock" }, lastVisitedProjectId: undefined });
      },

      setLastVisited: (id) => set({ lastVisitedProjectId: id }),
    }),
    {
      name: "design-companion-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
