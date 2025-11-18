"use client";
import React from "react";
import { useEffect, useState, type FormEvent } from "react";
import Captcha from "./captcha";
import PDFViewer from "./PDFViewer";
import {
  FileText,
  Upload,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  grievanceCategories,
  GrievanceCategory,
} from "../../types/grievanceTypes";
import { useStudent } from "@/hooks/useStudent";
import { GrievanceService } from "@/services/grievance.service";
import IssueCodeMapper from "@/services/issue-mapper.service";

const GrievanceForm = () => {
  const { student, token } = useStudent();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [categories] = useState<GrievanceCategory[]>(grievanceCategories);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [subcategories, setSubcategories] = useState<
    { name: string; subjects: string[] }[]
  >([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [grievanceTypes, setGrievanceTypes] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [addedAttachment, setAddedAttachment] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submissionResponse, setSubmissionResponse] = useState<any>(null);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaReset, setCaptchaReset] = useState(false);

  // Initialize issue code mapper
  useEffect(() => {
    IssueCodeMapper.initialize().catch(console.error);
  }, []);

  // Navigation functions
  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  // Validation for each step
  const isStep1Valid = () => {
    return (
      selectedCategory &&
      selectedSubcategory &&
      selectedType &&
      description.trim()
    );
  };

  const isStep2Valid = () => {
    return captchaVerified;
  };

  // Update subcategories when category changes
  useEffect(() => {
    console.log("Category changed to:", selectedCategory);
    const categoryObj = categories.find(
      (cat) => cat.category.toLowerCase() === selectedCategory.toLowerCase()
    );
    const newSubcategories = categoryObj ? categoryObj.subcategories : [];
    console.log("Available subcategories:", newSubcategories);
    setSubcategories(newSubcategories);
    setSelectedSubcategory("");
    setGrievanceTypes([]);
    setSelectedType("");
    setLoading(false);
  }, [selectedCategory, categories]);

  // Update grievanceTypes when subcategory changes
  useEffect(() => {
    console.log("Subcategory changed to:", selectedSubcategory);
    const subcatObj = subcategories.find(
      (subcat) =>
        subcat.name.toLowerCase() === selectedSubcategory.toLowerCase()
    );
    const newGrievanceTypes = subcatObj ? subcatObj.subjects : [];
    console.log("Available grievance types:", newGrievanceTypes);
    setGrievanceTypes(newGrievanceTypes);
    setSelectedType("");
  }, [selectedSubcategory, subcategories]);

  // Update addedAttachment whenever attachment changes
  useEffect(() => {
    setAddedAttachment(!!attachment);
    console.log("Attachment updated:", attachment);
  }, [attachment]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validate all required fields
    if (!selectedCategory) {
      alert("Please select a category first.");
      return;
    }

    if (!selectedSubcategory) {
      alert("Please select a subcategory first.");
      return;
    }

    if (!selectedType) {
      alert("Please select or enter a subject type first.");
      return;
    }

    if (!description.trim()) {
      alert("Please provide a description of your grievance.");
      return;
    }

    if (!captchaVerified) {
      alert("Please verify the CAPTCHA first.");
      return;
    }

    if (!token) {
      alert("You must be logged in to submit a grievance.");
      return;
    }

    console.log("Form validation passed:", {
      selectedCategory,
      selectedSubcategory,
      selectedType,
      descriptionLength: description.length,
    });

    setSubmitting(true);
    try {
      // Get issue code for the selected type
      const issueCode = IssueCodeMapper.getIssueCode(selectedType);

      if (!issueCode) {
        throw new Error(
          "Could not determine issue code for the selected grievance type."
        );
      }

      // Create FormData for multipart/form-data request with attachments
      const formData = new FormData();
      formData.append("subject", selectedType);
      formData.append("description", description);
      formData.append("issueCode", issueCode.toString());
      formData.append("campusId", "1"); // Default campus ID - you might want to make this dynamic

      // Add attachment if present
      if (attachment) {
        formData.append("files", attachment);
      }

      console.log("Submitting grievance with attachments...");

      // Use the new with-attachments endpoint
      const response = await fetch(
        "http://localhost:5000/api/v1/grievances/with-attachments",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit grievance");
      }

      const result = await response.json();
      console.log("Grievance submitted successfully:", result);

      setSubmissionResponse(result.data);
      setSuccess(true);
      // Don't reset form fields immediately on success - let user see the success message
      // Form will be reset when user clicks "Submit Another Grievance"
    } catch (err: unknown) {
      console.error("Error submitting form:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      alert(`Error submitting form: ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form after successful submission
  const resetForm = () => {
    setCurrentStep(1);
    setSelectedCategory("");
    setSelectedSubcategory("");
    setSelectedType("");
    setDescription("");
    setAttachment(null);
    setCaptchaVerified(false);
    setAddedAttachment(false);
    setCaptchaReset((r) => !r);
    setSuccess(false);
    setSubmissionResponse(null);
  };

  // Render Step 1: Basic Information
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Category Selection */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="grievanceCategory"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Category <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Select the type of grievance
            </p>
          </div>
          <div className="md:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categories.map(({ category }) => (
                <label
                  key={category}
                  className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="grievanceCategory"
                    value={category}
                    checked={selectedCategory === category}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-4 h-4 text-gray-600 border-gray-300 focus:ring-gray-500"
                    required
                  />
                  <span className="ml-3 text-sm font-medium text-slate-900">
                    {category}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subcategory Selection */}
      <div className="p-6 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="subcategory"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Subcategory <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Choose the subcategory of your grievance
            </p>
          </div>
          <div className="md:col-span-3">
            {(() => {
              let subcategoryContent = null;
              if (selectedCategory === "") {
                subcategoryContent = (
                  <div className="flex items-center gap-2 text-slate-700 p-3 bg-slate-50 rounded-lg">
                    <AlertCircle className="w-4 h-4" />
                    Please select a category first
                  </div>
                );
              } else if (subcategories.length === 0) {
                subcategoryContent = (
                  <input
                    type="text"
                    id="subcategory"
                    name="subcategory"
                    placeholder="Enter your subcategory"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                    value={selectedSubcategory}
                    onChange={(e) => setSelectedSubcategory(e.target.value)}
                    required
                  />
                );
              } else {
                subcategoryContent = (
                  <select
                    id="subcategory"
                    name="subcategory"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                    value={selectedSubcategory}
                    onChange={(e) => setSelectedSubcategory(e.target.value)}
                    required
                  >
                    <option
                      value=""
                      disabled
                      className="text-sm text-slate-600 "
                    >
                      Select a subcategory
                    </option>
                    {subcategories.map((subcat) => (
                      <option
                        key={subcat.name}
                        value={subcat.name}
                        className="text-sm text-slate-600 "
                      >
                        {subcat.name}
                      </option>
                    ))}
                  </select>
                );
              }
              return subcategoryContent;
            })()}
          </div>
        </div>
      </div>

      {/* Subject Type */}
      <div className="p-6 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="grievanceType"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Subject Type <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Specify the nature of your grievance
            </p>
          </div>
          <div className="md:col-span-3">
            {(() => {
              let content = null;
              if (loading) {
                content = (
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="w-4 h-4 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
                    Loading grievance types...
                  </div>
                );
              } else if (
                selectedCategory === "" ||
                selectedSubcategory === ""
              ) {
                content = (
                  <div className="flex items-center gap-2 text-slate-500 p-3 bg-slate-50 rounded-lg">
                    <AlertCircle className="w-4 h-4" />
                    Please select a category and subcategory first
                  </div>
                );
              } else if (grievanceTypes.length === 0) {
                content = (
                  <input
                    type="text"
                    id="grievanceType"
                    name="grievanceType"
                    placeholder="Enter your grievance type"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    required
                  />
                );
              } else {
                content = (
                  <select
                    id="grievanceType"
                    name="grievanceType"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    required
                  >
                    <option
                      value=""
                      disabled
                      className="text-sm text-slate-600 "
                    >
                      Select a grievance type
                    </option>
                    {grievanceTypes.map((type) => (
                      <option
                        key={type}
                        value={type}
                        className="text-sm text-slate-600 "
                      >
                        {type}
                      </option>
                    ))}
                  </select>
                );
              }
              return content;
            })()}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="p-6 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Provide detailed information about your grievance (max 4000
              characters)
            </p>
          </div>
          <div className="md:col-span-3">
            <textarea
              id="description"
              name="description"
              rows={6}
              maxLength={4000}
              placeholder="Please describe your grievance in detail..."
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-slate-900 placeholder-slate-400"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex justify-between items-center mt-2">
              <div className="text-xs text-slate-500">
                {description.length}/4000 characters
              </div>
              <div
                className={`text-xs ${
                  description.length > 3800
                    ? "text-orange-600"
                    : "text-slate-500"
                }`}
              >
                {4000 - description.length} remaining
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 1 Navigation */}
      <div className="p-6 bg-slate-50 border-t border-slate-200">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={nextStep}
            disabled={!isStep1Valid()}
            className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
              !isStep1Valid()
                ? "bg-slate-400 text-slate-600 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md"
            }`}
          >
            Next: Attachment & Verification
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  // Render Step 2: Attachment and Verification
  const renderStep2 = () => (
    <div className="space-y-6">
      {/* File Attachment */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="attachment"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Attachment
            </label>
            <p className="text-xs text-slate-500">
              Upload supporting documents (PDF only, max 2MB)
            </p>
          </div>
          <div className="md:col-span-3">
            <div className="relative">
              <input
                type="file"
                id="attachment"
                name="attachment"
                accept=".pdf"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
              />
            </div>
            {attachment && (
              <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 border border-green-200 rounded">
                <Upload className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700">
                  File selected: {attachment.name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CAPTCHA */}
      <div className="p-6 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
          <div className="md:col-span-1">
            <label
              htmlFor="captcha"
              className="block text-sm font-semibold text-slate-900 mb-1"
            >
              Verification <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Complete the security verification
            </p>
          </div>
          <div className="md:col-span-3">
            <Captcha
              onVerify={setCaptchaVerified}
              isEnabled={true}
              reset={captchaReset}
            />
          </div>
        </div>
      </div>

      {/* Step 2 Navigation */}
      <div className="p-6 bg-slate-50 border-t border-slate-200">
        <div className="flex justify-between">
          <button
            type="button"
            onClick={prevStep}
            className="px-8 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 bg-slate-500 text-white hover:bg-slate-600"
          >
            <ChevronLeft className="w-4 h-4" />
            Back: Basic Details
          </button>
          <button
            type="button"
            onClick={nextStep}
            disabled={!isStep2Valid()}
            className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 ${
              !isStep2Valid()
                ? "bg-slate-400 text-slate-600 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md"
            }`}
          >
            Next: Preview & Submit
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  // Render Step 3: Preview and Submit
  const renderStep3 = () => (
    <div className="space-y-6">
      {/* Preview */}
      <div className="p-6">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">
            Review Your Grievance Submission
          </h3>

          {/* Student Information Section */}
          <div className="mb-6">
            <h4 className="text-md font-semibold text-slate-800 mb-3 border-b border-slate-300 pb-1">
              Student Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Student Name
                </label>
                <p className="text-slate-900 font-medium">
                  {student?.name || "N/A"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Roll Number
                </label>
                <p className="text-slate-900 font-medium">
                  {student?.rollNumber || "N/A"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Campus
                </label>
                <p className="text-slate-900 font-medium">
                  {student?.campus || "GBC"}
                </p>
              </div>
            </div>
            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Department
                </label>
                <p className="text-slate-900 font-medium">
                  {student?.department || "N/A"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Year
                </label>
                <p className="text-slate-900 font-medium">
                  {student?.year || "N/A"}
                </p>
              </div>
            </div> */}
          </div>

          {/* Grievance Details Section */}
          <div>
            <h4 className="text-md font-semibold text-slate-800 mb-3 border-b border-slate-300 pb-1">
              Grievance Details
            </h4>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">
                    Category
                  </label>
                  <p className="text-slate-900 font-medium bg-blue-50 px-3 py-2 rounded border border-blue-200">
                    {selectedCategory}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">
                    Subcategory
                  </label>
                  <p className="text-slate-900 font-medium bg-blue-50 px-3 py-2 rounded border border-blue-200">
                    {selectedSubcategory}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">
                    Subject Type
                  </label>
                  <p className="text-slate-900 font-medium bg-blue-50 px-3 py-2 rounded border border-blue-200">
                    {selectedType}
                  </p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-2 block">
                  Description
                </label>
                <div className="text-slate-900 p-4 bg-white border border-slate-300 rounded-lg">
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
              {attachment && (
                <div>
                  <label className="text-sm font-medium text-slate-600 mb-2 block">
                    Attachment
                  </label>
                  <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <Upload className="w-5 h-5 text-blue-600" />
                    <div>
                      <span className="text-sm font-medium text-blue-900">
                        {attachment.name}
                      </span>
                      <p className="text-xs text-blue-700">
                        Size: {(attachment.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  Security verification completed
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-green-900">
                Grievance Submitted Successfully
              </h3>
              <p className="text-sm text-green-700 mt-1">
                Your grievance has been recorded and assigned the ID:
                <span className="font-mono font-bold ml-1">
                  {submissionResponse?.grievance?.grievance_id || "N/A"}
                </span>
              </p>
              {submissionResponse?.grievance && (
                <div className="mt-2 text-xs text-green-600 space-y-1">
                  <p>• Roll Number: {submissionResponse.grievance.roll_number}</p>
                  <p>• Issue Code: {submissionResponse.grievance.issue_code}</p>
                  <p>• Campus ID: {submissionResponse.grievance.campus_id}</p>
                  <p>• Status: {submissionResponse.grievance.admin_status}</p>
                  <p>
                    • Submitted:{" "}
                    {new Date(
                      submissionResponse.grievance.created_at
                    ).toLocaleString()}
                  </p>
                  {submissionResponse.summary && (
                    <>
                      <p>• Attachments Uploaded: {submissionResponse.summary.attachments_uploaded}</p>
                      <p>• Total File Size: {submissionResponse.summary.total_file_size}</p>
                    </>
                  )}
                </div>
              )}
              
              {/* Show uploaded attachments with preview */}
              {submissionResponse?.attachments && 
               submissionResponse.attachments.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-green-800 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Uploaded Files ({submissionResponse.attachments.length}):
                  </p>
                  <div className="space-y-2">
                    {submissionResponse.attachments.map((att: any) => (
                      <PDFViewer
                        key={att.attachment_id}
                        grievanceId={submissionResponse.grievance.grievance_id}
                        filename={att.file_name}
                        fileSize={att.file_size}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Submit Another Grievance
            </button>
          </div>
        </div>
      )}

      {/* Step 3 Navigation */}
      {!success && (
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              className="px-8 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 bg-slate-500 text-white hover:bg-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
              Back: Attachment & Verification
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 ${
                submitting
                  ? "bg-slate-400 text-slate-600 cursor-not-allowed"
                  : "bg-green-600 text-white hover:bg-green-700 shadow-sm hover:shadow-md"
              }`}
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting Grievance...
                </div>
              ) : (
                "Submit Grievance"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Grievance Submission Portal
              </h1>
              <p className="text-slate-600 mt-1">
                Submit your concerns and feedback through this secure form
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    currentStep >= 1
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      currentStep >= 1
                        ? "bg-blue-600 text-white"
                        : "bg-slate-300 text-slate-600"
                    }`}
                  >
                    1
                  </span>
                  Basic Details
                </div>
                <div
                  className={`w-8 h-0.5 ${
                    currentStep > 1 ? "bg-blue-600" : "bg-slate-300"
                  }`}
                ></div>
                <div
                  className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    currentStep >= 2
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      currentStep >= 2
                        ? "bg-blue-600 text-white"
                        : "bg-slate-300 text-slate-600"
                    }`}
                  >
                    2
                  </span>
                  Attachment & Verification
                </div>
                <div
                  className={`w-8 h-0.5 ${
                    currentStep > 2 ? "bg-blue-600" : "bg-slate-300"
                  }`}
                ></div>
                <div
                  className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    currentStep >= 3
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      currentStep >= 3
                        ? "bg-blue-600 text-white"
                        : "bg-slate-300 text-slate-600"
                    }`}
                  >
                    3
                  </span>
                  Preview & Submit
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <form onSubmit={handleSubmit} className="divide-y divide-slate-200">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </form>
        </div>

        {/* Footer Note */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> All grievances are reviewed by the
            appropriate authorities. You will receive updates on the status of
            your submission. For urgent matters, please contact the
            administration directly.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GrievanceForm;
