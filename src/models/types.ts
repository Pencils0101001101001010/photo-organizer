export interface ParentFolder {
  id: string;
  name: string;
  createdAt: string;
}

export interface ChildFolder {
  id: string;
  parentId: string;
  name: string; // This will be the scanned ID
  createdAt: string;
}

export interface Photo {
  id: string;
  parentId: string;
  childId: string;
  fileName: string;
  filePath: string;
  createdAt: string;
}
