"use client";
import React, { useState, useEffect } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonFab,
  IonFabButton,
  IonIcon,
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonImg,
} from "@ionic/react";
import { camera } from "ionicons/icons";
import { useParams } from "react-router-dom";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Photo } from "../models/types";
import { StorageService } from "../services/storageService";
import { FileSystemService } from "../services/fileSystemService";

interface RouteParams {
  parentId: string;
  parentName: string;
  childId: string;
  childName: string;
}

const PhotosPage: React.FC = () => {
  const { parentId, parentName, childId, childName } = useParams<RouteParams>();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoUrls, setPhotoUrls] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    loadPhotos();
  }, [childId]);

  const loadPhotos = async () => {
    const storedPhotos = await StorageService.getPhotos(childId);
    setPhotos(storedPhotos);

    // Load photo data as base64 for display
    const urls: { [key: string]: string } = {};
    for (const photo of storedPhotos) {
      try {
        const base64Data = await FileSystemService.readPhoto(photo.filePath);
        urls[photo.id] = `data:image/jpeg;base64,${base64Data}`;
      } catch (error) {
        console.error("Error loading photo:", error);
      }
    }
    setPhotoUrls(urls);
  };

  const takePhoto = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      if (!photo.base64String) {
        return;
      }

      // Save photo to filesystem
      const savedPhoto = await FileSystemService.savePhoto(
        parentName,
        childName,
        photo.base64String,
        parentId,
        childId
      );

      // Save photo metadata
      await StorageService.savePhoto(savedPhoto);

      // Reload photos
      await loadPhotos();
    } catch (error) {
      console.error("Error taking photo:", error);
      alert("Failed to take photo");
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton />
          </IonButtons>
          <IonTitle>ID: {childName}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <h2>Photos</h2>
        <p className="ion-text-wrap">
          Project: {parentName} → ID: {childName}
        </p>

        {photos.length === 0 ? (
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>No Photos Yet</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              Tap the camera button below to take your first photo in this
              folder.
            </IonCardContent>
          </IonCard>
        ) : (
          <IonGrid>
            <IonRow>
              {photos.map((photo) => (
                <IonCol size="6" key={photo.id}>
                  <IonCard>
                    {photoUrls[photo.id] && (
                      <IonImg src={photoUrls[photo.id]} alt={photo.fileName} />
                    )}
                    <IonCardContent>
                      <p style={{ fontSize: "0.8em" }}>
                        {new Date(photo.createdAt).toLocaleString()}
                      </p>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={takePhoto}>
            <IonIcon icon={camera} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default PhotosPage;
