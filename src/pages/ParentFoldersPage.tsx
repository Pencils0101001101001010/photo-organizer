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
  IonAlert,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
} from "@ionic/react";
import { add, folderOpen } from "ionicons/icons";
import { ParentFolder } from "../models/types";
import { StorageService } from "../services/storageService";
import { FileSystemService } from "../services/fileSystemService";
import { useHistory } from "react-router-dom";

const ParentFoldersPage: React.FC = () => {
  const [parentFolders, setParentFolders] = useState<ParentFolder[]>([]);
  const [showAlert, setShowAlert] = useState(false);
  const history = useHistory();

  useEffect(() => {
    loadParentFolders();
    initializeApp();
  }, []);

  const initializeApp = async () => {
    await FileSystemService.initializeAppDirectory();
  };

  const loadParentFolders = async () => {
    const folders = await StorageService.getParentFolders();
    setParentFolders(folders);
  };

  const handleCreateFolder = async (folderName: string) => {
    if (!folderName || folderName.trim() === "") {
      return;
    }

    try {
      const parentFolder = await FileSystemService.createParentFolder(
        folderName.trim()
      );
      await StorageService.saveParentFolder(parentFolder);
      await loadParentFolders();
    } catch (error) {
      console.error("Error creating parent folder:", error);
      alert("Failed to create folder");
    }
  };

  const openFolder = (folder: ParentFolder) => {
    history.push(`/child-folders/${folder.id}/${folder.name}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Photo Organizer</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <h2>My Projects</h2>

        {parentFolders.length === 0 ? (
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>No Projects Yet</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              Tap the + button below to create your first project folder.
            </IonCardContent>
          </IonCard>
        ) : (
          <IonList>
            {parentFolders.map((folder) => (
              <IonItem
                key={folder.id}
                button
                onClick={() => openFolder(folder)}
              >
                <IonIcon icon={folderOpen} slot="start" color="primary" />
                <IonLabel>
                  <h2>{folder.name}</h2>
                  <p>
                    Created: {new Date(folder.createdAt).toLocaleDateString()}
                  </p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setShowAlert(true)}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header="Create New Project"
          inputs={[
            {
              name: "folderName",
              type: "text",
              placeholder: "Enter project name",
            },
          ]}
          buttons={[
            {
              text: "Cancel",
              role: "cancel",
            },
            {
              text: "Create",
              handler: (data) => {
                handleCreateFolder(data.folderName);
              },
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default ParentFoldersPage;
