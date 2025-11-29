import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Page = {
  id: string;
  uri: string;
  originalUri: string;
  rotation: 0 | 90 | 180 | 270;
  filter: "original" | "document" | "photo";
};

export type Document = {
  id: string;
  title: string;
  pages: Page[];
  createdAt: Date;
  updatedAt: Date;
  isFavorite: boolean;
};

type DocumentContextType = {
  documents: Document[];
  createDocument: (title: string, pages?: Page[]) => Document;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  deleteDocument: (id: string) => void;
  getDocument: (id: string) => Document | undefined;
  addPagesToDocument: (documentId: string, pages: Page[]) => void;
  updatePage: (documentId: string, pageId: string, updates: Partial<Page>) => void;
  deletePage: (documentId: string, pageId: string) => void;
  reorderPages: (documentId: string, pages: Page[]) => void;
  toggleFavorite: (id: string) => void;
  renameDocument: (id: string, title: string) => void;
  duplicateDocument: (id: string) => Document;
};

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<Document[]>([]);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const createDocument = useCallback((title: string, pages: Page[] = []): Document => {
    const newDoc: Document = {
      id: generateId(),
      title,
      pages,
      createdAt: new Date(),
      updatedAt: new Date(),
      isFavorite: false,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    return newDoc;
  }, []);

  const updateDocument = useCallback((id: string, updates: Partial<Document>) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, ...updates, updatedAt: new Date() } : doc
      )
    );
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  }, []);

  const getDocument = useCallback(
    (id: string) => documents.find((doc) => doc.id === id),
    [documents]
  );

  const addPagesToDocument = useCallback((documentId: string, pages: Page[]) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === documentId
          ? { ...doc, pages: [...doc.pages, ...pages], updatedAt: new Date() }
          : doc
      )
    );
  }, []);

  const updatePage = useCallback(
    (documentId: string, pageId: string, updates: Partial<Page>) => {
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === documentId
            ? {
                ...doc,
                pages: doc.pages.map((page) =>
                  page.id === pageId ? { ...page, ...updates } : page
                ),
                updatedAt: new Date(),
              }
            : doc
        )
      );
    },
    []
  );

  const deletePage = useCallback((documentId: string, pageId: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === documentId
          ? {
              ...doc,
              pages: doc.pages.filter((page) => page.id !== pageId),
              updatedAt: new Date(),
            }
          : doc
      )
    );
  }, []);

  const reorderPages = useCallback((documentId: string, pages: Page[]) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === documentId ? { ...doc, pages, updatedAt: new Date() } : doc
      )
    );
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, isFavorite: !doc.isFavorite } : doc
      )
    );
  }, []);

  const renameDocument = useCallback((id: string, title: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, title, updatedAt: new Date() } : doc
      )
    );
  }, []);

  const duplicateDocument = useCallback(
    (id: string): Document => {
      const original = documents.find((doc) => doc.id === id);
      if (!original) {
        throw new Error("Document not found");
      }
      const newDoc: Document = {
        ...original,
        id: generateId(),
        title: `${original.title} (Copy)`,
        pages: original.pages.map((page) => ({ ...page, id: generateId() })),
        createdAt: new Date(),
        updatedAt: new Date(),
        isFavorite: false,
      };
      setDocuments((prev) => [newDoc, ...prev]);
      return newDoc;
    },
    [documents]
  );

  return (
    <DocumentContext.Provider
      value={{
        documents,
        createDocument,
        updateDocument,
        deleteDocument,
        getDocument,
        addPagesToDocument,
        updatePage,
        deletePage,
        reorderPages,
        toggleFavorite,
        renameDocument,
        duplicateDocument,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error("useDocuments must be used within a DocumentProvider");
  }
  return context;
}
