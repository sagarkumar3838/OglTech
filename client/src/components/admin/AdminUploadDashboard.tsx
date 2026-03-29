import React from 'react';
import { EnhancedCsvImportManager } from './EnhancedCsvImportManager';

export default function AdminUploadDashboard() {
  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Upload Question Bank</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Upload MCQ, Coding, and Scenario-based questions directly via CSV. 
          Use the templates below for perfectly formatted uploads.
        </p>
      </div>
      
      {/* Existing comprehensive CSV uploader component */}
      <EnhancedCsvImportManager />
    </div>
  );
}
