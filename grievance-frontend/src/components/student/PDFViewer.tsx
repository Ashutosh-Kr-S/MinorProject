"use client";
import React, { useState } from "react";
import { FileText, Download, X, Eye } from "lucide-react";
import attachmentService from "@/services/attachment.service";

interface PDFViewerProps {
  grievanceId: string;
  filename: string;
  fileUrl?: string;
  fileSize?: number;
}

export default function PDFViewer({
  grievanceId,
  filename,
  fileUrl,
  fileSize,
}: PDFViewerProps) {
  const [showModal, setShowModal] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api/v1";
  
  const pdfUrl = fileUrl || `${baseUrl}/attachments/files/${grievanceId}/${filename}`;

  console.log('[PDFViewer] URLs:', { pdfUrl, grievanceId, filename });

  const handleView = () => {
    setShowModal(true);
    setLoadError(false);
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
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
      setDownloading(false);
    }
  };

  const handleOpenInNewTab = () => {
    window.open(pdfUrl, "_blank");
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <>
      {/* Attachment Card */}
      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-blue-900">{filename}</p>
            <p className="text-xs text-blue-700">PDF Document • {formatFileSize(fileSize)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleView}
            className="p-2 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors"
            title="View PDF"
            type="button"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="p-2 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={downloading ? "Downloading..." : "Download PDF"}
            type="button"
          >
            {downloading ? (
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* PDF Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {filename}
                  </h3>
                  <p className="text-xs text-gray-500">Grievance ID: {grievanceId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? "Downloading..." : "Download"}
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  type="button"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PDF Iframe */}
            <div className="flex-1 overflow-hidden relative">
              {loadError ? (
                <div className="flex flex-col items-center justify-center h-full bg-gray-50">
                  <FileText className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-gray-700 mb-2">Unable to display PDF in browser</p>
                  <button
                    onClick={handleOpenInNewTab}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    type="button"
                  >
                    Open in New Tab
                  </button>
                </div>
              ) : (
                <iframe
                  src={pdfUrl}
                  className="w-full h-full border-0"
                  title={filename}
                  onError={() => {
                    console.error('[PDFViewer] Failed to load PDF in iframe');
                    setLoadError(true);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
