"use client";
import React, { useState, useEffect } from "react";
import { FileText, Download, Eye, AlertCircle, Loader2 } from "lucide-react";
import attachmentService, { Attachment } from "@/services/attachment.service";

interface AdminAttachmentListProps {
  grievanceId: string;
  onClose?: () => void;
}

export default function AdminAttachmentList({
  grievanceId,
  onClose,
}: AdminAttachmentListProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    fetchAttachments();
  }, [grievanceId]);

  const fetchAttachments = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Authentication required");
        return;
      }

      const response = await attachmentService.getAttachmentsByGrievanceId(
        grievanceId,
        token,
        1,
        100
      );

      if (response.success) {
        setAttachments(response.data.attachments);
      }
    } catch (err) {
      console.error("Error fetching attachments:", err);
      setError("Failed to load attachments");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (filename: string, attachmentId: number) => {
    try {
      setDownloadingId(attachmentId);
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Authentication required. Please log in again.");
        return;
      }

      await attachmentService.downloadAttachment(grievanceId, filename, token);
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("Failed to download file. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleView = (filename: string) => {
    const viewUrl = attachmentService.getViewUrl(grievanceId, filename);
    window.open(viewUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading attachments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8 text-red-600">
        <AlertCircle className="w-5 h-5 mr-2" />
        <span>{error}</span>
      </div>
    );
  }

  if (attachments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-gray-500">
        <FileText className="w-12 h-12 mb-2 text-gray-400" />
        <p>No attachments found for this grievance</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-gray-900">
          Attachments ({attachments.length})
        </h4>
      </div>

      {attachments.map((attachment) => (
        <div
          key={attachment.attachment_id}
          className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {attachment.original_file_name || attachment.file_name}
              </p>
              <p className="text-xs text-gray-500">
                {attachmentService.formatFileSize(attachment.file_size)} •{" "}
                {new Date(attachment.uploaded_at).toLocaleDateString()} •{" "}
                Uploaded by: {attachment.uploaded_by}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
            {attachmentService.isPDF(attachment.file_name) && (
              <button
                onClick={() => handleView(attachment.file_name)}
                className="p-2 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors"
                title="View PDF"
                type="button"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() =>
                handleDownload(attachment.file_name, attachment.attachment_id)
              }
              disabled={downloadingId === attachment.attachment_id}
              className="p-2 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title={
                downloadingId === attachment.attachment_id
                  ? "Downloading..."
                  : "Download"
              }
              type="button"
            >
              {downloadingId === attachment.attachment_id ? (
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
