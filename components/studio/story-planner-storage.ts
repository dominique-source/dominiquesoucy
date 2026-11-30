import type { StoryDestination, StorySlot } from "@/lib/studio/story-plan";

export type StoryAsset = { id: string; file: File };
export type StoryDraft = {
  assets: StoryAsset[]; slots: StorySlot[]; start: string; repeat: boolean; destination: StoryDestination;
};

export async function withStoryDraft(next?: StoryDraft): Promise<StoryDraft | undefined> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("dom-soucy-story-planner", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("drafts", next ? "readwrite" : "readonly");
      const store = transaction.objectStore("drafts");
      const request = next ? store.put(next, "current") : store.get("current");
      transaction.oncomplete = () => resolve(next ?? request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally { database.close(); }
}
