"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export interface UploadedImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
  type: string;
}

interface ImageContextValue {
  images: UploadedImageItem[];
  addFiles: (files: FileList | File[]) => void;
  removeImage: (id: string) => void;
  clearImages: () => void;
}

const ImageContext = createContext<ImageContextValue | undefined>(undefined);

export function ImageProvider({ children }: { children: React.ReactNode }) {
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const urlsRef = useRef<Set<string>>(new Set());

  const addFiles = (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) return;

    const newItems: UploadedImageItem[] = valid.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.add(previewUrl);
      return {
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
        previewUrl,
        name: file.name,
        size: file.size,
        type: file.type,
      };
    });

    setImages((prev) => [...prev, ...newItems]);
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearImages = () => {
    setImages((prev) => {
      prev.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        urlsRef.current.delete(item.previewUrl);
      });
      return [];
    });
  };

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  return (
    <ImageContext.Provider value={{ images, addFiles, removeImage, clearImages }}>
      {children}
    </ImageContext.Provider>
  );
}

export function useUploadedImages() {
  const ctx = useContext(ImageContext);
  if (!ctx) throw new Error("useUploadedImages must be used within ImageProvider");
  return ctx;
}

