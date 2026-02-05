'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Log {
  id: string;
  timestamp: string;
  level: string;
  category: string;
  source: string;
  message: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  userId?: string;
  userEmail?: string;
  ipAddress?: string;
  userAgent?: string;
  browser?: string;
  os?: string;
  device?: string;
  country?: string;
  city?: string;
  errorType?: string;
  errorMessage?: string;
  errorStack?: string;
  apiEndpoint?: string;
  securityEvent?: string;
  securitySeverity?: string;
  traceId?: string;
  metadata?: Record<string, unknown>;
  tags?: string[];
}

interface AdminUser {
  username: string;
  email: string;
  fullName: string | null;
}

export default function AdminLogsPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  
  // Filters
  const [level, setLevel] = useState('');
  const [category, setCategory] = useState('');
  const [source, setSource] = useState('');
  const [userId, setUserId] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [errorType, setErrorType] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [securityEvent, setSecurityEvent] = useState('');
  const [traceId, setTraceId] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(50);

  const fetchLogs = async () => {
    if (typeof window === 'undefined') return;

    setIsLoading(true);
    const token = localStorage.getItem('adminToken');

    const params = new URLSearchParams();
    if (level) params.append('level', level);
    if (category) params.append('category', category);
    if (source) params.append('source', source);
    if (userId) params.append('userId', userId);
    if (ipAddress) params.append('ipAddress', ipAddress);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (search) params.append('search', search);
    if (errorType) params.append('errorType', errorType);
    if (apiEndpoint) params.append('apiEndpoint', apiEndpoint);
    if (securityEvent) params.append('securityEvent', securityEvent);
    if (traceId) params.append('traceId', traceId);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    try {
      const response = await fetch(`/api/logs?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLogs(data.data || []);
      } else if (response.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        router.push('/admin/login');
      } else {
        setLogs([]);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || typeof window === 'undefined') return;

    const token = localStorage.getItem('adminToken');
    const userStr = localStorage.getItem('adminUser');

    if (!token || !userStr) {
      router.push('/admin/login');
      return;
    }

    setAdminUser(JSON.parse(userStr));
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted, router, level, category, source, userId, ipAddress, startDate, endDate, search, errorType, apiEndpoint, securityEvent, traceId, page]);

  const handleLogout = async () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('adminToken');
    
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/admin/login');
  };

  const clearFilters = () => {
    setLevel('');
    setCategory('');
    setSource('');
    setUserId('');
    setIpAddress('');
    setStartDate('');
    setEndDate('');
    setSearch('');
    setErrorType('');
    setApiEndpoint('');
    setSecurityEvent('');
    setTraceId('');
    setPage(1);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'DEBUG': return 'bg-gray-100 text-gray-800';
      case 'INFO': return 'bg-indigo-500/10 text-[#a022cc]';
      case 'WARN': return 'bg-yellow-100 text-yellow-800';
      case 'ERROR': return 'bg-red-100 text-red-800';
      case 'FATAL': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportLogs = async (format: 'json' | 'csv') => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('adminToken');
    const params = new URLSearchParams();
    if (level) params.append('level', level);
    if (category) params.append('category', category);
    if (source) params.append('source', source);
    if (userId) params.append('userId', userId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('format', format);
    params.append('limit', '10000');

    const response = await fetch(`/api/logs/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logs-export-${new Date().toISOString()}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">JustHemis Admin</h1>
              <p className="text-sm text-gray-600 mt-1">Logged in as {adminUser?.username}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Filters Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
            <div className="flex gap-2">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
              >
                Clear All
              </button>
              <button
                onClick={() => exportLogs('json')}
                className="px-4 py-2 text-sm bg-indigo-500 hover:bg-[#c044ff] text-white rounded-lg transition"
              >
                Export JSON
              </button>
              <button
                onClick={() => exportLogs('csv')}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search message..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              >
                <option value="">All Levels</option>
                <option value="DEBUG">DEBUG</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
                <option value="FATAL">FATAL</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              >
                <option value="">All Categories</option>
                <option value="API">API</option>
                <option value="AUTH">AUTH</option>
                <option value="DATABASE">DATABASE</option>
                <option value="FRONTEND">FRONTEND</option>
                <option value="BACKEND">BACKEND</option>
                <option value="SYSTEM">SYSTEM</option>
                <option value="SECURITY">SECURITY</option>
                <option value="PERFORMANCE">PERFORMANCE</option>
                <option value="USER_ACTION">USER_ACTION</option>
                <option value="EMAIL">EMAIL</option>
                <option value="PAYMENT">PAYMENT</option>
                <option value="ANALYTICS">ANALYTICS</option>
              </select>
            </div>

            {/* Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g., api-handler"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* User ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Filter by user ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* IP Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IP Address</label>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                placeholder="e.g., 192.168.1.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* Error Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Error Type</label>
              <input
                type="text"
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
                placeholder="e.g., TypeError"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* API Endpoint */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">API Endpoint</label>
              <input
                type="text"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="e.g., /api/logs"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* Security Event */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Security Event</label>
              <input
                type="text"
                value={securityEvent}
                onChange={(e) => setSecurityEvent(e.target.value)}
                placeholder="e.g., ADMIN_LOGIN"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>

            {/* Trace ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trace ID</label>
              <input
                type="text"
                value={traceId}
                onChange={(e) => setTraceId(e.target.value)}
                placeholder="Distributed trace ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm text-gray-900"
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Logs ({logs.length}) {isLoading && <span className="text-sm text-gray-500 ml-2">Loading...</span>}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-700">Page {page}</span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={logs.length < limit}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedLog(log)}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${getLevelColor(log.level)}`}>
                        {log.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{log.source}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-md truncate">{log.message}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="text-indigo-500 hover:text-[#a022cc]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {logs && logs.length === 0 && !isLoading && (
            <div className="px-6 py-12 text-center text-gray-500">
              No logs found matching the current filters.
            </div>
          )}
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedLog(null)}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Log Details</h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">ID</p>
                  <p className="text-sm text-gray-900 font-mono">{selectedLog.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Timestamp</p>
                  <p className="text-sm text-gray-900">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Level</p>
                  <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${getLevelColor(selectedLog.level)}`}>
                    {selectedLog.level}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Category</p>
                  <p className="text-sm text-gray-900">{selectedLog.category}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Source</p>
                  <p className="text-sm text-gray-900">{selectedLog.source}</p>
                </div>
                {selectedLog.method && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Method</p>
                    <p className="text-sm text-gray-900">{selectedLog.method}</p>
                  </div>
                )}
                {selectedLog.statusCode && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status Code</p>
                    <p className="text-sm text-gray-900">{selectedLog.statusCode}</p>
                  </div>
                )}
                {selectedLog.responseTime && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Response Time</p>
                    <p className="text-sm text-gray-900">{selectedLog.responseTime}ms</p>
                  </div>
                )}
                {selectedLog.userId && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">User ID</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedLog.userId}</p>
                  </div>
                )}
                {selectedLog.userEmail && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">User Email</p>
                    <p className="text-sm text-gray-900">{selectedLog.userEmail}</p>
                  </div>
                )}
                {selectedLog.ipAddress && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">IP Address</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedLog.ipAddress}</p>
                  </div>
                )}
                {selectedLog.browser && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Browser</p>
                    <p className="text-sm text-gray-900">{selectedLog.browser}</p>
                  </div>
                )}
                {selectedLog.os && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">OS</p>
                    <p className="text-sm text-gray-900">{selectedLog.os}</p>
                  </div>
                )}
                {selectedLog.device && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Device</p>
                    <p className="text-sm text-gray-900">{selectedLog.device}</p>
                  </div>
                )}
                {selectedLog.country && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Country</p>
                    <p className="text-sm text-gray-900">{selectedLog.country}</p>
                  </div>
                )}
                {selectedLog.city && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">City</p>
                    <p className="text-sm text-gray-900">{selectedLog.city}</p>
                  </div>
                )}
                {selectedLog.apiEndpoint && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">API Endpoint</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedLog.apiEndpoint}</p>
                  </div>
                )}
                {selectedLog.securityEvent && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Security Event</p>
                    <p className="text-sm text-gray-900">{selectedLog.securityEvent}</p>
                  </div>
                )}
                {selectedLog.securitySeverity && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Security Severity</p>
                    <p className="text-sm text-gray-900">{selectedLog.securitySeverity}</p>
                  </div>
                )}
                {selectedLog.traceId && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Trace ID</p>
                    <p className="text-sm text-gray-900 font-mono">{selectedLog.traceId}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Message</p>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{selectedLog.message}</p>
              </div>

              {selectedLog.url && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">URL</p>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded font-mono break-all">{selectedLog.url}</p>
                </div>
              )}

              {selectedLog.userAgent && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">User Agent</p>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded font-mono break-all">{selectedLog.userAgent}</p>
                </div>
              )}

              {selectedLog.errorType && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Error Type</p>
                  <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{selectedLog.errorType}</p>
                </div>
              )}

              {selectedLog.errorMessage && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Error Message</p>
                  <p className="text-sm text-red-600 bg-red-50 p-3 rounded">{selectedLog.errorMessage}</p>
                </div>
              )}

              {selectedLog.errorStack && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Stack Trace</p>
                  <pre className="text-xs text-red-600 bg-red-50 p-3 rounded overflow-x-auto">{selectedLog.errorStack}</pre>
                </div>
              )}

              {selectedLog.metadata && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Metadata</p>
                  <pre className="text-xs text-gray-900 bg-gray-50 p-3 rounded overflow-x-auto">{JSON.stringify(selectedLog.metadata, null, 2)}</pre>
                </div>
              )}

              {selectedLog.tags && selectedLog.tags.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedLog.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 bg-indigo-500/10 text-[#a022cc] text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

