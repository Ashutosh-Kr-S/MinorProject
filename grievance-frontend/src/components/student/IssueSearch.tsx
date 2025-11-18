import React from "react";
import { Search, Filter, X, Calendar } from "lucide-react";

interface IssueFilters {
  searchQuery: string;
  category: string;
  isActive: string;
  issueLevel: string;
}

interface IssueSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filters: IssueFilters;
  setFilters: (filters: IssueFilters) => void;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  onClearFilters: () => void;
}

const IssueSearch: React.FC<IssueSearchProps> = ({
  searchQuery,
  setSearchQuery,
  filters,
  setFilters,
  showFilters,
  setShowFilters,
  onClearFilters,
}) => {
  const hasActiveFilters =
    filters.category || filters.isActive || filters.issueLevel;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      {/* Search Bar */}
      <div className="flex items-center space-x-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search issues by title, code, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`inline-flex items-center px-4 py-3 border rounded-lg transition-colors ${
            showFilters || hasActiveFilters
              ? "bg-blue-50 border-blue-300 text-blue-700"
              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <Filter className="w-5 h-5 mr-2" />
          Filters
          {hasActiveFilters && (
            <span className="ml-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              •
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center px-4 py-3 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <X className="w-5 h-5 mr-1" />
            Clear
          </button>
        )}
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="border-t border-gray-200 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                <option value="ACADEMIC">Academic</option>
                <option value="EXAM">Exam</option>
                <option value="OTHER">Other</option>
                <option value="NON_ACADEMIC">Non-Academic</option>
                <option value="EXAMINATION">Examination</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.isActive}
                onChange={(e) =>
                  setFilters({ ...filters, isActive: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            {/* Issue Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Level
              </label>
              <select
                value={filters.issueLevel}
                onChange={(e) =>
                  setFilters({ ...filters, issueLevel: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Levels</option>
                <option value="CAMPUS_LEVEL">Campus Level</option>
                <option value="UNIVERSITY_LEVEL">University Level</option>
                <option value="DEPARTMENT_LEVEL">Department Level</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueSearch;
