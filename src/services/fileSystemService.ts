import { Filesystem, Directory } from "@capacitor/filesystem";
import { ParentFolder, ChildFolder, Photo } from "../models/types";

const APP_FOLDER = "PhotoOrganizer";

export class FileSystemService {
  // Initialize app directory
  static async initializeAppDirectory(): Promise<void> {
    try {
      await Filesystem.mkdir({
        path: APP_FOLDER,
        directory: Directory.Documents,
        recursive: true,
      });
    } catch (error) {
      console.log("Directory already exists or error:", error);
    }
  }

  // Create parent folder
  static async createParentFolder(folderName: string): Promise<ParentFolder> {
    const folderId = `parent_${Date.now()}`;
    const folderPath = `${APP_FOLDER}/${folderName}`;

    try {
      await Filesystem.mkdir({
        path: folderPath,
        directory: Directory.Documents,
        recursive: true,
      });

      const parentFolder: ParentFolder = {
        id: folderId,
        name: folderName,
        createdAt: new Date().toISOString(),
      };

      return parentFolder;
    } catch (error) {
      console.error("Error creating parent folder:", error);
      throw error;
    }
  }

  // Create child folder (ID folder)
  static async createChildFolder(
    parentFolderName: string,
    childFolderName: string,
    parentId: string
  ): Promise<ChildFolder> {
    const childId = `child_${Date.now()}`;
    const folderPath = `${APP_FOLDER}/${parentFolderName}/${childFolderName}`;

    try {
      await Filesystem.mkdir({
        path: folderPath,
        directory: Directory.Documents,
        recursive: true,
      });

      const childFolder: ChildFolder = {
        id: childId,
        parentId: parentId,
        name: childFolderName,
        createdAt: new Date().toISOString(),
      };

      return childFolder;
    } catch (error) {
      console.error("Error creating child folder:", error);
      throw error;
    }
  }

  // Save photo to child folder
  static async savePhoto(
    parentFolderName: string,
    childFolderName: string,
    photoData: string,
    parentId: string,
    childId: string
  ): Promise<Photo> {
    const fileName = `photo_${Date.now()}.jpg`;
    const filePath = `${APP_FOLDER}/${parentFolderName}/${childFolderName}/${fileName}`;

    try {
      await Filesystem.writeFile({
        path: filePath,
        data: photoData,
        directory: Directory.Documents,
      });

      const photo: Photo = {
        id: `photo_${Date.now()}`,
        parentId: parentId,
        childId: childId,
        fileName: fileName,
        filePath: filePath,
        createdAt: new Date().toISOString(),
      };

      return photo;
    } catch (error) {
      console.error("Error saving photo:", error);
      throw error;
    }
  }

  // Get photos from a child folder
  static async getPhotosFromFolder(
    parentFolderName: string,
    childFolderName: string
  ): Promise<string[]> {
    const folderPath = `${APP_FOLDER}/${parentFolderName}/${childFolderName}`;

    try {
      const result = await Filesystem.readdir({
        path: folderPath,
        directory: Directory.Documents,
      });

      return result.files
        .map((file) => (typeof file === "string" ? file : file.name))
        .filter(
          (name) =>
            name.endsWith(".jpg") ||
            name.endsWith(".jpeg") ||
            name.endsWith(".png")
        );
    } catch (error) {
      console.error("Error reading photos:", error);
      return [];
    }
  }

  // Read photo as base64
  static async readPhoto(filePath: string): Promise<string> {
    try {
      const result = await Filesystem.readFile({
        path: filePath,
        directory: Directory.Documents,
      });

      return result.data as string;
    } catch (error) {
      console.error("Error reading photo:", error);
      throw error;
    }
  }
}
