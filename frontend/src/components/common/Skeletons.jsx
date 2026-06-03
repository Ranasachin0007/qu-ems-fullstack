import React from 'react';
import { Loader2 } from 'lucide-react';

export const DashboardSkeleton = () => (
  <div className="p-8 max-w-7xl mx-auto w-full animate-pulse">
    <div className="flex items-center justify-between mb-8">
      <div className="h-8 bg-gray-800 rounded w-1/4"></div>
      <div className="h-10 bg-gray-800 rounded w-32"></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-32 bg-gray-900 border border-gray-800 rounded-sm"></div>
      ))}
    </div>
    <div className="h-64 bg-gray-900 border border-gray-800 rounded-sm mb-8"></div>
    <div className="flex justify-center">
      <Loader2 className="w-6 h-6 text-cyan-500 animate-spin opacity-50" />
    </div>
  </div>
);

export const TableSkeleton = () => (
  <div className="p-8 max-w-7xl mx-auto w-full animate-pulse">
    <div className="flex items-center justify-between mb-8">
      <div className="h-8 bg-gray-800 rounded w-1/4"></div>
      <div className="h-10 bg-gray-800 rounded w-48"></div>
    </div>
    <div className="bg-gray-900 border border-gray-800 rounded-sm">
      <div className="h-12 border-b border-gray-800 bg-gray-950 flex items-center px-4">
        <div className="h-4 bg-gray-800 rounded w-full"></div>
      </div>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="h-16 border-b border-gray-800 flex items-center px-4 gap-4">
          <div className="h-4 bg-gray-800 rounded w-1/4"></div>
          <div className="h-4 bg-gray-800 rounded w-1/4"></div>
          <div className="h-4 bg-gray-800 rounded w-1/4"></div>
          <div className="h-4 bg-gray-800 rounded w-1/4"></div>
        </div>
      ))}
    </div>
  </div>
);

export const CardSkeleton = () => (
  <div className="p-8 max-w-7xl mx-auto w-full animate-pulse">
    <div className="h-8 bg-gray-800 rounded w-1/3 mb-8"></div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-sm p-6 h-48 flex flex-col justify-between">
          <div>
            <div className="h-4 bg-gray-800 rounded w-3/4 mb-4"></div>
            <div className="h-3 bg-gray-800 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-800 rounded w-2/3"></div>
          </div>
          <div className="flex justify-between items-end">
            <div className="h-8 bg-gray-800 rounded w-20"></div>
            <div className="h-8 bg-gray-800 rounded w-20"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ScheduleSkeleton = () => (
  <div className="p-8 max-w-7xl mx-auto w-full animate-pulse flex flex-col h-[calc(100vh-5rem)]">
    <div className="flex items-center justify-between mb-8">
      <div className="h-8 bg-gray-800 rounded w-1/4"></div>
      <div className="h-10 bg-gray-800 rounded w-32"></div>
    </div>
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-3 bg-gray-900 border border-gray-800 rounded-sm p-6">
        <div className="flex justify-between mb-8">
          <div className="h-6 bg-gray-800 rounded w-32"></div>
          <div className="h-6 bg-gray-800 rounded w-32"></div>
        </div>
        <div className="grid grid-cols-7 gap-2 h-full">
          {[...Array(35)].map((_, i) => (
            <div key={i} className="h-20 border border-gray-800 bg-gray-950 rounded-sm"></div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-sm p-6">
        <div className="h-6 bg-gray-800 rounded w-1/2 mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-gray-800 rounded-sm"></div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
