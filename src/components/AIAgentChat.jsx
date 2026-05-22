import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2, Sparkles, AlertCircle, BarChart3, ChevronDown } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

const AIAgentChat = ({ token }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('plain');
  const [showQueries, setShowQueries] = useState(false);
  const [expandedMessages, setExpandedMessages] = useState({});
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI Business Assistant. Ask me anything about your sales, inventory, or customers. \n\n*Powered by Multi-Agent AI System*' }
  ]);
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const predefinedQueries = [
    "What are my sales for today?",
    "Show weekly sales trend",
    "What is the revenue for this month?",
    "Show me the top selling products",
    "Give me inventory status",
    "List out of stock products",
    "How many transactions happened today?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const formatReportText = (report) => {
    if (!report) return 'No report data available.';
    if (typeof report === 'string') return report;

    const sections = [];
    if (report.reportTitle) {
      sections.push(`**${report.reportTitle}**`);
    }

    if (report.executiveSummary) {
      sections.push(`Executive Summary:\n${report.executiveSummary}`);
    }

    if (report.textAnswer) {
      sections.push(`Answer:\n${report.textAnswer}`);
    }

    if (report.keyMetrics && Object.keys(report.keyMetrics).length) {
      const metrics = Object.entries(report.keyMetrics)
        .slice(0, 6)
        .map(([key, value]) => `- ${key}: ${typeof value === 'object' ? JSON.stringify(value) : value}`)
        .join('\n');
      sections.push(`Key Metrics:\n${metrics}`);
    }

    if (report.trends && report.trends.length) {
      sections.push(`Trends:\n${report.trends.slice(0, 4).map((trend) => `- ${trend}`).join('\n')}`);
    }

    if (report.insights && report.insights.length) {
      sections.push(`Insights:\n${report.insights.slice(0, 4).map((insight) => `- ${insight}`).join('\n')}`);
    }

    if (report.suggestions && report.suggestions.length) {
      sections.push(`Recommendations:\n${report.suggestions.slice(0, 3).map((rec) => `- ${rec.suggestion || rec}`).join('\n')}`);
    }

    if (report.alerts && report.alerts.length) {
      sections.push(`Alerts:\n${report.alerts.slice(0, 3).map((alert) => `- ${alert.message || alert}`).join('\n')}`);
    }

    return sections.join('\n\n') || 'The AI agent returned an empty report.';
  };

  const parseNumericValue = (value) => {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string') return 0;
    const cleaned = value.replace(/[^0-9.-]+/g, '');
    return Number(cleaned) || 0;
  };

  const getChartContext = (report) => {
    const empty = { data: [], xKey: 'label', series: [] };
    if (!report || typeof report !== 'object') return empty;

    const breakdown = report.processedData?.dailyBreakdown;
    if (breakdown && typeof breakdown === 'object' && Object.keys(breakdown).length) {
      return {
        data: Object.entries(breakdown).map(([date, stats]) => ({
          label: date,
          revenue: stats?.revenue || 0,
          transactions: stats?.count || stats?.transactions || 0,
        })),
        xKey: 'label',
        series: [
          { key: 'revenue', name: 'Revenue', fill: '#ef4444' },
          { key: 'transactions', name: 'Transactions', fill: '#f97316' },
        ],
      };
    }

    const findTable = (titleRegex) => report.tables?.find(table => titleRegex.test(table.title || ''));

    const dailyTable = findTable(/daily breakdown|daily performance|sales trend|revenue breakdown/i);
    if (dailyTable && dailyTable.rows?.length) {
      return {
        data: dailyTable.rows.map(row => ({
          label: row.Date || row.date || row.Period || row.period || row.Label || 'Unknown',
          revenue: parseNumericValue(row.Revenue || row['Revenue'] || row.amount || row.Amount),
          transactions: parseNumericValue(row.Transactions || row['Transactions'] || row.count || row.Count || row.Quantity || row['Quantity Sold']),
        })),
        xKey: 'label',
        series: [
          { key: 'revenue', name: 'Revenue', fill: '#ef4444' },
          { key: 'transactions', name: 'Transactions', fill: '#f97316' },
        ],
      };
    }

    const topProductTable = findTable(/top selling products|top products|best sellers|product performance/i);
    if (topProductTable && topProductTable.rows?.length) {
      return {
        data: topProductTable.rows.map((row, index) => ({
          label: row.Product || row.product || row['Product'] || row.Name || row.name || `Item ${index + 1}`,
          quantity: parseNumericValue(row['Quantity Sold'] || row.Quantity || row.quantity || row.count || row.Count),
          revenue: parseNumericValue(row.Revenue || row['Revenue'] || row.Amount || row.amount),
        })),
        xKey: 'label',
        series: [
          { key: 'quantity', name: 'Quantity', fill: '#f97316' },
          { key: 'revenue', name: 'Revenue', fill: '#ef4444' },
        ],
      };
    }

    return empty;
  };

  const handleSend = async (textToSubmit) => {
    const submitQuery = textToSubmit || query;
    if (!submitQuery.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: submitQuery }]);
    setQuery('');
    setReportData(null);
    setIsLoading(true);

    try {
      let cleanToken = token;
      if (cleanToken && cleanToken.startsWith('"') && cleanToken.endsWith('"')) {
        cleanToken = cleanToken.slice(1, -1);
      }

      const response = await fetch('/api/agents/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${cleanToken}`
        },
        body: JSON.stringify({ query: submitQuery, mode: viewMode })
      });

      const responseText = await response.text();
      let result;

      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error(`Unexpected backend response: ${responseText}`);
      }

      if (response.ok && result?.status === 'success' && result.data) {
        const report = result.data.report;
        const assistantContent = formatReportText(report);

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: assistantContent,
          metadata: { time: result.data.processingTime || 'N/A' }
        }]);
        setReportData(report);
      } else {
        const errorDetail = result?.error || result?.message || (result.data && result.data.error) || 'Unknown error';
        const errorMessage = `📡 **Agent Request Failed**\n\n${errorDetail}`;

        setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
      }
    } catch (error) {
      console.error('Agent API Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ **Network / API Error**\n\nCould not connect to the AI Agent server. Ensure the backend is running and the frontend is using Vite dev proxy.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-red-600 to-red-500 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-transform z-50 group"
        >
          <Sparkles className="absolute top-2 right-2 w-4 h-4 text-white opacity-0 group-hover:opacity-100 group-hover:animate-ping" />
          <Bot className="w-7 h-7 text-white" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 left-4 sm:right-6 sm:left-auto sm:bottom-6 w-[calc(100vw-2rem)] sm:w-96 lg:w-[480px] h-[min(85vh,calc(100vh-2rem))] sm:h-[600px] lg:h-[650px] max-h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-500 p-4 flex items-center justify-between shadow-md z-10">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">AI Business Agent</h3>
                <p className="text-red-100 text-xs flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-400"></span> Online
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gray-50 flex flex-col gap-3">
            {messages.map((msg, idx) => {
              const isExpanded = expandedMessages[idx];
              const MAX_LENGTH = 400;
              const isTruncated = msg.role === 'assistant' && msg.content.length > MAX_LENGTH;
              const displayText = isTruncated && !isExpanded ? msg.content.substring(0, MAX_LENGTH) + '...' : msg.content;

              return (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[90%] sm:max-w-[85%] rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm shadow-sm
                      ${msg.role === 'user'
                        ? 'bg-red-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 rounded-bl-none border border-gray-100 prose prose-sm prose-red'
                      }`}
                  >
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <>
                        <div className="whitespace-pre-wrap break-words">{displayText}</div>
                        {isTruncated && (
                          <button
                            onClick={() => setExpandedMessages(prev => ({ ...prev, [idx]: !isExpanded }))}
                            className="text-[10px] sm:text-xs text-red-600 hover:text-red-700 font-semibold mt-1.5 underline"
                          >
                            {isExpanded ? 'Show less' : 'Show more'}
                          </button>
                        )}
                        {msg.metadata && (
                          <div className="text-[8px] sm:text-[10px] text-gray-400 mt-1.5 pt-1.5 border-t border-gray-100 flex items-center gap-1">
                            <Sparkles className="w-2 h-2 sm:w-3 sm:h-3" />
                            {msg.metadata.time}s
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-bl-none px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-red-500 animate-spin" />
                  <span className="text-sm text-gray-500 animate-pulse">Agents are thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Mode Selector */}
          <div className="px-3 sm:px-4 py-1.5 sm:py-2 lg:py-2 bg-white border-t border-gray-100">
            <div className="flex flex-wrap gap-1 items-center justify-between mb-1.5 sm:mb-2">
              <div className="text-[10px] sm:text-xs text-gray-500 font-semibold">Mode:</div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('plain')}
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-xs font-medium transition whitespace-nowrap ${viewMode === 'plain' ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'}`}
                >
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('graphic')}
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-xs font-medium transition whitespace-nowrap ${viewMode === 'graphic' ? 'bg-red-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'}`}
                >
                  Graph
                </button>
              </div>
            </div>

            {reportData && viewMode === 'graphic' && (() => {
              const chartContext = getChartContext(reportData);
              return (
                <div className="mb-1.5 sm:mb-2 rounded-lg sm:rounded-xl border border-gray-200 bg-red-50 p-2">
                  <div className="flex items-center gap-1 mb-1.5 text-[10px] sm:text-xs font-semibold text-red-700">
                    <BarChart3 className="w-3 h-3" />
                    <span className="truncate">Visualization</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 mb-1.5">
                    {reportData.keyMetrics && Object.entries(reportData.keyMetrics).slice(0, 4).map(([label, value]) => (
                      <div key={label} className="rounded-lg bg-white p-1 border border-gray-100 shadow-sm">
                        <div className="text-[7px] sm:text-[8px] text-gray-500 uppercase tracking-[0.05em] font-medium line-clamp-1">{label}</div>
                        <div className="mt-0.5 text-[9px] sm:text-xs font-semibold text-gray-900 line-clamp-2">{typeof value === 'object' ? JSON.stringify(value) : value}</div>
                      </div>
                    ))}
                  </div>

                  {chartContext.data.length > 0 ? (
                    <div className="h-32 sm:h-40 lg:h-44 min-h-[128px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartContext.data} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                          <XAxis dataKey={chartContext.xKey} tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip formatter={(value) => [value, value === Number(value) ? '' : '']} />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          {chartContext.series.map(series => (
                            <Bar key={series.key} dataKey={series.key} name={series.name} fill={series.fill} />
                          ))}
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-red-200 bg-white p-1.5 text-[9px] sm:text-xs text-red-700">
                      No chart data available.
                    </div>
                  )}
                </div>
              );
            })()}

            {!isLoading && (
              <div className="relative">
                <button
                  onClick={() => setShowQueries(!showQueries)}
                  className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gray-50 border border-gray-200 rounded-lg sm:rounded-lg text-[10px] sm:text-xs text-gray-600 hover:bg-gray-100 transition flex items-center justify-between group"
                >
                  <span className="font-medium">Quick queries</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${showQueries ? 'rotate-180' : ''}`} />
                </button>
                {showQueries && (
                  <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-[180px] overflow-y-auto">
                    {predefinedQueries.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          handleSend(q);
                          setShowQueries(false);
                        }}
                        className="w-full text-left px-2.5 sm:px-3 py-1.5 sm:py-2 text-[9px] sm:text-xs text-gray-700 hover:bg-red-50 hover:text-red-600 transition border-b border-gray-100 last:border-0 whitespace-nowrap"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-end gap-1 sm:gap-1.5 bg-gray-50 p-1 sm:p-1.5 rounded-lg border border-gray-200 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask..."
                className="flex-1 max-h-20 min-h-[32px] bg-transparent resize-none outline-none text-xs sm:text-sm p-1 sm:p-1.5 text-gray-800"
                rows={1}
              />
              <button
                onClick={() => handleSend()}
                disabled={!query.trim() || isLoading}
                className="p-1.5 sm:p-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <Send className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
            <div className="text-center mt-1 flex items-center justify-center gap-0.5 text-[7px] sm:text-[9px] text-gray-400">
              <AlertCircle className="w-2 h-2" />
              <span className="hidden sm:inline">Not 100% accurate</span>
              <span className="sm:hidden">AI learning</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAgentChat;
