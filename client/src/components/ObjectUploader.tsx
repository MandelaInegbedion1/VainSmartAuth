import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  onGetUploadParameters: () => Promise<{
    method: "PUT";
    url: string;
  }>;
  onComplete?: (uploadedUrl: string) => void;
  buttonClassName?: string;
  children: ReactNode;
  accept?: string;
}

/**
 * A file upload component that renders as a button for uploading files to object storage.
 * 
 * Features:
 * - Renders as a customizable button
 * - Direct upload to object storage using presigned URLs
 * - Progress tracking
 * - File type validation
 * 
 * @param props - Component props
 * @param props.maxNumberOfFiles - Maximum number of files allowed (default: 1)
 * @param props.maxFileSize - Maximum file size in bytes (default: 10MB)
 * @param props.onGetUploadParameters - Function to get upload parameters (method and URL)
 * @param props.onComplete - Callback function called when upload is complete
 * @param props.buttonClassName - Optional CSS class name for the button
 * @param props.children - Content to be rendered inside the button
 * @param props.accept - File input accept attribute
 */
export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760, // 10MB default
  onGetUploadParameters,
  onComplete,
  buttonClassName,
  children,
  accept = "*/*",
}: ObjectUploaderProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0]; // Only handle single file for now

    // Validate file size
    if (file.size > maxFileSize) {
      toast({
        title: "File too large",
        description: `File size must be less than ${(maxFileSize / (1024 * 1024)).toFixed(1)}MB`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      // Get upload URL
      const { url } = await onGetUploadParameters();
      
      // Upload file directly to storage
      const uploadResponse = await fetch(url, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Upload failed");
      }

      // Convert the Google Cloud Storage URL to our app's object endpoint
      // The upload URL format is: https://storage.googleapis.com/{bucket}/{object}?{params}
      // We need to extract the object path and convert it to: /objects/{entityId}
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      
      // Extract entity ID from the path (should be in format: /{bucket}/.private/uploads/{entityId})
      const entityId = pathParts[pathParts.length - 1]; // Get the last part (UUID)
      const uploadedUrl = `/objects/uploads/${entityId}`;
      
      console.log("✅ Image uploaded successfully:", uploadedUrl);
      console.log("📄 Original upload URL:", url);
      console.log("🔗 Normalized URL:", uploadedUrl);
      
      toast({
        title: "Upload successful",
        description: "File has been uploaded successfully",
        variant: "default",
      });

      onComplete?.(uploadedUrl);
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Reset input
      event.target.value = "";
    }
  };

  return (
    <div>
      <label htmlFor="file-upload" className="cursor-pointer">
        <Button 
          type="button" 
          className={buttonClassName} 
          disabled={isUploading}
          asChild
        >
          <span>
            {isUploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
                Uploading...
              </>
            ) : (
              children
            )}
          </span>
        </Button>
      </label>
      <input
        id="file-upload"
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}