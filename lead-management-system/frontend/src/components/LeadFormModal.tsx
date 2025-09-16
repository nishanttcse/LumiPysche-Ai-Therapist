import React, { useState, useEffect } from 'react';
import { leadAPI } from '../utils/api';

interface Lead {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  state: string;
  source: 'website' | 'facebook_ads' | 'google_ads' | 'referral' | 'events' | 'other';
  status: 'new' | 'contacted' | 'qualified' | 'lost' | 'won';
  score: number;
  leadValue: number;
  lastActivityAt?: string;
  isQualified: boolean;
}

interface LeadFormModalProps {
  lead?: Lead | null;
  onClose: () => void;
  onSave: () => void;
}

const LeadFormModal: React.FC<LeadFormModalProps> = ({ lead, onClose, onSave }) => {
  const [formData, setFormData] = useState<Lead>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    city: '',
    state: '',
    source: 'website',
    status: 'new',
    score: 0,
    leadValue: 0,
    isQualified: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (lead) {
      setFormData({
        ...lead,
        lastActivityAt: lead.lastActivityAt ? lead.lastActivityAt.split('T')[0] : '',
      });
    }
  }, [lead]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked 
              : type === 'number' ? parseFloat(value) || 0 
              : value,
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = {
        ...formData,
        lastActivityAt: formData.lastActivityAt || null,
      };

      if (lead?.id) {
        await leadAPI.update(lead.id, submitData);
      } else {
        await leadAPI.create(submitData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save lead');
    } finally {
      setLoading(false);
    }
  };

  const sourceOptions = [
    { value: 'website', label: 'Website' },
    { value: 'facebook_ads', label: 'Facebook Ads' },
    { value: 'google_ads', label: 'Google Ads' },
    { value: 'referral', label: 'Referral' },
    { value: 'events', label: 'Events' },
    { value: 'other', label: 'Other' },
  ];

  const statusOptions = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'lost', label: 'Lost' },
    { value: 'won', label: 'Won' },
  ];

  return (
    <div className=\"fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50\">
      <div className=\"relative top-20 mx-auto p-5 border w-96 max-w-lg shadow-lg rounded-md bg-white\">
        <div className=\"mt-3\">
          <h3 className=\"text-lg font-bold text-gray-900 mb-4\">
            {lead ? 'Edit Lead' : 'Create New Lead'}
          </h3>
          
          {error && (
            <div className=\"mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded\">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className=\"space-y-4\">
            <div className=\"grid grid-cols-2 gap-4\">
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">First Name</label>
                <input
                  type=\"text\"
                  name=\"firstName\"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">Last Name</label>
                <input
                  type=\"text\"
                  name=\"lastName\"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
            </div>

            <div>
              <label className=\"block text-sm font-medium text-gray-700\">Email</label>
              <input
                type=\"email\"
                name=\"email\"
                required
                value={formData.email}
                onChange={handleChange}
                className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
              />
            </div>

            <div>
              <label className=\"block text-sm font-medium text-gray-700\">Phone</label>
              <input
                type=\"tel\"
                name=\"phone\"
                required
                value={formData.phone}
                onChange={handleChange}
                className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
              />
            </div>

            <div>
              <label className=\"block text-sm font-medium text-gray-700\">Company</label>
              <input
                type=\"text\"
                name=\"company\"
                required
                value={formData.company}
                onChange={handleChange}
                className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
              />
            </div>

            <div className=\"grid grid-cols-2 gap-4\">
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">City</label>
                <input
                  type=\"text\"
                  name=\"city\"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">State</label>
                <input
                  type=\"text\"
                  name=\"state\"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
            </div>

            <div className=\"grid grid-cols-2 gap-4\">
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">Source</label>
                <select
                  name=\"source\"
                  value={formData.source}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                >
                  {sourceOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">Status</label>
                <select
                  name=\"status\"
                  value={formData.status}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className=\"grid grid-cols-2 gap-4\">
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">Score (0-100)</label>
                <input
                  type=\"number\"
                  name=\"score\"
                  min=\"0\"
                  max=\"100\"
                  value={formData.score}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
              <div>
                <label className=\"block text-sm font-medium text-gray-700\">Lead Value ($)</label>
                <input
                  type=\"number\"
                  name=\"leadValue\"
                  min=\"0\"
                  step=\"0.01\"
                  value={formData.leadValue}
                  onChange={handleChange}
                  className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
                />
              </div>
            </div>

            <div>
              <label className=\"block text-sm font-medium text-gray-700\">Last Activity Date</label>
              <input
                type=\"date\"
                name=\"lastActivityAt\"
                value={formData.lastActivityAt || ''}
                onChange={handleChange}
                className=\"mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500\"
              />
            </div>

            <div className=\"flex items-center\">
              <input
                type=\"checkbox\"
                name=\"isQualified\"
                id=\"isQualified\"
                checked={formData.isQualified}
                onChange={handleChange}
                className=\"h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded\"
              />
              <label htmlFor=\"isQualified\" className=\"ml-2 block text-sm text-gray-900\">
                Qualified Lead
              </label>
            </div>

            <div className=\"flex items-center justify-end space-x-3 pt-4\">
              <button
                type=\"button\"
                onClick={onClose}
                className=\"px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500\"
              >
                Cancel
              </button>
              <button
                type=\"submit\"
                disabled={loading}
                className=\"px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50\"
              >
                {loading ? 'Saving...' : (lead ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LeadFormModal;