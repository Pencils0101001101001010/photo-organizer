import { ParentFolder, ChildFolder, Photo } from "../models/types";

const PARENT_FOLDERS_KEY = "parent_folders";
const CHILD_FOLDERS_KEY = "child_folders";
const PHOTOS_KEY = "photos";

export class StorageService {
  // Parent Folders
  static async getParentFolders(): Promise<ParentFolder[]> {
    const data = localStorage.getItem(PARENT_FOLDERS_KEY);
    return data ? JSON.parse(data) : [];
  }

  static async saveParentFolder(folder: ParentFolder): Promise<void> {
    const folders = await this.getParentFolders();
    folders.push(folder);
    localStorage.setItem(PARENT_FOLDERS_KEY, JSON.stringify(folders));
  }

  static async deleteParentFolder(folderId: string): Promise<void> {
    const folders = await this.getParentFolders();
    const filtered = folders.filter((f) => f.id !== folderId);
    localStorage.setItem(PARENT_FOLDERS_KEY, JSON.stringify(filtered));
  }

  // Child Folders
  static async getChildFolders(parentId: string): Promise<ChildFolder[]> {
    const data = localStorage.getItem(CHILD_FOLDERS_KEY);
    const allChildren: ChildFolder[] = data ? JSON.parse(data) : [];
    return allChildren.filter((child) => child.parentId === parentId);
  }

  static async saveChildFolder(folder: ChildFolder): Promise<void> {
    const data = localStorage.getItem(CHILD_FOLDERS_KEY);
    const folders: ChildFolder[] = data ? JSON.parse(data) : [];
    folders.push(folder);
    localStorage.setItem(CHILD_FOLDERS_KEY, JSON.stringify(folders));
  }

  static async deleteChildFolder(folderId: string): Promise<void> {
    const data = localStorage.getItem(CHILD_FOLDERS_KEY);
    const folders: ChildFolder[] = data ? JSON.parse(data) : [];
    const filtered = folders.filter((f) => f.id !== folderId);
    localStorage.setItem(CHILD_FOLDERS_KEY, JSON.stringify(filtered));
  }

  // Photos
  static async getPhotos(childId: string): Promise<Photo[]> {
    const data = localStorage.getItem(PHOTOS_KEY);
    const allPhotos: Photo[] = data ? JSON.parse(data) : [];
    return allPhotos.filter((photo) => photo.childId === childId);
  }

  static async savePhoto(photo: Photo): Promise<void> {
    const data = localStorage.getItem(PHOTOS_KEY);
    const photos: Photo[] = data ? JSON.parse(data) : [];
    photos.push(photo);
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
  }

  static async deletePhoto(photoId: string): Promise<void> {
    const data = localStorage.getItem(PHOTOS_KEY);
    const photos: Photo[] = data ? JSON.parse(data) : [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const filtered = photos.filter((p) => p.id !== photoId);
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
  }
}
