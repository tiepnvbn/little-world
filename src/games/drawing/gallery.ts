"use client";

import { readKey, writeKey } from "@/services/storage/local-store";

const KEY = "gallery";
const MAX = 6;

export interface SavedDrawing {
  id: string;
  createdAt: string;
  dataUrl: string;
}

export function getGallery(): SavedDrawing[] {
  return readKey<SavedDrawing[]>(KEY, []);
}

/** Keeps the newest drawings; drops older ones if storage is full. */
export function addToGallery(dataUrl: string) {
  let list = [{ id: Date.now().toString(36), createdAt: new Date().toISOString(), dataUrl }, ...getGallery()].slice(0, MAX);
  while (list.length > 0 && !writeKey(KEY, list)) list = list.slice(0, -1);
}
