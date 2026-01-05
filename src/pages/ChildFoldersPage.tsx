"use client";
import React, { useState, useEffect } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonFab,
  IonFabButton,
  IonIcon,
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonLoading,
} from "@ionic/react";
import { camera, folderOpen } from "ionicons/icons";
import { useParams, useHistory } from "react-router-dom";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { ChildFolder } from "../models/types";
import { StorageService } from "../services/storageService";
import { FileSystemService } from "../services/fileSystemService";
import Tesseract from "tesseract.js";

interface RouteParams {
  parentId: string;
  parentName: string;
}

const ChildFoldersPage: React.FC = () => {
  const { parentId, parentName } = useParams<RouteParams>();
  const [childFolders, setChildFolders] = useState<ChildFolder[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const history = useHistory();

  useEffect(() => {
    loadChildFolders();
  }, [parentId]);

  const loadChildFolders = async () => {
    const folders = await StorageService.getChildFolders(parentId);
    setChildFolders(folders);
  };

  const scanForIDs = async () => {
    try {
      setIsScanning(true);

      // Take photo
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      if (!photo.base64String) {
        setIsScanning(false);
        return;
      }

      // Convert base64 to image for OCR
      const imageData = `data:image/jpeg;base64,${photo.base64String}`;

      // Perform OCR
      const result = await Tesseract.recognize(imageData, "eng", {
        logger: (m) => console.log(m),
      });

      const text = result.data.text;
      console.log("OCR Result:", text);

      // Extract IDs (simple regex for numbers, customize based on your ID format)
      // This looks for sequences of 5+ digits
      const idPattern = /[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+/g;
      const foundIds = text.match(idPattern);

      if (foundIds && foundIds.length > 0) {
        // Remove duplicates
        const uniqueIds = [...new Set(foundIds)];

        // Create child folders for each ID
        for (const id of uniqueIds) {
          // Check if folder already exists
          const exists = childFolders.some((folder) => folder.name === id);
          if (!exists) {
            const childFolder = await FileSystemService.createChildFolder(
              parentName,
              id,
              parentId
            );
            await StorageService.saveChildFolder(childFolder);
          }
        }

        await loadChildFolders();
        alert(`Found ${uniqueIds.length} ID(s): ${uniqueIds.join(", ")}`);
      } else {
        alert("No IDs found in the image. Please try again.");
      }

      setIsScanning(false);
    } catch (error) {
      console.error("Error scanning for IDs:", error);
      alert("Failed to scan for IDs");
      setIsScanning(false);
    }
  };

  const openChildFolder = (folder: ChildFolder) => {
    history.push(
      `/photos/${parentId}/${parentName}/${folder.id}/${folder.name}`
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/" />
          </IonButtons>
          <IonTitle>{parentName}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <h2>ID Folders</h2>

        {childFolders.length === 0 ? (
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>No ID Folders Yet</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              Tap the camera button below to scan an image for IDs. Child
              folders will be created automatically.
            </IonCardContent>
          </IonCard>
        ) : (
          <IonList>
            {childFolders.map((folder) => (
              <IonItem
                key={folder.id}
                button
                onClick={() => openChildFolder(folder)}
              >
                <IonIcon icon={folderOpen} slot="start" color="secondary" />
                <IonLabel>
                  <h2>ID: {folder.name}</h2>
                  <p>
                    Created: {new Date(folder.createdAt).toLocaleDateString()}
                  </p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={scanForIDs} disabled={isScanning}>
            <IonIcon icon={camera} />
          </IonFabButton>
        </IonFab>

        <IonLoading isOpen={isScanning} message="Scanning for IDs..." />
      </IonContent>
    </IonPage>
  );
};

export default ChildFoldersPage;
