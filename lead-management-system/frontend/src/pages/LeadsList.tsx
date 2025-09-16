import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, IServerSideDatasource, IServerSideGetRowsParams } from 'ag-grid-community';
import { leadAPI } from '../utils/api';
import LeadFormModal from '../components/LeadFormModal';

// Lead interface
interface Lead {
  id: number;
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
  lastActivityAt: string | null;
  isQualified: boolean;
  createdAt: string;
  updatedAt: string;
}

const LeadsList: React.FC = () => {
  const [gridApi, setGridApi] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [filters, setFilters] = useState<any>({});

  // Column definitions
  const columnDefs: ColDef[] = useMemo(() => [
    {
      headerName: 'Name',
      field: 'name',
      valueGetter: (params) => `${params.data.firstName} ${params.data.lastName}`,
      minWidth: 150,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Email',
      field: 'email',
      minWidth: 200,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Phone',
      field: 'phone',
      minWidth: 130,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Company',
      field: 'company',
      minWidth: 150,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'City',
      field: 'city',
      minWidth: 120,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'State',
      field: 'state',
      minWidth: 100,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Source',
      field: 'source',
      minWidth: 120,
      filter: 'agSetColumnFilter',
      filterParams: {
        values: ['website', 'facebook_ads', 'google_ads', 'referral', 'events', 'other']
      }
    },
    {
      headerName: 'Status',
      field: 'status',
      minWidth: 120,
      filter: 'agSetColumnFilter',
      filterParams: {
        values: ['new', 'contacted', 'qualified', 'lost', 'won']
      },
      cellRenderer: (params: any) => {
        const status = params.value;
        const statusColors = {
          new: 'bg-blue-100 text-blue-800',
          contacted: 'bg-yellow-100 text-yellow-800',
          qualified: 'bg-green-100 text-green-800',
          lost: 'bg-red-100 text-red-800',
          won: 'bg-purple-100 text-purple-800',
        };
        return `<span class=\"px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status as keyof typeof statusColors]}\">${status}</span>`;
      }
    },
    {
      headerName: 'Score',
      field: 'score',
      minWidth: 100,
      filter: 'agNumberColumnFilter',
      cellRenderer: (params: any) => {
        const score = params.value;
        const color = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600';
        return `<span class=\"${color} font-semibold\">${score}</span>`;
      }
    },
    {
      headerName: 'Lead Value',
      field: 'leadValue',
      minWidth: 120,
      filter: 'agNumberColumnFilter',
      valueFormatter: (params) => `$${params.value.toLocaleString()}`,
    },
    {
      headerName: 'Qualified',
      field: 'isQualified',
      minWidth: 100,
      filter: 'agSetColumnFilter',
      filterParams: {
        values: [true, false]
      },
      cellRenderer: (params: any) => {
        return params.value ? '✅ Yes' : '❌ No';
      }
    },
    {
      headerName: 'Created',
      field: 'createdAt',
      minWidth: 120,
      filter: 'agDateColumnFilter',
      valueFormatter: (params) => new Date(params.value).toLocaleDateString(),
    },
    {
      headerName: 'Actions',
      field: 'actions',
      minWidth: 150,
      cellRenderer: (params: any) => {
        return `
          <div class=\"flex space-x-2\">
            <button class=\"edit-btn px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600\" data-id=\"${params.data.id}\">
              Edit
            </button>
            <button class=\"delete-btn px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600\" data-id=\"${params.data.id}\">
              Delete
            </button>
          </div>
        `;
      },
      suppressMenu: true,
      sortable: false,
      filter: false,
    }
  ], []);

  // Server-side datasource
  const serverSideDatasource: IServerSideDatasource = useMemo(() => ({
    getRows: async (params: IServerSideGetRowsParams) => {
      setLoading(true);
      try {
        const page = Math.floor(params.request.startRow! / params.request.endRow!) + 1;
        const limit = params.request.endRow! - params.request.startRow!;
        
        // Build query parameters
        const queryParams: any = {
          page,
          limit,
          ...filters
        };

        // Add column filters
        if (params.request.filterModel) {
          Object.entries(params.request.filterModel).forEach(([field, filter]: [string, any]) => {
            if (filter.type === 'contains') {
              queryParams[`${field}_contains`] = filter.filter;
            } else if (filter.type === 'equals') {
              queryParams[field] = filter.filter;
            } else if (filter.type === 'set') {
              queryParams[field] = filter.values.join(',');
            }
          });
        }

        const response = await leadAPI.getAll(queryParams);
        const { data, total } = response.data;

        params.success({
          rowData: data,
          rowCount: total,
        });
      } catch (error) {
        console.error('Error fetching leads:', error);
        params.fail();
      } finally {
        setLoading(false);
      }
    }
  }), [filters]);

  const onGridReady = (params: GridReadyEvent) => {
    setGridApi(params.api);
    params.api.setServerSideDatasource(serverSideDatasource);
  };

  // Handle cell click events
  const onCellClicked = useCallback((event: any) => {
    if (event.event.target.classList.contains('edit-btn')) {
      const leadId = event.event.target.getAttribute('data-id');
      const lead = event.data;
      setEditingLead(lead);
      setShowModal(true);
    } else if (event.event.target.classList.contains('delete-btn')) {
      const leadId = event.event.target.getAttribute('data-id');
      handleDeleteLead(parseInt(leadId));
    }
  }, []);

  const handleDeleteLead = async (leadId: number) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await leadAPI.delete(leadId);
        gridApi?.refreshServerSideStore({ purge: true });
      } catch (error) {
        console.error('Error deleting lead:', error);
        alert('Failed to delete lead');
      }
    }
  };

  const handleCreateLead = () => {
    setEditingLead(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingLead(null);
  };

  const handleLeadSaved = () => {
    gridApi?.refreshServerSideStore({ purge: true });
    handleModalClose();
  };

  const refreshData = () => {
    gridApi?.refreshServerSideStore({ purge: true });
  };

  return (
    <div className=\"p-6\">
      <div className=\"mb-6\">
        <div className=\"flex justify-between items-center\">
          <h1 className=\"text-2xl font-bold text-gray-900\">Leads Management</h1>
          <div className=\"flex space-x-3\">
            <button
              onClick={refreshData}
              className=\"px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500\"
            >
              Refresh
            </button>
            <button
              onClick={handleCreateLead}
              className=\"px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500\"
            >
              Add New Lead
            </button>
          </div>
        </div>
        
        <div className=\"mt-4 text-sm text-gray-600\">
          {loading ? 'Loading leads...' : 'Use the grid filters to search and sort your leads.'}
        </div>
      </div>

      <div className=\"ag-theme-alpine\" style={{ height: '600px', width: '100%' }}>
        <AgGridReact
          columnDefs={columnDefs}
          rowModelType=\"serverSide\"
          onGridReady={onGridReady}
          onCellClicked={onCellClicked}
          serverSideStoreType=\"partial\"
          pagination={true}
          paginationPageSize={20}
          cacheBlockSize={20}
          animateRows={true}
          suppressMovableColumns={true}
          enableRangeSelection={true}
          enableCellTextSelection={true}
          suppressMenuHide={true}
          floatingFilter={true}
        />
      </div>

      {showModal && (
        <LeadFormModal
          lead={editingLead}
          onClose={handleModalClose}
          onSave={handleLeadSaved}
        />
      )}
    </div>
  );
};

export default LeadsList;