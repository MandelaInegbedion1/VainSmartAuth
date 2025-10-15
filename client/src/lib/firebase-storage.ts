import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Upload a file to Firebase Storage
 * @param file - The file to upload
 * @param path - The storage path (e.g., 'products/images/')
 * @returns Promise with the download URL
 */
export const uploadFileToStorage = async (
  file: File,
  path: string = "products/images/"
): Promise<string> => {
  try {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const uniqueFileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const fullPath = `${path}${uniqueFileName}`;
    
    console.log("📤 Uploading file to Firebase Storage:", fullPath);
    
    // Create a storage reference
    const storageRef = ref(storage, fullPath);
    
    // Upload the file
    const snapshot = await uploadBytes(storageRef, file);
    console.log("✅ File uploaded successfully:", snapshot.metadata.fullPath);
    
    // Get the download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log("🔗 Download URL:", downloadURL);
    
    return downloadURL;
  } catch (error) {
    console.error("❌ Error uploading file to Firebase Storage:", error);
    throw error;
  }
};

/**
 * Upload multiple files to Firebase Storage
 * @param files - Array of files to upload
 * @param path - The storage path (e.g., 'products/images/')
 * @returns Promise with array of download URLs
 */
export const uploadMultipleFilesToStorage = async (
  files: File[],
  path: string = "products/images/"
): Promise<string[]> => {
  try {
    console.log(`📤 Uploading ${files.length} files to Firebase Storage...`);
    
    const uploadPromises = files.map(file => uploadFileToStorage(file, path));
    const downloadURLs = await Promise.all(uploadPromises);
    
    console.log(`✅ All ${files.length} files uploaded successfully`);
    return downloadURLs;
  } catch (error) {
    console.error("❌ Error uploading multiple files:", error);
    throw error;
  }
};

/**
 * Delete a file from Firebase Storage using its URL
 * @param downloadURL - The download URL of the file to delete
 */
export const deleteFileFromStorage = async (downloadURL: string): Promise<void> => {
  try {
    // Extract the file path from the download URL
    const fileRef = ref(storage, downloadURL);
    await deleteObject(fileRef);
    console.log("🗑️ File deleted successfully:", downloadURL);
  } catch (error) {
    console.error("❌ Error deleting file from Firebase Storage:", error);
    throw error;
  }
};

/**
 * Delete multiple files from Firebase Storage
 * @param downloadURLs - Array of download URLs to delete
 */
export const deleteMultipleFilesFromStorage = async (downloadURLs: string[]): Promise<void> => {
  try {
    const deletePromises = downloadURLs.map(url => deleteFileFromStorage(url));
    await Promise.all(deletePromises);
    console.log(`🗑️ Deleted ${downloadURLs.length} files successfully`);
  } catch (error) {
    console.error("❌ Error deleting multiple files:", error);
    throw error;
  }
};
