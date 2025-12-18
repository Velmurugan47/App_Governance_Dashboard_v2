import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { Ticket } from '../context/AppContext';

export const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, updateTicketStatus, updateJiraStatus, sendEmail } = useApp();
  
  const ticket = tickets.find(t => t.id === id);
  
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailValidationError, setEmailValidationError] = useState('');

  if (!ticket) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#212529] mb-2">Ticket Not Found</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-[#0071CE] hover:text-[#0056A8]"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleStatusChange = (newStatus: Ticket['status']) => {
    updateTicketStatus(ticket.id, newStatus);
  };

  const handleJiraStatusUpdate = () => {
    if (ticket.jiraStatus === 'Closed') return;
    
    const newJiraStatus: Ticket['jiraStatus'] = 
      ticket.status === 'Closed' ? 'Closed' : 
      ticket.status === 'In Progress' ? 'In Progress' : 
      'Open';
    
    updateJiraStatus(ticket.id, newJiraStatus);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSendEmail = () => {
    setEmailValidationError('');

    if (!emailRecipient) {
      setEmailValidationError('Email recipient is required');
      return;
    }

    if (!validateEmail(emailRecipient)) {
      setEmailValidationError('Please enter a valid email address');
      return;
    }

    if (!emailSubject) {
      setEmailValidationError('Email subject is required');
      return;
    }

    if (!emailBody) {
      setEmailValidationError('Email body is required');
      return;
    }

    // Send email (mock)
    sendEmail(ticket.id);
    setShowEmailDialog(false);
    setEmailRecipient('');
    setEmailSubject('');
    setEmailBody('');
  };

  const openEmailDialog = () => {
    setEmailRecipient(ticket.owner.toLowerCase().replace(' ', '.') + '@company.com');
    setEmailSubject(`Ticket ${ticket.id}: ${ticket.title}`);
    setEmailBody(`Dear ${ticket.owner},\n\nThis is regarding ticket ${ticket.id}.\n\n${ticket.description}\n\nPlease review and provide an update.\n\nBest regards`);
    setShowEmailDialog(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#012169] to-[#000D3D] text-white shadow-lg">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Dashboard</span>
            </button>
            <h1 className="text-xl font-bold">Ticket Detail: {ticket.id}</h1>
            <div className="w-32"></div>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Header */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#212529] mb-2">{ticket.title}</h2>
                  <div className="flex items-center space-x-3">
                    <StatusBadge status={ticket.status} />
                    <PriorityBadge priority={ticket.priority} />
                    {ticket.aiCategory && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        🤖 AI: {ticket.aiCategory}
                      </span>
                    )}
                    {ticket.pastDue && (
                      <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                        ⚠️ Past Due
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#DEE2E6] pt-4">
                <h3 className="font-semibold text-[#495057] mb-2">Description</h3>
                <p className="text-[#6C757D]">{ticket.description}</p>
              </div>

              {ticket.aiSuggestion && (
                <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                    </svg>
                    <span className="font-semibold text-blue-900">AI Suggestion</span>
                    {ticket.aiConfidence && (
                      <span className="ml-2 text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                        {ticket.aiConfidence.toFixed(0)}% Confidence
                      </span>
                    )}
                  </div>
                  <p className="text-blue-800 text-sm">{ticket.aiSuggestion}</p>
                </div>
              )}
            </div>

            {/* Status Management */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-[#212529] mb-4">Status Management</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(['Open', 'In Progress', 'Pending', 'Waiting for Evidence', 'Closed'] as Ticket['status'][]).map(status => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`px-4 py-3 rounded-lg font-medium transition-all ${
                      ticket.status === status
                        ? 'bg-[#CC0000] text-white shadow-md'
                        : 'bg-[#F8F9FA] text-[#495057] hover:bg-[#E9ECEF]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* JIRA Integration */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-[#212529] mb-4">JIRA Integration</h3>
              <div className="bg-[#F8F9FA] rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-[#6C757D]">JIRA Ticket</span>
                    <p className="font-semibold text-[#012169]">{ticket.jiraTicket}</p>
                  </div>
                  <div>
                    <span className="text-sm text-[#6C757D]">JIRA Status</span>
                    <p className="font-semibold">
                      <JiraStatusBadge status={ticket.jiraStatus} />
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleJiraStatusUpdate}
                disabled={ticket.jiraStatus === 'Closed'}
                className={`w-full px-6 py-3 rounded-lg font-medium transition-all ${
                  ticket.jiraStatus === 'Closed'
                    ? 'bg-green-500 text-white cursor-not-allowed'
                    : 'bg-[#0071CE] text-white hover:bg-[#0056A8] shadow-lg hover:shadow-xl'
                }`}
              >
                {ticket.jiraStatus === 'Closed' ? '✓ JIRA Closed' : 'Update JIRA Status'}
              </button>
              <p className="text-xs text-[#6C757D] mt-2 text-center">
                Syncs ticket status with JIRA automatically
              </p>
            </div>

            {/* Email Notification */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-[#212529] mb-4">Email Notification</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#6C757D] mb-1">Send update to application owner</p>
                  {ticket.emailSent && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      ✓ Email sent
                    </span>
                  )}
                </div>
                <button
                  onClick={openEmailDialog}
                  className="px-6 py-3 bg-[#012169] text-white rounded-lg hover:bg-[#000D3D] transition-all shadow-lg hover:shadow-xl"
                >
                  📧 Send Email
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Ticket Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-[#212529] mb-4">Ticket Information</h3>
              <div className="space-y-3">
                <InfoRow label="ID" value={ticket.id} />
                <InfoRow label="Category" value={ticket.category} />
                <InfoRow label="Application" value={ticket.application} />
                <InfoRow label="Owner" value={ticket.owner} />
                <InfoRow label="Assignee" value={ticket.assignee} />
                <InfoRow label="Created" value={new Date(ticket.createdDate).toLocaleString()} />
                <InfoRow label="Updated" value={new Date(ticket.updatedDate).toLocaleString()} />
                <InfoRow label="Due Date" value={new Date(ticket.dueDate).toLocaleString()} />
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-[#212529] mb-4">Activity Timeline</h3>
              <div className="space-y-4">
                <TimelineItem
                  icon="📝"
                  title="Ticket Created"
                  time={new Date(ticket.createdDate).toLocaleString()}
                  color="blue"
                />
                <TimelineItem
                  icon="🔄"
                  title="Status Updated"
                  time={new Date(ticket.updatedDate).toLocaleString()}
                  color="orange"
                />
                {ticket.aiCategory && (
                  <TimelineItem
                    icon="🤖"
                    title="AI Categorization"
                    time="Automatic"
                    color="purple"
                  />
                )}
                {ticket.emailSent && (
                  <TimelineItem
                    icon="✉️"
                    title="Email Sent"
                    time="Recent"
                    color="green"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Dialog */}
      {showEmailDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-[#012169] to-[#0071CE] text-white p-6 rounded-t-2xl">
              <h2 className="text-xl font-bold">Send Email Notification</h2>
              <p className="text-sm text-white/80 mt-1">Email validation required before sending</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#343A40] mb-2">
                  Recipient Email <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  value={emailRecipient}
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  className="w-full px-4 py-3 border border-[#DEE2E6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#CC0000] focus:border-transparent"
                  placeholder="email@company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#343A40] mb-2">
                  Subject <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-4 py-3 border border-[#DEE2E6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#CC0000] focus:border-transparent"
                  placeholder="Email subject"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#343A40] mb-2">
                  Message <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 border border-[#DEE2E6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#CC0000] focus:border-transparent"
                  placeholder="Email message"
                />
              </div>

              {emailValidationError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {emailValidationError}
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={handleSendEmail}
                  className="flex-1 bg-[#CC0000] text-white py-3 px-6 rounded-lg hover:bg-[#9A0000] transition-all shadow-lg hover:shadow-xl"
                >
                  ✓ Validate & Send Email
                </button>
                <button
                  onClick={() => {
                    setShowEmailDialog(false);
                    setEmailValidationError('');
                  }}
                  className="px-6 py-3 bg-[#E9ECEF] text-[#495057] rounded-lg hover:bg-[#DEE2E6] transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    Open: 'bg-red-100 text-red-700',
    Closed: 'bg-green-100 text-green-700',
    'In Progress': 'bg-yellow-100 text-yellow-700',
    Pending: 'bg-blue-100 text-blue-700',
    'Waiting for Evidence': 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
};

const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const colors: Record<string, string> = {
    Critical: 'bg-red-600 text-white',
    High: 'bg-orange-500 text-white',
    Medium: 'bg-yellow-500 text-white',
    Low: 'bg-green-500 text-white',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[priority] || 'bg-gray-500 text-white'}`}>
      {priority}
    </span>
  );
};

const JiraStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    Open: 'text-red-600',
    'In Progress': 'text-yellow-600',
    Closed: 'text-green-600',
  };

  return <span className={`font-semibold ${colors[status]}`}>{status}</span>;
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-start py-2 border-b border-[#F1F3F5] last:border-0">
    <span className="text-sm text-[#6C757D]">{label}</span>
    <span className="text-sm font-medium text-[#495057] text-right max-w-[60%]">{value}</span>
  </div>
);

const TimelineItem: React.FC<{
  icon: string;
  title: string;
  time: string;
  color: string;
}> = ({ icon, title, time, color }) => (
  <div className="flex items-start space-x-3">
    <div className="text-2xl">{icon}</div>
    <div className="flex-1">
      <p className="text-sm font-medium text-[#495057]">{title}</p>
      <p className="text-xs text-[#6C757D]">{time}</p>
    </div>
  </div>
);
