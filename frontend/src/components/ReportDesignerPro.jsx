import React, { useState, useRef, useEffect } from 'react';
import './ReportDesignerPro.css';

const ELEMENT_TYPES = {
  TEXT: 'text',
  FIELD: 'field',
  TABLE: 'table',
  CHART: 'chart',
  SUBREPORT: 'subreport',
  IMAGE: 'image',
  RECTANGLE: 'rectangle',
  LINE: 'line',
  GROUPING_BOX: 'grouping_box',
};

const CHART_TYPES = ['Bar', 'Pie', 'Line', 'Area', 'Scatter'];

const SAMPLE_FIELDS = [
  { id: 'customerId', name: 'Customer ID', type: 'number', dataSource: 'default' },
  { id: 'customerName', name: 'Customer Name', type: 'text', dataSource: 'default' },
  { id: 'salesAmount', name: 'Sales Amount', type: 'currency', dataSource: 'default' },
  { id: 'transactionDate', name: 'Transaction Date', type: 'date', dataSource: 'default' },
  { id: 'region', name: 'Region', type: 'text', dataSource: 'default' },
  { id: 'productCategory', name: 'Product Category', type: 'text', dataSource: 'default' },
];

const SAMPLE_DATASOURCES = [
  { id: 'default', name: 'Default DataSource' },
  { id: 'sales', name: 'Sales Data' },
  { id: 'customers', name: 'Customers Data' },
];

export default function ReportDesignerPro({ initialData, onSave, onCancel, isLoading }) {
  const canvasRef = useRef(null);
  const [reportName, setReportName] = useState(initialData?.name || '');
  const [reportTitle, setReportTitle] = useState(initialData?.title || '');
  
  // Load existing design elements from saved report
  const [elements, setElements] = useState(
    initialData?.designElements || [
      { id: 'title', type: 'text', x: 20, y: 20, width: 300, height: 40, content: 'Report Title', fontSize: 24, bold: true, dataSource: null }
    ]
  );
  
  const [selectedElement, setSelectedElement] = useState(null);
  const [draggedFrom, setDraggedFrom] = useState(null);
  const [dataSources, setDataSources] = useState([]);
  const [selectedDataSource, setSelectedDataSource] = useState(null);
  const [availableFields, setAvailableFields] = useState([]);
  const [zoom, setZoom] = useState(100);
  const [loadingFields, setLoadingFields] = useState(false);
  const [componentData, setComponentData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [reportId, setReportId] = useState(initialData?.id);

  // Fetch datasources from API
  useEffect(() => {
    const fetchDataSources = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5001/api/datasources', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setDataSources(data || []);
        }
      } catch (error) {
        console.error('Failed to fetch datasources:', error);
      }
    };
    fetchDataSources();
  }, []);

  // Fetch available fields/components when datasource changes
  const handleDataSourceChange = async (dsId) => {
    setSelectedDataSource(dsId);
    if (!dsId) {
      setAvailableFields([]);
      return;
    }

    setLoadingFields(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5001/api/datasources/${dsId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const ds = await response.json();
        // Convert components to field objects
        if (ds.components && Array.isArray(ds.components)) {
          const fields = ds.components.map((component, idx) => {
            // Determine component type and icon
            let type = 'text';
            let icon = '📋';
            
            // Parse component name to detect type (e.g., "📋 Customers" or just "Customers")
            const compName = typeof component === 'string' ? component : component.name || '';
            
            if (compName.includes('👁️') || compName.toLowerCase().includes('view')) {
              type = 'view';
              icon = '👁️';
            } else if (compName.includes('⚙️') || compName.toLowerCase().includes('procedure') || compName.toLowerCase().includes('proc')) {
              type = 'procedure';
              icon = '⚙️';
            } else {
              type = 'table';
              icon = '📋';
            }
            
            // Clean component name (remove emoji if present)
            const cleanName = compName.replace(/^[📋👁️⚙️]\s*/, '').trim();
            
            return {
              id: `${dsId}_component_${idx}`,
              name: cleanName || compName,
              type: type,
              icon: icon,
              dataSource: dsId,
              componentType: type,
            };
          });
          setAvailableFields(fields);
        } else {
          // Fallback to sample fields for demo
          setAvailableFields(SAMPLE_FIELDS.filter(f => f.dataSource === dsId || dsId === 'default'));
        }
      }
    } catch (error) {
      console.error('Failed to fetch datasource details:', error);
      setAvailableFields([]);
    } finally {
      setLoadingFields(false);
    }
  };

  // Load actual data from a component
  const loadComponentData = async (component) => {
    if (!selectedDataSource || !component) return;

    setLoadingData(true);
    try {
      const token = localStorage.getItem('token');
      const dummyReportId = reportId || 1; // Use report ID if available, otherwise use dummy
      const url = `http://localhost:5001/api/reports/${dummyReportId}/data/${selectedDataSource}/${encodeURIComponent(component)}?limit=5`;
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setComponentData(data);
      } else {
        // If report not found, try to fetch anyway
        const dataUrl = `http://localhost:5001/api/datasources/${selectedDataSource}/data/${encodeURIComponent(component)}`;
        const dataResponse = await fetch(dataUrl, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (dataResponse.ok) {
          const data = await dataResponse.json();
          setComponentData(data);
        }
      }
    } catch (error) {
      console.error('Failed to load component data:', error);
      setComponentData(null);
    } finally {
      setLoadingData(false);
    }
  };

  // Export report
  const handleExport = async (format) => {
    try {
      const token = localStorage.getItem('token');
      const dummyReportId = reportId || 1;
      
      // Collect data from all table/chart elements
      const exportData = [];
      const tableElements = elements.filter(e => e.type === ELEMENT_TYPES.TABLE && e.linkedComponent);
      
      for (const tableEl of tableElements) {
        try {
          const dataUrl = `http://localhost:5001/api/reports/${dummyReportId}/data/${selectedDataSource}/${encodeURIComponent(tableEl.linkedComponent)}?limit=100`;
          const response = await fetch(dataUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const { data } = await response.json();
            exportData.push(...data);
          }
        } catch (e) {
          console.error(`Failed to get data for ${tableEl.linkedComponent}`);
        }
      }

      // Export the report with data
      const exportResponse = await fetch(`http://localhost:5001/api/reports/${dummyReportId}/export?format=${format}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: exportData.slice(0, 100) })
      });

      if (exportResponse.ok) {
        const blob = await exportResponse.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportName}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert(`Export failed: ${await exportResponse.text()}`);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed: ' + error.message);
    }
  };

  const handleDragStart = (e, data) => {
    try {
      setDraggedFrom(data);
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('application/json', JSON.stringify(data));
      // Show drag image
      if (e.target instanceof HTMLElement) {
        const dragImage = new Image();
        e.dataTransfer.setDragImage(dragImage, 0, 0);
      }
    } catch (error) {
      console.error('Drag start error:', error);
    }
  };

  const handleCanvasDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    // Add visual feedback
    if (canvasRef.current) {
      canvasRef.current.classList.add('drag-over');
      canvasRef.current.style.backgroundColor = 'rgba(0, 123, 255, 0.05)';
    }
  };

  const handleCanvasDragLeave = (e) => {
    if (e.target === canvasRef.current || !canvasRef.current.contains(e.relatedTarget)) {
      canvasRef.current?.classList.remove('drag-over');
      canvasRef.current.style.backgroundColor = '';
    }
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (canvasRef.current) {
      canvasRef.current.classList.remove('drag-over');
      canvasRef.current.style.backgroundColor = '';
    }

    if (!draggedFrom || !canvasRef.current) {
      console.warn('No drag data available');
      return;
    }

    try {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.round(e.clientX - rect.left));
      const y = Math.max(0, Math.round(e.clientY - rect.top));

      let newElement;

      // Determine element type based on draggedFrom
      if (draggedFrom.elementType) {
        // Dragging from toolbar buttons
        const type = draggedFrom.elementType;
        const sizes = {
          text: { width: 200, height: 30 },
          field: { width: 150, height: 30 },
          table: { width: 400, height: 150 },
          chart: { width: 350, height: 250 },
          subreport: { width: 350, height: 200 },
          rectangle: { width: 100, height: 100 },
          line: { width: 100, height: 2 },
          grouping_box: { width: 200, height: 100 },
          image: { width: 150, height: 100 },
        };

        const size = sizes[type] || { width: 150, height: 100 };

        newElement = {
          id: `${type}_${Date.now()}`,
          type: type.toUpperCase(),
          x,
          y,
          width: size.width,
          height: size.height,
          dataSource: selectedDataSource || null,
        };

        // Add type-specific properties
        switch (type) {
          case 'text':
            newElement.content = 'Enter text here';
            newElement.fontSize = 12;
            newElement.bold = false;
            break;
          case 'table':
            newElement.rows = 3;
            newElement.columns = ['Column 1', 'Column 2', 'Column 3'];
            newElement.borderColor = '#333';
            newElement.headerBgColor = '#007bff';
            break;
          case 'chart':
            newElement.chartType = 'Bar';
            newElement.title = 'Chart Title';
            newElement.xAxis = 'Category';
            newElement.yAxis = 'Value';
            break;
          case 'subreport':
            newElement.subReportName = 'SubReport';
            newElement.linkedField = null;
            break;
          case 'rectangle':
            newElement.bgColor = '#f0f0f0';
            newElement.borderColor = '#333';
            newElement.borderWidth = 1;
            break;
          case 'line':
            newElement.lineColor = '#333';
            newElement.lineWidth = 2;
            break;
          case 'grouping_box':
            newElement.bgColor = 'transparent';
            newElement.borderColor = '#333';
            newElement.borderWidth = 1;
            break;
          case 'image':
            newElement.imagePath = '';
            newElement.alt = 'Image';
            break;
          default:
            break;
        }
      } else if (draggedFrom.componentType) {
        // Dragging from available fields (components)
        const isComponent = ['table', 'view', 'procedure'].includes(draggedFrom.componentType);
        
        if (isComponent) {
          newElement = {
            id: `${draggedFrom.id}_${Date.now()}`,
            type: ELEMENT_TYPES.TABLE,
            x,
            y,
            width: 400,
            height: 150,
            dataSource: selectedDataSource,
            linkedComponent: draggedFrom.name,
            linkedComponentId: draggedFrom.id,
            rows: 3,
            columns: ['Column 1', 'Column 2', 'Column 3'],
            borderColor: '#333',
            headerBgColor: '#007bff',
          };
        } else {
          newElement = {
            id: `${draggedFrom.id}_${Date.now()}`,
            type: ELEMENT_TYPES.FIELD,
            x,
            y,
            width: 150,
            height: 30,
            fieldName: draggedFrom.name,
            fieldId: draggedFrom.id,
            fieldType: draggedFrom.type,
            dataSource: selectedDataSource,
          };
        }
      } else {
        console.warn('Unknown drag source type');
        return;
      }

      setElements([...elements, newElement]);
      setSelectedElement(newElement.id);
      setDraggedFrom(null);
    } catch (error) {
      console.error('Drop handler error:', error);
      alert('Error dropping element. Please try again.');
    }
  };

  const handleAddElement = (type) => {
    const sizes = {
      [ELEMENT_TYPES.TEXT]: { width: 200, height: 30 },
      [ELEMENT_TYPES.FIELD]: { width: 150, height: 30 },
      [ELEMENT_TYPES.TABLE]: { width: 400, height: 150 },
      [ELEMENT_TYPES.CHART]: { width: 350, height: 250 },
      [ELEMENT_TYPES.SUBREPORT]: { width: 350, height: 200 },
      [ELEMENT_TYPES.RECTANGLE]: { width: 150, height: 100 },
      [ELEMENT_TYPES.LINE]: { width: 100, height: 2 },
      [ELEMENT_TYPES.GROUPING_BOX]: { width: 200, height: 100 },
      [ELEMENT_TYPES.IMAGE]: { width: 150, height: 100 },
    };

    const size = sizes[type] || { width: 150, height: 100 };

    const newElement = {
      id: `${type}_${Date.now()}`,
      type,
      x: 20,
      y: Math.max(100, elements.length * 50 + 100),
      width: size.width,
      height: size.height,
      dataSource: selectedDataSource || null,
      ...(type === ELEMENT_TYPES.TEXT && { 
        content: 'Enter text here', 
        fontSize: 12,
        bold: false,
      }),
      ...(type === ELEMENT_TYPES.TABLE && { 
        rows: 3, 
        columns: ['Column 1', 'Column 2', 'Column 3'],
        borderColor: '#333',
        headerBgColor: '#007bff',
      }),
      ...(type === ELEMENT_TYPES.CHART && { 
        chartType: 'Bar',
        title: 'Chart Title',
        xAxis: 'Category',
        yAxis: 'Value',
      }),
      ...(type === ELEMENT_TYPES.SUBREPORT && { 
        subReportName: 'SubReport',
        linkedField: null,
      }),
      ...(type === ELEMENT_TYPES.RECTANGLE && { 
        bgColor: '#f0f0f0',
        borderColor: '#333',
        borderWidth: 1,
      }),
      ...(type === ELEMENT_TYPES.LINE && { 
        lineColor: '#333',
        lineWidth: 2,
      }),
      ...(type === ELEMENT_TYPES.GROUPING_BOX && { 
        groupName: 'Group',
        bgColor: 'transparent',
        borderColor: '#333',
        borderWidth: 1,
      }),
      ...(type === ELEMENT_TYPES.IMAGE && { 
        imagePath: '',
        alt: 'Image',
      }),
    };
    
    try {
      setElements([...elements, newElement]);
      setSelectedElement(newElement.id);
    } catch (error) {
      console.error('Error adding element:', error);
      alert('Failed to add element. Please try again.');
    }
  };

  // Alignment functions
  const alignElements = (alignment) => {
    if (!selectedElement) return;
    
    const selected = elements.find(el => el.id === selectedElement);
    if (!selected) return;

    let updates = {};
    
    switch(alignment) {
      case 'left':
        updates.x = Math.min(...elements.map(el => el.x));
        break;
      case 'center':
        updates.x = (555 - selected.width) / 2;
        break;
      case 'right':
        updates.x = Math.max(...elements.map(el => el.x + el.width)) - selected.width;
        break;
      case 'top':
        updates.y = Math.min(...elements.map(el => el.y));
        break;
      case 'middle':
        updates.y = (822 - selected.height) / 2;
        break;
      case 'bottom':
        updates.y = Math.max(...elements.map(el => el.y + el.height)) - selected.height;
        break;
      case 'distribute-h':
        // Distribute horizontally
        const sortedH = [...elements].sort((a, b) => a.x - b.x);
        const totalWidth = sortedH.reduce((sum, el) => sum + el.width, 0);
        const spacing = (555 - totalWidth) / (sortedH.length - 1);
        let currentX = 0;
        sortedH.forEach((el, idx) => {
          updateElement(el.id, { x: currentX });
          currentX += el.width + spacing;
        });
        return;
      case 'distribute-v':
        // Distribute vertically
        const sortedV = [...elements].sort((a, b) => a.y - b.y);
        const totalHeight = sortedV.reduce((sum, el) => sum + el.height, 0);
        const spacingV = (822 - totalHeight) / (sortedV.length - 1);
        let currentY = 0;
        sortedV.forEach((el, idx) => {
          updateElement(el.id, { y: currentY });
          currentY += el.height + spacingV;
        });
        return;
      default:
        break;
    }
    
    updateElement(selectedElement, updates);
  };

  const updateElement = (id, updates) => {
    setElements(elements.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const deleteElement = (id) => {
    setElements(elements.filter(el => el.id !== id));
    if (selectedElement === id) setSelectedElement(null);
  };

  const renderElement = (element) => {
    const baseStyle = {
      position: 'absolute',
      left: `${element.x}px`,
      top: `${element.y}px`,
      width: `${element.width}px`,
      height: `${element.height}px`,
      cursor: 'move',
      border: selectedElement === element.id ? '2px solid blue' : '1px solid #ddd',
      backgroundColor: selectedElement === element.id ? 'rgba(0,123,255,0.1)' : 'transparent',
      overflow: 'hidden',
    };

    switch (element.type) {
      case ELEMENT_TYPES.TEXT:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              fontSize: `${element.fontSize || 12}px`,
              fontWeight: element.bold ? 'bold' : 'normal',
              padding: '5px',
              backgroundColor: 'rgba(255,255,255,0.8)',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            {element.content}
          </div>
        );

      case ELEMENT_TYPES.FIELD:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: 'rgba(100, 200, 255, 0.2)',
              padding: '5px',
              border: selectedElement === element.id ? '2px solid blue' : '2px dashed #007bff',
              display: 'flex',
              alignItems: 'center',
              fontSize: '12px',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            <span style={{ marginRight: '5px' }}>📊</span>
            {element.fieldName}
          </div>
        );

      case ELEMENT_TYPES.TABLE:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: 'rgba(255,255,255,0.9)',
              border: selectedElement === element.id ? '2px solid blue' : '1px solid #333',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            {element.linkedComponent && (
              <div style={{ 
                backgroundColor: '#e7f3ff', 
                padding: '3px 5px', 
                fontSize: '10px', 
                color: '#0066cc',
                borderBottom: '1px solid #0066cc',
              }}>
                📊 {element.linkedComponent}
              </div>
            )}
            <table style={{ width: '100%', height: '100%', borderCollapse: 'collapse', fontSize: '11px', flex: 1 }}>
              <thead>
                <tr style={{ backgroundColor: element.headerBgColor || '#007bff' }}>
                  {element.columns.map((col, idx) => (
                    <th key={idx} style={{ border: '1px solid #333', color: 'white', padding: '3px' }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...Array(Math.max(0, element.rows - 1))].map((_, rowIdx) => (
                  <tr key={rowIdx}>
                    {element.columns.map((_, colIdx) => (
                      <td key={colIdx} style={{ border: '1px solid #ddd', padding: '3px' }}>
                        Data
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case ELEMENT_TYPES.CHART:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: 'rgba(255, 200, 100, 0.2)',
              border: selectedElement === element.id ? '2px solid blue' : '2px dashed #ff8c00',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              padding: '5px',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            <div style={{ fontSize: '24px', marginBottom: '5px' }}>📈</div>
            <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{element.chartType} Chart</div>
            <div style={{ fontSize: '10px', marginTop: '3px' }}>{element.title}</div>
            {element.linkedComponent && (
              <div style={{ fontSize: '9px', marginTop: '3px', color: '#ff8c00', fontStyle: 'italic' }}>
                📊 {element.linkedComponent}
              </div>
            )}
          </div>
        );

      case ELEMENT_TYPES.SUBREPORT:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: 'rgba(150, 200, 255, 0.2)',
              border: selectedElement === element.id ? '2px solid blue' : '2px dashed #6ca6ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            <div style={{ fontSize: '20px', marginBottom: '5px' }}>📄</div>
            <div style={{ fontSize: '11px', fontWeight: 'bold' }}>{element.subReportName}</div>
            {element.linkedComponent && (
              <div style={{ fontSize: '9px', marginTop: '3px', color: '#0066cc', fontStyle: 'italic' }}>
                📊 {element.linkedComponent}
              </div>
            )}
            <div style={{ fontSize: '9px', marginTop: '3px' }}>SubReport</div>
          </div>
        );

      case ELEMENT_TYPES.RECTANGLE:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.bgColor || '#f0f0f0',
              border: selectedElement === element.id ? '2px solid blue' : `${element.borderWidth || 1}px solid ${element.borderColor || '#333'}`,
            }}
            onClick={() => setSelectedElement(element.id)}
          />
        );

      case ELEMENT_TYPES.LINE:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.lineColor || '#333',
              border: selectedElement === element.id ? '2px solid blue' : 'none',
              cursor: 'pointer',
            }}
            onClick={() => setSelectedElement(element.id)}
          />
        );

      case ELEMENT_TYPES.GROUPING_BOX:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: element.bgColor || 'transparent',
              border: selectedElement === element.id ? '2px solid blue' : `${element.borderWidth || 1}px dashed ${element.borderColor || '#333'}`,
              borderRadius: '4px',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            <div style={{ padding: '5px', fontSize: '10px', color: '#666' }}>
              📦 {element.groupName || 'Group'}
            </div>
          </div>
        );

      case ELEMENT_TYPES.IMAGE:
        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              backgroundColor: '#f0f0f0',
              border: selectedElement === element.id ? '2px solid blue' : '2px dashed #999',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
            onClick={() => setSelectedElement(element.id)}
          >
            <div style={{ fontSize: '32px', marginBottom: '5px' }}>🖼️</div>
            <div style={{ fontSize: '10px', color: '#666', textAlign: 'center', padding: '5px' }}>
              {element.imagePath || 'Click to select image'}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const selectedEl = elements.find(el => el.id === selectedElement);

  const handleSave = () => {
    const jrxml = generateJRXML();
    onSave({
      name: reportName,
      title: reportTitle,
      jrxml,
      designElements: elements,
    });
  };

  const generateJRXML = () => {
    const textElements = elements.filter(e => e.type === ELEMENT_TYPES.TEXT);
    const fieldElements = elements.filter(e => e.type === ELEMENT_TYPES.FIELD);
    const tableElements = elements.filter(e => e.type === ELEMENT_TYPES.TABLE);
    const chartElements = elements.filter(e => e.type === ELEMENT_TYPES.CHART);
    const subReportElements = elements.filter(e => e.type === ELEMENT_TYPES.SUBREPORT);

    let fieldDefinitions = '';
    fieldElements.forEach((field) => {
      fieldDefinitions += `\n  <field name="${field.fieldId}" class="java.lang.String"/>`;
    });

    let elementXml = '';
    elements.forEach((el) => {
      if (el.type === ELEMENT_TYPES.TEXT) {
        elementXml += `\n      <staticText>
        <reportElement x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" uuid="text-${el.id}"/>
        <textElement>
          <font size="${el.fontSize || 12}" isBold="${el.bold || false}"/>
        </textElement>
        <text><![CDATA[${el.content}]]></text>
      </staticText>`;
      } else if (el.type === ELEMENT_TYPES.FIELD) {
        elementXml += `\n      <textField>
        <reportElement x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" uuid="field-${el.id}"/>
        <textFieldExpression><![CDATA[${el.bindingExpression || `$F{${el.fieldId}}`}]]></textFieldExpression>
      </textField>`;
      }
    });

    return `<?xml version="1.0" encoding="UTF-8"?>
<jasperReport xmlns="http://jasperreports.sourceforge.net/jasperreports" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd" name="${reportName}" pageWidth="595" pageHeight="842" columnWidth="555" leftMargin="20" rightMargin="20" topMargin="20" bottomMargin="20">
  <property name="com.jaspersoft.studio.data.defaultdataadapter" value="New Data Adapter"/>
  <style name="Table_TH" mode="Opaque" backcolor="#F0F8FF">
    <box>
      <pen lineWidth="0.5" lineColor="#000000"/>
      <topPen lineWidth="0.5" lineColor="#000000"/>
      <leftPen lineWidth="0.5" lineColor="#000000"/>
      <bottomPen lineWidth="0.5" lineColor="#000000"/>
      <rightPen lineWidth="0.5" lineColor="#000000"/>
    </box>
  </style>
  <style name="Table_CH" mode="Opaque" backcolor="#BFE1FF">
    <box>
      <pen lineWidth="0.5" lineColor="#000000"/>
      <topPen lineWidth="0.5" lineColor="#000000"/>
      <leftPen lineWidth="0.5" lineColor="#000000"/>
      <bottomPen lineWidth="0.5" lineColor="#000000"/>
      <rightPen lineWidth="0.5" lineColor="#000000"/>
    </box>
  </style>
  <style name="Table_TD" mode="Opaque" backcolor="#FFFFFF">
    <box>
      <pen lineWidth="0.5" lineColor="#000000"/>
      <topPen lineWidth="0.5" lineColor="#000000"/>
      <leftPen lineWidth="0.5" lineColor="#000000"/>
      <bottomPen lineWidth="0.5" lineColor="#000000"/>
      <rightPen lineWidth="0.5" lineColor="#000000"/>
    </box>
  </style>${fieldDefinitions}
  <title>
    <band height="80">
      <staticText>
        <reportElement x="0" y="10" width="555" height="40" uuid="title-uuid"/>
        <textElement textAlignment="Center">
          <font size="24" isBold="true"/>
        </textElement>
        <text><![CDATA[${reportTitle || reportName}]]></text>
      </staticText>
    </band>
  </title>
  <detail>
    <band height="${Math.max(60, ...elements.map(e => e.y + e.height), 60)}">
      <staticText>
        <reportElement x="0" y="0" width="555" height="20" uuid="summary-uuid"/>
        <text><![CDATA[Report: ${elements.length} element(s) designed | Text: ${textElements.length}, Fields: ${fieldElements.length}, Tables: ${tableElements.length}, Charts: ${chartElements.length}, SubReports: ${subReportElements.length}]]></text>
      </staticText>${elementXml}
    </band>
  </detail>
  <pageFooter>
    <band height="30">
      <textField>
        <reportElement x="0" y="10" width="300" height="20" uuid="page-footer"/>
        <textFieldExpression><![CDATA["Page " + $V{PAGE_NUMBER} + " of " + $V{PAGE_COUNT}]]></textFieldExpression>
      </textField>
      <textField pattern="MMMMM dd, yyyy">
        <reportElement x="455" y="10" width="100" height="20" uuid="date-footer"/>
        <textFieldExpression><![CDATA[new java.util.Date()]]></textFieldExpression>
      </textField>
    </band>
  </pageFooter>
</jasperReport>`;
  };

  return (
    <div className="report-designer-pro">
      {/* Top Toolbar */}
      <div className="designer-toolbar">
        <div className="toolbar-section">
          <input
            type="text"
            placeholder="Report Name"
            value={reportName}
            onChange={(e) => setReportName(e.target.value)}
            className="toolbar-input"
          />
          <input
            type="text"
            placeholder="Report Title"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            className="toolbar-input"
          />
        </div>
        <div className="toolbar-section">
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'text' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.TEXT)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            📝 Text
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'table' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.TABLE)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            📋 Table
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'chart' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.CHART)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            📈 Chart
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'subreport' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.SUBREPORT)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            📄 SubReport
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'rectangle' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.RECTANGLE)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            ▭ Shape
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'line' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.LINE)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            ⎯ Line
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'grouping_box' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.GROUPING_BOX)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            📦 Box
          </button>
          <button 
            draggable
            onDragStart={(e) => handleDragStart(e, { elementType: 'image' })}
            onClick={() => handleAddElement(ELEMENT_TYPES.IMAGE)}
            className="toolbar-btn"
            title="Drag to canvas or click to add"
          >
            🖼️ Image
          </button>
        </div>
        {selectedElement && (
          <div className="toolbar-section">
            <button onClick={() => alignElements('left')} className="toolbar-btn small" title="Align Left">◀</button>
            <button onClick={() => alignElements('center')} className="toolbar-btn small" title="Center">↔</button>
            <button onClick={() => alignElements('right')} className="toolbar-btn small" title="Align Right">▶</button>
            <button onClick={() => alignElements('top')} className="toolbar-btn small" title="Align Top">△</button>
            <button onClick={() => alignElements('middle')} className="toolbar-btn small" title="Middle">↕</button>
            <button onClick={() => alignElements('bottom')} className="toolbar-btn small" title="Align Bottom">▽</button>
            <button onClick={() => alignElements('distribute-h')} className="toolbar-btn small" title="Distribute Horizontally">≡</button>
            <button onClick={() => alignElements('distribute-v')} className="toolbar-btn small" title="Distribute Vertically">≣</button>
          </div>
        )}
        <div className="toolbar-section" style={{ marginLeft: 'auto', gap: '8px', display: 'flex' }}>
          <button onClick={() => handleExport('pdf')} className="toolbar-btn" title="Export as PDF">
            📄 PDF
          </button>
          <button onClick={() => handleExport('excel')} className="toolbar-btn" title="Export as Excel">
            📊 Excel
          </button>
          <button onClick={onCancel} className="toolbar-btn cancel-btn" title="Cancel">
            ✕ Cancel
          </button>
          <button onClick={handleSave} disabled={isLoading} className="toolbar-btn save-btn" title="Save Report">
            {isLoading ? '⏳ Saving...' : '💾 Save Report'}
          </button>
        </div>
      </div>

      {/* Main Designer Area */}
      <div className="designer-container">
        {/* Left Panel - Field Palette */}
        <div className="left-panel">
          <div className="panel-header">� Select DataSource</div>
          <div className="datasource-selector" style={{ padding: '10px', marginBottom: '10px' }}>
            <select
              value={selectedDataSource || ''}
              onChange={(e) => handleDataSourceChange(e.target.value || null)}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #ddd',
                backgroundColor: '#fff',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <option value="">-- Choose DataSource --</option>
              {dataSources.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.name}
                </option>
              ))}
            </select>
            {loadingFields && <div style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>Loading fields...</div>}
          </div>

          {!selectedDataSource ? (
            <div style={{
              padding: '15px',
              textAlign: 'center',
              color: '#666',
              fontSize: '12px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              margin: '10px',
            }}>
              <div style={{ fontSize: '24px', marginBottom: '5px' }}>📋</div>
              <strong>Select a DataSource</strong>
              <p style={{ marginTop: '8px', fontSize: '11px' }}>
                Choose a datasource above to see available fields
              </p>
            </div>
          ) : (
            <>
              <div className="panel-header">📊 Available Fields</div>
              <div className="fields-list">
                {availableFields.length === 0 ? (
                  <div style={{
                    padding: '10px',
                    fontSize: '11px',
                    color: '#999',
                    textAlign: 'center',
                  }}>
                    No fields available
                  </div>
                ) : (
                  availableFields.map((field) => (
                    <div
                      key={field.id}
                      className="field-item"
                      draggable
                      onDragStart={(e) => handleDragStart(e, field)}
                    >
                      <span className="field-type-icon">
                        {field.icon || (field.type === 'number' || field.type === 'currency' ? '🔢' : field.type === 'date' ? '📅' : '📄')}
                      </span>
                      <span className="field-name">{field.name}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Center Canvas */}
        <div className="center-canvas">
          <div
            ref={canvasRef}
            className="canvas"
            onDragOver={handleCanvasDragOver}
            onDragLeave={handleCanvasDragLeave}
            onDrop={handleCanvasDrop}
          >
            <div className="canvas-bg" />
            {elements.map((element) => renderElement(element))}
            <div className="canvas-hint">
              {!selectedDataSource 
                ? '👈 Select a DataSource on the left to start'
                : '📌 Drag elements from toolbar or fields from left'
              }
            </div>
          </div>
        </div>

        {/* Right Panel - Properties & Layers */}
        <div className="right-panel-container">
          {/* Layers Panel */}
          <div className="right-panel layers-panel">
            <div className="panel-header">📑 Elements ({elements.length})</div>
            <div className="elements-list">
              {elements.map((element) => (
                <div
                  key={element.id}
                  className={`element-item ${selectedElement === element.id ? 'active' : ''}`}
                  onClick={() => setSelectedElement(element.id)}
                >
                  <span className="element-icon">
                    {element.type === 'text' && '📝'}
                    {element.type === 'field' && '📊'}
                    {element.type === 'table' && '📋'}
                    {element.type === 'chart' && '📈'}
                    {element.type === 'subreport' && '📄'}
                    {element.type === 'rectangle' && '▭'}
                  </span>
                  <span className="element-name">{element.id.substring(0, 20)}</span>
                  <button
                    className="element-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(element.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Properties Panel */}
          <div className="right-panel properties-panel">
            <div className="panel-header">⚙️ Properties</div>
            {!selectedElement ? (
              <div className="properties-form">
                <div style={{ padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                  <h4 style={{ margin: '0 0 10px 0' }}>📋 Report Settings</h4>
                  <div className="prop-group">
                    <label>Report Name</label>
                    <input type="text" value={reportName} disabled className="prop-input-disabled" />
                  </div>
                  <div className="prop-group">
                    <label>Primary DataSource</label>
                    <select
                      value={selectedDataSource || ''}
                      onChange={(e) => setSelectedDataSource(e.target.value || null)}
                      className="prop-input"
                    >
                      <option value="">-- Choose DataSource --</option>
                      {dataSources.map((ds) => (
                        <option key={ds.id} value={ds.id}>
                          {ds.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>
                    {selectedDataSource 
                      ? `✅ Connected to: ${dataSources.find(d => d.id === selectedDataSource)?.name || 'Unknown'}`
                      : '⚠️ No datasource selected'
                    }
                  </div>
                </div>
              </div>
            ) : (
              <div className="properties-form">
                <div className="prop-group">
                  <label>Type</label>
                  <input type="text" value={selectedEl.type} disabled className="prop-input-disabled" />
                </div>

                <div className="prop-group">
                  <label>Dataset</label>
                  <select
                    value={selectedEl.dataSource || 'default'}
                    onChange={(e) => updateElement(selectedEl.id, { dataSource: e.target.value })}
                    className="prop-input"
                  >
                    {dataSources.map((ds) => (
                      <option key={ds.id} value={ds.id}>
                        {ds.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedEl.type === ELEMENT_TYPES.TEXT && (
                  <>
                    <div className="prop-group">
                      <label>Content</label>
                      <textarea
                        value={selectedEl.content}
                        onChange={(e) => updateElement(selectedEl.id, { content: e.target.value })}
                        className="prop-textarea"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Font Size</label>
                      <input
                        type="number"
                        value={selectedEl.fontSize || 12}
                        onChange={(e) => updateElement(selectedEl.id, { fontSize: parseInt(e.target.value) })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedEl.bold || false}
                          onChange={(e) => updateElement(selectedEl.id, { bold: e.target.checked })}
                        />
                        Bold
                      </label>
                    </div>
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.FIELD && (
                  <>
                    <div className="prop-group">
                      <label>Field</label>
                      <input type="text" value={selectedEl.fieldName} disabled className="prop-input-disabled" />
                    </div>
                    <div className="prop-group">
                      <label>Data Type</label>
                      <input type="text" value={selectedEl.fieldType} disabled className="prop-input-disabled" />
                    </div>
                    <div className="prop-group">
                      <label>Binding Expression</label>
                      <input
                        type="text"
                        value={selectedEl.bindingExpression || `$F{${selectedEl.fieldId}}`}
                        onChange={(e) => updateElement(selectedEl.id, { bindingExpression: e.target.value })}
                        className="prop-input"
                        placeholder="e.g., $F{fieldId}"
                      />
                    </div>
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.TABLE && (
                  <>
                    <div className="prop-group">
                      <label>Bind to Component</label>
                      <select
                        value={selectedEl.linkedComponent || ''}
                        onChange={(e) => updateElement(selectedEl.id, { linkedComponent: e.target.value })}
                        className="prop-input"
                      >
                        <option value="">-- Select Table/View --</option>
                        {availableFields.map((field) => (
                          <option key={field.id} value={field.name}>
                            {field.icon} {field.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="prop-group">
                      <label>Rows</label>
                      <input
                        type="number"
                        value={selectedEl.rows}
                        onChange={(e) => updateElement(selectedEl.id, { rows: parseInt(e.target.value) })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Columns</label>
                      <input
                        type="number"
                        value={selectedEl.columns.length}
                        onChange={(e) => {
                          const newCols = Array(parseInt(e.target.value))
                            .fill(0)
                            .map((_, i) => selectedEl.columns[i] || `Column ${i + 1}`);
                          updateElement(selectedEl.id, { columns: newCols });
                        }}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Header Background</label>
                      <input
                        type="color"
                        value={selectedEl.headerBgColor || '#007bff'}
                        onChange={(e) => updateElement(selectedEl.id, { headerBgColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    {selectedEl.linkedComponent && (
                      <>
                        <div className="prop-group">
                          <button
                            onClick={() => loadComponentData(selectedEl.linkedComponent)}
                            disabled={loadingData}
                            style={{
                              width: '100%',
                              padding: '8px',
                              backgroundColor: '#28a745',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: loadingData ? 'not-allowed' : 'pointer',
                              opacity: loadingData ? 0.6 : 1,
                            }}
                          >
                            {loadingData ? '📥 Loading...' : '📥 Preview Data'}
                          </button>
                        </div>
                        {componentData && (
                          <div className="prop-group" style={{
                            backgroundColor: '#f9f9f9',
                            padding: '8px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            maxHeight: '200px',
                            overflow: 'auto',
                          }}>
                            <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '5px' }}>
                              ✅ {componentData.rowCount} rows, {componentData.columnCount} columns
                            </div>
                            {componentData.sample && componentData.sample.length > 0 && (
                              <table style={{ width: '100%', fontSize: '9px', borderCollapse: 'collapse' }}>
                                <thead>
                                  <tr>
                                    {componentData.columns.slice(0, 3).map((col, idx) => (
                                      <th key={idx} style={{ border: '1px solid #ddd', padding: '2px', backgroundColor: '#e7e7e7' }}>
                                        {col.name}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {componentData.sample.map((row, ridx) => (
                                    <tr key={ridx}>
                                      {componentData.columns.slice(0, 3).map((col, cidx) => (
                                        <td key={cidx} style={{ border: '1px solid #ddd', padding: '2px' }}>
                                          {String(row[col.name] || '-').substring(0, 20)}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.CHART && (
                  <>
                    <div className="prop-group">
                      <label>Bind to Component</label>
                      <select
                        value={selectedEl.linkedComponent || ''}
                        onChange={(e) => updateElement(selectedEl.id, { linkedComponent: e.target.value })}
                        className="prop-input"
                      >
                        <option value="">-- Select Table/View --</option>
                        {availableFields.map((field) => (
                          <option key={field.id} value={field.name}>
                            {field.icon} {field.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="prop-group">
                      <label>Chart Title</label>
                      <input
                        type="text"
                        value={selectedEl.title}
                        onChange={(e) => updateElement(selectedEl.id, { title: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Chart Type</label>
                      <select
                        value={selectedEl.chartType}
                        onChange={(e) => updateElement(selectedEl.id, { chartType: e.target.value })}
                        className="prop-input"
                      >
                        {CHART_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="prop-group">
                      <label>X-Axis Label</label>
                      <input
                        type="text"
                        value={selectedEl.xAxis}
                        onChange={(e) => updateElement(selectedEl.id, { xAxis: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Y-Axis Label</label>
                      <input
                        type="text"
                        value={selectedEl.yAxis}
                        onChange={(e) => updateElement(selectedEl.id, { yAxis: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    {selectedEl.linkedComponent && (
                      <>
                        <div className="prop-group">
                          <button
                            onClick={() => loadComponentData(selectedEl.linkedComponent)}
                            disabled={loadingData}
                            style={{
                              width: '100%',
                              padding: '8px',
                              backgroundColor: '#007bff',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: loadingData ? 'not-allowed' : 'pointer',
                              opacity: loadingData ? 0.6 : 1,
                            }}
                          >
                            {loadingData ? '📥 Loading...' : '📥 Preview Data'}
                          </button>
                        </div>
                        {componentData && (
                          <div className="prop-group" style={{
                            backgroundColor: '#f9f9f9',
                            padding: '8px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            maxHeight: '150px',
                            overflow: 'auto',
                          }}>
                            <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '5px' }}>
                              ✅ {componentData.rowCount} rows
                            </div>
                            <div style={{ fontSize: '10px' }}>
                              Columns: {componentData.columns.map(c => c.name).join(', ')}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.SUBREPORT && (
                  <>
                    <div className="prop-group">
                      <label>SubReport Name</label>
                      <input
                        type="text"
                        value={selectedEl.subReportName}
                        onChange={(e) => updateElement(selectedEl.id, { subReportName: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Bind to Component</label>
                      <select
                        value={selectedEl.linkedComponent || ''}
                        onChange={(e) => updateElement(selectedEl.id, { linkedComponent: e.target.value })}
                        className="prop-input"
                      >
                        <option value="">-- Select Component --</option>
                        {availableFields.map((field) => (
                          <option key={field.id} value={field.name}>
                            {field.icon} {field.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="prop-group">
                      <label>Link Field</label>
                      <select
                        value={selectedEl.linkedField || ''}
                        onChange={(e) => updateElement(selectedEl.id, { linkedField: e.target.value })}
                        className="prop-input"
                      >
                        <option value="">-- None --</option>
                        {SAMPLE_FIELDS.map((field) => (
                          <option key={field.id} value={field.id}>
                            {field.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedEl.linkedComponent && (
                      <>
                        <div className="prop-group">
                          <button
                            onClick={() => loadComponentData(selectedEl.linkedComponent)}
                            disabled={loadingData}
                            style={{
                              width: '100%',
                              padding: '8px',
                              backgroundColor: '#6f42c1',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: loadingData ? 'not-allowed' : 'pointer',
                              opacity: loadingData ? 0.6 : 1,
                            }}
                          >
                            {loadingData ? '📥 Loading...' : '📥 Preview Data'}
                          </button>
                        </div>
                        {componentData && (
                          <div className="prop-group" style={{
                            backgroundColor: '#f9f9f9',
                            padding: '8px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            maxHeight: '150px',
                            overflow: 'auto',
                          }}>
                            <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '5px' }}>
                              ✅ {componentData.rowCount} rows
                            </div>
                            <div style={{ fontSize: '10px' }}>
                              Columns: {componentData.columns.map(c => c.name).join(', ')}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.RECTANGLE && (
                  <>
                    <div className="prop-group">
                      <label>Background Color</label>
                      <input
                        type="color"
                        value={selectedEl.bgColor || '#f0f0f0'}
                        onChange={(e) => updateElement(selectedEl.id, { bgColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Border Color</label>
                      <input
                        type="color"
                        value={selectedEl.borderColor || '#333'}
                        onChange={(e) => updateElement(selectedEl.id, { borderColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Border Width</label>
                      <input
                        type="number"
                        value={selectedEl.borderWidth || 1}
                        onChange={(e) => updateElement(selectedEl.id, { borderWidth: parseInt(e.target.value) })}
                        className="prop-input"
                        min="0"
                        max="10"
                      />
                    </div>
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.LINE && (
                  <>
                    <div className="prop-group">
                      <label>Line Color</label>
                      <input
                        type="color"
                        value={selectedEl.lineColor || '#333'}
                        onChange={(e) => updateElement(selectedEl.id, { lineColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Line Width</label>
                      <input
                        type="number"
                        value={selectedEl.lineWidth || 2}
                        onChange={(e) => updateElement(selectedEl.id, { lineWidth: parseInt(e.target.value) })}
                        className="prop-input"
                        min="1"
                        max="20"
                      />
                    </div>
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.GROUPING_BOX && (
                  <>
                    <div className="prop-group">
                      <label>Group Name</label>
                      <input
                        type="text"
                        value={selectedEl.groupName || 'Group'}
                        onChange={(e) => updateElement(selectedEl.id, { groupName: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Border Color</label>
                      <input
                        type="color"
                        value={selectedEl.borderColor || '#333'}
                        onChange={(e) => updateElement(selectedEl.id, { borderColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Background Color</label>
                      <input
                        type="color"
                        value={selectedEl.bgColor || 'transparent'}
                        onChange={(e) => updateElement(selectedEl.id, { bgColor: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                  </>
                )}

                {selectedEl.type === ELEMENT_TYPES.IMAGE && (
                  <>
                    <div className="prop-group">
                      <label>Image Path</label>
                      <input
                        type="text"
                        value={selectedEl.imagePath || ''}
                        onChange={(e) => updateElement(selectedEl.id, { imagePath: e.target.value })}
                        className="prop-input"
                        placeholder="/path/to/image.png"
                      />
                    </div>
                    <div className="prop-group">
                      <label>Alt Text</label>
                      <input
                        type="text"
                        value={selectedEl.alt || 'Image'}
                        onChange={(e) => updateElement(selectedEl.id, { alt: e.target.value })}
                        className="prop-input"
                      />
                    </div>
                  </>
                )}

                {/* Position & Size */}
                <div className="prop-divider" />
                <div className="prop-group">
                  <label>X Position</label>
                  <input
                    type="number"
                    value={selectedEl.x}
                    onChange={(e) => updateElement(selectedEl.id, { x: parseInt(e.target.value) })}
                    className="prop-input"
                  />
                </div>
                <div className="prop-group">
                  <label>Y Position</label>
                  <input
                    type="number"
                    value={selectedEl.y}
                    onChange={(e) => updateElement(selectedEl.id, { y: parseInt(e.target.value) })}
                    className="prop-input"
                  />
                </div>
                <div className="prop-group">
                  <label>Width</label>
                  <input
                    type="number"
                    value={selectedEl.width}
                    onChange={(e) => updateElement(selectedEl.id, { width: parseInt(e.target.value) })}
                    className="prop-input"
                  />
                </div>
                <div className="prop-group">
                  <label>Height</label>
                  <input
                    type="number"
                    value={selectedEl.height}
                    onChange={(e) => updateElement(selectedEl.id, { height: parseInt(e.target.value) })}
                    className="prop-input"
                  />
                </div>

                <button
                  onClick={() => deleteElement(selectedEl.id)}
                  className="delete-btn"
                >
                  🗑️ Delete Element
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="designer-footer">
        <button onClick={onCancel} className="footer-btn cancel-btn">
          Cancel
        </button>
        <button onClick={handleSave} disabled={isLoading} className="footer-btn save-btn">
          {isLoading ? 'Saving...' : '💾 Save Report'}
        </button>
      </div>
    </div>
  );
}
