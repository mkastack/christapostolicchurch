import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Loader2, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface FileUploaderProps {
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
  label?: string;
  accept?: string;
  bucket?: string;
  folder?: string;
}

export function FileUploader({ 
  onUploadComplete, 
  currentUrl, 
  label = "Upload File", 
  accept = "image/*", 
  bucket = "site-assets",
  folder = "uploads"
}: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Create a unique file name
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = folder ? `${folder}/${fileName}` : fileName;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      onUploadComplete(publicUrl);
      toast.success("File uploaded successfully!");
    } catch (error: any) {
      console.error("Upload error:", error.message);
      toast.error(`Upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-4 p-5 border rounded-2xl bg-muted/20 shadow-sm border-border/50">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex-1 w-full space-y-4">
          <div>
            <Label className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground mb-2 block">
              {label}
            </Label>
            <div className="flex flex-col gap-3">
              {/* File Upload Option */}
              <div className="relative group flex-1">
                <Input
                  type="file"
                  accept={accept}
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="cursor-pointer bg-white/50 hover:bg-white transition-colors h-10 pr-10"
                />
                <Upload className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-hover:text-church-red transition-colors" />
                {isUploading && (
                  <div className="absolute inset-0 bg-white/90 flex items-center justify-center rounded-md border border-church-red/20">
                    <Loader2 className="w-4 h-4 animate-spin mr-2 text-church-red" />
                    <span className="text-xs font-semibold text-church-red">Uploading {uploadProgress}%</span>
                  </div>
                )}
              </div>

              {/* URL Input Option */}
              <div className="relative flex-1">
                <div className="flex items-center gap-2">
                   <div className="h-[1px] flex-1 bg-border/40" />
                   <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">OR PASTE URL</span>
                   <div className="h-[1px] flex-1 bg-border/40" />
                </div>
                <Input 
                  placeholder="https://example.com/image.jpg"
                  value={currentUrl || ""}
                  onChange={(e) => onUploadComplete(e.target.value)}
                  className="mt-3 bg-white/50 focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {currentUrl && !isUploading && (
          <div className="shrink-0 group relative">
            <div className="w-20 h-20 rounded-2xl border-2 border-white shadow-xl bg-white overflow-hidden flex items-center justify-center transition-transform group-hover:scale-105 duration-300">
              {accept.includes("image") ? (
                <img src={currentUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <Check className="w-6 h-6 text-green-500" />
                  <span className="text-[8px] font-bold text-muted-foreground uppercase">Ready</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between text-[10px] border-t border-border/30 pt-3">
        <p className="text-church-red/70 flex items-center gap-1.5 font-medium">
          <AlertCircle className="w-3.5 h-3.5" />
          Supports direct uploads or external links
        </p>
        <span className="text-muted-foreground italic truncate max-w-[150px]">
          {currentUrl ? "Linked Successfully" : "No file linked"}
        </span>
      </div>
    </div>
  );
}
